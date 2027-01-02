-- =============================================================================
-- CheapQR — Menú ($19 al mes, 3 días gratis la primera vez) y Bodas ($39, un solo pago: 1 año) se pagan aparte. Ningún plan los enciende.
-- Los cobra la función "pagos" (acción pagar_propio). Necesita 24, 25 y 26. Se puede ejecutar más de una vez.
-- =============================================================================

/* 'menu', 'boda' o nada. La misma regla está en js/comun.js (V.propio) y en supabase/functions/_shared/comun.ts (propio). */
create or replace function public.propio(p jsonb) returns text language sql immutable as $$
  select case
    when coalesce(p->>'tipo', '') = '' and p->>'clase' = 'menu' then 'menu'
    when p->>'tipo' = 'fiesta' and coalesce(nullif(p->>'evento', ''), 'boda') = 'boda' then 'boda' end
$$;

create or replace function public.fijar_especial() returns trigger language plpgsql set search_path = public as $$
declare v boolean := coalesce(new.pagina->>'tipo', '') in ('festivo', 'fiesta', 'cobro') or propio(new.pagina) = 'menu';
begin
  v := coalesce(v, false);
  if tg_op = 'UPDATE' and (old.estado = 'activo' or old.esp_hasta is not null or old.esp_sub is not null)
    and (v is distinct from old.especial
      -- Lo que se pagó por un tipo de QR no sirve para convertirlo en otro.
      or (old.esp_hasta is not null and (coalesce(new.pagina->>'tipo', ''), coalesce(new.pagina->>'clase', '')) is distinct from (coalesce(old.pagina->>'tipo', ''), coalesce(old.pagina->>'clase', '')))) then
    raise exception 'tipo_fijo';
  end if;
  new.especial := v;
  return new;
end $$;
-- Los Menús que ya estaban creados y apagados.
update public.qrs set especial = true where propio(pagina) = 'menu' and not especial and estado <> 'activo';

create or replace function public.qr_vivo(q qrs) returns boolean language sql stable security definer set search_path = public as $$
  select q.estado = 'activo' and case
    when q.especial then coalesce(q.esp_hasta > now(), false) or (q.en_plan and propio(q.pagina) is null and tiene_plan(q.dueno))
    else capacidad(q.dueno) > 0 end
$$;

create or replace function public.activar_qr(p_id text) returns jsonb language plpgsql security definer set search_path = public as $$
declare q qrs%rowtype; usados int; pagado boolean; con_plan boolean;
begin
  perform asegurar_cuenta();
  -- Se bloquea la cuenta: dos clics a la vez no pueden ocupar el mismo lugar del plan.
  perform 1 from cuentas where dueno = auth.uid() for update;
  select * into q from qrs where id = p_id and dueno = auth.uid() for update;
  if not found then raise exception 'no_encontrado'; end if;
  pagado := q.especial and coalesce(q.esp_hasta > now(), false);          -- pagado aparte
  con_plan := q.especial and not pagado;
  if not pagado and propio(q.pagina) is not null then raise exception 'pago_propio'; end if;
  if con_plan and not tiene_plan(auth.uid()) then raise exception 'falta_pago'; end if;
  if con_plan and q.pagina->>'tipo' in ('festivo', 'fiesta') and q.estado <> 'activo' and en_prueba(auth.uid()) then raise exception 'en_prueba'; end if;
  if qr_vivo(q) or (q.estado = 'activo' and not q.especial) then return mi_cuenta(); end if;
  if coalesce(trim(q.pagina->>'nombre'), '') = '' then raise exception 'sin_nombre'; end if;
  if con_plan and q.pagina->>'tipo' = 'cobro' then
    if not exists (select 1 from cuentas_cobro x where x.dueno = auth.uid() and x.lista) then raise exception 'sin_conectar'; end if;
    if q.pagina->>'modo' = 'fijo' and jsonb_array_length(coalesce(q.pagina->'precios', '[]'::jsonb)) = 0 then raise exception 'sin_precios'; end if;
  end if;
  if not pagado then
    select count(*) into usados from qrs where dueno = auth.uid() and estado = 'activo' and (not especial or en_plan) and id <> p_id;
    if usados >= capacidad(auth.uid()) then raise exception 'sin_lugar'; end if;
  end if;
  update qrs set estado = 'activo', en_plan = con_plan where id = p_id;
  return mi_cuenta();
end $$;

-- Apagar en los 3 días gratis está cerrado para los QR del plan, no para los que se pagaron aparte.
create or replace function public.desactivar_qr(p_id text) returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if en_prueba(auth.uid()) and exists (select 1 from qrs where id = p_id and dueno = auth.uid() and estado = 'activo' and propio(pagina) is null) then raise exception 'en_prueba'; end if;
  update qrs set estado = 'borrador' where id = p_id and dueno = auth.uid();
  if not found then raise exception 'no_encontrado'; end if;
  return mi_cuenta();
end $$;

create or replace function public.encender_prueba(p_dueno uuid, p_qr text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  perform 1 from cuentas where dueno = p_dueno for update;
  if (select count(*) from qrs where dueno = p_dueno and estado = 'activo' and (not especial or en_plan) and id <> p_qr) >= capacidad(p_dueno) then return false; end if;
  update qrs set estado = 'activo', en_plan = especial where id = p_qr and dueno = p_dueno and coalesce(trim(pagina->>'nombre'), '') <> ''
    and propio(pagina) is null
    and not (coalesce(pagina->>'tipo', '') in ('festivo', 'fiesta') and en_prueba(p_dueno))
    and (not especial or (tiene_plan(p_dueno) and not coalesce(esp_hasta > now(), false)))
    -- Cobrar necesita la cuenta conectada y, si es de precios fijos, al menos uno.
    and (pagina->>'tipo' is distinct from 'cobro' or (
      exists (select 1 from cuentas_cobro x where x.dueno = p_dueno and x.lista)
      and (pagina->>'modo' is distinct from 'fijo' or jsonb_array_length(coalesce(pagina->'precios', '[]'::jsonb)) > 0)));
  return found;
end $$;

-- Un Menú lleva hasta 30 fotos, sin depender del plan.
create or replace function public.limite_fotos() returns trigger language plpgsql security definer set search_path = public as $$
declare maxf int;
begin
  if propio(new.pagina) = 'menu' then
    maxf := 30;
  elsif new.especial then
    maxf := 5;
  else
    select tarifa(plan, coalesce(periodo, 'mes'), 'fotos')::int into maxf from cuentas where dueno = new.dueno;
  end if;
  if jsonb_array_length(coalesce(new.pagina->'galeria', '[]'::jsonb)) > coalesce(maxf, 12) then raise exception 'galeria_max'; end if;
  return new;
end $$;

-- Pago único de una boda: la enciende 1 año. El pago se apunta una sola vez, aunque Stripe avise dos veces.
create or replace function public.aplicar_boda(p_qr text, p_dueno uuid, p_ref text, p_monto numeric, p_moneda text, p_modo text, p_pago timestamptz) returns text
language plpgsql security definer set search_path = public as $$
declare q qrs%rowtype;
begin
  select * into q from qrs where id = p_qr and dueno = p_dueno for update;
  insert into pagos (dueno, monto, moneda, ref, modo, concepto) values (p_dueno, p_monto, p_moneda, p_ref, p_modo, 'especial:boda') on conflict (ref) do nothing;
  if not found then return 'ya'; end if;
  if q.id is null or not q.especial then return 'sin_qr'; end if;
  update qrs set esp_hasta = greatest(coalesce(esp_hasta, p_pago), p_pago) + interval '1 year', esp_ultimo_pago = greatest(esp_ultimo_pago, p_pago), estado = 'activo', en_plan = false where id = p_qr;
  return 'ok';
end $$;

-- Una boda se borra 3 meses después de terminar su año, no 3 meses después de pagarse.
create or replace function public.especiales_por_borrar(p_max int default 50) returns table(id text, dueno uuid, sub text)
language sql stable security definer set search_path = public as $$
  select q.id, q.dueno, q.esp_sub from qrs q
  where q.especial and not q.en_plan and q.esp_ultimo_pago <= now() - interval '3 months'
    and coalesce(q.esp_hasta <= now() - case when q.esp_hasta > q.esp_ultimo_pago + interval '6 months' then interval '3 months' else interval '0' end, true)
    and not tiene_plan(q.dueno)
  order by q.esp_ultimo_pago limit p_max
$$;
create or replace function public.borrar_especial(p_id text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  delete from qrs q where q.id = p_id and q.especial and not q.en_plan
    and q.esp_ultimo_pago <= now() - interval '3 months'
    and coalesce(q.esp_hasta <= now() - case when q.esp_hasta > q.esp_ultimo_pago + interval '6 months' then interval '3 months' else interval '0' end, true)
    and not tiene_plan(q.dueno);
  return found;
end $$;

revoke all on function public.aplicar_boda(text, uuid, text, numeric, text, text, timestamptz), public.encender_prueba(uuid, text),
  public.especiales_por_borrar(int), public.borrar_especial(text), public.qr_vivo(qrs), public.fijar_especial() from public, anon, authenticated;
grant execute on function public.aplicar_boda(text, uuid, text, numeric, text, text, timestamptz), public.encender_prueba(uuid, text),
  public.especiales_por_borrar(int), public.borrar_especial(text), public.qr_vivo(qrs) to service_role;

-- Aviso el día antes del primer cobro del Menú, igual que el de los planes. Un Menú en prueba es el que todavía no tiene ningún pago.
alter table public.correos drop constraint correos_tipo_check;
alter table public.correos add constraint correos_tipo_check check (tipo in
  ('bienvenida', 'enciende', 'prueba_fin', 'prueba_vencio', 'recupera', 'gracias', 'empezada', 'sin_empezar', 'novedad', 'cobro_pronto', 'cobro_menu',
   'gracias_normal', 'gracias_plus', 'gracias_cobro', 'gracias_festivo', 'gracias_fiesta', 'siete_planes', 'siete_business', 'resenas'));
do $do$
declare f text; n text;
begin
  f := pg_get_functiondef('public.correos_pendientes'::regproc);
  if f not like '%cobro\_menu%' then
    n := replace(f, $a$  select x.id, 'cobro_pronto' from x join cuentas k$a$, $b$  select distinct x.id, 'cobro_menu' from x join qrs q on q.dueno = x.id
    where propio(q.pagina) = 'menu' and q.esp_sub is not null and not q.esp_cancela and q.esp_ultimo_pago is null
      and q.esp_hasta > now() and q.esp_hasta <= now() + interval '24 hours'
  union all
  select x.id, 'cobro_pronto' from x join cuentas k$b$);
    if n = f then raise exception 'correos_pendientes cambio'; end if;
    execute n;
  end if;
end $do$;
