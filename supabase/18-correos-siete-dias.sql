begin;
-- =============================================================================
-- CheapQR — correos a los 7 días. "siete_planes": a quien creó su cuenta y no ha comprado, los 2 planes.
-- "siete_business": a quien ya compró algo y no tiene Business Plan, lo que incluye. Una sola vez por cuenta.
-- Son de promoción: respetan la baja. Necesita 17 y tener publicada antes la función "correos".
-- =============================================================================
alter table public.correos drop constraint correos_tipo_check;
alter table public.correos add constraint correos_tipo_check check (tipo in
  ('bienvenida', 'enciende', 'prueba_fin', 'prueba_vencio', 'recupera', 'gracias', 'empezada', 'sin_empezar', 'novedad', 'cobro_pronto',
   'gracias_normal', 'gracias_plus', 'gracias_cobro', 'gracias_festivo', 'gracias_fiesta', 'siete_planes', 'siete_business'));

-- "gratis": todavía no ha usado sus 3 días. Sin eso, el correo no se los ofrece.
create or replace function public.correos_datos(p_id bigint) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('gratis', k.prueba_desde is null and k.vigente_desde is null) ||
    case when k.stripe_sub is not null and k.periodo is not null and k.vigente_hasta > now() then
      jsonb_build_object('plan', k.plan, 'periodo', k.periodo, 'extras', k.extras,
        'total', tarifa(k.plan, k.periodo, 'base') + k.extras * tarifa(k.plan, k.periodo, 'extra'),
        'prueba', k.vigente_hasta - k.vigente_desde < interval '5 days', 'hasta', k.vigente_hasta)
    else '{}'::jsonb end
  from correos c left join cuentas k on k.dueno = c.dueno where c.id = p_id
$$;

do $do$
declare f text; n text;
begin
  f := pg_get_functiondef('public.correos_pendientes'::regproc);
  if f not like '%siete\_planes%' then
    n := replace(f, $a$  select x.id, 'gracias_' || k.plan from x join cuentas k$a$,
$b$  select x.id, 'siete_planes' from x left join cuentas k on k.dueno = x.id
    where x.promo and x.creado between now() - interval '9 days' and now() - interval '7 days'
      and not coalesce(k.vigente_hasta > now(), false)
      and not exists (select 1 from pagos g where g.dueno = x.id and g.modo = 'real')
  union all
  select x.id, 'siete_business' from x left join cuentas k on k.dueno = x.id
    where x.promo and not coalesce(k.plan = 'plus' and k.vigente_hasta > now(), false)
      and (select min(g.fecha) from pagos g where g.dueno = x.id and g.modo = 'real')
        between now() - interval '9 days' and now() - interval '7 days'
  union all
  select x.id, 'gracias_' || k.plan from x join cuentas k$b$);
    if n = f then raise exception 'correos_pendientes cambio'; end if;
    execute n;
  end if;
end $do$;
select 'Correos de los 7 días instalados ✅' as resultado;
commit;
