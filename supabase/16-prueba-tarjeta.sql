begin;
-- =============================================================================
-- CheapQR — la prueba de 3 días empieza vinculando tarjeta o Apple Pay.
-- La cuenta queda suscrita desde el primer día (lo lleva Stripe): si no cancela, al tercer día se cobra.
-- Quien ya tenía una prueba sin tarjeta la termina como estaba. Necesita 13, 14 y 15. Se puede repetir.
-- Ejecutar DESPUÉS de publicar las funciones «pagos», «stripe-aviso» y «correos», y la página.
-- =============================================================================

-- La prueba sin tarjeta ya no se puede empezar.
revoke all on function public.empezar_prueba(text) from public, anon, authenticated;

-- Al vincular la tarjeta se enciende el QR que se estaba armando, aunque se cierre la ventana. Solo lo llama el servidor de cobros.
create or replace function public.encender_prueba(p_dueno uuid, p_qr text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  perform 1 from cuentas where dueno = p_dueno for update;
  if (select count(*) from qrs where dueno = p_dueno and estado = 'activo' and (not especial or en_plan) and id <> p_qr) >= capacidad(p_dueno) then return false; end if;
  update qrs set estado = 'activo' where id = p_qr and dueno = p_dueno and not especial and coalesce(trim(pagina->>'nombre'), '') <> '';
  return found;
end $$;
revoke all on function public.encender_prueba(uuid, text) from public, anon, authenticated;
grant execute on function public.encender_prueba(uuid, text) to service_role;

-- Aviso el día antes del primer cobro. Es un correo de la cuenta (no una promoción): sale siempre, una sola vez.
alter table public.correos drop constraint correos_tipo_check;
alter table public.correos add constraint correos_tipo_check check (tipo in
  ('bienvenida', 'enciende', 'prueba_fin', 'prueba_vencio', 'recupera', 'gracias', 'empezada', 'sin_empezar', 'novedad', 'cobro_pronto'));
do $do$
declare f text; n text;
begin
  f := pg_get_functiondef('public.correos_pendientes'::regproc);
  if f not like '%cobro_pronto%' then
    n := replace(f, $a$  select id, 'gracias' from x where$a$, $b$  select x.id, 'cobro_pronto' from x join cuentas k on k.dueno = x.id
    where k.stripe_sub is not null and not k.se_cancela and k.vigente_hasta - k.vigente_desde < interval '5 days'
      and k.vigente_hasta > now() and k.vigente_hasta <= now() + interval '24 hours'
  union all
  select id, 'gracias' from x where$b$);
    if n = f then raise exception 'correos_pendientes cambio'; end if;
    execute n;
  end if;
end $do$;
commit;
select 'Prueba con tarjeta instalada ✅' as resultado;
