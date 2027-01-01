// CheapQR — borra los QR de Festivos y Fiestas cuyo último pago fue hace 3 meses o más.
// La llama la base de datos una vez al día; la base decide cuáles (especiales_por_borrar).
import { admin, json, stripe } from "../_shared/comun.ts";

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "metodo" }, 405);
  const ok = await admin.rpc("correos_clave_ok", { p_clave: req.headers.get("x-correos-clave") ?? "" });
  if (ok.error || !ok.data) return json({ error: "permiso" }, 401);
  const l = await admin.rpc("especiales_por_borrar", { p_max: 50 });
  if (l.error) return json({ error: "servidor" }, 500);
  let borrados = 0, fallos = 0;
  for (const q of l.data as { id: string; dueno: string; sub: string | null }[]) {
    try {
      // Nunca queda una suscripción intentando cobrar un QR que ya no existe.
      if (q.sub) await stripe.subscriptions.cancel(q.sub);
      const carpeta = `${q.dueno}/${q.id}`;
      for (const cubo of ["fotos", "voces", "invitados"]) {
        const f = await admin.storage.from(cubo).list(carpeta, { limit: 1000 });
        if (f.error) throw f.error;
        if (f.data.length) {
          const r = await admin.storage.from(cubo).remove(f.data.map((x) => `${carpeta}/${x.name}`));
          if (r.error) throw r.error;
        }
      }
      const b = await admin.rpc("borrar_especial", { p_id: q.id });
      if (b.error) throw b.error;
      if (b.data) borrados++;
    } catch (e) {
      fallos++; console.error("limpieza", q.id, e); // se reintenta mañana
    }
  }
  return json({ ok: true, borrados, fallos });
});
