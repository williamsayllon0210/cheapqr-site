// CheapQR — QR para cobrar. Dos usos:
//  · El dueño del QR conecta su propia cuenta de Stripe (con su sesión).
//  · Quien escanea abre la página de pago de Stripe (sin cuenta). El importe se valida siempre aquí.
import { admin, CORS, json, SITIO, stripe } from "../_shared/comun.ts";
import { apuntar, cuentaDe, guardarCuenta, MONEDAS, PAISES, v2 } from "../_shared/cobros.ts";
import { calcular, partir, unir } from "../_shared/pedidos.ts";

// deno-lint-ignore no-explicit-any
type Datos = any;
const texto = (v: unknown, n: number) => (typeof v === "string" ? v : "").replace(/[\u0000-\u001F\u007F]+/g, " ").trim().slice(0, n);
const entero = (v: unknown) => Number.isSafeInteger(v) && (v as number) >= 0 ? v as number : -1;
const ID = /^[a-z0-9]{4,16}$/;

async function dueno(req: Request, d: Datos) {
  const u = await admin.auth.getUser((req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, ""));
  if (u.error || !u.data.user) return json({ error: "sesion" }, 401);
  const user = u.data.user;
  let c = await cuentaDe(user.id);
  if (c) {
    try { const a = await stripe.accounts.retrieve(c.cuenta); await guardarCuenta(a); c = await cuentaDe(user.id); }
    catch (e) {
      // El negocio desconectó su cuenta (o es del modo de prueba): se empieza de nuevo. Un fallo de red no la olvida.
      const x = e as { code?: string; statusCode?: number };
      if (x.code !== "account_invalid" && x.statusCode !== 403 && x.statusCode !== 404) throw e;
      await admin.from("cuentas_cobro").delete().eq("dueno", user.id); c = null;
    }
  }
  if (d.accion === "estado") return json({ conectada: !!c, detalles: !!c?.detalles, lista: !!c?.lista, pais: c?.pais ?? "" });

  // conectar: abre el formulario seguro de Stripe para este negocio.
  const qr = String(d.qr ?? "");
  if (!ID.test(qr)) return json({ error: "no_encontrado" }, 404);
  if (!c || (!c.detalles && PAISES.includes(d.pais) && d.pais !== c.pais)) {
    if (!PAISES.includes(d.pais)) return json({ error: "falta_pais" }, 400);
    // Cuenta propia del negocio, con su panel completo: Stripe le cobra a él su comisión y responde él, no CheapQR.
    const a = await v2("accounts", {
      contact_email: user.email, identity: { country: d.pais }, dashboard: "full", metadata: { dueno: user.id, app: "cheapqr" },
      defaults: { responsibilities: { fees_collector: "stripe", losses_collector: "stripe" } },
      configuration: { merchant: { capabilities: { card_payments: { requested: true } } } },
    });
    if (c) await admin.from("cuentas_cobro").delete().eq("dueno", user.id);
    const r = await admin.from("cuentas_cobro").upsert({ dueno: user.id, cuenta: a.id, pais: d.pais }, { onConflict: "dueno", ignoreDuplicates: true });
    if (r.error) throw new Error(r.error.message);
    c = await cuentaDe(user.id);
  }
  const vuelta = `${SITIO}editor.html?id=${qr}&cobro=volver`;
  const l = await v2("account_links", {
    account: c!.cuenta, use_case: { type: "account_onboarding", account_onboarding: { refresh_url: vuelta, return_url: vuelta } },
  });
  return json({ url: l.url });
}

async function pagar(d: Datos) {
  const qr = String(d.qr ?? "").toLowerCase();
  if (!ID.test(qr)) return json({ error: "no_cobra" }, 404);
  const r = await admin.rpc("cobro_datos", { p_qr: qr });
  if (r.error) throw new Error(r.error.message);
  const q = r.data as Datos;
  if (!q?.cuenta) return json({ error: "no_cobra" }, 409);
  const p = q.pagina, moneda = MONEDAS[p.moneda] ? p.moneda as string : "USD", lim = MONEDAS[moneda];
  if (p.clase === "menu") return await pagarMenu(qr, q, d, moneda, lim);
  const en = d.idioma === "en", solo = d.solo === true, propina = entero(d.propina);
  let monto = 0, concepto = "";
  if (propina < 0 || (propina > 0 && p.propina !== true) || (solo && !propina)) return json({ error: "monto" }, 400);
  if (!solo) {
    monto = entero(d.monto);
    if (p.modo === "fijo") {
      // El precio manda el guardado por el negocio, nunca el que envía el navegador.
      const x = (Array.isArray(p.precios) ? p.precios : [])[entero(d.item)];
      if (!x || entero(x.c) < lim.min) return json({ error: "precio" }, 409);
      if (x.c !== monto || texto(x.que, 40) !== texto(d.que, 40)) return json({ error: "precio" }, 409);
      concepto = texto(x.que, 40);
    } else if (monto < lim.min) return json({ error: "monto" }, 400);
  }
  const total = monto + propina;
  if (total < lim.min || total > lim.max) return json({ error: "monto" }, 400);
  const f = await admin.rpc("cobro_freno", { p_qr: qr });
  if (f.error) throw new Error(f.error.message);
  if (!f.data) return json({ error: "ritmo" }, 429);

  const nombre = texto(p.nombre, 80) || "CheapQR", nota = p.modo === "fijo" || solo ? "" : texto(d.nota, 60);
  const linea = (name: string, unit_amount: number) => ({ quantity: 1, price_data: { currency: moneda.toLowerCase(), unit_amount, product_data: { name } } });
  const metadata = { app: "cheapqr", qr, dueno: q.dueno, propina: String(propina), concepto, nota };
  const s = await stripe.checkout.sessions.create({
    mode: "payment", payment_method_types: ["card"], submit_type: "pay", metadata,
    line_items: [
      ...(monto ? [linea(concepto || (en ? `Payment to ${nombre}` : `Pago a ${nombre}`) + (nota ? ` · ${nota}` : ""), monto)] : []),
      ...(propina ? [linea(en ? "Tip" : "Propina", propina)] : []),
    ],
    payment_intent_data: { metadata, description: [nombre, concepto, nota].filter(Boolean).join(" · ").slice(0, 200) },
    expires_at: Math.floor(Date.now() / 1000) + 31 * 60, locale: en ? "en" : "es",
    success_url: `${SITIO}q/?id=${qr}&pago={CHECKOUT_SESSION_ID}`, cancel_url: `${SITIO}q/?id=${qr}&volver=1`,
  }, { stripeAccount: q.cuenta });
  return json({ url: s.url });
}

/** QR de Menú: un pedido con varios platos, su mesa, impuesto y propina. */
async function pagarMenu(qr: string, q: Datos, d: Datos, moneda: string, lim: { min: number; max: number }) {
  const p = q.pagina, en = d.idioma === "en", propina = entero(d.propina), mesa = texto(d.mesa, 12);
  const x = calcular(p, d.pedido);
  if (!x) return json({ error: "precio" }, 409);
  const donde = texto(d.donde, 40);
  if (!donde || propina < 0 || (propina > 0 && p.propina !== true) || x.subtotal < lim.min) return json({ error: "monto" }, 400);
  const total = x.subtotal + x.impuesto + propina;
  // El total que vio el cliente tiene que ser el mismo que se le cobra.
  if (total !== entero(d.total)) return json({ error: "precio" }, 409);
  if (total > lim.max) return json({ error: "monto" }, 400);
  const f = await admin.rpc("cobro_freno", { p_qr: qr });
  if (f.error) throw new Error(f.error.message);
  if (!f.data) return json({ error: "ritmo" }, 429);
  const nombre = texto(p.nombre, 80) || "CheapQR", nota = texto(d.nota, 160), m = moneda.toLowerCase();
  const linea = (name: string, unit_amount: number, quantity = 1) => ({ quantity, price_data: { currency: m, unit_amount, product_data: { name } } });
  const metadata = { app: "cheapqr", qr, dueno: q.dueno, propina: String(propina), impuesto: String(x.impuesto), concepto: donde, nota, ...partir(x.detalle) };
  const s = await stripe.checkout.sessions.create({
    mode: "payment", payment_method_types: ["card"], submit_type: "pay", metadata,
    line_items: [...x.lineas.map((l) => linea(l.que, l.c, l.n)), ...(x.impuesto ? [linea(en ? "Tax" : "Impuesto", x.impuesto)] : []), ...(propina ? [linea(en ? "Tip" : "Propina", propina)] : [])],
    payment_intent_data: { metadata: { app: "cheapqr", qr, concepto: donde }, description: [nombre, donde].join(" · ").slice(0, 200) },
    expires_at: Math.floor(Date.now() / 1000) + 31 * 60, locale: en ? "en" : "es",
    success_url: `${SITIO}q/?id=${qr}${mesa ? "&mesa=" + encodeURIComponent(mesa) : ""}&pago={CHECKOUT_SESSION_ID}`, cancel_url: `${SITIO}q/?id=${qr}${mesa ? "&mesa=" + encodeURIComponent(mesa) : ""}&volver=1`,
  }, { stripeAccount: q.cuenta });
  return json({ url: s.url });
}

/** Al volver de Stripe: ¿se pagó de verdad? También lo apunta, por si el aviso de Stripe tarda. */
async function recibo(d: Datos) {
  const qr = String(d.qr ?? "").toLowerCase(), id = String(d.sesion ?? "");
  if (!ID.test(qr) || !/^cs_[A-Za-z0-9_]{1,200}$/.test(id)) return json({ error: "no_cobra" }, 404);
  const q = await admin.from("qrs").select("dueno").eq("id", qr).maybeSingle();
  const c = q.data ? await cuentaDe(q.data.dueno) : null;
  if (!c) return json({ error: "no_cobra" }, 404);
  const s = await stripe.checkout.sessions.retrieve(id, {}, { stripeAccount: c.cuenta });
  if (s.metadata?.qr !== qr || !(await apuntar(s, c.dueno))) return json({ pagado: false });
  const propina = Number(s.metadata.propina) || 0;
  const detalle = unir(s.metadata);
  if (detalle) {
    const n = await admin.from("cobros").select("id").eq("sesion", s.id).maybeSingle();
    return json({ pagado: true, detalle, donde: s.metadata.concepto ?? "", numero: n.data ? (n.data.id - 1) % 999 + 1 : 0, total: s.amount_total ?? 0, moneda: (s.currency ?? "").toUpperCase() });
  }
  return json({ pagado: true, propina, monto: (s.amount_total ?? 0) - propina, moneda: (s.currency ?? "").toUpperCase() });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const d = await req.json().catch(() => ({}));
  try {
    switch (d.accion) {
      case "estado": case "conectar": return await dueno(req, d);
      case "pagar": return await pagar(d);
      case "recibo": return await recibo(d);
    }
    return json({ error: "accion" }, 400);
  } catch (e) {
    console.error(d.accion, e);
    return json({ error: d.accion === "pagar" ? "cobro_error" : "conectar_error" }, 500);
  }
});
