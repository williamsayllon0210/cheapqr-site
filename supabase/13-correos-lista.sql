begin;
-- CheapQR — correos de una sola vez a una lista de cuentas ("empezada" y "sin_empezar").
-- Se anotan en correo_lista; el cron los envía por el mismo camino que los automáticos,
-- una sola vez por cuenta, y no salen a quien se dio de baja, ya encendió su prueba o ya pagó.
create table if not exists public.correo_lista (
  dueno uuid not null references auth.users(id) on delete cascade,
  tipo text not null check (tipo in ('empezada', 'sin_empezar')),
  idioma text not null check (idioma in ('es', 'en')),
  primary key (dueno, tipo)
);
alter table public.correo_lista enable row level security;
revoke all on public.correo_lista from anon, authenticated;

alter table public.correos drop constraint correos_tipo_check;
alter table public.correos add constraint correos_tipo_check check (tipo in
  ('bienvenida', 'enciende', 'prueba_fin', 'prueba_vencio', 'recupera', 'gracias', 'empezada', 'sin_empezar'));

-- Cambios mínimos sobre las funciones de 06-correos.sql; si el texto no coincide, se cancela todo.
do $do$
declare f text; n text;
begin
  f := pg_get_functiondef('public.correos_pendientes'::regproc);
  if f not like '%correo_lista%' then
    n := replace(f, $a$  select id, 'gracias' from x where$a$, $b$  select x.id, l.tipo from x join correo_lista l on l.dueno = x.id
    where x.promo and x.prueba_desde is null and x.vigente_desde is null
  union all
  select id, 'gracias' from x where$b$);
    if n = f then raise exception 'correos_pendientes cambio'; end if;
    execute n;
  end if;
  f := pg_get_functiondef('public.correos_tomar'::regproc);
  if f not like '%correo_lista%' then
    n := replace(f, $a$    case
      when u.raw_user_meta_data->>'idioma' in$a$, $b$    case
      when exists (select 1 from correo_lista l where l.dueno = t.dueno and l.tipo = t.tipo)
        then (select l.idioma from correo_lista l where l.dueno = t.dueno and l.tipo = t.tipo)
      when u.raw_user_meta_data->>'idioma' in$b$);
    if n = f then raise exception 'correos_tomar cambio'; end if;
    execute n;
  end if;
end $do$;
commit;
