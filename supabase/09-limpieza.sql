-- =============================================================================
-- CheapQR — borrado automático de los QR de Festivos y Fiestas que dejaron de pagarse
-- hace 3 meses, y correos que ya no hablan de la prueba gratis a quien solo tiene esos QR.
-- Necesita 06 y 08, y tener publicada la función "limpieza". Se puede ejecutar más de una vez.
-- (Si algún día se vuelve a ejecutar 06, hay que volver a ejecutar este.)
-- =============================================================================

create or replace function public.correos_pendientes()
returns table (dueno uuid, tipo text) language sql stable security definer set search_path = public as $$
  with a as (select * from correo_ajustes where activo and desde is not null),
  x as (
    select u.id, u.created_at as creado, c.prueba_desde, c.prueba_hasta, c.vigente_desde, a.desde,
      coalesce(trim(a.direccion), '') <> '' and p.baja is null as promo,
      exists (select 1 from qrs q where q.dueno = u.id and q.especial)
        and not exists (select 1 from qrs q where q.dueno = u.id and not q.especial) as solo_especial,
      (select min(g.fecha) from pagos g where g.dueno = u.id and g.modo = 'real'
        and coalesce(g.concepto, '') not like 'especial:%') as primer_pago
    from auth.users u cross join a
    left join cuentas c on c.dueno = u.id
    left join correo_prefs p on p.dueno = u.id
    where u.email is not null and u.deleted_at is null and (u.banned_until is null or u.banned_until < now())
  )
  select id, 'bienvenida' from x where not solo_especial and creado >= desde and creado > now() - interval '1 day'
  union all
  select id, 'enciende' from x where promo and not solo_especial and creado >= desde and prueba_desde is null and vigente_desde is null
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
revoke all on function public.correos_pendientes() from public, anon, authenticated;

-- Una vez al día, y solo si hay algo que borrar.
select cron.schedule('cheapqr-limpieza', '17 9 * * *', $$
  select net.http_post(
    url := 'https://xehofllfzrzjzanbpjss.supabase.co/functions/v1/limpieza',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-correos-clave', (select clave from public.correo_ajustes)),
    body := '{}'::jsonb, timeout_milliseconds := 60000)
  where exists (select 1 from public.especiales_por_borrar(1))$$);

select 'Limpieza automática instalada ✅' as resultado;
