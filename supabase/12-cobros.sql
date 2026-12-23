-- =============================================================================
-- CheapQR — QR para cobrar: pagos y propinas directo a la cuenta de Stripe de cada negocio.
-- Se paga como Festivos y Fiestas ($9 al mes por QR). CheapQR nunca recibe el dinero.
-- Necesita 08 y 09. Se puede ejecutar más de una vez sin romper nada.
-- =============================================================================

-- La cuenta de Stripe de cada negocio (una por usuario). La escribe solo el servidor.
create table if not exists public.cuentas_cobro (
  dueno uuid primary key references auth.users(id) on delete cascade,
  cuenta text not null unique, pais text not null,
  detalles boolean not null default false,   -- ya rellenó sus datos en Stripe
  lista boolean not null default false,      -- Stripe ya le deja cobrar
  editado timestamptz not null default now());
alter table public.cuentas_cobro enable row level security;
drop policy if exists "ver la mía" on public.cuentas_cobro;
create policy "ver la mía" on public.cuentas_cobro for select to authenticated using (dueno = auth.uid());

-- Lo que han pagado los clientes de cada negocio. Importes en céntimos.
create table if not exists public.cobros (
  id bigint generated always as identity primary key,
  qr text not null references public.qrs(id) on delete cascade,
  dueno uuid not null references auth.users(id) on delete cascade,
  sesion text not null unique, intento text,
  monto int not null check (monto >= 0), propina int not null check (propina >= 0), devuelto int not null default 0,
  moneda text not null, concepto text not null default '', nota text not null default '',
  fecha timestamptz not null default now());
create index if not exists cobros_qr_idx on public.cobros (qr, fecha desc);
create index if not exists cobros_intento_idx on public.cobros (intento);
alter table public.cobros enable row level security;
drop policy if exists "ver los míos" on public.cobros;
create policy "ver los míos" on public.cobros for select to authenticated using (dueno = auth.uid());

revoke all on public.cuentas_cobro, public.cobros from anon, authenticated;
grant select on public.cuentas_cobro, public.cobros to authenticated;
grant select, insert, update, delete on public.cuentas_cobro, public.cobros to service_role;

-- Freno: como mucho 40 páginas de pago por minuto y por QR.
create table if not exists public.cobro_ritmo (qr text not null references public.qrs(id) on delete cascade, minuto timestamptz not null, n int not null default 1, primary key (qr, minuto));
alter table public.cobro_ritmo enable row level security;
revoke all on public.cobro_ritmo from anon, authenticated;
create or replace function public.cobro_freno(p_qr text) returns boolean
language plpgsql security definer set search_path = public as $$
declare v int;
begin
  delete from cobro_ritmo where qr = p_qr and minuto < now() - interval '10 minutes';
  insert into cobro_ritmo (qr, minuto) values (p_qr, date_trunc('minute', now()))
    on conflict (qr, minuto) do update set n = cobro_ritmo.n + 1 returning n into v;
  return v <= 40;
end $$;

-- Todo lo que necesita el servidor para cobrar con un QR. Vacío si el QR no puede cobrar ahora.
create or replace function public.cobro_datos(p_qr text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('dueno', q.dueno, 'pagina', q.pagina, 'cuenta', c.cuenta)
  from qrs q join cuentas_cobro c on c.dueno = q.dueno
  where q.id = p_qr and q.pagina->>'tipo' = 'cobro' and c.lista and qr_vivo(q)
$$;

-- El tipo "cobro" también se paga aparte y no se puede cambiar después.
create or replace function public.fijar_especial() returns trigger
language plpgsql set search_path = public as $$
declare v boolean := coalesce(new.pagina->>'tipo', '') in ('festivo', 'fiesta', 'cobro');
begin
  if tg_op = 'UPDATE' and v is distinct from old.especial
    and (old.estado = 'activo' or old.esp_hasta is not null or old.esp_sub is not null) then
    raise exception 'tipo_fijo';
  end if;
  new.especial := v;
  return new;
end $$;

-- Igual que en 08, y además dice si el negocio ya puede cobrar.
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
    || case when q.pagina->>'tipo' = 'cobro'
      then jsonb_build_object('cobra', exists (select 1 from cuentas_cobro x where x.dueno = q.dueno and x.lista)) else '{}'::jsonb end;
end $$;

revoke all on function public.cobro_freno(text), public.cobro_datos(text) from public, anon, authenticated;
grant execute on function public.cobro_freno(text), public.cobro_datos(text) to service_role;

select 'QR para cobrar instalado ✅' as resultado;
