// CheapQR — recibe los avisos de Stripe (pago hecho, renovación, cambio, cancelación)
// y actualiza la cuenta del cliente. Solo acepta avisos firmados por Stripe.
import type Stripe from "npm:stripe@17.7.0";
import { admin, aplicarBoda, cripto, leerClave, sincronizar, stripe } from "../_shared/comun.ts";

const SECRETO = Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "";

async function duenoDeCliente(cliente: string | null): Promise<string | null> {
  if (!cliente) return null;
  const r = await admin.from("cuentas").select("dueno").eq("stripe_cliente", cliente).maybeSingle();
  if (r.data?.dueno) return r.data.dueno;
  const cu = await stripe.customers.retrieve(cliente);
  // deno-lint-ignore no-explicit-any
  return (cu as any)?.metadata?.dueno ?? null;
}

async function traerSub(id: string) {
  return await stripe.subscriptions.retrieve(id, { expand: ["items.data.price"] });
}

Deno.serve(async (req) => {
  const firma = req.headers.get("Stripe-Signature");
  const cuerpo = await req.text();
  let ev: Stripe.Event;
  try {
    ev = await stripe.webhooks.constructEventAsync(cuerpo, firma ?? "", SECRETO, undefined, cripto);
  } catch (_e) {
    return new Response("firma no válida", { status: 400 });
  }

  try {
    switch (ev.type) {
      case "checkout.session.completed": {
        const s = ev.data.object as Stripe.Checkout.Session;
        if (await aplicarBoda(s)) break; // boda: un solo pago
        if (s.mode !== "subscription" || !s.subscription) break;
        const dueno = s.client_reference_id ?? await duenoDeCliente(s.customer as string);
        const sub = await traerSub(typeof s.subscription === "string" ? s.subscription : s.subscription.id);
        await sincronizar(sub, dueno ?? undefined);
        if (s.metadata?.encender && dueno) {
          const r = await admin.rpc("encender_prueba", { p_dueno: dueno, p_qr: s.metadata.encender });
          if (r.error) console.error("encender_prueba", r.error.message); // la página lo vuelve a intentar al regresar
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const o = ev.data.object as Stripe.Subscription;
        if (o.status === "incomplete") break; // aún sin pagar: no se activa nada
        if (o.metadata?.qr) { await sincronizar(o); break; } // QR de Festivos o Fiestas: va aparte del plan
        const sub = ev.type === "customer.subscription.deleted" ? o : await traerSub(o.id);
        // Si se borra una suscripción vieja mientras hay otra viva, no se toca la cuenta.
        if (ev.type === "customer.subscription.deleted") {
          const dueno = await duenoDeCliente(o.customer as string);
          if (dueno) {
            const c = await admin.from("cuentas").select("stripe_sub").eq("dueno", dueno).maybeSingle();
            if (c.data?.stripe_sub && c.data.stripe_sub !== o.id) break;
          }
        }
        await sincronizar(sub);
        break;
      }
      case "invoice.paid": {
        const f = ev.data.object as Stripe.Invoice;
        const dueno = await duenoDeCliente(f.customer as string);
        if (!dueno || !f.amount_paid) break;
        // deno-lint-ignore no-explicit-any
        const subId = (f as any).subscription ?? (f as any).parent?.subscription_details?.subscription;
        const sub = subId ? await traerSub(typeof subId === "string" ? subId : subId.id) : null;
        // Qué se pagó, para el historial: "plan:plus:anual:2:0" o "cambio:plus:anual".
        let plan = "", periodo = "", extras = 0;
        for (const it of sub?.items.data ?? []) {
          const c = leerClave(it.price.lookup_key);
          if (!c) continue;
          plan = c.plan; periodo = c.periodo;
          if (c.tipo === "extra") extras += it.quantity ?? 0;
        }
        let concepto = "pago";
        if (sub?.metadata?.qr) concepto = `especial:${sub.metadata.tipo}`;
        else if (plan) concepto = f.billing_reason === "subscription_update" ? `cambio:${plan}:${periodo}` : `plan:${plan}:${periodo}:${extras}:0`;
        await admin.rpc("registrar_pago", {
          p_dueno: dueno, p_monto: f.amount_paid / 100, p_moneda: (f.currency || "usd").toUpperCase(),
          p_ref: f.id, p_modo: ev.livemode ? "real" : "prueba", p_concepto: concepto,
        });
        // La renovación alarga la fecha de vigencia.
        if (sub) await sincronizar(sub, dueno);
        break;
      }
    }
  } catch (e) {
    console.error(ev.type, e);
    return new Response("error", { status: 500 }); // Stripe lo reintentará
  }
  return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
});
