// CheapQR — un invitado sube una foto desde la invitación, sin cuenta. El álbum es privado: solo lo abre quien creó el QR.
// La foto llega ya reducida a JPEG por su celular, sin la ubicación ni otros datos del original.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import { claveServidor } from "../_shared/clave.ts";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, claveServidor(), { auth: { persistSession: false } });
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const MAX = 3 * 1024 * 1024;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "metodo" }, 405);
  if (Number(req.headers.get("content-length") ?? 0) > MAX + 10000) return json({ error: "grande" }, 413);
  try {
    const f = await req.formData().catch(() => null), qr = String(f?.get("qr") ?? ""), foto = f?.get("foto");
    if (!/^[a-z0-9]{4,16}$/.test(qr) || !(foto instanceof File)) return json({ error: "foto" }, 400);
    if (foto.size > MAX) return json({ error: "grande" }, 413);
    const b = new Uint8Array(await foto.arrayBuffer());
    if (b.length < 100 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return json({ error: "foto" }, 400);
    const p = await admin.rpc("album_permiso", { p_qr: qr });
    if (p.error) throw new Error(p.error.message);
    if (p.data.error) return json({ error: p.data.error }, p.data.error === "ritmo" ? 429 : 409);
    const nombre = Array.from(crypto.getRandomValues(new Uint8Array(10)), (x) => x.toString(16).padStart(2, "0")).join("");
    const s = await admin.storage.from("invitados").upload(`${p.data.carpeta}/${nombre}.jpg`, b, { contentType: "image/jpeg", cacheControl: "3600", upsert: false });
    if (s.error) throw new Error(s.error.message);
    return json({ ok: true });
  } catch (e) {
    console.error("album", e);
    return json({ error: "servidor" }, 500);
  }
});
