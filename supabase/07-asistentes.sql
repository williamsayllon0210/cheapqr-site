-- =============================================================================
-- CheapQR — invitados que confirman asistencia (QR de Fiestas).
-- Solo añade cosas nuevas: no toca los QR, los planes ni los pagos.
-- Se puede ejecutar más de una vez sin romper nada.
-- =============================================================================

create table if not exists public.asistentes (
  id        bigserial primary key,
  qr        text not null references public.qrs(id) on delete cascade,
  clave     uuid not null,                       -- la guarda el celular del invitado para cambiar su respuesta
  nombre    text not null check (char_length(nombre) between 1 and 80),
  personas  integer not null default 1 check (personas between 0 and 20),
  asiste    boolean not null,
  creado    timestamptz not null default now(),
  editado   timestamptz not null default now(),
  unique (qr, clave)
);

-- El dueño de la fiesta ve y borra solo a sus invitados. Nadie más puede leer la lista.
alter table public.asistentes enable row level security;
drop policy if exists "ver mis invitados" on public.asistentes;
create policy "ver mis invitados" on public.asistentes for select to authenticated
  using (exists (select 1 from public.qrs q where q.id = qr and q.dueno = auth.uid()));
drop policy if exists "borrar mis invitados" on public.asistentes;
create policy "borrar mis invitados" on public.asistentes for delete to authenticated
  using (exists (select 1 from public.qrs q where q.id = qr and q.dueno = auth.uid()));
revoke all on public.asistentes from anon, authenticated;
grant select, delete on public.asistentes to authenticated;

-- Un invitado confirma (o cambia su respuesta) desde la invitación, sin cuenta.
create or replace function public.confirmar_asistencia(p_qr text, p_clave uuid, p_nombre text, p_personas integer, p_asiste boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare q qrs%rowtype; v_nombre text; v_personas int;
begin
  select * into q from qrs where id = p_qr;
  if not found or q.estado <> 'activo' or capacidad(q.dueno) <= 0
    or q.pagina->>'tipo' is distinct from 'fiesta' or q.pagina->>'confirmar' is distinct from 'true' then
    raise exception 'inactivo';
  end if;
  v_nombre := left(trim(regexp_replace(coalesce(p_nombre, ''), '[[:cntrl:][:space:]]+', ' ', 'g')), 80);
  if v_nombre = '' or p_clave is null or p_asiste is null then raise exception 'falta_nombre'; end if;
  v_personas := case when p_asiste then greatest(1, least(20, coalesce(p_personas, 1))) else 0 end;

  update asistentes set nombre = v_nombre, personas = v_personas, asiste = p_asiste, editado = now()
    where qr = p_qr and clave = p_clave;
  if not found then
    -- Freno contra abusos: 1000 respuestas por fiesta y 60 nuevas por minuto.
    if (select count(*) from asistentes where qr = p_qr) >= 1000
      or (select count(*) from asistentes where qr = p_qr and creado > now() - interval '1 minute') >= 60 then
      raise exception 'demasiadas';
    end if;
    insert into asistentes (qr, clave, nombre, personas, asiste) values (p_qr, p_clave, v_nombre, v_personas, p_asiste)
      on conflict (qr, clave) do update set nombre = excluded.nombre, personas = excluded.personas, asiste = excluded.asiste, editado = now();
  end if;
  return jsonb_build_object('ok', true, 'nombre', v_nombre, 'personas', v_personas, 'asiste', p_asiste);
end $$;

revoke all on function public.confirmar_asistencia(text, uuid, text, integer, boolean) from public;
grant execute on function public.confirmar_asistencia(text, uuid, text, integer, boolean) to anon, authenticated;

select 'Confirmación de asistencia instalada ✅' as resultado;
