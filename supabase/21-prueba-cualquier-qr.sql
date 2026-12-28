begin;
-- =============================================================================
-- CheapQR — comprar un QR es tener un plan, también en Cobrar, Festivos y Fiestas.
-- Al empezar la prueba con tarjeta se enciende el QR elegido, sea del tipo que sea.
-- Necesita 16 y 19. Se puede ejecutar más de una vez.
-- =============================================================================
create or replace function public.encender_prueba(p_dueno uuid, p_qr text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  perform 1 from cuentas where dueno = p_dueno for update;
  if (select count(*) from qrs where dueno = p_dueno and estado = 'activo' and (not especial or en_plan) and id <> p_qr) >= capacidad(p_dueno) then return false; end if;
  update qrs set estado = 'activo', en_plan = especial where id = p_qr and dueno = p_dueno and coalesce(trim(pagina->>'nombre'), '') <> ''
    and (not especial or (tiene_plan(p_dueno) and not coalesce(esp_hasta > now(), false)))
    -- Cobrar necesita la cuenta conectada y, si es de precios fijos, al menos uno.
    and (pagina->>'tipo' is distinct from 'cobro' or (
      exists (select 1 from cuentas_cobro x where x.dueno = p_dueno and x.lista)
      and (pagina->>'modo' is distinct from 'fijo' or jsonb_array_length(coalesce(pagina->'precios', '[]'::jsonb)) > 0)));
  return found;
end $$;
revoke all on function public.encender_prueba(uuid, text) from public, anon, authenticated;
grant execute on function public.encender_prueba(uuid, text) to service_role;
select 'La prueba enciende cualquier QR ✅' as resultado;
commit;
