-- =============================================================================
-- CheapQR — pago propio de los QR de Festivos y Fiestas.
-- $9 al mes por cada QR, sin prueba gratis y sin plan Plus.
-- No gastan lugares del plan de negocios ni se encienden con él.
-- Necesita 07-asistentes.sql. Se puede ejecutar más de una vez sin romper nada.
-- =============================================================================

alter table public.qrs add column if not exists especial        boolean not null default false;
alter table public.qrs add column if not exists esp_sub         text;          -- suscripción viva en Stripe
alter table public.qrs add column if not exists esp_hasta       timestamptz;   -- pagado hasta
alter table public.qrs add column if not exists esp_cancela     boolean not null default false;
alter table public.qrs add column if not exists esp_ultimo_pago timestamptz;
create unique index if not exists qrs_esp_sub_idx on public.qrs (esp_sub) where esp_sub is not null;
-- El cliente solo tiene permiso para cambiar pagina, diseno y editado: estas columnas no las puede tocar.
grant select on public.qrs to service_role;

-- El tipo decide cómo se paga, así que no se puede cambiar para saltarse el cobro.
create or replace function public.fijar_especial() returns trigger
language plpgsql set search_path = public as $$
declare v boolean := coalesce(new.pagina->>'tipo', '') in ('festivo', 'fiesta');
begin
  if tg_op = 'UPDATE' and v is distinct from old.especial
    and (old.estado = 'activo' or old.esp_hasta is not null or old.esp_sub is not null) then
    raise exception 'tipo_fijo';
  end if;
  new.especial := v;
  return new;
end $$;
drop trigger if exists qrs_a_especial on public.qrs;   -- la "a" hace que corra antes que el límite de fotos
create trigger qrs_a_especial before insert or update of pagina on public.qrs for each row execute function public.fijar_especial();

-- ¿Funciona este QR al escanearlo ahora mismo?
create or replace function public.qr_vivo(q qrs) returns boolean
language sql stable security definer set search_path = public as $$
  select q.estado = 'activo' and case when q.especial then coalesce(q.esp_hasta > now(), false) else capacidad(q.dueno) > 0 end
$$;

-- Nadie borra un QR que se sigue cobrando: primero se cancela en Stripe (lo hace el servidor de cobros).
create or replace function public.frenar_borrado() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user = 'authenticated' and old.esp_sub is not null then raise exception 'pago_vivo'; end if;
  return old;
end $$;
drop trigger if exists qrs_frenar_borrado on public.qrs;
create trigger qrs_frenar_borrado before delete on public.qrs for each row execute function public.frenar_borrado();

-- ---------- El plan de negocios ya no cuenta los QR especiales ----------
create or replace function public.mi_cuenta() returns jsonb
language plpgsql security definer set search_path = public as $$
declare c cuentas%rowtype; v_usados int; v_estado text;
begin
  c := asegurar_cuenta();
  select count(*) into v_usados from qrs q where q.dueno = auth.uid() and q.estado = 'activo' and not q.especial;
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
    'se_cancela', c.se_cancela);
end $$;

create or replace function public.empezar_prueba(p_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c cuentas%rowtype; q qrs%rowtype;
begin
  c := asegurar_cuenta();
  select * into q from qrs where id = p_id and dueno = auth.uid() for update;
  if not found then raise exception 'no_encontrado'; end if;
  if q.especial then raise exception 'falta_pago'; end if;
  if c.prueba_desde is not null or c.vigente_desde is not null then raise exception 'prueba_usada'; end if;
  if coalesce(trim(q.pagina->>'nombre'), '') = '' then raise exception 'sin_nombre'; end if;
  update cuentas set prueba_desde = now(), prueba_hasta = now() + interval '3 days' where dueno = auth.uid();
  update qrs set estado = 'activo' where id = p_id;
  return mi_cuenta();
end $$;

create or replace function public.activar_qr(p_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare q qrs%rowtype; usados int;
begin
  perform asegurar_cuenta();
  select * into q from qrs where id = p_id and dueno = auth.uid() for update;
  if not found then raise exception 'no_encontrado'; end if;
  if q.especial and coalesce(q.esp_hasta <= now(), true) then raise exception 'falta_pago'; end if;
  if q.estado = 'activo' then return mi_cuenta(); end if;
  if coalesce(trim(q.pagina->>'nombre'), '') = '' then raise exception 'sin_nombre'; end if;
  if not q.especial then
    select count(*) into usados from qrs where dueno = auth.uid() and estado = 'activo' and not especial;
    if usados >= capacidad(auth.uid()) then raise exception 'sin_lugar'; end if;
  end if;
  update qrs set estado = 'activo' where id = p_id;
  return mi_cuenta();
end $$;

create or replace function public.ajustar_activos(p_dueno uuid) returns void
language plpgsql security definer set search_path = public as $$
declare cap int := capacidad(p_dueno);
begin
  update qrs set estado = 'borrador' where id in (
    select id from qrs where dueno = p_dueno and estado = 'activo' and not especial
    order by creado offset cap);
end $$;

create or replace function public.limite_fotos() returns trigger
language plpgsql security definer set search_path = public as $$
declare maxf int;
begin
  if not new.especial then
    select tarifa(plan, coalesce(periodo, 'mes'), 'fotos')::int into maxf from cuentas where dueno = new.dueno;
  end if;
  if jsonb_array_length(coalesce(new.pagina->'galeria', '[]'::jsonb)) > coalesce(maxf, 12) then raise exception 'galeria_max'; end if;
  return new;
end $$;

-- ---------- Página pública e invitados ----------
create or replace function public.ver_qr(p_id text, p_contar boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare q qrs%rowtype; es_dueno boolean; vivo boolean; c cuentas%rowtype; plus boolean;
begin
  select * into q from qrs where id = p_id;
  if not found then return jsonb_build_object('error', 'no_existe'); end if;
  select * into c from cuentas where dueno = q.dueno;
  es_dueno := auth.uid() is not null and auth.uid() = q.dueno;
  vivo := qr_vivo(q);
  plus := not q.especial and coalesce(c.plan = 'plus' and c.vigente_hasta > now(), false);
  if not vivo and not es_dueno then return jsonb_build_object('error', 'inactivo'); end if;
  if p_contar and vivo and not es_dueno then
    update qrs set escaneos = escaneos + 1 where id = p_id;
    insert into escaneos_dia (qr, dia, n) values (p_id, (now() at time zone 'utc')::date, 1)
      on conflict (qr, dia) do update set n = escaneos_dia.n + 1;
  end if;
  return jsonb_build_object('id', q.id, 'estado', case when vivo then 'activo' else 'borrador' end,
    'pagina', q.pagina, 'es_dueno', es_dueno, 'plus', plus);
end $$;

create or replace function public.confirmar_asistencia(p_qr text, p_clave uuid, p_nombre text, p_personas integer, p_asiste boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare q qrs%rowtype; v_nombre text; v_personas int;
begin
  select * into q from qrs where id = p_qr;
  if not found or not qr_vivo(q)
    or q.pagina->>'tipo' is distinct from 'fiesta' or q.pagina->>'confirmar' is distinct from 'true' then
    raise exception 'inactivo';
  end if;
  v_nombre := left(trim(regexp_replace(coalesce(p_nombre, ''), '[[:cntrl:][:space:]]+', ' ', 'g')), 80);
  if v_nombre = '' or p_clave is null or p_asiste is null then raise exception 'falta_nombre'; end if;
  v_personas := case when p_asiste then greatest(1, least(20, coalesce(p_personas, 1))) else 0 end;

  update asistentes set nombre = v_nombre, personas = v_personas, asiste = p_asiste, editado = now()
    where qr = p_qr and clave = p_clave;
  if not found then
    -- Freno contra abusos: 1000 respuestas por fiesta y 60 nuevas por minuto.
    if (select count(*) from asistentes where qr = p_qr) >= 1000
      or (select count(*) from asistentes where qr = p_qr and creado > now() - interval '1 minute') >= 60 then
      raise exception 'demasiadas';
    end if;
    insert into asistentes (qr, clave, nombre, personas, asiste) values (p_qr, p_clave, v_nombre, v_personas, p_asiste)
      on conflict (qr, clave) do update set nombre = excluded.nombre, personas = excluded.personas, asiste = excluded.asiste, editado = now();
  end if;
  return jsonb_build_object('ok', true, 'nombre', v_nombre, 'personas', v_personas, 'asiste', p_asiste);
end $$;

-- ---------- Lo llama solo el servidor de cobros ----------
-- Devuelve 'ok', 'sin_qr' (el QR ya no existe) o 'duplicada' (ese QR ya se paga con otra suscripción).
create or replace function public.aplicar_especial(
  p_qr text, p_dueno uuid, p_sub text, p_viva boolean, p_hasta timestamptz, p_cancela boolean, p_pago timestamptz)
returns text language plpgsql security definer set search_path = public as $$
declare q qrs%rowtype;
begin
  select * into q from qrs where id = p_qr and dueno = p_dueno for update;
  if not found or not q.especial then return 'sin_qr'; end if;
  if not p_viva then
    -- Terminó: se apaga ya. Si es una suscripción vieja, no se toca la nueva.
    if q.esp_sub = p_sub then
      update qrs set esp_sub = null, esp_cancela = false, esp_hasta = least(esp_hasta, now()),
        esp_ultimo_pago = greatest(esp_ultimo_pago, p_pago) where id = p_qr;
    end if;
    return 'ok';
  end if;
  if q.esp_sub is not null and q.esp_sub <> p_sub and q.esp_hasta > now() then return 'duplicada'; end if;
  update qrs set esp_sub = p_sub, esp_hasta = p_hasta, esp_cancela = coalesce(p_cancela, false),
    esp_ultimo_pago = greatest(esp_ultimo_pago, p_pago),
    -- Al pagar se enciende; en las renovaciones se respeta si el cliente lo apagó.
    estado = case when q.esp_sub is distinct from p_sub then 'activo' else estado end
    where id = p_qr;
  return 'ok';
end $$;

-- A los 3 meses del último pago se borran los datos (página, fotos, invitados y escaneos).
create or replace function public.especiales_por_borrar(p_max int default 50)
returns table (id text, dueno uuid, sub text) language sql stable security definer set search_path = public as $$
  select q.id, q.dueno, q.esp_sub from qrs q
  where q.especial and q.esp_ultimo_pago <= now() - interval '3 months' and coalesce(q.esp_hasta <= now(), true)
  order by q.esp_ultimo_pago limit p_max
$$;
create or replace function public.borrar_especial(p_id text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  delete from qrs q where q.id = p_id and q.especial
    and q.esp_ultimo_pago <= now() - interval '3 months' and coalesce(q.esp_hasta <= now(), true);
  return found;
end $$;

-- ---------- Permisos ----------
revoke all on function public.qr_vivo(qrs), public.fijar_especial(), public.frenar_borrado(),
  public.aplicar_especial(text, uuid, text, boolean, timestamptz, boolean, timestamptz),
  public.especiales_por_borrar(int), public.borrar_especial(text) from public, anon, authenticated;
grant execute on function public.aplicar_especial(text, uuid, text, boolean, timestamptz, boolean, timestamptz),
  public.especiales_por_borrar(int), public.borrar_especial(text) to service_role;

select 'Pago de Festivos y Fiestas instalado ✅' as resultado;
