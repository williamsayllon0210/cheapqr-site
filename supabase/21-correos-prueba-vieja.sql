begin;
-- =============================================================================
-- CheapQR — los 3 correos de la prueba SIN tarjeta (prueba_fin, prueba_vencio y recupera)
-- se apagan solos al terminar el 3 de enero de 2027 (hora de California).
-- Esa prueba ya no se puede empezar desde 16; la última que quedaba recibe su último aviso ese día.
-- Los demás correos no cambian. Necesita 20. Se puede repetir.
-- =============================================================================
do $do$
declare f text; n text; t text;
begin
  f := pg_get_functiondef('public.correos_pendientes'::regproc);
  if f not like '%2027-01-04%' then
    n := f;
    foreach t in array array['prueba_fin', 'prueba_vencio', 'recupera'] loop
      if (length(n) - length(replace(n, format('select id, %L from x where promo and', t), ''))) = 0 then raise exception 'correos_pendientes cambio: %', t; end if;
      n := replace(n, format('select id, %L from x where promo and', t),
        format('select id, %L from x where now() < ''2027-01-04 08:00+00'' and promo and', t));
    end loop;
    execute n;
  end if;
end $do$;
commit;
select (length(d) - length(replace(d, '2027-01-04', ''))) / 10 as con_fecha, d like '%cobro_pronto%' as aviso_cobro, d like '%novedad%' as novedad
from (select pg_get_functiondef('public.correos_pendientes'::regproc) as d) z;
