-- =============================================================================
-- CheapQR — planes Normal / Plus (mensual, 3 meses, anual), prueba de 3 días
-- y QR extra con cobro proporcional.
-- Pega TODO este archivo en Supabase → SQL Editor → New query → Run.
-- Se puede ejecutar más de una vez sin romper nada.
-- =============================================================================

-- ---------- Suscripción de cada cuenta ----------
create table if not exists public.cuentas (
  dueno          uuid primary key references auth.users(id) on delete cascade,
  plan           text not null default 'normal' check (plan in ('normal', 'plus')),
  periodo        text check (periodo in ('mes', 'trimestre', 'anual')),
  extras         integer not null default 0 check (extras >= 0 and extras <= 50),
  vigente_desde  timestamptz,
  vigente_hasta  timestamptz,
  prueba_desde   timestamptz,
  prueba_hasta   timestamptz,
  creado         timestamptz not null default now()
);
alter table public.cuentas enable row level security;
drop policy if exists "ver mi cuenta" on public.cuentas;
create policy "ver mi cuenta" on public.cuentas for select to authenticated using (dueno = auth.uid());
revoke all on public.cuentas from anon, authenticated;
grant select on public.cuentas to authenticated;

-- El antiguo pago único ya no existe.
drop function if exists public.checkout_demo(text);

-- ---------- Tarifas (un solo lugar para cambiarlas) ----------
create or replace function public.tarifa(p_plan text, p_periodo text, p_cosa text)
returns numeric language sql immutable as $$
  select case p_cosa
    when 'base' then case p_plan
      when 'plus' then case p_periodo when 'mes' then 19 when 'trimestre' then 45 else 150 end
      else            case p_periodo when 'mes' then 9  when 'trimestre' then 20 else 60  end end
    -- QR extra: precio por periodo completo (mensual × meses)
    when 'extra' then case p_plan
      when 'plus' then case p_periodo when 'mes' then 5 when 'trimestre' then 12 else 36 end
      else            case p_periodo when 'mes' then 7 when 'trimestre' then 15 else 42 end end
    when 'incluidos' then case p_plan when 'plus' then 3 else 1 end
    when 'fotos' then case p_plan when 'plus' then 30 else 12 end
  end::numeric
$$;

create or replace function public.duracion(p_periodo text) returns interval
language sql immutable as $$
  select case p_periodo when 'mes' then interval '1 month' when 'trimestre' then interval '3 months' else interval '1 year' end
$$;

-- Cuántos QR puede tener encendidos la cuenta ahora mismo.
create or replace function public.capacidad(p_dueno uuid) returns integer
language sql stable security definer set search_path = public as $$
  select coalesce((
    select case
      when c.vigente_hasta > now() then tarifa(c.plan, c.periodo, 'incluidos')::int + c.extras
      when c.prueba_hasta  > now() then 1
      else 0 end
    from cuentas c where c.dueno = p_dueno), 0)
$$;

create or replace function public.asegurar_cuenta() returns cuentas
language plpgsql security definer set search_path = public as $$
declare c cuentas%rowtype;
begin
  if auth.uid() is null then raise exception 'sesion'; end if;
  insert into cuentas (dueno) values (auth.uid()) on conflict (dueno) do nothing;
  select * into c from cuentas where dueno = auth.uid();
  return c;
end $$;

-- Lo que falta del periodo actual, entre 0 y 1.
create or replace function public.fraccion_restante(c cuentas) returns numeric
language sql stable as $$
  select case when c.vigente_hasta is null or c.vigente_hasta <= now() then 0
    else greatest(0, least(1, extract(epoch from (c.vigente_hasta - now())) / nullif(extract(epoch from (c.vigente_hasta - c.vigente_desde)), 0))) end
$$;

-- Estado completo de la cuenta para mostrar en pantalla.
create or replace function public.mi_cuenta() returns jsonb
language plpgsql security definer set search_path = public as $$
declare c cuentas%rowtype; v_usados int; v_estado text;
begin
  c := asegurar_cuenta();
  select count(*) into v_usados from qrs q where q.dueno = auth.uid() and q.estado = 'activo';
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
    'extra_ahora', case when c.vigente_hasta > now() then round(tarifa(c.plan, c.periodo, 'extra') * fraccion_restante(c), 2) else null end);
end $$;

-- Prueba gratis de 3 días: una por cuenta, enciende el QR elegido.
create or replace function public.empezar_prueba(p_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c cuentas%rowtype; q qrs%rowtype;
begin
  c := asegurar_cuenta();
  if c.prueba_desde is not null or c.vigente_desde is not null then raise exception 'prueba_usada'; end if;
  select * into q from qrs where id = p_id and dueno = auth.uid() for update;
  if not found then raise exception 'no_encontrado'; end if;
  if coalesce(trim(q.pagina->>'nombre'), '') = '' then raise exception 'sin_nombre'; end if;
  update cuentas set prueba_desde = now(), prueba_hasta = now() + interval '3 days' where dueno = auth.uid();
  update qrs set estado = 'activo' where id = p_id;
  return mi_cuenta();
end $$;

-- Encender / apagar un QR dentro de los lugares que da el plan.
create or replace function public.activar_qr(p_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare q qrs%rowtype; usados int;
begin
  perform asegurar_cuenta();
  select * into q from qrs where id = p_id and dueno = auth.uid() for update;
  if not found then raise exception 'no_encontrado'; end if;
  if q.estado = 'activo' then return mi_cuenta(); end if;
  if coalesce(trim(q.pagina->>'nombre'), '') = '' then raise exception 'sin_nombre'; end if;
  select count(*) into usados from qrs where dueno = auth.uid() and estado = 'activo';
  if usados >= capacidad(auth.uid()) then raise exception 'sin_lugar'; end if;
  update qrs set estado = 'activo' where id = p_id;
  return mi_cuenta();
end $$;

create or replace function public.desactivar_qr(p_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  update qrs set estado = 'borrador' where id = p_id and dueno = auth.uid();
  if not found then raise exception 'no_encontrado'; end if;
  return mi_cuenta();
end $$;

-- Si el plan da menos lugares, se apagan los QR encendidos más recientes.
create or replace function public.ajustar_activos(p_dueno uuid) returns void
language plpgsql security definer set search_path = public as $$
declare cap int := capacidad(p_dueno);
begin
  update qrs set estado = 'borrador' where id in (
    select id from qrs where dueno = p_dueno and estado = 'activo'
    order by creado offset cap);
end $$;

-- MODO DEMO: elegir / cambiar / renovar plan. Descuenta lo que queda del plan actual.
-- Al conectar Stripe, esto lo hará el aviso de la plataforma de pagos.
create or replace function public.suscribir_demo(p_plan text, p_periodo text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c cuentas%rowtype; credito numeric := 0; nuevo numeric; cargo numeric; r text;
begin
  if p_plan not in ('normal', 'plus') or p_periodo not in ('mes', 'trimestre', 'anual') then raise exception 'plan_invalido'; end if;
  c := asegurar_cuenta();
  if c.vigente_hasta > now() then
    credito := round((tarifa(c.plan, c.periodo, 'base') + c.extras * tarifa(c.plan, c.periodo, 'extra')) * fraccion_restante(c), 2);
  end if;
  nuevo := tarifa(p_plan, p_periodo, 'base') + c.extras * tarifa(p_plan, p_periodo, 'extra');
  cargo := greatest(0, nuevo - credito);
  r := 'DEMO-' || upper(substr(md5(random()::text), 1, 8));
  update cuentas set plan = p_plan, periodo = p_periodo, vigente_desde = now(), vigente_hasta = now() + duracion(p_periodo),
    prueba_hasta = least(prueba_hasta, now()) where dueno = auth.uid();
  insert into pagos (dueno, monto, moneda, ref, modo, concepto)
    values (auth.uid(), cargo, 'USD', r, 'demo', 'plan:' || p_plan || ':' || p_periodo || ':' || c.extras || ':' || credito);
  -- La prueba termina al pagar: los QR que estaban encendidos siguen encendidos si caben.
  perform ajustar_activos(auth.uid());
  return mi_cuenta() || jsonb_build_object('cargo', cargo, 'credito', credito, 'ref', r);
end $$;

-- MODO DEMO: comprar un QR extra. Se cobra solo lo que falta del periodo actual.
create or replace function public.extra_demo() returns jsonb
language plpgsql security definer set search_path = public as $$
declare c cuentas%rowtype; cargo numeric; r text;
begin
  c := asegurar_cuenta();
  if c.vigente_hasta is null or c.vigente_hasta <= now() then raise exception 'sin_plan'; end if;
  if c.extras >= 50 then raise exception 'maximo'; end if;
  cargo := round(tarifa(c.plan, c.periodo, 'extra') * fraccion_restante(c), 2);
  r := 'DEMO-' || upper(substr(md5(random()::text), 1, 8));
  update cuentas set extras = extras + 1 where dueno = auth.uid();
  insert into pagos (dueno, monto, moneda, ref, modo, concepto)
    values (auth.uid(), cargo, 'USD', r, 'demo', 'extra:' || c.plan || ':' || c.periodo);
  return mi_cuenta() || jsonb_build_object('cargo', cargo, 'ref', r);
end $$;

-- Quitar un QR extra (para el próximo periodo no se cobra; no hay reembolso del actual).
create or replace function public.quitar_extra() returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform asegurar_cuenta();
  update cuentas set extras = greatest(0, extras - 1) where dueno = auth.uid();
  perform ajustar_activos(auth.uid());
  return mi_cuenta();
end $$;

-- ---------- Página pública: solo si el QR está encendido y la cuenta al día ----------
create or replace function public.ver_qr(p_id text, p_contar boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare q qrs%rowtype; es_dueno boolean; vivo boolean; c cuentas%rowtype; plus boolean;
begin
  select * into q from qrs where id = p_id;
  if not found then return jsonb_build_object('error', 'no_existe'); end if;
  select * into c from cuentas where dueno = q.dueno;
  es_dueno := auth.uid() is not null and auth.uid() = q.dueno;
  vivo := q.estado = 'activo' and capacidad(q.dueno) > 0;
  plus := coalesce(c.plan = 'plus' and c.vigente_hasta > now(), false);
  if not vivo and not es_dueno then return jsonb_build_object('error', 'inactivo'); end if;
  if p_contar and vivo and not es_dueno then
    update qrs set escaneos = escaneos + 1 where id = p_id;
    insert into escaneos_dia (qr, dia, n) values (p_id, (now() at time zone 'utc')::date, 1)
      on conflict (qr, dia) do update set n = escaneos_dia.n + 1;
  end if;
  return jsonb_build_object('id', q.id, 'estado', case when vivo then 'activo' else 'borrador' end,
    'pagina', q.pagina, 'es_dueno', es_dueno, 'plus', plus);
end $$;

-- ---------- Límite de fotos según el plan (lo hace cumplir el servidor) ----------
create or replace function public.limite_fotos() returns trigger
language plpgsql security definer set search_path = public as $$
declare maxf int;
begin
  select tarifa(plan, coalesce(periodo, 'mes'), 'fotos')::int into maxf from cuentas where dueno = new.dueno;
  if jsonb_array_length(coalesce(new.pagina->'galeria', '[]'::jsonb)) > coalesce(maxf, 12) then raise exception 'galeria_max'; end if;
  return new;
end $$;
drop trigger if exists qrs_limite_fotos on public.qrs;
create trigger qrs_limite_fotos before insert or update of pagina on public.qrs for each row execute function public.limite_fotos();
alter table public.qrs drop constraint if exists qrs_pagina_check;
alter table public.qrs add constraint qrs_pagina_check check (pg_column_size(pagina) < 120000);

-- ---------- Permisos ----------
revoke all on function public.capacidad(uuid) from public, anon, authenticated;
revoke all on function public.ajustar_activos(uuid) from public, anon, authenticated;
revoke all on function public.asegurar_cuenta() from public, anon;
grant execute on function public.asegurar_cuenta() to authenticated;
revoke all on function public.mi_cuenta() from public, anon;
grant execute on function public.mi_cuenta() to authenticated;
revoke all on function public.empezar_prueba(text) from public, anon;
grant execute on function public.empezar_prueba(text) to authenticated;
revoke all on function public.activar_qr(text) from public, anon;
grant execute on function public.activar_qr(text) to authenticated;
revoke all on function public.desactivar_qr(text) from public, anon;
grant execute on function public.desactivar_qr(text) to authenticated;
revoke all on function public.suscribir_demo(text, text) from public, anon;
grant execute on function public.suscribir_demo(text, text) to authenticated;
revoke all on function public.extra_demo() from public, anon;
grant execute on function public.extra_demo() to authenticated;
revoke all on function public.quitar_extra() from public, anon;
grant execute on function public.quitar_extra() to authenticated;
grant execute on function public.ver_qr(text, boolean) to anon, authenticated;

select 'Planes de CheapQR instalados correctamente ✅' as resultado;
