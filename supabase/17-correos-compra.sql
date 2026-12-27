begin;
-- =============================================================================
-- CheapQR — un correo de gracias por cada cosa que se compra, con lo que incluye de verdad:
-- plan Normal, Business Plan, Cobrar, Festivos y Fiestas. Sustituye al correo "gracias" único.
-- Sale al empezar el plan (con prueba o con pago) o al pagar el QR. Una vez por cuenta y por tipo.
-- Necesita 06, 13, 14 y 16, y tener publicada antes la función "correos". Se puede ejecutar más de una vez.
-- =============================================================================
alter table public.correos drop constraint correos_tipo_check;
alter table public.correos add constraint correos_tipo_check check (tipo in
  ('bienvenida', 'enciende', 'prueba_fin', 'prueba_vencio', 'recupera', 'gracias', 'empezada', 'sin_empezar', 'novedad', 'cobro_pronto',
   'gracias_normal', 'gracias_plus', 'gracias_cobro', 'gracias_festivo', 'gracias_fiesta'));

-- Plan, precio y fecha del cliente al que va el correo. Los precios salen de tarifa(), los mismos que se cobran.
create or replace function public.correos_datos(p_id bigint) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('plan', k.plan, 'periodo', k.periodo, 'extras', k.extras,
    'total', tarifa(k.plan, k.periodo, 'base') + k.extras * tarifa(k.plan, k.periodo, 'extra'),
    'prueba', k.vigente_hasta - k.vigente_desde < interval '5 days', 'hasta', k.vigente_hasta)
  from correos c join cuentas k on k.dueno = c.dueno
  where c.id = p_id and k.stripe_sub is not null and k.periodo is not null and k.vigente_hasta > now()
$$;
revoke all on function public.correos_datos(bigint) from public, anon, authenticated;
grant execute on function public.correos_datos(bigint) to service_role;

-- Los clientes que ya tenían plan no reciben ahora un "gracias" atrasado ni al renovar.
do $do$
begin
  if pg_get_functiondef('public.correos_pendientes'::regproc) not like '%gracias\_%' then
    insert into correos (dueno, tipo, estado, error)
      select k.dueno, 'gracias_' || k.plan, 'enviado', 'omitido: ya era cliente' from cuentas k where k.stripe_sub is not null
      on conflict do nothing;
  end if;
end $do$;

-- Cambios mínimos sobre las funciones que ya existen; si el texto no coincide, se cancela todo.
do $do$
declare f text; n text;
begin
  f := pg_get_functiondef('public.correos_pendientes'::regproc);
  if f not like '%gracias\_%' then
    n := replace(f, $a$  select id, 'gracias' from x where primer_pago >= desde and primer_pago > now() - interval '2 days'$a$,
$b$  select x.id, 'gracias_' || k.plan from x join cuentas k on k.dueno = x.id
    where k.stripe_sub is not null and not k.se_cancela and k.vigente_hasta > now() and (
      (k.vigente_desde >= x.desde and k.vigente_desde > now() - interval '2 days')
      or exists (select 1 from pagos g where g.dueno = x.id and g.modo = 'real' and g.concepto like 'cambio:' || k.plan || ':%'
        and g.fecha >= x.desde and g.fecha > now() - interval '2 days'))
  union all
  select distinct x.id, 'gracias_' || split_part(g.concepto, ':', 2) from x join pagos g on g.dueno = x.id
    where g.modo = 'real' and g.concepto in ('especial:cobro', 'especial:festivo', 'especial:fiesta')
      and g.fecha >= x.desde and g.fecha > now() - interval '2 days'$b$);
    if n = f then raise exception 'correos_pendientes cambio'; end if;
    execute n;
  end if;
  f := pg_get_functiondef('public.correos_tomar'::regproc);
  if f not like '%gracias\%%' then
    n := replace(f, $a$(p.tipo in ('bienvenida', 'gracias'))$a$, $b$(p.tipo = 'bienvenida' or p.tipo like 'gracias%')$b$);
    if n = f then raise exception 'correos_tomar cambio'; end if;
    execute n;
  end if;
end $do$;
select 'Correos por compra instalados ✅' as resultado;
commit;
