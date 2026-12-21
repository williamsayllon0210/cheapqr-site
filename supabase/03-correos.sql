-- CheapQR correos: idioma + idempotencia (aditivo, reversible)
-- Ya aplicado en el proyecto xehofllfzrzjzanbpjss el 2026-12-20.
alter table public.cuentas add column if not exists idioma text;

do $$ begin
  if not exists (select 1 from pg_constraint where conname='cuentas_idioma_check') then
    alter table public.cuentas add constraint cuentas_idioma_check
      check (idioma is null or idioma in ('es','en'));
  end if;
end $$;

create table if not exists public.correos_enviados (
  id uuid primary key default gen_random_uuid(),
  dueno uuid,
  tipo text not null check (tipo in ('bienvenida','gracias','reenganche','prueba')),
  referencia text not null,
  correo text,
  idioma text,
  estado text not null default 'enviando'
    check (estado in ('enviando','enviado','error','omitido')),
  resend_id text,
  error text,
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now(),
  unique (tipo, referencia)
);

alter table public.correos_enviados enable row level security;
revoke all on public.correos_enviados from anon, authenticated;
grant select, insert, update on public.correos_enviados to service_role;
grant select, update on public.cuentas to service_role;
grant select on public.pagos to service_role;
