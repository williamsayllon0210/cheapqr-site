// Correos de CheapQR con Resend: bienvenida, gracias por pagar y reenganche
// al terminar la prueba gratis. No toca registro ni pago: lo llaman webhooks
// de base de datos (cuentas/pagos) y el cron de vencimiento. Si algo falla,
// responde 200 y deja el error en correos_enviados para no tumbar nada.
// Interruptor: secreto CORREOS_ACTIVOS="true". Idempotencia: unique(tipo,
// referencia) en correos_enviados + Idempotency-Key de Resend.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);
const REMITENTE = "CheapQR <customservice@cheapqr.online>";
const PANEL = "https://cheapqr.online/panel.html";
const CORREO_PRUEBA = "williamsayllon0210@gmail.com";

type Tipo = "bienvenida" | "gracias" | "reenganche" | "prueba";
type Idioma = "es" | "en";

function json(obj: unknown, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json" },
  });
}
function escapar(s: string) {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
function esServicio(req: Request) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const apikey = req.headers.get("apikey") || "";
  try {
    const secretos = [Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
      ...Object.values(JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"))];
    if (apikey && secretos.includes(apikey)) return true;
  } catch { /* sigue con JWT */ }
  if (!token) return false;
  if (token === Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")) return true;
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return payload.role === "service_role";
  } catch { return false; }
}

function plantilla(tipo: Exclude<Tipo, "prueba">, idioma: Idioma, nombre: string,
  extra: { monto?: string; fecha?: string } = {}) {
  const n = escapar(nombre || (idioma === "es" ? "hola" : "there"));
  const textos = {
    bienvenida: {
      es: { asunto: `¡Bienvenido a CheapQR, ${nombre}!`, titulo: `¡Bienvenido a CheapQR, ${n}!`,
        cuerpo: "Tu cuenta ya está creada. Crea tu QR, actívalo y disfruta <b>3 días gratis, sin tarjeta</b>. Tu prueba empieza cuando actives tu QR; si te gusta, sigue desde <b>$9/mes</b> y tu QR nunca se detiene.",
        boton: "Crear mi QR" },
      en: { asunto: `Welcome to CheapQR, ${nombre}!`, titulo: `Welcome to CheapQR, ${n}!`,
        cuerpo: "Your account is ready. Create your QR, activate it and enjoy <b>3 free days, no card required</b>. Your trial starts when you activate your QR; if you love it, keep it from <b>$9/month</b> and your QR never stops.",
        boton: "Create my QR" },
    },
    gracias: {
      es: { asunto: `¡Gracias por tu pago, ${nombre}! Tu QR sigue activo`, titulo: `¡Gracias, ${n}!`,
        cuerpo: `Recibimos tu pago${extra.monto ? ` de <b>${escapar(extra.monto)}</b>` : ""}. Tu plan CheapQR está activo${extra.fecha ? ` hasta el <b>${escapar(extra.fecha)}</b>` : ""} y tu QR sigue funcionando sin pausas. Stripe te envió el recibo por separado. Gestiona tu suscripción cuando quieras desde tu panel.`,
        boton: "Ir a mi panel" },
      en: { asunto: `Thanks for your payment, ${nombre}! Your QR stays active`, titulo: `Thank you, ${n}!`,
        cuerpo: `We received your payment${extra.monto ? ` of <b>${escapar(extra.monto)}</b>` : ""}. Your CheapQR plan is active${extra.fecha ? ` until <b>${escapar(extra.fecha)}</b>` : ""} and your QR keeps working with no pauses. Stripe sent your receipt separately. Manage your subscription anytime from your dashboard.`,
        boton: "Go to my dashboard" },
    },
    reenganche: {
      es: { asunto: "Tu prueba gratis terminó y tu QR está en pausa", titulo: `${n}, tu QR está en pausa`,
        cuerpo: "Tus 3 días gratis terminaron y tu QR quedó en pausa: quien lo escanee verá que está inactivo. No perdiste nada: tu QR y tu página siguen guardados. Reactívalo desde <b>$9/mes</b> y vuelve a funcionar al instante, con el mismo código que ya imprimiste o compartiste.",
        boton: "Reactivar mi QR" },
      en: { asunto: "Your free trial ended and your QR is paused", titulo: `${n}, your QR is paused`,
        cuerpo: "Your 3 free days are over and your QR is paused: anyone who scans it will see it as inactive. You have not lost anything — your QR and page are saved. Reactivate it from <b>$9/month</b> and it works again instantly, with the same code you already printed or shared.",
        boton: "Reactivate my QR" },
    },
  } as const;
  const t = textos[tipo][idioma];
  const textoPlano = t.cuerpo.replace(/<[^>]+>/g, "");
  return {
    asunto: t.asunto,
    texto: `${textoPlano}\n\n${t.boton}: ${PANEL}\n\nCheapQR · cheapqr.online`,
    html: `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;padding:32px 24px;color:#111">`
      + `<div style="font-size:22px;font-weight:800;margin-bottom:24px">Cheap<span style="color:#16a34a">QR</span></div>`
      + `<h1 style="font-size:24px;line-height:1.3;margin:0 0 16px">${t.titulo}</h1>`
      + `<p style="font-size:16px;line-height:1.6;margin:0 0 28px">${t.cuerpo}</p>`
      + `<a href="${PANEL}" style="display:inline-block;background:#16a34a;color:#fff;text-decoration:none;font-weight:700;padding:14px 28px;border-radius:10px">${t.boton}</a>`
      + `<p style="font-size:13px;color:#666;margin-top:36px">CheapQR · <a href="https://cheapqr.online" style="color:#666">cheapqr.online</a></p></div>`,
  };
}

async function datosUsuario(dueno: string) {
  const { data } = await admin.auth.admin.getUserById(dueno);
  const u = data?.user;
  const { data: cuenta } = await admin.from("cuentas").select("idioma")
    .eq("dueno", dueno).maybeSingle();
  const metaIdioma = u?.user_metadata?.idioma;
  const idioma: Idioma = (cuenta?.idioma === "en" || metaIdioma === "en") ? "en" : "es";
  if (u && !cuenta?.idioma && (metaIdioma === "es" || metaIdioma === "en")) {
    await admin.from("cuentas").update({ idioma: metaIdioma }).eq("dueno", dueno);
  }
  return {
    correo: u?.email || null,
    nombre: String(u?.user_metadata?.nombre || u?.email?.split("@")[0] || ""),
    idioma,
  };
}

async function enviar(tipo: Tipo, referencia: string, dueno: string | null,
  correo: string, idioma: Idioma, asunto: string, html: string, texto: string) {
  let filaId: string | null = null;
  const ins = await admin.from("correos_enviados")
    .insert({ dueno, tipo, referencia, correo, idioma }).select("id").single();
  if (ins.error) {
    const { data: previa } = await admin.from("correos_enviados")
      .select("id,estado,actualizado").eq("tipo", tipo).eq("referencia", referencia).maybeSingle();
    if (!previa) return { ok: false, error: ins.error.message };
    const vieja = Date.now() - new Date(previa.actualizado).getTime() > 15 * 60 * 1000;
    if (previa.estado === "enviado" || (previa.estado === "enviando" && !vieja)) {
      return { ok: true, omitido: "duplicado" };
    }
    const upd = await admin.from("correos_enviados")
      .update({ estado: "enviando", correo, idioma, actualizado: new Date().toISOString() })
      .eq("id", previa.id).eq("estado", previa.estado).select("id");
    if (!upd.data?.length) return { ok: true, omitido: "duplicado" };
    filaId = previa.id;
  } else filaId = ins.data.id;

  const clave = Deno.env.get("RESEND_API_KEY");
  if (!clave) {
    await admin.from("correos_enviados").update({ estado: "error", error: "falta RESEND_API_KEY", actualizado: new Date().toISOString() }).eq("id", filaId);
    return { ok: false, error: "falta RESEND_API_KEY" };
  }
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${clave}`,
        "content-type": "application/json",
        "idempotency-key": `${tipo}/${referencia}`,
      },
      body: JSON.stringify({
        from: REMITENTE, to: [correo], reply_to: "customservice@cheapqr.online",
        subject: asunto, html, text: texto,
        tags: [{ name: "tipo", value: tipo }],
      }),
    });
    const cuerpo = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`Resend ${r.status}: ${JSON.stringify(cuerpo).slice(0, 300)}`);
    await admin.from("correos_enviados")
      .update({ estado: "enviado", resend_id: cuerpo.id || null, error: null, actualizado: new Date().toISOString() })
      .eq("id", filaId);
    return { ok: true, resend_id: cuerpo.id || null };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await admin.from("correos_enviados")
      .update({ estado: "error", error: msg.slice(0, 500), actualizado: new Date().toISOString() })
      .eq("id", filaId);
    console.error("correo", tipo, referencia, msg);
    return { ok: false, error: msg };
  }
}

async function correoA(tipo: Exclude<Tipo, "prueba">, dueno: string, referencia: string,
  extra: { monto?: string; fecha?: string } = {}) {
  const u = await datosUsuario(dueno);
  if (!u.correo) return { ok: false, error: "usuario sin correo" };
  const p = plantilla(tipo, u.idioma, u.nombre, extra);
  return enviar(tipo, referencia, dueno, u.correo, u.idioma, p.asunto, p.html, p.texto);
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ ok: false, error: "metodo" }, 405);
  if (!esServicio(req)) return json({ ok: false, error: "no autorizado" }, 401);
  const body = await req.json().catch(() => ({}));
  const activos = Deno.env.get("CORREOS_ACTIVOS") === "true";
  try {
    if (body.accion === "prueba") {
      const tipo = (["bienvenida", "gracias", "reenganche"].includes(body.tipo) ? body.tipo : "bienvenida") as Exclude<Tipo, "prueba">;
      const idioma: Idioma = body.idioma === "en" ? "en" : "es";
      const p = plantilla(tipo, idioma, "Williams",
        { monto: "$9.00", fecha: idioma === "es" ? "20 de enero de 2027" : "January 20, 2027" });
      const ref = String(body.referencia || `prueba-${tipo}-${idioma}-${new Date().toISOString().slice(0, 16)}`);
      const r = await enviar("prueba", ref, null, CORREO_PRUEBA, idioma,
        `[Prueba] ${p.asunto}`, p.html, p.texto);
      return json(r, r.ok ? 200 : 502);
    }
    if (!activos) return json({ ok: true, omitido: "interruptor apagado" });
    if (body.table === "cuentas" && body.record?.dueno) {
      return json(await correoA("bienvenida", body.record.dueno, String(body.record.dueno)));
    }
    if (body.table === "pagos" && body.record?.dueno) {
      const rec = body.record;
      const u = await datosUsuario(rec.dueno);
      const loc = u.idioma === "en" ? "en-US" : "es-419";
      const monto = typeof rec.monto === "number"
        ? new Intl.NumberFormat(loc, { style: "currency", currency: String(rec.moneda || "usd").toUpperCase() }).format(rec.monto / 100)
        : undefined;
      const fecha = rec.hasta
        ? new Intl.DateTimeFormat(loc, { dateStyle: "long" }).format(new Date(rec.hasta))
        : undefined;
      return json(await correoA("gracias", rec.dueno, String(rec.referencia || rec.id), { monto, fecha }));
    }
    if (body.accion === "reenganche" || !body.table) {
      const ahora = new Date();
      const desde = new Date(ahora.getTime() - 3 * 24 * 3600 * 1000).toISOString();
      const { data: cuentas, error } = await admin.from("cuentas")
        .select("dueno,prueba_hasta,vigente_hasta")
        .lte("prueba_hasta", ahora.toISOString()).gte("prueba_hasta", desde).limit(50);
      if (error) return json({ ok: false, error: error.message });
      let enviados = 0, omitidos = 0;
      for (const c of cuentas || []) {
        if (c.vigente_hasta && new Date(c.vigente_hasta) > ahora) { omitidos++; continue; }
        const r = await correoA("reenganche", c.dueno, `${c.dueno}:${String(c.prueba_hasta).slice(0, 10)}`);
        if (r.ok && !("omitido" in r)) enviados++; else omitidos++;
      }
      return json({ ok: true, candidatos: cuentas?.length || 0, enviados, omitidos });
    }
    return json({ ok: true, omitido: "sin accion" });
  } catch (e) {
    console.error(e);
    return json({ ok: false, error: e instanceof Error ? e.message : String(e) });
  }
});
