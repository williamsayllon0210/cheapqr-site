begin;
-- =============================================================================
-- CheapQR — correo "resenas": avisa a los clientes con plan de que pueden añadir su enlace de reseñas de Google.
-- Lleva un botón directo a cada QR de negocio encendido que todavía no lo tiene. Sale una sola vez por cuenta
-- y nunca a quien se dio de baja. Necesita 18 y tener publicada antes la función "correos".
-- OJO: al ejecutarlo quedan anotados los clientes de hoy y el correo sale en los 10 minutos siguientes.
-- =============================================================================
alter table public.correo_lista drop constraint correo_lista_tipo_check;
alter table public.correo_lista add constraint correo_lista_tipo_check check (tipo in ('empezada', 'sin_empezar', 'novedad', 'resenas'));
alter table public.correos drop constraint correos_tipo_check;
alter table public.correos add constraint correos_tipo_check check (tipo in
  ('bienvenida', 'enciende', 'prueba_fin', 'prueba_vencio', 'recupera', 'gracias', 'empezada', 'sin_empezar', 'novedad', 'cobro_pronto',
   'gracias_normal', 'gracias_plus', 'gracias_cobro', 'gracias_festivo', 'gracias_fiesta', 'siete_planes', 'siete_business', 'resenas'));

-- Los QR de negocio encendidos de esa cuenta que aún no tienen enlace de reseñas. Solo con un plan al día.
create or replace function public.qrs_sin_resenas(p_dueno uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'nombre', q.pagina->>'nombre') order by q.creado), '[]'::jsonb)
  from qrs q where q.dueno = p_dueno and q.estado = 'activo' and not q.especial and coalesce(q.pagina->>'clase', '') <> 'link'
    and coalesce(trim(q.pagina->'contacto'->>'resenas'), '') = '' and tiene_plan(p_dueno)
$$;
create or replace function public.correos_qrs(p_id bigint) returns jsonb
language sql stable security definer set search_path = public as $$
  select qrs_sin_resenas(c.dueno) from correos c where c.id = p_id
$$;
revoke all on function public.qrs_sin_resenas(uuid), public.correos_qrs(bigint) from public, anon, authenticated;
grant execute on function public.correos_qrs(bigint) to service_role;

do $do$
declare f text; n text;
begin
  f := pg_get_functiondef('public.correos_pendientes'::regproc);
  if f not like '%qrs\_sin\_resenas%' then
    n := replace(f, $a$(l.tipo = 'novedad' or ($a$, $b$(l.tipo = 'novedad' or (l.tipo = 'resenas' and qrs_sin_resenas(x.id) <> '[]'::jsonb) or (l.tipo <> 'resenas' and $b$);
    if n = f then raise exception 'correos_pendientes cambio'; end if;
    execute n;
  end if;
end $do$;

insert into correo_lista (dueno, tipo, idioma)
  select u.id, 'resenas', case when u.raw_user_meta_data->>'idioma' in ('es', 'en') then u.raw_user_meta_data->>'idioma'
    else coalesce((select q.pagina->>'idioma' from qrs q where q.dueno = u.id and q.estado = 'activo' and not q.especial
      and q.pagina->>'idioma' in ('es', 'en') order by q.creado limit 1), 'en') end
  from auth.users u where qrs_sin_resenas(u.id) <> '[]'::jsonb
  on conflict do nothing;

select count(*) || ' clientes anotados ✅' as resultado from correo_lista where tipo = 'resenas';
commit;
