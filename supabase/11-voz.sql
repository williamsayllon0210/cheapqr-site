-- =============================================================================
-- CheapQR — lectura en voz alta de la carta (Festivos y Fiestas): carpeta "voces" (solo MP3, 3 MB) y tope de uso
-- Cada persona solo puede subir, ver en lista y borrar dentro de su propia carpeta.
-- Se puede ejecutar más de una vez. Necesita instalar.sql y 08.
-- =============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('voces', 'voces', true, 3145728, array['audio/mpeg'])
on conflict (id) do update set public = true, file_size_limit = 3145728, allowed_mime_types = array['audio/mpeg'];

drop policy if exists "subir mis voces" on storage.objects;
create policy "subir mis voces" on storage.objects for insert to authenticated
  with check (bucket_id = 'voces' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "borrar mis voces" on storage.objects;
create policy "borrar mis voces" on storage.objects for delete to authenticated
  using (bucket_id = 'voces' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "listar mis voces" on storage.objects;
create policy "listar mis voces" on storage.objects for select to authenticated
  using (bucket_id = 'voces' and (storage.foldername(name))[1] = auth.uid()::text);

-- Cada lectura cuesta dinero: se apuntan para poner un tope. Solo las usa la función "leer-carta".
create table if not exists public.lecturas (
  id bigint generated always as identity primary key,
  dueno uuid not null references auth.users(id) on delete cascade,
  qr text not null,
  creada timestamptz not null default now()
);
create index if not exists lecturas_dueno on public.lecturas (dueno, creada);
create index if not exists lecturas_creada on public.lecturas (creada);
alter table public.lecturas enable row level security;
revoke all on public.lecturas from public, anon, authenticated;

-- Topes: 20 al día por persona; 12 en total mientras no haya pagado ningún QR de estos; 1000 al día entre todos.
create or replace function public.apuntar_lectura(p_qr text) returns bigint
language plpgsql security definer set search_path = public as $$
declare d uuid; n bigint;
begin
  select dueno into d from qrs where id = p_qr and especial;
  if d is null then raise exception 'no_encontrado'; end if;
  perform pg_advisory_xact_lock(hashtext('lecturas'));
  if (select count(*) from lecturas where dueno = d and creada > now() - interval '1 day') >= 20
    or (select count(*) from lecturas where creada > now() - interval '1 day') >= 1000 then raise exception 'lectura_max'; end if;
  if not exists (select 1 from qrs where dueno = d and especial and esp_ultimo_pago is not null)
    and (select count(*) from lecturas where dueno = d) >= 12 then raise exception 'lectura_pago'; end if;
  insert into lecturas (dueno, qr) values (d, p_qr) returning id into n;
  return n;
end $$;
create or replace function public.quitar_lectura(p_id bigint) returns void
language sql security definer set search_path = public as $$ delete from lecturas where id = p_id $$;
revoke all on function public.apuntar_lectura(text), public.quitar_lectura(bigint) from public, anon, authenticated;
grant execute on function public.apuntar_lectura(text), public.quitar_lectura(bigint) to service_role;

select 'Lectura de la carta instalada ✅' as resultado;
