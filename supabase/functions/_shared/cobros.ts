// CheapQR — piezas de los QR para cobrar. El dinero va directo a la cuenta de Stripe del negocio:
// todas las llamadas de cobro llevan "stripeAccount" y no hay comisión de CheapQR.
import type Stripe from "npm:stripe@17.7.0";
import { admin, stripe } from "./comun.ts";
import { unir } from "./pedidos.ts";

// Importes en céntimos, iguales que en js/cobro.js. Stripe no acepta cobros por debajo de 10 MXN.
export const MONEDAS: Record<string, { min: number; max: number }> = {
  USD: { min: 100, max: 1000000 }, EUR: { min: 100, max: 1000000 }, CAD: { min: 100, max: 1000000 },
  GBP: { min: 100, max: 1000000 }, BRL: { min: 100, max: 5000000 }, MXN: { min: 1000, max: 20000000 },
};
export const PAISES = ["US", "MX", "ES", "CA", "GB", "BR", "PT", "FR", "IT", "DE"];

/** Llamada a la API v2 de Stripe: las cuentas de negocios nuevas solo se pueden crear ahí. Lo demás sigue en la v1. */
// deno-lint-ignore no-explicit-any
export async function v2(ruta: string, datos: unknown): Promise<any> {
  const r = await fetch("https://api.stripe.com/v2/core/" + ruta, {
    method: "POST", signal: AbortSignal.timeout(20000), body: JSON.stringify(datos),
    headers: { Authorization: "Bearer " + (Deno.env.get("STRIPE_SECRET_KEY") ?? ""), "Stripe-Version": "2026-12-16.endive", "Content-Type": "application/json" },
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`stripe v2 ${ruta} ${r.status} ${d.error?.code ?? ""}: ${String(d.error?.message ?? "").slice(0, 400)}`);
  return d;
}

/** Guarda lo que Stripe dice hoy de la cuenta de un negocio. */
export async function guardarCuenta(a: Stripe.Account) {
  const r = await admin.from("cuentas_cobro").update({
    detalles: !!a.details_submitted, lista: !!a.charges_enabled, editado: new Date().toISOString(),
  }).eq("cuenta", a.id);
  if (r.error) throw new Error(r.error.message);
}

/** Apunta un pago ya cobrado. Devuelve false si no es de este negocio o no está pagado. Nunca lo apunta dos veces. */
export async function apuntar(s: Stripe.Checkout.Session, dueno: string): Promise<boolean> {
  const m = s.metadata ?? {};
  if (m.app !== "cheapqr" || m.dueno !== dueno || !m.qr || s.mode !== "payment" || s.payment_status !== "paid") return false;
  const propina = Number(m.propina) || 0;
  const r = await admin.from("cobros").upsert({
    qr: m.qr, dueno, sesion: s.id, intento: typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id ?? null,
    monto: (s.amount_total ?? 0) - propina, propina, moneda: (s.currency ?? "").toUpperCase(),
    concepto: m.concepto ?? "", nota: m.nota ?? "", detalle: unir(m), impuesto: Number(m.impuesto) || 0, fecha: new Date(s.created * 1000).toISOString(),
  }, { onConflict: "sesion", ignoreDuplicates: true });
  // 23503: el QR se borró mientras pagaban. El pago sigue en el Stripe del negocio; no hay dónde apuntarlo.
  if (r.error && r.error.code !== "23503") throw new Error(r.error.message);
  return true;
}

export const cuentaDe = async (dueno: string) => {
  const r = await admin.from("cuentas_cobro").select("*").eq("dueno", dueno).maybeSingle();
  if (r.error) throw new Error(r.error.message);
  return r.data;
};
export { stripe };
