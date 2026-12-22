-- CheapQR — Festivos y Fiestas: máximo 5 fotos por QR. Los demás QR siguen con el límite de su plan (12 o 30).
create or replace function public.limite_fotos() returns trigger
language plpgsql security definer set search_path = public as $$
declare maxf int;
begin
  if new.especial then
    maxf := 5;
  else
    select tarifa(plan, coalesce(periodo, 'mes'), 'fotos')::int into maxf from cuentas where dueno = new.dueno;
  end if;
  if jsonb_array_length(coalesce(new.pagina->'galeria', '[]'::jsonb)) > coalesce(maxf, 12) then raise exception 'galeria_max'; end if;
  return new;
end $$;
