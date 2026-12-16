-- =============================================================================
-- CheapQR — base de datos en Supabase.
-- Pega TODO este archivo en Supabase → SQL Editor → New query → Run.
-- Se puede ejecutar más de una vez sin romper nada.
-- =============================================================================

-- ---------- Tablas ----------
create table if not exists public.qrs (
  id         text primary key,
  dueno      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  estado     text not null default 'borrador' check (estado in ('borrador', 'activo')),
  creado     timestamptz not null default now(),
  editado    timestamptz,
  pagado     timestamptz,
  pago_ref   text,
  pagina     jsonb not null default '{}'::jsonb check (pg_column_size(pagina) < 60000),
  diseno     jsonb not null default '{}'::jsonb check (pg_column_size(diseno) < 2000),
  escaneos   integer not null default 0
);
create index if not exists qrs_dueno_idx on public.qrs (dueno);

create table if not exists public.escaneos_dia (
  qr   text not null references public.qrs(id) on delete cascade,
  dia  date not null,
  n    integer not null default 0,
  primary key (qr, dia)
);

create table if not exists public.pagos (
  id        bigserial primary key,
  dueno     uuid not null references auth.users(id) on delete cascade,
  qr        text,
  monto     numeric(10,2) not null,
  moneda    text not null,
  fecha     timestamptz not null default now(),
  ref       text not null,
  modo      text not null,           -- 'demo' o 'real'
  concepto  text
);
create index if not exists pagos_dueno_idx on public.pagos (dueno);

-- ---------- Seguridad: cada cliente solo ve y toca lo suyo ----------
alter table public.qrs          enable row level security;
alter table public.escaneos_dia enable row level security;
alter table public.pagos        enable row level security;

drop policy if exists "ver mis qrs" on public.qrs;
create policy "ver mis qrs" on public.qrs for select to authenticated using (dueno = auth.uid());
drop policy if exists "editar mis qrs" on public.qrs;
create policy "editar mis qrs" on public.qrs for update to authenticated using (dueno = auth.uid()) with check (dueno = auth.uid());
drop policy if exists "borrar mis qrs" on public.qrs;
create policy "borrar mis qrs" on public.qrs for delete to authenticated using (dueno = auth.uid());

drop policy if exists "ver mis escaneos" on public.escaneos_dia;
create policy "ver mis escaneos" on public.escaneos_dia for select to authenticated
  using (exists (select 1 from public.qrs q where q.id = qr and q.dueno = auth.uid()));

drop policy if exists "ver mis pagos" on public.pagos;
create policy "ver mis pagos" on public.pagos for select to authenticated using (dueno = auth.uid());

-- El cliente solo puede cambiar el CONTENIDO de su QR; nunca el estado, el pago ni los escaneos.
revoke all on public.qrs from anon, authenticated;
grant select, delete on public.qrs to authenticated;
grant update (pagina, diseno, editado) on public.qrs to authenticated;
revoke all on public.escaneos_dia from anon, authenticated;
grant select on public.escaneos_dia to authenticated;
revoke all on public.pagos from anon, authenticated;
grant select on public.pagos to authenticated;

-- ---------- Funciones ----------
-- Crear un QR nuevo (borrador). Máximo 50 por cuenta.
create or replace function public.crear_qr() returns text
language plpgsql security definer set search_path = public as $$
declare
  abc text := 'abcdefghjkmnpqrstuvwxyz23456789';
  nuevo text;
  i int;
begin
  if auth.uid() is null then raise exception 'sesion'; end if;
  if (select count(*) from qrs where dueno = auth.uid()) >= 50 then raise exception 'maximo'; end if;
  loop
    nuevo := '';
    for i in 1..7 loop nuevo := nuevo || substr(abc, 1 + floor(random() * length(abc))::int, 1); end loop;
    exit when not exists (select 1 from qrs where id = nuevo);
  end loop;
  insert into qrs (id, dueno, pagina, diseno) values (
    nuevo, auth.uid(),
    jsonb_build_object('nombre','', 'eslogan','', 'descripcion','', 'color','#5b3df5', 'logo','', 'portada','',
      'contacto', jsonb_build_object('telefono','','whatsapp','','email','','direccion','','horario','','mapa','','web',''),
      'redes', jsonb_build_object('instagram','','facebook','','tiktok','','youtube','','x','','linkedin','','pinterest','','telegram',''),
      'galeria', '[]'::jsonb, 'enlaces', '[]'::jsonb),
    jsonb_build_object('color','#111111','fondo','#ffffff','estilo','redondo','logo',false));
  return nuevo;
end $$;

-- Página pública: cualquiera la puede leer si el QR está activo (el dueño también ve su borrador).
-- p_contar = true suma un escaneo (solo QR activos y si quien mira no es el dueño).
create or replace function public.ver_qr(p_id text, p_contar boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare q qrs%rowtype; es_dueno boolean;
begin
  select * into q from qrs where id = p_id;
  if not found then return jsonb_build_object('error', 'no_existe'); end if;
  es_dueno := auth.uid() is not null and auth.uid() = q.dueno;
  if q.estado <> 'activo' and not es_dueno then return jsonb_build_object('error', 'inactivo'); end if;
  if p_contar and q.estado = 'activo' and not es_dueno then
    update qrs set escaneos = escaneos + 1 where id = p_id;
    insert into escaneos_dia (qr, dia, n) values (p_id, (now() at time zone 'utc')::date, 1)
      on conflict (qr, dia) do update set n = escaneos_dia.n + 1;
  end if;
  return jsonb_build_object('id', q.id, 'estado', q.estado, 'pagina', q.pagina, 'es_dueno', es_dueno);
end $$;

-- MODO DEMO: activa el QR sin cobrar. Al conectar la pasarela de pago real, esta función
-- se elimina y la activación la hace el aviso de la plataforma de pagos.
create or replace function public.checkout_demo(p_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare q qrs%rowtype; r text;
begin
  select * into q from qrs where id = p_id and dueno = auth.uid() for update;
  if not found then raise exception 'no_encontrado'; end if;
  if q.estado = 'activo' then raise exception 'ya_activo'; end if;
  if coalesce(trim(q.pagina->>'nombre'), '') = '' then raise exception 'sin_nombre'; end if;
  r := 'DEMO-' || upper(substr(md5(random()::text), 1, 8));
  update qrs set estado = 'activo', pagado = now(), pago_ref = r where id = p_id;
  insert into pagos (dueno, qr, monto, moneda, ref, modo, concepto)
    values (auth.uid(), p_id, 9, 'USD', r, 'demo', 'QR ' || (q.pagina->>'nombre'));
  return jsonb_build_object('ok', true, 'ref', r);
end $$;

revoke all on function public.crear_qr() from public, anon;
grant execute on function public.crear_qr() to authenticated;
revoke all on function public.checkout_demo(text) from public, anon;
grant execute on function public.checkout_demo(text) to authenticated;
grant execute on function public.ver_qr(text, boolean) to anon, authenticated;

-- ---------- Fotos ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif'];

drop policy if exists "subir mis fotos" on storage.objects;
create policy "subir mis fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "borrar mis fotos" on storage.objects;
create policy "borrar mis fotos" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "listar mis fotos" on storage.objects;
create policy "listar mis fotos" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);

select 'CheapQR instalado correctamente ✅' as resultado;
