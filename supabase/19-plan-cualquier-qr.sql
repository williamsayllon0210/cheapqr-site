begin;
-- =============================================================================
-- CheapQR — un plan al día (Normal o Business) cubre cualquier tipo de QR: también Cobrar, Festivos y Fiestas.
-- Cada uno usa un lugar del plan; los que no quepan se añaden como QR extra.
-- Quien no tiene plan sigue pagando ese QR aparte. Necesita 11, 15 y 16. Se puede ejecutar más de una vez.
-- =============================================================================
create or replace function public.tiene_plan(p_dueno uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select c.vigente_hasta > now() from cuentas c where c.dueno = p_dueno), false)
$$;

create or replace function public.qr_vivo(q qrs) returns boolean
language sql stable security definer set search_path = public as $$
  select q.estado = 'activo' and case
    when q.especial then coalesce(q.esp_hasta > now(), false) or (q.en_plan and tiene_plan(q.dueno))
    else capacidad(q.dueno) > 0 end
$$;

create or replace function public.mi_cuenta() returns jsonb
language plpgsql security definer set search_path = public as $$
declare c cuentas%rowtype; v_usados int; v_estado text;
begin
  c := asegurar_cuenta();
  select count(*) into v_usados from qrs q where q.dueno = auth.uid() and q.estado = 'activo' and (not q.especial or q.en_plan);
  v_estado := case
    when c.vigente_hasta > now() then 'activa'
    when c.prueba_hasta > now() then 'prueba'
    when c.vigente_hasta is not null then 'vencida'
    when c.prueba_hasta is not null then 'prueba_vencida'
    else 'nueva' end;
  return jsonb_build_object(
    'estado', v_estado, 'plan', c.plan, 'periodo', c.periodo, 'extras', c.extras,
    'vigente_desde', c.vigente_desde, 'vigente_hasta', c.vigente_hasta,
    'prueba_hasta', c.prueba_hasta, 'prueba_usada', c.prueba_desde is not null,
    'capacidad', capacidad(auth.uid()), 'usados', v_usados,
    'fotos', tarifa(c.plan, coalesce(c.periodo, 'mes'), 'fotos'),
    'restante', round(fraccion_restante(c), 4),
    'total_periodo', case when c.periodo is null then 0 else tarifa(c.plan, c.periodo, 'base') + c.extras * tarifa(c.plan, c.periodo, 'extra') end,
    'extra_ahora', case when c.vigente_hasta > now() then round(tarifa(c.plan, c.periodo, 'extra') * fraccion_restante(c), 2) else null end,
    'tarjeta', c.stripe_sub is not null and c.vigente_hasta > now(),
    'se_cancela', c.se_cancela,
    'cobro_incluido', tiene_plan(auth.uid()));
end $$;

create or replace function public.activar_qr(p_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare q qrs%rowtype; usados int; propio boolean; con_plan boolean;
begin
  perform asegurar_cuenta();
  -- Se bloquea la cuenta: dos clics a la vez no pueden ocupar el mismo lugar del plan.
  perform 1 from cuentas where dueno = auth.uid() for update;
  select * into q from qrs where id = p_id and dueno = auth.uid() for update;
  if not found then raise exception 'no_encontrado'; end if;
  propio := q.especial and coalesce(q.esp_hasta > now(), false);          -- pagado aparte
  con_plan := q.especial and not propio;
  if con_plan and not tiene_plan(auth.uid()) then raise exception 'falta_pago'; end if;
  if qr_vivo(q) or (q.estado = 'activo' and not q.especial) then return mi_cuenta(); end if;
  if coalesce(trim(q.pagina->>'nombre'), '') = '' then raise exception 'sin_nombre'; end if;
  if con_plan and q.pagina->>'tipo' = 'cobro' then
    if not exists (select 1 from cuentas_cobro x where x.dueno = auth.uid() and x.lista) then raise exception 'sin_conectar'; end if;
    if q.pagina->>'modo' = 'fijo' and jsonb_array_length(coalesce(q.pagina->'precios', '[]'::jsonb)) = 0 then raise exception 'sin_precios'; end if;
  end if;
  if not propio then
    select count(*) into usados from qrs where dueno = auth.uid() and estado = 'activo' and (not especial or en_plan) and id <> p_id;
    if usados >= capacidad(auth.uid()) then raise exception 'sin_lugar'; end if;
  end if;
  update qrs set estado = 'activo', en_plan = con_plan where id = p_id;
  return mi_cuenta();
end $$;

-- Si el plan da menos lugares o termina, se apagan los que ya no caben.
create or replace function public.ajustar_activos(p_dueno uuid) returns void
language plpgsql security definer set search_path = public as $$
declare cap int := capacidad(p_dueno);
begin
  if not tiene_plan(p_dueno) then
    -- Si alguna vez se pagó aparte, sus 3 meses de espera antes de borrarse empiezan ahora.
    update qrs set en_plan = false, estado = 'borrador',
      esp_ultimo_pago = case when esp_ultimo_pago is null then null else now() end
      where dueno = p_dueno and en_plan;
  end if;
  update qrs set estado = 'borrador' where id in (
    select id from qrs where dueno = p_dueno and estado = 'activo' and (not especial or en_plan)
    order by creado offset cap);
end $$;

-- Al pagar un QR aparte deja de ocupar lugar del plan.
create or replace function public.soltar_del_plan() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.en_plan and new.esp_hasta > now() and new.esp_sub is not null then new.en_plan := false; end if;
  return new;
end $$;
drop trigger if exists qrs_soltar_del_plan on public.qrs;
create trigger qrs_soltar_del_plan before update of esp_sub, esp_hasta on public.qrs for each row execute function public.soltar_del_plan();

-- La limpieza de los 3 meses nunca borra un QR que cubre el plan.
create or replace function public.especiales_por_borrar(p_max int default 50)
returns table (id text, dueno uuid, sub text) language sql stable security definer set search_path = public as $$
  select q.id, q.dueno, q.esp_sub from qrs q
  where q.especial and not q.en_plan and q.esp_ultimo_pago <= now() - interval '3 months' and coalesce(q.esp_hasta <= now(), true)
    and not tiene_plan(q.dueno)
  order by q.esp_ultimo_pago limit p_max
$$;
create or replace function public.borrar_especial(p_id text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  delete from qrs q where q.id = p_id and q.especial and not q.en_plan
    and q.esp_ultimo_pago <= now() - interval '3 months' and coalesce(q.esp_hasta <= now(), true)
    and not tiene_plan(q.dueno);
  return found;
end $$;

revoke all on function public.tiene_plan(uuid), public.soltar_del_plan(), public.qr_vivo(qrs),
  public.especiales_por_borrar(int), public.borrar_especial(text) from public, anon, authenticated;
grant execute on function public.tiene_plan(uuid), public.especiales_por_borrar(int), public.borrar_especial(text) to service_role;

-- Con un plan al día se puede usar la lectura en voz alta igual que pagando el QR aparte.
do $do$
declare f text; n text;
begin
  f := pg_get_functiondef('public.apuntar_lectura'::regproc);
  if f not like '%tiene\_plan%' then
    n := replace(f, 'if not exists (select 1 from qrs where dueno = d and especial and esp_ultimo_pago is not null)',
      'if not tiene_plan(d) and not exists (select 1 from qrs where dueno = d and especial and esp_ultimo_pago is not null)');
    if n = f then raise exception 'apuntar_lectura cambio'; end if;
    execute n;
  end if;
end $do$;

select 'El plan cubre cualquier QR ✅' as resultado;
commit;
