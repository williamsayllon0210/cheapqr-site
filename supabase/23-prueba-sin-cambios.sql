begin;
-- =============================================================================
-- CheapQR — durante los 3 días gratis solo funcionan los QR que se activaron (1 en Normal, hasta 3 en Business).
-- Apagar, cambiar o añadir otros se puede desde el primer cobro. Festivos y Fiestas no tienen días gratis.
-- Necesita 18, 19 y 22. Se puede ejecutar más de una vez.
-- =============================================================================
-- Igual que V.enPrueba en js/comun.js: suscrito con tarjeta y su primer periodo es el de los 3 días.
create or replace function public.en_prueba(p_dueno uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select c.stripe_sub is not null and c.vigente_hasta > now() and c.vigente_hasta - c.vigente_desde < interval '5 days'
    from cuentas c where c.dueno = p_dueno), false)
$$;
revoke all on function public.en_prueba(uuid) from public, anon, authenticated;
grant execute on function public.en_prueba(uuid) to service_role;

create or replace function public.desactivar_qr(p_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if en_prueba(auth.uid()) and exists (select 1 from qrs where id = p_id and dueno = auth.uid() and estado = 'activo') then raise exception 'en_prueba'; end if;
  update qrs set estado = 'borrador' where id = p_id and dueno = auth.uid();
  if not found then raise exception 'no_encontrado'; end if;
  return mi_cuenta();
end $$;

do $do$
declare f text; n text;
begin
  f := pg_get_functiondef('public.activar_qr'::regproc);
  if f not like '%en\_prueba%' then
    n := replace(f, 'if con_plan and not tiene_plan(auth.uid()) then raise exception ''falta_pago''; end if;',
      'if con_plan and not tiene_plan(auth.uid()) then raise exception ''falta_pago''; end if;
  if con_plan and q.pagina->>''tipo'' in (''festivo'', ''fiesta'') and q.estado <> ''activo'' and en_prueba(auth.uid()) then raise exception ''en_prueba''; end if;');
    if n = f then raise exception 'activar_qr cambio'; end if;
    execute n;
  end if;
  f := pg_get_functiondef('public.encender_prueba'::regproc);
  if f not like '%en\_prueba%' then
    n := replace(f, 'and (not especial or (tiene_plan(p_dueno)',
      'and not (coalesce(pagina->>''tipo'', '''') in (''festivo'', ''fiesta'') and en_prueba(p_dueno))
    and (not especial or (tiene_plan(p_dueno)');
    if n = f then raise exception 'encender_prueba cambio'; end if;
    execute n;
  end if;
  -- El correo de los 7 días no ofrece días gratis a quien solo tiene QR de Festivos o Fiestas.
  f := pg_get_functiondef('public.correos_datos'::regproc);
  if f not like '%festivo%' then
    n := replace(f, 'k.prueba_desde is null and k.vigente_desde is null)',
      'k.prueba_desde is null and k.vigente_desde is null
    and (not exists (select 1 from qrs q where q.dueno = c.dueno)
      or exists (select 1 from qrs q where q.dueno = c.dueno and coalesce(q.pagina->>''tipo'', '''') not in (''festivo'', ''fiesta''))))');
    if n = f then raise exception 'correos_datos cambio'; end if;
    execute n;
  end if;
end $do$;
commit;
select 'Prueba sin cambios instalada ✅' as resultado;
