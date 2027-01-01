-- =============================================================================
-- CheapQR — órdenes que no se quedan guardadas y fotos de los invitados.
-- · El detalle de cada pedido (mesa, platos, nota) se borra cuando el restaurante cierra el día, o solo a los 7 días.
-- · Las fotos de invitados van a un cubo privado: solo las ve, descarga y borra quien creó la invitación.
-- Necesita 25. Se puede ejecutar más de una vez.
-- =============================================================================

-- El dueño cierra el día: se vacía el detalle. Queda la fila con importe y fecha para que un aviso repetido de Stripe no la cree otra vez.
create or replace function public.pedidos_cerrar(p_qr text, p_desde timestamptz, p_hasta timestamptz) returns integer
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not exists (select 1 from qrs where id = p_qr and dueno = auth.uid()) then raise exception 'no_encontrado'; end if;
  update cobros set detalle = '', concepto = '', nota = '', listo = coalesce(listo, now())
    where qr = p_qr and dueno = auth.uid() and detalle <> '' and fecha >= p_desde and fecha < p_hasta
      and (listo is not null or devuelto >= monto + propina);
  get diagnostics n = row_count; return n;
end $$;
revoke all on function public.pedidos_cerrar(text, timestamptz, timestamptz) from public, anon;
grant execute on function public.pedidos_cerrar(text, timestamptz, timestamptz) to authenticated;

select cron.schedule('cheapqr-pedidos', '43 9 * * *', $$
  update public.cobros set detalle = '', concepto = '', nota = '', listo = coalesce(listo, now())
  where detalle <> '' and fecha < now() - interval '7 days'$$);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('invitados', 'invitados', false, 3145728, array['image/jpeg'])
  on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "ver fotos de mis invitados" on storage.objects;
create policy "ver fotos de mis invitados" on storage.objects for select to authenticated
  using (bucket_id = 'invitados' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "borrar fotos de mis invitados" on storage.objects;
create policy "borrar fotos de mis invitados" on storage.objects for delete to authenticated
  using (bucket_id = 'invitados' and (storage.foldername(name))[1] = auth.uid()::text);

-- ¿Puede entrar otra foto en este álbum? Lo pregunta solo el servidor (función "album").
create or replace function public.album_permiso(p_qr text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare q qrs%rowtype; n int; r int;
begin
  select * into q from qrs where id = p_qr;
  if not found or not qr_vivo(q) or q.pagina->>'tipo' is distinct from 'fiesta' or q.pagina->>'album' is distinct from 'true' then
    return jsonb_build_object('error', 'cerrado');
  end if;
  select count(*), count(*) filter (where o.created_at > now() - interval '1 minute') into n, r
    from storage.objects o where o.bucket_id = 'invitados' and o.name like q.dueno::text || '/' || q.id || '/%';
  if n >= 300 then return jsonb_build_object('error', 'lleno'); end if;
  if r >= 90 then return jsonb_build_object('error', 'ritmo'); end if;
  return jsonb_build_object('carpeta', q.dueno::text || '/' || q.id);
end $$;
revoke all on function public.album_permiso(text) from public, anon, authenticated;
grant execute on function public.album_permiso(text) to service_role;
