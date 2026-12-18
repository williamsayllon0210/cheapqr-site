-- =============================================================================
-- CheapQR — cierra el cobro "de demostración" de la primera versión.
-- Pega TODO en Supabase → SQL Editor → New query → Run. Se puede repetir sin problema.
-- =============================================================================

-- La activación "gratis" de la primera versión ya no debe existir con cobros reales.
drop function if exists public.checkout_demo(text);

-- Por si quedó algún QR encendido de más con ese método, se ajusta cada cuenta a lo que pagó.
do $$
declare d uuid;
begin
  for d in select distinct dueno from public.qrs where estado = 'activo' loop
    perform public.ajustar_activos(d);
  end loop;
end $$;

select 'Revisión aplicada correctamente ✅' as resultado;
