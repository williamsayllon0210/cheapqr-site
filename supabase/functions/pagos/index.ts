// CheapQR — servidor de cobros: lo llama la página cuando el cliente elige plan,
// cambia de plan, añade o quita un QR extra, o quiere ver sus facturas / cancelar.
import type Stripe from "npm:stripe@17.7.0";
import { admin, CORS, json, precio, precioEspecial, sincronizar, SITIO, stripe, type Periodo, type Plan } from "../_shared/comun.ts";

const PLANES = ["normal", "plus"], PERIODOS = ["mes", "trimestre", "anual"], DIAS_PRUEBA = 3;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    // ¿Quién llama? Se comprueba con la sesión del cliente, nunca con datos que mande la página.
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const u = await admin.auth.getUser(token);
    if (u.error || !u.data.user) return json({ error: "sesion" }, 401);
    const user = u.data.user;
    const d = await req.json().catch(() => ({}));
    const volver = typeof d.volver === "string" && /^https:\/\/(cheapqr\.online|cheapqr\.onrender\.com)\//.test(d.volver)
      ? d.volver.replace(/[?#].*$/, "") : SITIO + "planes.html";

    await admin.from("cuentas").upsert({ dueno: user.id }, { onConflict: "dueno", ignoreDuplicates: true });
    const { data: c } = await admin.from("cuentas").select("*").eq("dueno", user.id).single();

    // Cliente de Stripe de esta cuenta (se crea la primera vez).
    // Un cliente creado en el modo de prueba no existe en el modo real (y al revés): se olvida y se crea de nuevo.
    if (c.stripe_cliente) {
      const ok = await stripe.customers.retrieve(c.stripe_cliente).then((x) => !("deleted" in x && x.deleted), () => false);
      if (!ok) {
        await admin.from("cuentas").update({ stripe_cliente: null, stripe_sub: null }).eq("dueno", user.id);
        c.stripe_cliente = null; c.stripe_sub = null;
      }
    }
    const idioma = d.idioma === "es" ? "es-419" : "en";

    async function cliente(): Promise<string> {
      if (c.stripe_cliente) {
        // Los recibos de Stripe llegan en el idioma que el cliente usa en la página.
        await stripe.customers.update(c.stripe_cliente, { preferred_locales: [idioma] }).catch(() => {});
        return c.stripe_cliente;
      }
      const cu = await stripe.customers.create({ email: user.email, preferred_locales: [idioma], metadata: { dueno: user.id } });
      await admin.from("cuentas").update({ stripe_cliente: cu.id }).eq("dueno", user.id);
      c.stripe_cliente = cu.id;
      return cu.id;
    }
    async function suscripcion() {
      if (!c.stripe_sub) return null;
      const s = await stripe.subscriptions.retrieve(c.stripe_sub, { expand: ["items.data.price"] }).catch(() => null);
      if (!s) return null;
      return ["active", "trialing", "past_due"].includes(s.status) ? s : null;
    }

    /** El QR de Festivos o Fiestas que pide el cliente, solo si es suyo. */
    async function miEspecial() {
      const r = await admin.from("qrs").select("id,pagina,especial,esp_sub").eq("id", String(d.qr ?? "")).eq("dueno", user.id).maybeSingle();
      if (r.error) throw new Error(r.error.message);
      return r.data?.especial ? r.data : null;
    }
    /** Dentro de los 3 días no se cobra ningún cambio: se conserva la fecha del primer cobro. Después, se cobra la diferencia al momento. */
    const cobroDeCambio = (s: Stripe.Subscription, cobrar: boolean) => s.status === "trialing" && s.trial_end
      ? { trial_end: s.trial_end, proration_behavior: "none" as const }
      : { proration_behavior: cobrar ? "always_invoice" as const : "none" as const };
    /** Cierra las páginas de pago del plan que dejó abiertas en otra ventana: así no se suscribe dos veces. */
    async function cerrarAbiertas(cu: string) {
      const a = await stripe.checkout.sessions.list({ customer: cu, status: "open", limit: 100 });
      for (const x of a.data) if (!x.metadata?.qr) await stripe.checkout.sessions.expire(x.id).catch(() => {});
    }
    const alEditor = (id: string, extra = "") => new URL("editor.html", volver).href + "?id=" + encodeURIComponent(id) + extra;

    switch (d.accion) {
      // Festivos y Fiestas: $9 al mes por ese QR, sin prueba y aparte del plan.
      case "pagar_especial": {
        const q = await miEspecial();
        if (!q) return json({ error: "no_encontrado" }, 404);
        const nombre = String(q.pagina?.nombre ?? "").trim(), tipo = ["fiesta", "cobro"].includes(q.pagina.tipo) ? q.pagina.tipo : "festivo";
        if (!nombre) return json({ error: "sin_nombre" }, 400);
        if (tipo === "cobro") {
          // Nadie paga la cuota antes de poder cobrar con su QR.
          const l = await admin.from("cuentas_cobro").select("lista").eq("dueno", user.id).maybeSingle();
          if (l.error) throw new Error(l.error.message);
          if (!l.data?.lista) return json({ error: "sin_conectar" }, 409);
          if (q.pagina.modo === "fijo" && !q.pagina.precios?.length) return json({ error: "sin_precios" }, 400);
        }
        if (q.esp_sub) {
          const s = await stripe.subscriptions.retrieve(q.esp_sub).catch(() => null);
          if (s && ["active", "trialing", "past_due"].includes(s.status)) return json({ error: "ya_activo" }, 409);
        }
        const cu = await cliente();
        // Si dejó otra página de pago abierta para este QR, se cierra: así no se paga dos veces.
        const abiertas = await stripe.checkout.sessions.list({ customer: cu, status: "open", limit: 100 });
        for (const a of abiertas.data) if (a.metadata?.qr === q.id) await stripe.checkout.sessions.expire(a.id).catch(() => {});
        const metadata = { dueno: user.id, qr: q.id, tipo };
        const s = await stripe.checkout.sessions.create({
          mode: "subscription", customer: cu, client_reference_id: user.id, metadata,
          line_items: [{ price: await precioEspecial(tipo), quantity: 1 }],
          subscription_data: { metadata, description: `QR: ${nombre}`.slice(0, 200) },
          expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
          locale: d.idioma === "es" ? "es" : "en",
          success_url: alEditor(q.id, "&pago=ok"), cancel_url: alEditor(q.id, "&pago=cancelado"),
        });
        return json({ url: s.url });
      }

      // Antes de borrar el QR: se cancela su cobro al momento.
      case "soltar_especial": {
        const q = await miEspecial();
        if (!q) return json({ error: "no_encontrado" }, 404);
        if (q.esp_sub) {
          const s = await stripe.subscriptions.retrieve(q.esp_sub);
          if (!["canceled", "incomplete_expired"].includes(s.status)) await stripe.subscriptions.cancel(s.id);
          await sincronizar(s, user.id);
        }
        return json({ ok: true });
      }

      // Primera vez: queda suscrito con la tarjeta vinculada, hoy paga $0 y a los 3 días se cobra solo si no canceló.
      case "probar": {
        if (!PLANES.includes(d.plan) || !PERIODOS.includes(d.periodo)) return json({ error: "plan_invalido" }, 400);
        if (await suscripcion()) return json({ error: "ya_suscrito" }, 409);
        if (c.prueba_desde || c.vigente_desde) return json({ error: "prueba_usada" }, 409);
        let qr = "";
        if (d.qr) {
          const r = await admin.from("qrs").select("id,pagina,especial").eq("id", String(d.qr)).eq("dueno", user.id).maybeSingle();
          if (r.error) throw new Error(r.error.message);
          if (!r.data || r.data.especial) return json({ error: "no_encontrado" }, 404);
          if (!String(r.data.pagina?.nombre ?? "").trim()) return json({ error: "sin_nombre" }, 400);
          qr = r.data.id;
        }
        const cu = await cliente();
        // Una sola prueba por cuenta, aunque el aviso de Stripe todavía no haya llegado a la base de datos.
        const previas = await stripe.subscriptions.list({ customer: cu, status: "all", limit: 100 });
        if (previas.data.some((s) => !s.metadata?.qr && !["incomplete", "incomplete_expired"].includes(s.status))) return json({ error: "prueba_usada" }, 409);
        await cerrarAbiertas(cu);
        const s = await stripe.checkout.sessions.create({
          mode: "subscription", customer: cu, client_reference_id: user.id,
          line_items: [{ price: await precio("base", d.plan as Plan, d.periodo as Periodo), quantity: 1 }],
          metadata: { dueno: user.id, encender: qr },
          payment_method_collection: "always",
          subscription_data: { metadata: { dueno: user.id }, trial_period_days: DIAS_PRUEBA, trial_settings: { end_behavior: { missing_payment_method: "cancel" } } },
          expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
          locale: d.idioma === "es" ? "es" : "en",
          success_url: qr ? alEditor(qr, "&pago=prueba") : volver + "?pago=prueba",
          cancel_url: qr ? alEditor(qr, "&pago=cancelado") : volver + "?pago=cancelado",
        });
        return json({ url: s.url });
      }

      // Primera compra (o renovar tras vencer): página de pago segura de Stripe.
      case "pagar": {
        if (!PLANES.includes(d.plan) || !PERIODOS.includes(d.periodo)) return json({ error: "plan_invalido" }, 400);
        const viva = await suscripcion();
        if (viva?.status === "past_due" && viva.latest_invoice) {
          // No se pudo cobrar: se paga esa misma factura con otra tarjeta, en vez de abrir una segunda suscripción.
          const f = await stripe.invoices.retrieve(typeof viva.latest_invoice === "string" ? viva.latest_invoice : viva.latest_invoice.id!);
          if (f.status === "open" && f.hosted_invoice_url) return json({ url: f.hosted_invoice_url });
        }
        if (viva) return json({ error: "ya_suscrito" }, 409);
        await cerrarAbiertas(await cliente());
        const plan = d.plan as Plan, periodo = d.periodo as Periodo;
        const items = [{ price: await precio("base", plan, periodo), quantity: 1 }];
        if (c.extras > 0) items.push({ price: await precio("extra", plan, periodo), quantity: c.extras });
        const s = await stripe.checkout.sessions.create({
          mode: "subscription",
          customer: await cliente(),
          client_reference_id: user.id,
          line_items: items,
          subscription_data: { metadata: { dueno: user.id } },
          allow_promotion_codes: true,
          locale: d.idioma === "es" ? "es" : "en",
          success_url: volver + "?pago=ok",
          cancel_url: volver + "?pago=cancelado",
        });
        return json({ url: s.url });
      }

      // Cambiar de plan o de periodo: Stripe descuenta lo no usado y cobra la diferencia al momento.
      case "cambiar": {
        if (!PLANES.includes(d.plan) || !PERIODOS.includes(d.periodo)) return json({ error: "plan_invalido" }, 400);
        const s = await suscripcion();
        if (!s) return json({ error: "sin_plan" }, 409);
        const plan = d.plan as Plan, periodo = d.periodo as Periodo;
        const items: { id?: string; price?: string; quantity?: number; deleted?: boolean }[] = [];
        let extras = 0;
        // Se quitan los artículos actuales y se ponen los del plan nuevo, conservando los QR extra.
        for (const it of s.items.data) {
          if (/^cheapqr_extra_/.test(it.price.lookup_key ?? "")) extras += it.quantity ?? 0;
          items.push({ id: it.id, deleted: true });
        }
        items.push({ price: await precio("base", plan, periodo), quantity: 1 });
        if (extras > 0) items.push({ price: await precio("extra", plan, periodo), quantity: extras });
        const n = await stripe.subscriptions.update(s.id, {
          items, ...cobroDeCambio(s, true), payment_behavior: "error_if_incomplete",
          cancel_at_period_end: false, expand: ["items.data.price"],
        });
        await sincronizar(n, user.id);
        return json({ ok: true });
      }

      // Añadir (+1) o quitar (-1) un QR extra.
      case "extra": {
        const s = await suscripcion();
        if (!s) return json({ error: "sin_plan" }, 409);
        const base = s.items.data.find((it) => /^cheapqr_(normal|plus)_/.test(it.price.lookup_key ?? ""));
        const ex = s.items.data.find((it) => /^cheapqr_extra_/.test(it.price.lookup_key ?? ""));
        const m = /^cheapqr_(normal|plus)_(mes|trimestre|anual)$/.exec(base?.price.lookup_key ?? "");
        if (!m) return json({ error: "plan_invalido" }, 409);
        const actual = ex?.quantity ?? 0, nuevo = actual + (d.cambio === -1 ? -1 : 1);
        if (nuevo < 0) return json({ error: "sin_extras" }, 409);
        if (nuevo > 50) return json({ error: "maximo" }, 409);
        const items = ex
          ? [nuevo === 0 ? { id: ex.id, deleted: true } : { id: ex.id, quantity: nuevo }]
          : [{ price: await precio("extra", m[1] as Plan, m[2] as Periodo), quantity: 1 }];
        // Añadir: se cobra al momento lo que queda del periodo. Quitar: sin reembolso del periodo actual.
        const n = await stripe.subscriptions.update(s.id, {
          items, ...cobroDeCambio(s, nuevo > actual),
          payment_behavior: "error_if_incomplete", expand: ["items.data.price"],
        });
        await sincronizar(n, user.id);
        return json({ ok: true });
      }

      // Facturas, cambiar tarjeta o cancelar: portal seguro de Stripe.
      case "portal": {
        if (!c.stripe_cliente) return json({ error: "sin_plan" }, 409);
        const confs = await stripe.billingPortal.configurations.list({ limit: 20 });
        let conf = confs.data.find((x) => x.metadata?.app === "cheapqr" && x.active);
        if (!conf) {
          conf = await stripe.billingPortal.configurations.create({
            metadata: { app: "cheapqr" },
            business_profile: { headline: "CheapQR", privacy_policy_url: SITIO + "privacidad.html", terms_of_service_url: SITIO + "terminos.html" },
            features: {
              invoice_history: { enabled: true },
              payment_method_update: { enabled: true },
              customer_update: { enabled: true, allowed_updates: ["email", "address", "name"] },
              subscription_cancel: { enabled: true, mode: "at_period_end", cancellation_reason: { enabled: true, options: ["too_expensive", "unused", "switched_service", "other"] } },
            },
          });
        }
        // Desde un QR de Festivos o Fiestas se vuelve a su editor, y "cancelar" abre justo la suya.
        const q = d.qr ? await miEspecial() : null;
        const p = await stripe.billingPortal.sessions.create({
          customer: c.stripe_cliente, configuration: conf.id, return_url: q ? alEditor(q.id, "&pago=portal") : volver,
          ...(q?.esp_sub && d.cancelar ? { flow_data: { type: "subscription_cancel" as const, subscription_cancel: { subscription: q.esp_sub } } } : {}),
          locale: d.idioma === "es" ? "es" : "en",
        });
        return json({ url: p.url });
      }

      // Por si el aviso de Stripe tarda: vuelve a leer la suscripción y actualiza la cuenta.
      case "revisar": {
        const cu = c.stripe_cliente;
        if (!cu) return json({ ok: true });
        const subs = await stripe.subscriptions.list({ customer: cu, status: "all", limit: 100, expand: ["data.items.data.price"] });
        const viva = subs.data.find((s) => !s.metadata?.qr && ["active", "trialing", "past_due"].includes(s.status));
        if (viva) await sincronizar(viva, user.id);
        for (const s of subs.data) if (s.metadata?.qr) await sincronizar(s, user.id);
        return json({ ok: true });
      }
    }
    return json({ error: "accion" }, 400);
  } catch (e) {
    console.error(e);
    // deno-lint-ignore no-explicit-any
    const err = e as any;
    if (err?.type === "StripeCardError" || err?.code === "card_declined") return json({ error: "tarjeta" }, 402);
    return json({ error: "servidor" }, 500);
  }
});

