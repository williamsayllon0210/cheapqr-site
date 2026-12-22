-- =============================================================================
-- CheapQR — correos automáticos (bienvenida, fin de prueba, recuperación, gracias).
-- Se puede ejecutar más de una vez. Queda APAGADO: no sale nada hasta correos_encender().
-- =============================================================================

create table if not exists public.correo_ajustes (
  unico      boolean primary key default true check (unico),
  activo     boolean not null default false,
  desde      timestamptz,          -- solo cuenta lo que pase desde que se encendió
  direccion  text,                 -- dirección postal; sin ella no salen los de promoción
  clave      text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
insert into public.correo_ajustes (unico) values (true) on conflict do nothing;

create table if not exists public.correo_prefs (
  dueno  uuid primary key references auth.users(id) on delete cascade,
  token  uuid not null unique default gen_random_uuid(),
  baja   timestamptz
);

create table if not exists public.correos (
  id        bigserial primary key,
  dueno     uuid not null references auth.users(id) on delete cascade,
  tipo      text not null check (tipo in ('bienvenida','enciende','prueba_fin','prueba_vencio','recupera','gracias')),
  estado    text not null default 'enviando' check (estado in ('enviando','enviado','error')),
  intentos  integer not null default 1,
  tomado    timestamptz not null default now(),
  enviado   timestamptz,
  error     text,
  unique (dueno, tipo)             -- cada cliente recibe cada correo una sola vez
);

alter table public.correo_ajustes enable row level security;
alter table public.correo_prefs   enable row level security;
alter table public.correos        enable row level security;
revoke all on public.correo_ajustes, public.correo_prefs, public.correos from anon, authenticated;

-- A quién le toca qué correo en este momento.
create or replace function public.correos_pendientes()
returns table (dueno uuid, tipo text) language sql stable security definer set search_path = public as $$
  with a as (select * from correo_ajustes where activo and desde is not null),
  x as (
    select u.id, u.created_at as creado, c.prueba_desde, c.prueba_hasta, c.vigente_desde, a.desde,
      coalesce(trim(a.direccion), '') <> '' and p.baja is null as promo,
      (select min(g.fecha) from pagos g where g.dueno = u.id and g.modo = 'real') as primer_pago
    from auth.users u cross join a
    left join cuentas c on c.dueno = u.id
    left join correo_prefs p on p.dueno = u.id
    where u.email is not null and u.deleted_at is null and (u.banned_until is null or u.banned_until < now())
  )
  select id, 'bienvenida' from x where creado >= desde and creado > now() - interval '1 day'
  union all
  select id, 'enciende' from x where promo and creado >= desde and prueba_desde is null and vigente_desde is null
    and creado between now() - interval '3 days' and now() - interval '1 day'
  union all
  select id, 'prueba_fin' from x where promo and vigente_desde is null
    and prueba_hasta > now() and prueba_hasta <= now() + interval '24 hours'
  union all
  select id, 'prueba_vencio' from x where promo and vigente_desde is null and prueba_hasta >= desde
    and prueba_hasta between now() - interval '2 days' and now()
  union all
  select id, 'recupera' from x where promo and vigente_desde is null and prueba_hasta >= desde
    and prueba_hasta between now() - interval '5 days' and now() - interval '3 days'
  union all
  select id, 'gracias' from x where primer_pago >= desde and primer_pago > now() - interval '2 days'
$$;

-- Aparta los correos por enviar (nadie más los toma) y devuelve lo necesario para escribirlos.
create or replace function public.correos_tomar(p_max int default 20)
returns table (id bigint, tipo text, email text, nombre text, idioma text, token uuid, direccion text)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
begin
  insert into correo_prefs (dueno) select distinct p.dueno from correos_pendientes() p on conflict do nothing;
  return query
  with tomados as (
    insert into correos as k (dueno, tipo)
      select p.dueno, p.tipo from correos_pendientes() p
      left join correos v on v.dueno = p.dueno and v.tipo = p.tipo
      where v.id is null or (v.intentos < 3 and ((v.estado = 'error' and v.tomado < now() - interval '9 minutes')
        or (v.estado = 'enviando' and v.tomado < now() - interval '30 minutes')))
      order by (p.tipo in ('bienvenida', 'gracias')) desc
      limit greatest(1, least(p_max, 50))
    on conflict (dueno, tipo) do update set estado = 'enviando', intentos = k.intentos + 1, tomado = now(), error = null
      where k.estado <> 'enviado' and k.tomado < now() - interval '9 minutes'
    returning k.id, k.dueno, k.tipo
  )
  select t.id, t.tipo, u.email::text, u.raw_user_meta_data->>'nombre',
    case
      when u.raw_user_meta_data->>'idioma' in ('es', 'en') then u.raw_user_meta_data->>'idioma'
      when q.idioma in ('es', 'en') then q.idioma else 'en' end,
    f.token, a.direccion
  from tomados t join auth.users u on u.id = t.dueno join correo_prefs f on f.dueno = t.dueno
  cross join correo_ajustes a
  left join lateral (select g.pagina->>'idioma' as idioma from qrs g where g.dueno = t.dueno order by g.creado limit 1) q on true;
end $$;

create or replace function public.correos_marcar(p_id bigint, p_error text) returns void
language sql security definer set search_path = public as $$
  update correos set estado = case when p_error is null then 'enviado' else 'error' end,
    enviado = case when p_error is null then now() end, error = p_error where id = p_id
$$;

create or replace function public.correos_baja(p_token uuid) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update correo_prefs set baja = coalesce(baja, now()) where token = p_token;
  return found;
end $$;

create or replace function public.correos_clave_ok(p_clave text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from correo_ajustes where clave = p_clave)
$$;

-- Llama al servidor de correos. Con p_cuerpo se piden las muestras.
create or replace function public.correos_llamar(p_cuerpo jsonb default '{}'::jsonb) returns bigint
language sql security definer set search_path = public as $$
  select net.http_post(
    url := 'https://xehofllfzrzjzanbpjss.supabase.co/functions/v1/correos',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-correos-clave', (select clave from correo_ajustes)),
    body := p_cuerpo, timeout_milliseconds := 60000)
$$;

-- Encender: solo cuenta lo que pase a partir de ahora (nada a clientes antiguos).
create or replace function public.correos_encender(p_direccion text default null) returns text
language plpgsql security definer set search_path = public as $$
begin
  update correo_ajustes set activo = true, desde = case when activo then desde else now() end,
    direccion = coalesce(nullif(trim(p_direccion), ''), direccion) where unico;
  return 'Correos automáticos ENCENDIDOS';
end $$;
create or replace function public.correos_apagar() returns text
language sql security definer set search_path = public as $$
  update correo_ajustes set activo = false where unico returning 'Correos automáticos APAGADOS'
$$;

revoke all on function public.correos_pendientes(), public.correos_tomar(int), public.correos_marcar(bigint, text),
  public.correos_baja(uuid), public.correos_clave_ok(text), public.correos_llamar(jsonb),
  public.correos_encender(text), public.correos_apagar() from public, anon, authenticated;
grant execute on function public.correos_tomar(int), public.correos_marcar(bigint, text),
  public.correos_baja(uuid), public.correos_clave_ok(text) to service_role;

-- ---------- Reloj: cada 10 minutos, y solo si está encendido ----------
create extension if not exists pg_net;
create extension if not exists pg_cron;
select cron.schedule('cheapqr-correos', '*/10 * * * *',
  $$select public.correos_llamar() from public.correo_ajustes where activo$$);

-- ---------- Retira la primera versión (sus avisos llevaban claves escritas dentro) ----------
drop trigger if exists correo_bienvenida on public.cuentas;
drop trigger if exists correo_gracias on public.pagos;
select cron.unschedule(jobid) from cron.job where jobname = 'correo_reenganche';

select 'Correos automáticos instalados (apagados) ✅' as resultado;
