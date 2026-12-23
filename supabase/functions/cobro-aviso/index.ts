// CheapQR — avisos de Stripe sobre las cuentas de los negocios (pago recibido, devolución, cuenta lista o desconectada).
// Es otro destino de avisos distinto al de los cobros de CheapQR: "eventos de cuentas conectadas".
import type Stripe from "npm:stripe@17.7.0";
import { admin, cripto, stripe } from "../_shared/comun.ts";
import { apuntar, guardarCuenta } from "../_shared/cobros.ts";

const SECRETO = Deno.env.get("STRIPE_COBROS_WEBHOOK_SECRET") ?? "";
const REAL = !/_test_/.test(Deno.env.get("STRIPE_SECRET_KEY") ?? "");

Deno.serve(async (req) => {
  const cuerpo = await req.text();
  let ev: Stripe.Event;
  try {
    if (!SECRETO) throw new Error("falta el secreto");
    ev = await stripe.webhooks.constructEventAsync(cuerpo, req.headers.get("Stripe-Signature") ?? "", SECRETO, undefined, cripto);
  } catch (_e) { return new Response("firma no válida", { status: 400 }); }
  const bien = () => new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
  // Stripe también manda aquí los eventos de prueba de las cuentas conectadas: no son dinero de verdad.
  if (!ev.account || ev.livemode !== REAL) return bien();
  try {
    const r = await admin.from("cuentas_cobro").select("dueno").eq("cuenta", ev.account).maybeSingle();
    if (r.error) throw new Error(r.error.message);
    if (!r.data) return bien();
    switch (ev.type) {
      case "checkout.session.completed": case "checkout.session.async_payment_succeeded":
        await apuntar(ev.data.object as Stripe.Checkout.Session, r.data.dueno); break;
      case "charge.refunded": {
        const c = ev.data.object as Stripe.Charge;
        const u = await admin.from("cobros").update({ devuelto: c.amount_refunded }).eq("dueno", r.data.dueno)
          .eq("intento", typeof c.payment_intent === "string" ? c.payment_intent : c.payment_intent?.id ?? "-");
        if (u.error) throw new Error(u.error.message);
        break;
      }
      // Se vuelve a leer: los avisos pueden llegar desordenados.
      case "account.updated": await guardarCuenta(await stripe.accounts.retrieve(ev.account)); break;
      case "account.application.deauthorized": {
        const b = await admin.from("cuentas_cobro").delete().eq("cuenta", ev.account);
        if (b.error) throw new Error(b.error.message);
        break;
      }
    }
  } catch (e) {
    console.error(ev.type, e);
    return new Response("error", { status: 500 }); // Stripe lo reintentará
  }
  return bien();
});
