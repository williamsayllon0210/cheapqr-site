// CheapQR — piezas compartidas por el servidor de cobros.
// La clave secreta de Stripe vive SOLO aquí, como secreto de Supabase (STRIPE_SECRET_KEY).
import Stripe from "npm:stripe@17.7.0";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import { claveServidor } from "./clave.ts";

export const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", {
  httpClient: Stripe.createFetchHttpClient(),
});
export const cripto = Stripe.createSubtleCryptoProvider();

export const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  claveServidor(),
  { auth: { persistSession: false } },
);

export const SITIO = "https://cheapqr.online/";

// Precios: los mismos de la base de datos (tarifa) y de la página (V.PLANES). En centavos.
export type Plan = "normal" | "plus";
export type Periodo = "mes" | "trimestre" | "anual";
export const PRECIOS: Record<Plan, { base: Record<Periodo, number>; extra: Record<Periodo, number> }> = {
  normal: { base: { mes: 900, trimestre: 2000, anual: 6000 }, extra: { mes: 700, trimestre: 1500, anual: 4200 } },
  plus: { base: { mes: 1900, trimestre: 4500, anual: 15000 }, extra: { mes: 500, trimestre: 1200, anual: 3600 } },
};
const NOMBRE_PERIODO: Record<Periodo, string> = { mes: "mensual", trimestre: "cada 3 meses", anual: "anual" };
const INTERVALO: Record<Periodo, { interval: "month" | "year"; interval_count: number }> = {
  mes: { interval: "month", interval_count: 1 },
  trimestre: { interval: "month", interval_count: 3 },
  anual: { interval: "year", interval_count: 1 },
};

export const clave = (tipo: "base" | "extra", plan: Plan, periodo: Periodo) =>
  tipo === "base" ? `cheapqr_${plan}_${periodo}` : `cheapqr_extra_${plan}_${periodo}`;

/** Lee "cheapqr_plus_anual" o "cheapqr_extra_plus_anual". */
export function leerClave(k?: string | null): { tipo: "base" | "extra"; plan: Plan; periodo: Periodo } | null {
  const m = /^cheapqr_(extra_)?(normal|plus)_(mes|trimestre|anual)$/.exec(k ?? "");
  return m ? { tipo: m[1] ? "extra" : "base", plan: m[2] as Plan, periodo: m[3] as Periodo } : null;
}

/** Devuelve el precio de Stripe para ese plan; si todavía no existe, lo crea (una sola vez). */
export async function precio(tipo: "base" | "extra", plan: Plan, periodo: Periodo): Promise<string> {
  const k = clave(tipo, plan, periodo);
  const visible = plan === "plus" ? "Business Plan" : "Normal";
  const nombre = tipo === "base" ? `CheapQR ${visible}` : `QR extra (${visible})`;
  const hay = await stripe.prices.list({ lookup_keys: [k], active: true, limit: 1, expand: ["data.product"] });
  if (hay.data[0]) {
    // El nombre es lo que lee el cliente al pagar y en su recibo. Si quedó uno antiguo («Plus»), se corrige; si falla, se cobra igual.
    const pr = hay.data[0].product as Stripe.Product;
    if (pr.name && pr.name !== nombre) await stripe.products.update(pr.id, { name: nombre }).catch((e) => console.error("nombre", e));
    return hay.data[0].id;
  }
  const p = await stripe.prices.create({
    currency: "usd",
    unit_amount: PRECIOS[plan][tipo][periodo],
    recurring: INTERVALO[periodo],
    lookup_key: k,
    nickname: `${nombre} — ${NOMBRE_PERIODO[periodo]}`,
    product_data: { name: nombre },
    tax_behavior: "exclusive",
  });
  return p.id;
}

/** Menú y Bodas se pagan aparte: ningún plan los enciende. La misma regla está en supabase/27-precio-propio.sql. */
// deno-lint-ignore no-explicit-any
export function propio(p: any): "menu" | "boda" | "" {
  if (!p?.tipo && p?.clase === "menu") return "menu";
  return p?.tipo === "fiesta" && (p.evento || "boda") === "boda" ? "boda" : "";
}
const MENU_BASE = "cheapqr_menu_mes", MENU_EXTRA = "cheapqr_menu_extra_mes";
/** Los Menús que este cliente está pagando, del más antiguo al más nuevo. */
async function menusVivos(cu: string) {
  const r = await stripe.subscriptions.list({ customer: cu, status: "all", limit: 100, expand: ["data.items.data.price"] });
  return r.data.filter((s) => s.metadata?.tipo === "menu" && ["active", "trialing", "past_due"].includes(s.status)).sort((a, b) => a.created - b.created);
}
const llaveDe = (s: Stripe.Subscription) => s.items.data[0]?.price?.lookup_key;
/** ¿Ya tiene un Menú completo (pagado o en sus 3 días) que se va a renovar? Entonces el siguiente cuesta $7. */
export async function tieneMenu(cu: string, menosQr: string) {
  return (await menusVivos(cu)).some((s) => llaveDe(s) === MENU_BASE && ["active", "trialing"].includes(s.status) && !s.cancel_at_period_end && !s.cancel_at && s.metadata.qr !== menosQr);
}
/** Los 3 días gratis del Menú son una sola vez por cuenta. Un Menú extra no los tiene. */
export async function menuSinProbar(cu: string) {
  const r = await stripe.subscriptions.list({ customer: cu, status: "all", limit: 100 });
  return !r.data.some((s) => s.metadata?.tipo === "menu" && !["incomplete", "incomplete_expired"].includes(s.status));
}
/** Si termina el Menú de $19 y quedan extras, el más antiguo pasa a ser el principal desde su próximo pago. */
async function cuidarMenuPrincipal(cu: string) {
  const v = await menusVivos(cu);
  if (!v.length || v.some((s) => llaveDe(s) === MENU_BASE)) return;
  const s = v.find((x) => !x.cancel_at_period_end && !x.cancel_at);
  if (s) await stripe.subscriptions.update(s.id, { items: [{ id: s.items.data[0].id, price: await precioPropio("menu") }], proration_behavior: "none" });
}
/** $19 al mes el primer Menú y $7 cada Menú extra; $39 una sola vez la Boda. El precio de Stripe se crea la primera vez. */
export async function precioPropio(k: "menu" | "menu_extra" | "boda"): Promise<string> {
  const menu = k !== "boda", llave = { menu: MENU_BASE, menu_extra: MENU_EXTRA, boda: "cheapqr_boda_unico" }[k];
  const nombre = { menu: "CheapQR Menu", menu_extra: "CheapQR Menu (extra QR)", boda: "CheapQR Wedding" }[k];
  const hay = await stripe.prices.list({ lookup_keys: [llave], active: true, limit: 1 });
  if (hay.data[0]) return hay.data[0].id;
  const p = await stripe.prices.create({
    currency: "usd", unit_amount: { menu: 1900, menu_extra: 700, boda: 3900 }[k], lookup_key: llave, nickname: nombre, product_data: { name: nombre }, tax_behavior: "exclusive",
    ...(menu ? { recurring: { interval: "month" as const, interval_count: 1 } } : {}),
  });
  return p.id;
}
/** Enciende la boda de un pago ya hecho. Se puede llamar más de una vez con el mismo pago. */
export async function aplicarBoda(s: Stripe.Checkout.Session): Promise<boolean> {
  const m = s.metadata ?? {};
  if (s.mode !== "payment" || s.payment_status !== "paid" || m.tipo !== "boda" || !m.qr || !m.dueno) return false;
  const r = await admin.rpc("aplicar_boda", {
    p_qr: m.qr, p_dueno: m.dueno, p_ref: s.id, p_monto: (s.amount_total ?? 0) / 100, p_moneda: (s.currency ?? "usd").toUpperCase(),
    p_modo: s.livemode ? "real" : "prueba", p_pago: new Date(s.created * 1000).toISOString(),
  });
  if (r.error) throw new Error(r.error.message);
  if (r.data === "sin_qr") console.error("boda pagada sin QR", s.id);
  return true;
}

export const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
export const json = (datos: unknown, status = 200) =>
  new Response(JSON.stringify(datos), { status, headers: { ...CORS, "Content-Type": "application/json" } });

/** Estado del pago de UN QR de Festivos o Fiestas. Nunca toca el plan de la cuenta. */
async function sincronizarEspecial(id: string) {
  // Se vuelve a leer: los avisos de Stripe pueden llegar desordenados.
  const sub = await stripe.subscriptions.retrieve(id, { expand: ["latest_invoice"] });
  if (sub.status === "incomplete") return; // aún sin pagar
  // deno-lint-ignore no-explicit-any
  const s = sub as any, it0 = s.items?.data?.[0] ?? {}, f = s.latest_invoice;
  const inicio = s.current_period_start ?? it0.current_period_start;
  const fin = s.current_period_end ?? it0.current_period_end;
  const viva = ["active", "trialing", "past_due"].includes(sub.status);
  // Terminó la prueba del Menú y la tarjeta no pasó: se pausa ya. Si lo que falla es una renovación, quedan 3 días para arreglarla.
  const sinPagar = sub.status === "past_due" && !!s.trial_end && inicio <= s.trial_end;
  const hasta = sinPagar ? Math.floor(Date.now() / 1000) : sub.status === "past_due" ? inicio + 3 * 86400 : fin;
  // La factura de $0 con la que empieza la prueba no es un pago.
  const pago = f?.status === "paid" && f.amount_paid > 0 ? (f.status_transitions?.paid_at ?? f.created) : null;
  const r = await admin.rpc("aplicar_especial", {
    p_qr: sub.metadata.qr, p_dueno: sub.metadata.dueno, p_sub: sub.id, p_viva: viva,
    p_hasta: new Date(hasta * 1000).toISOString(), p_cancela: !!sub.cancel_at_period_end || !!sub.cancel_at,
    p_pago: pago ? new Date(pago * 1000).toISOString() : null,
  });
  if (r.error) throw new Error(r.error.message);
  if (!viva && sub.metadata.tipo === "menu") await cuidarMenuPrincipal(typeof sub.customer === "string" ? sub.customer : sub.customer.id);
  if (viva && r.data !== "ok") {
    // El QR ya no existe o ya se paga con otra suscripción: esta no debe seguir cobrando.
    console.error("suscripción especial sobrante", r.data, sub.id);
    await stripe.subscriptions.cancel(sub.id);
  }
}

/** Lleva a la base de datos el estado de una suscripción de Stripe. */
export async function sincronizar(sub: Stripe.Subscription, duenoConocido?: string) {
  if (sub.metadata?.qr) { await sincronizarEspecial(sub.id); return sub.metadata.dueno; }
  let dueno = duenoConocido ?? (sub.metadata?.dueno || null);
  const cliente = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  if (!dueno) {
    const r = await admin.from("cuentas").select("dueno").eq("stripe_cliente", cliente).maybeSingle();
    dueno = r.data?.dueno ?? null;
  }
  if (!dueno) throw new Error("No se encontró la cuenta de esta suscripción: " + sub.id);

  let plan: Plan | null = null, periodo: Periodo | null = null, extras = 0;
  for (const it of sub.items.data) {
    const c = leerClave(it.price.lookup_key);
    if (!c) continue;
    if (c.tipo === "base") { plan = c.plan; periodo = c.periodo; } else extras += it.quantity ?? 0;
  }
  // Según la versión de Stripe, el periodo viene en la suscripción o en cada artículo.
  // deno-lint-ignore no-explicit-any
  const s = sub as any, it0 = s.items?.data?.[0] ?? {};
  const inicio = s.current_period_start ?? it0.current_period_start;
  const fin = s.current_period_end ?? it0.current_period_end;
  const vive = ["active", "trialing", "past_due"].includes(sub.status);
  const ahora = new Date().toISOString();
  // Terminó la prueba y la tarjeta no pasó: nunca pagó, así que el QR se pausa hasta que pague.
  // Se le dan 5 segundos y no cero para que quede en pausa (y no apagado): al pagar vuelve solo.
  const sinPagar = sub.status === "past_due" && !!s.trial_end && inicio <= s.trial_end;
  const r = await admin.rpc("aplicar_suscripcion", {
    p_dueno: dueno, p_plan: plan, p_periodo: periodo, p_extras: extras,
    p_desde: inicio ? new Date(inicio * 1000).toISOString() : ahora,
    p_hasta: vive && fin && !sinPagar ? new Date(fin * 1000).toISOString() : sinPagar ? new Date(Date.now() + 5000).toISOString() : ahora,
    p_cliente: cliente, p_sub: vive ? sub.id : null, p_cancela: !!sub.cancel_at_period_end || !!sub.cancel_at,
  });
  if (r.error) throw new Error(r.error.message);
  return dueno;
}
