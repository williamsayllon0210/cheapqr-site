begin;
-- =============================================================================
-- CheapQR — un QR extra eliminado a mitad de periodo ya estaba pagado: su lugar se conserva hasta que termine.
-- Mientras tanto se puede encender otro QR en él sin pagar otra vez; solo vuelve a sumarse en el próximo cobro.
-- extras_pagados: cuántos extras se pagaron en el periodo que termina en pagados_hasta. Los escribe el servidor de cobros.
-- Necesita 19. Se puede ejecutar más de una vez.
-- =============================================================================
alter table public.cuentas add column if not exists extras_pagados int not null default 0;
alter table public.cuentas add column if not exists pagados_hasta timestamptz;
do $do$
declare f text; n text;
begin
  f := pg_get_functiondef('public.mi_cuenta'::regproc);
  if f not like '%extras\_libres%' then
    n := replace(f, '''extras'', c.extras,', '''extras'', c.extras,
    ''extras_libres'', case when c.pagados_hasta > now() and c.vigente_hasta > now() then greatest(c.extras_pagados - c.extras, 0) else 0 end,
    ''libres_hasta'', c.pagados_hasta,');
    if n = f then raise exception 'mi_cuenta cambio'; end if;
    execute n;
  end if;
end $do$;
commit;
select 'Lugar pagado instalado ✅' as resultado;
