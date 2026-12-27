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

/** Precio propio de cada QR de Festivos, Fiestas o Cobrar: $9 al mes. No forma parte de ningún plan. */
export async function precioEspecial(tipo: string): Promise<string> {
  const cobro = tipo === "cobro", k = cobro ? "cheapqr_cobro_mes" : "cheapqr_especial_mes";
  const hay = await stripe.prices.list({ lookup_keys: [k], active: true, limit: 1 });
  if (hay.data[0]) return hay.data[0].id;
  const p = await stripe.prices.create({
    currency: "usd", unit_amount: 900, recurring: { interval: "month", interval_count: 1 }, lookup_key: k,
    nickname: cobro ? "QR para cobrar — mensual" : "QR de Festivos o Fiestas — mensual",
    product_data: { name: cobro ? "CheapQR Cobrar" : "CheapQR Festivos y Fiestas" }, tax_behavior: "exclusive",
  });
  return p.id;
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
  // Si falla la renovación, quedan 3 días para arreglar la tarjeta antes de que se apague.
  const hasta = sub.status === "past_due" ? inicio + 3 * 86400 : fin;
  const pago = f?.status === "paid" ? (f.status_transitions?.paid_at ?? f.created) : null;
  const r = await admin.rpc("aplicar_especial", {
    p_qr: sub.metadata.qr, p_dueno: sub.metadata.dueno, p_sub: sub.id, p_viva: viva,
    p_hasta: new Date(hasta * 1000).toISOString(), p_cancela: !!sub.cancel_at_period_end || !!sub.cancel_at,
    p_pago: pago ? new Date(pago * 1000).toISOString() : null,
  });
  if (r.error) throw new Error(r.error.message);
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
