// CheapQR — envía los correos automáticos y atiende las bajas.
// La base de datos decide a quién le toca qué (correos_tomar) y llama aquí cada 10 minutos.
// La clave de Resend vive SOLO aquí, como secreto de Supabase (RESEND_API_KEY).
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import { claveServidor } from "../_shared/clave.ts";
import { armar, type Idioma, type Plan, PROMO, SITIO, SOPORTE, type Tipo, TIPOS } from "./plantillas.ts";
/** Las imágenes de algunos correos están en la web (img/correo) y se adjuntan al enviar. */
async function foto(n: string): Promise<string> {
  const r = await fetch(`${SITIO}img/correo/${n}.jpg`);
  if (!r.ok) throw new Error(`foto ${n}: ${r.status}`);
  let t = "";
  for (const b of new Uint8Array(await r.arrayBuffer())) t += String.fromCharCode(b);
  return btoa(t);
}

const URL_BASE = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(URL_BASE, claveServidor(), { auth: { persistSession: false } });
const RESEND = Deno.env.get("RESEND_API_KEY") ?? "";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, apikey, authorization", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Fila = { id: number; tipo: Tipo; email: string; nombre: string | null; idioma: Idioma; token: string; direccion: string | null; plan?: Plan | null };

async function enviar(f: Fila, llave: string, marca = "") {
  const baja = `${SITIO}baja.html?t=${f.token}&l=${f.idioma}`;
  const c = armar(f.tipo, f.idioma, { nombre: f.nombre, baja, direccion: f.direccion, plan: f.plan });
  const headers = PROMO.includes(f.tipo)
    ? { "List-Unsubscribe": `<${URL_BASE}/functions/v1/correos?t=${f.token}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }
    : undefined;
  const fotos = await Promise.all(c.fotos.map(async (n) => ({ filename: `${n}.jpg`, content: await foto(n), content_type: "image/jpeg", content_id: n })));
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    // Con la misma llave, Resend no envía dos veces aunque se repita el intento.
    headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json", "Idempotency-Key": llave },
    body: JSON.stringify({ from: `CheapQR <${SOPORTE}>`, to: [f.email], reply_to: SOPORTE, subject: marca + c.asunto, html: c.html, text: c.texto, headers,
      attachments: fotos.length ? fotos : undefined }),
  });
  if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 300)}`);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "metodo" }, 405);
  try {
    // Baja: desde baja.html o desde el botón "cancelar suscripción" del programa de correo.
    const t = new URL(req.url).searchParams.get("t");
    if (t !== null) {
      if (!UUID.test(t)) return json({ error: "enlace" }, 400);
      const b = await admin.rpc("correos_baja", { p_token: t });
      if (b.error) throw b.error;
      return b.data ? json({ ok: true }) : json({ error: "enlace" }, 404);
    }

    const ok = await admin.rpc("correos_clave_ok", { p_clave: req.headers.get("x-correos-clave") ?? "" });
    if (ok.error) throw ok.error;
    if (!ok.data) return json({ error: "permiso" }, 401);
    if (!RESEND) return json({ error: "falta_resend" }, 503);
    const d = await req.json().catch(() => ({}));

    // Muestras: manda todos los correos en los 2 idiomas a una sola dirección. No toca a ningún cliente.
    if (typeof d.muestras === "string") {
      // Con "tipo" manda solo esa muestra, en un idioma.
      if (TIPOS.includes(d.tipo)) {
        await enviar({ id: 0, tipo: d.tipo, email: d.muestras, nombre: d.nombre ?? null, idioma: d.idioma === "en" ? "en" : "es", token: crypto.randomUUID(), direccion: d.direccion ?? null }, crypto.randomUUID(), "[Muestra] ");
        return json({ ok: true, muestras: 1 });
      }
      let n = 0;
      for (const idioma of ["es", "en"] as Idioma[]) for (const tipo of TIPOS) {
        await enviar({ id: 0, tipo, email: d.muestras, nombre: null, idioma, token: crypto.randomUUID(), direccion: d.direccion ?? null }, crypto.randomUUID(), idioma === "es" ? "[Muestra] " : "[Sample] ");
        n++; await espera(600);
      }
      return json({ ok: true, muestras: n });
    }

    const { data, error } = await admin.rpc("correos_tomar", { p_max: 20 });
    if (error) throw error;
    let enviados = 0, fallos = 0;
    for (const f of (data ?? []) as Fila[]) {
      let fallo: string | null = null;
      try {
        // Precio, periodo y fecha de su plan, para decir justo lo que contrató.
        if (/^(gracias_(normal|plus)|cobro_pronto|siete_planes)$/.test(f.tipo)) {
          const p = await admin.rpc("correos_datos", { p_id: f.id });
          if (p.error) console.error("datos", f.id, p.error.message); else f.plan = p.data as Plan | null;
        }
        await enviar(f, `cheapqr-correo-${f.id}`); enviados++;
      }
      catch (e) { fallo = String((e as Error).message ?? e); fallos++; console.error("correo", f.id, f.tipo, fallo); }
      const m = await admin.rpc("correos_marcar", { p_id: f.id, p_error: fallo });
      if (m.error) console.error("marcar", f.id, m.error.message);
      await espera(600);
    }
    return json({ ok: true, enviados, fallos });
  } catch (e) {
    console.error(e);
    return json({ error: "servidor" }, 500);
  }
});
