// Clave del servidor (la nueva, "sb_secret_…"). Supabase la entrega en SUPABASE_SECRET_KEYS.
// No se usa SUPABASE_SERVICE_ROLE_KEY: es la clave antigua y queda desactivada.
export function claveServidor(): string {
  const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}")["default"];
  if (typeof k !== "string" || !k.startsWith("sb_secret_")) throw new Error("falta la clave nueva del servidor");
  return k;
}
