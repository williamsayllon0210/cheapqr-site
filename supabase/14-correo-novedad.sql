begin;
-- CheapQR — correo "novedad" (QR nuevos). Usa correo_lista (13-correos-lista.sql) y también puede ir
-- a quien ya pagó. Sale una sola vez por cuenta y nunca a quien se dio de baja.
alter table public.correo_lista drop constraint correo_lista_tipo_check;
alter table public.correo_lista add constraint correo_lista_tipo_check check (tipo in ('empezada', 'sin_empezar', 'novedad'));
alter table public.correos drop constraint correos_tipo_check;
alter table public.correos add constraint correos_tipo_check check (tipo in
  ('bienvenida', 'enciende', 'prueba_fin', 'prueba_vencio', 'recupera', 'gracias', 'empezada', 'sin_empezar', 'novedad'));
do $do$
declare f text; n text;
begin
  f := pg_get_functiondef('public.correos_pendientes'::regproc);
  if f not like '%novedad%' then
    n := replace(f, $a$where x.promo and x.prueba_desde is null and x.vigente_desde is null$a$,
      $b$where x.promo and (l.tipo = 'novedad' or (x.prueba_desde is null and x.vigente_desde is null))$b$);
    if n = f then raise exception 'correos_pendientes cambio'; end if;
    execute n;
  end if;
  f := pg_get_functiondef('public.correos_tomar'::regproc);
  if f not like '%novedad%' then
    n := replace(f, $a$u.email::text, u.raw_user_meta_data->>'nombre',$a$,
      $b$u.email::text, case when t.tipo = 'novedad' then split_part(trim(u.raw_user_meta_data->>'nombre'), ' ', 1) else u.raw_user_meta_data->>'nombre' end,$b$);
    if n = f then raise exception 'correos_tomar cambio'; end if;
    execute n;
  end if;
end $do$;
commit;
