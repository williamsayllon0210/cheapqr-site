-- =============================================================================
-- CheapQR — QR de Menú: pedidos pagados desde el celular, con mesa y lista para la cocina.
-- El menú usa un lugar del plan como los de negocio (clase "menu"). Cobra solo si tiene "pedidos" encendido.
-- Necesita 12 y 19. Solo añade: no cambia ni borra datos. Se puede ejecutar más de una vez.
-- =============================================================================
alter table public.cobros add column if not exists detalle text not null default '';
alter table public.cobros add column if not exists impuesto int not null default 0;
alter table public.cobros add column if not exists listo timestamptz;

create or replace function public.cobro_datos(p_qr text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('dueno', q.dueno, 'pagina', q.pagina, 'cuenta', c.cuenta)
  from qrs q join cuentas_cobro c on c.dueno = q.dueno
  where q.id = p_qr and c.lista and qr_vivo(q)
    and (q.pagina->>'tipo' = 'cobro' or (q.pagina->>'clase' = 'menu' and q.pagina->>'pedidos' = 'true'))
$$;

create or replace function public.ver_qr(p_id text, p_contar boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare q qrs%rowtype; es_dueno boolean; vivo boolean; c cuentas%rowtype; plus boolean;
begin
  select * into q from qrs where id = p_id;
  if not found then return jsonb_build_object('error', 'no_existe'); end if;
  select * into c from cuentas where dueno = q.dueno;
  es_dueno := auth.uid() is not null and auth.uid() = q.dueno;
  vivo := qr_vivo(q);
  plus := not q.especial and coalesce(c.plan = 'plus' and c.vigente_hasta > now(), false);
  if not vivo and not es_dueno then return jsonb_build_object('error', 'inactivo'); end if;
  if p_contar and vivo and not es_dueno then
    update qrs set escaneos = escaneos + 1 where id = p_id;
    insert into escaneos_dia (qr, dia, n) values (p_id, (now() at time zone 'utc')::date, 1)
      on conflict (qr, dia) do update set n = escaneos_dia.n + 1;
  end if;
  return jsonb_build_object('id', q.id, 'estado', case when vivo then 'activo' else 'borrador' end,
    'pagina', q.pagina, 'es_dueno', es_dueno, 'plus', plus)
    || case when q.pagina->>'tipo' = 'cobro' or q.pagina->>'clase' = 'menu'
      then jsonb_build_object('cobra', exists (select 1 from cuentas_cobro x where x.dueno = q.dueno and x.lista)) else '{}'::jsonb end;
end $$;

-- La cocina marca un pedido como entregado (o lo deshace). Solo el dueño, y solo esa marca.
create or replace function public.pedido_listo(p_id bigint, p_listo boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  update cobros set listo = case when p_listo then now() end where id = p_id and dueno = auth.uid();
  if not found then raise exception 'no_encontrado'; end if;
end $$;
revoke all on function public.pedido_listo(bigint, boolean) from public, anon;
grant execute on function public.pedido_listo(bigint, boolean) to authenticated;
revoke all on function public.cobro_datos(text) from public, anon, authenticated;
grant execute on function public.cobro_datos(text) to service_role;

select 'QR de Menú instalado ✅' as resultado;
