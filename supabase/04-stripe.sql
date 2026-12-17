-- =============================================================================
-- CheapQR — cobros reales con Stripe.
-- Pega TODO este archivo en Supabase → SQL Editor → New query → Run.
-- Se puede ejecutar más de una vez sin romper nada.
-- =============================================================================

-- Datos de Stripe de cada cuenta (los escribe solo el servidor de cobros).
alter table public.cuentas add column if not exists stripe_cliente text;
alter table public.cuentas add column if not exists stripe_sub text;
alter table public.cuentas add column if not exists se_cancela boolean not null default false;
create unique index if not exists cuentas_stripe_cliente_idx on public.cuentas (stripe_cliente) where stripe_cliente is not null;

-- Un mismo pago de Stripe nunca se apunta dos veces.
create unique index if not exists pagos_ref_idx on public.pagos (ref);

-- Lo llama el servidor de cobros cada vez que Stripe avisa de un cambio en la suscripción.
create or replace function public.aplicar_suscripcion(
  p_dueno uuid, p_plan text, p_periodo text, p_extras int,
  p_desde timestamptz, p_hasta timestamptz, p_cliente text, p_sub text, p_cancela boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into cuentas (dueno) values (p_dueno) on conflict (dueno) do nothing;
  update cuentas set
    plan = coalesce(p_plan, plan), periodo = coalesce(p_periodo, periodo),
    extras = greatest(0, least(50, coalesce(p_extras, extras))),
    vigente_desde = p_desde, vigente_hasta = p_hasta,
    stripe_cliente = coalesce(p_cliente, stripe_cliente), stripe_sub = p_sub,
    se_cancela = coalesce(p_cancela, false),
    prueba_hasta = case when p_hasta > now() then least(prueba_hasta, now()) else prueba_hasta end
  where dueno = p_dueno;
  perform ajustar_activos(p_dueno);
end $$;

create or replace function public.registrar_pago(
  p_dueno uuid, p_monto numeric, p_moneda text, p_ref text, p_modo text, p_concepto text)
returns void language sql security definer set search_path = public as $$
  insert into pagos (dueno, monto, moneda, ref, modo, concepto)
  values (p_dueno, p_monto, p_moneda, p_ref, p_modo, p_concepto)
  on conflict (ref) do nothing;
$$;

-- El resumen de la cuenta ahora también dice si hay pago con tarjeta y si se cancela.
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
    'extra_ahora', case when c.vigente_hasta > now() then round(tarifa(c.plan, c.periodo, 'extra') * fraccion_restante(c), 2) else null end,
    'tarjeta', c.stripe_sub is not null and c.vigente_hasta > now(),
    'se_cancela', c.se_cancela);
end $$;

-- Con cobros reales, nadie puede darse un plan "simulado" desde su navegador.
revoke all on function public.suscribir_demo(text, text) from public, anon, authenticated;
revoke all on function public.extra_demo() from public, anon, authenticated;
revoke all on function public.quitar_extra() from public, anon, authenticated;

-- Permisos: estas dos solo las usa el servidor de cobros.
revoke all on function public.aplicar_suscripcion(uuid, text, text, int, timestamptz, timestamptz, text, text, boolean) from public, anon, authenticated;
revoke all on function public.registrar_pago(uuid, numeric, text, text, text, text) from public, anon, authenticated;
grant execute on function public.aplicar_suscripcion(uuid, text, text, int, timestamptz, timestamptz, text, text, boolean) to service_role;
grant execute on function public.registrar_pago(uuid, numeric, text, text, text, text) to service_role;
grant execute on function public.ajustar_activos(uuid) to service_role;
grant execute on function public.capacidad(uuid) to service_role;
grant select on public.cuentas to service_role;
revoke all on function public.mi_cuenta() from public, anon;
grant execute on function public.mi_cuenta() to authenticated;

select 'Cobros con Stripe preparados correctamente ✅' as resultado;
