// CheapQR — servidor de cobros: lo llama la página cuando el cliente elige plan,
// cambia de plan, añade o quita un QR extra, o quiere ver sus facturas / cancelar.
import type Stripe from "npm:stripe@17.7.0";
import { admin, aplicarBoda, CORS, json, menuSinProbar, precio, precioPropio, propio, sincronizar, tieneMenu, SITIO, stripe, type Periodo, type Plan } from "../_shared/comun.ts";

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
    /** Extras que ya se pagaron en este periodo: si elimina uno, su lugar se conserva hasta que termine. */
    const pagados = () => c.pagados_hasta && new Date(c.pagados_hasta) > new Date() ? Number(c.extras_pagados) || 0 : 0;
    /** Apunta los extras pagados antes de bajar la cantidad. En la prueba todavía no se ha pagado ninguno. */
    async function conservarLugar(s: Stripe.Subscription, extras: number) {
      if (s.status !== "active" || !c.vigente_hasta) return;
      const r = await admin.from("cuentas").update({ extras_pagados: Math.max(pagados(), extras), pagados_hasta: c.vigente_hasta }).eq("dueno", user.id);
      if (r.error) throw new Error(r.error.message);
    }
    /** Cierra las páginas de pago del plan que dejó abiertas en otra ventana: así no se suscribe dos veces. */
    async function cerrarAbiertas(cu: string) {
      const a = await stripe.checkout.sessions.list({ customer: cu, status: "open", limit: 100 });
      for (const x of a.data) if (!x.metadata?.qr) await stripe.checkout.sessions.expire(x.id).catch(() => {});
    }
    /** El QR que se va a encender al pagar. Festivos y Fiestas no tienen prueba gratis: se cobran el mismo día. */
    async function qrElegido(): Promise<{ id: string; festivo: boolean; error?: string }> {
      const no = (error: string) => ({ id: "", festivo: false, error });
      const r = await admin.from("qrs").select("id,pagina").eq("dueno", user.id);
      if (r.error) throw new Error(r.error.message);
      // deno-lint-ignore no-explicit-any
      const esFestivo = (x: any) => ["festivo", "fiesta"].includes(x.pagina?.tipo);
      if (!d.qr) return { id: "", festivo: r.data.length > 0 && r.data.every(esFestivo) };
      const q = r.data.find((x) => x.id === d.qr);
      if (!q) return no("no_encontrado");
      if (propio(q.pagina)) return no("pago_propio");
      if (!String(q.pagina?.nombre ?? "").trim()) return no("sin_nombre");
      if (q.pagina?.tipo === "cobro") {
        // Nadie paga ni empieza su prueba antes de poder cobrar con su QR.
        const l = await admin.from("cuentas_cobro").select("lista").eq("dueno", user.id).maybeSingle();
        if (l.error) throw new Error(l.error.message);
        if (!l.data?.lista) return no("sin_conectar");
        if (q.pagina.modo === "fijo" && !q.pagina.precios?.length) return no("sin_precios");
      }
      return { id: q.id, festivo: esFestivo(q) };
    }
    const alEditor = (id: string, extra = "") => new URL("editor.html", volver).href + "?id=" + encodeURIComponent(id) + extra;

    switch (d.accion) {
      // Ya no se paga ningún QR aparte: comprar un QR es tener un plan. Queda por si alguien tiene abierta una página antigua.
      case "pagar_especial": return json({ error: "sin_plan" }, 409);

      // Lo que se le va a cobrar por este Menú: $19 o $7, y si todavía tiene sus 3 días gratis.
      case "precio_menu": {
        const cu = c.stripe_cliente, extra = !!cu && await tieneMenu(cu, String(d.qr ?? ""));
        return json({ monto: extra ? 7 : 19, prueba: !extra && (!cu || await menuSinProbar(cu)) });
      }

      // Menú ($19 al mes, con 3 días gratis la primera vez) y Bodas ($39 una vez, sin prueba): cada QR con su propio pago, aparte de los planes.
      case "pagar_propio": {
        const r = await admin.from("qrs").select("id,pagina,esp_sub,esp_hasta").eq("id", String(d.qr ?? "")).eq("dueno", user.id).maybeSingle();
        if (r.error) throw new Error(r.error.message);
        const q = r.data, k = propio(q?.pagina);
        if (!q || !k) return json({ error: "no_encontrado" }, 404);
        if (!String(q.pagina?.nombre ?? "").trim()) return json({ error: "sin_nombre" }, 409);
        if (q.esp_hasta && new Date(q.esp_hasta) > new Date()) return json({ error: "ya_activo" }, 409);
        const cu = await cliente();
        if (q.esp_sub) {
          // La renovación no pasó: se paga esa misma factura, sin abrir otra suscripción.
          const v = await stripe.subscriptions.retrieve(q.esp_sub, { expand: ["latest_invoice"] }).catch(() => null);
          const f = v?.latest_invoice as Stripe.Invoice | null;
          if (v?.status === "past_due" && f?.status === "open" && f.hosted_invoice_url) return json({ url: f.hosted_invoice_url });
        }
        // Lo que dejó abierto en otra ventana se cierra, y lo que ya pagó no se cobra dos veces.
        const a = await stripe.checkout.sessions.list({ customer: cu, limit: 100 });
        for (const x of a.data) {
          // También los otros Menús que dejó a medias: así la prueba gratis no se usa dos veces.
          if (x.status === "open" && k === "menu" && x.metadata?.tipo === "menu" && x.metadata.qr !== q.id) await stripe.checkout.sessions.expire(x.id).catch(() => {});
          if (x.metadata?.qr !== q.id) continue;
          if (x.status === "open") await stripe.checkout.sessions.expire(x.id).catch(() => {});
          else if (await aplicarBoda(x)) {
            const h = await admin.from("qrs").select("esp_hasta").eq("id", q.id).single();
            if (h.data?.esp_hasta && new Date(h.data.esp_hasta) > new Date()) return json({ error: "ya_activo" }, 409);
          }
        }
        const subs = await stripe.subscriptions.list({ customer: cu, status: "all", limit: 100 });
        const suya = subs.data.find((x) => x.metadata?.qr === q.id && ["active", "trialing"].includes(x.status));
        if (suya) { await sincronizar(suya, user.id); return json({ error: "ya_activo" }, 409); }
        const extra = k === "menu" && await tieneMenu(cu, q.id), monto = k === "boda" ? 39 : extra ? 7 : 19;
        const gratis = k === "menu" && !extra && await menuSinProbar(cu);
        // Nadie paga un precio distinto del que acaba de ver en la pantalla.
        if ((d.espera && d.espera !== monto) || (typeof d.prueba === "boolean" && d.prueba !== gratis)) return json({ error: "precio_cambio" }, 409);
        const metadata = { dueno: user.id, qr: q.id, tipo: k };
        const s = await stripe.checkout.sessions.create({
          customer: cu, client_reference_id: user.id, metadata, payment_method_types: ["card"],
          line_items: [{ price: await precioPropio(extra ? "menu_extra" : k), quantity: 1 }],
          ...(k === "menu" ? {
            mode: "subscription" as const, payment_method_collection: "always" as const,
            subscription_data: { metadata, ...(gratis ? { trial_period_days: DIAS_PRUEBA, trial_settings: { end_behavior: { missing_payment_method: "cancel" as const } } } : {}) },
          }
            : { mode: "payment" as const, payment_intent_data: { metadata, receipt_email: user.email } }),
          expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
          locale: d.idioma === "es" ? "es" : "en",
          success_url: alEditor(q.id, gratis ? "&pago=prueba" : "&pago=ok"), cancel_url: alEditor(q.id, "&pago=cancelado"),
        });
        return json({ url: s.url });
      }

      // Antes de borrar un QR del plan: si tenía un QR extra, se deja de cobrar. Nunca cancela el plan: para eso está «cancelar_plan».
      // La misma regla está en js/panel.js, que se la explica al cliente antes de confirmar.
      case "quitar_qr": {
        const r = await admin.from("qrs").select("id,estado,pagina").eq("dueno", user.id);
        if (r.error) throw new Error(r.error.message);
        const q = r.data.find((x) => x.id === d.qr);
        if (!q) return json({ error: "no_encontrado" }, 404);
        if (propio(q.pagina)) return json({ ok: true, efecto: "nada" }); // Menú y Bodas no ocupan lugar del plan
        const s = await suscripcion();
        const quedan = r.data.filter((x) => !propio(x.pagina)).length - 1, activo = q.estado === "activo";
        const base = s?.items.data.find((it) => /^cheapqr_(normal|plus)_/.test(it.price.lookup_key ?? ""));
        const ex = s?.items.data.find((it) => /^cheapqr_extra_/.test(it.price.lookup_key ?? ""));
        const extras = ex?.quantity ?? 0, lugares = (/^cheapqr_plus_/.test(base?.price.lookup_key ?? "") ? 3 : 1) + extras;
        // Un borrador que no ocupaba lugar no cambia el cobro.
        const efecto = !s ? "nada" : extras > 0 && (activo || quedan < lugares) ? "extra" : "nada";
        // Si en otra ventana cambió algo, no se hace nada distinto de lo que el cliente leyó y aceptó.
        if (d.espera && d.espera !== efecto) return json({ error: "lista_cambio" }, 409);
        if (!s || efecto === "nada") return json({ ok: true, efecto });
        // Se apaga primero: al bajar los lugares del plan no debe apagarse otro QR en vez de este.
        const estado = async (v: string) => {
          const x = await admin.from("qrs").update({ estado: v }).eq("id", q.id).eq("dueno", user.id);
          if (x.error) throw new Error(x.error.message);
        };
        if (activo) await estado("borrador");
        let n: Stripe.Subscription;
        try {
          n = await stripe.subscriptions.update(s.id, {
            items: [extras === 1 ? { id: ex!.id, deleted: true } : { id: ex!.id, quantity: extras - 1 }],
            ...cobroDeCambio(s, false), expand: ["items.data.price"],
          });
        } catch (e) {
          if (activo) await estado("activo");
          throw e;
        }
        await conservarLugar(s, extras);
        await sincronizar(n, user.id);
        return json({ ok: true, efecto });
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
        const q = await qrElegido();
        if (q.error) return json({ error: q.error }, 409);
        if (q.festivo) return json({ error: "sin_prueba" }, 409);
        const qr = q.id;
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
        const q = d.qr ? await qrElegido() : null;
        if (q?.error) return json({ error: q.error }, 409);
        await cerrarAbiertas(await cliente());
        const plan = d.plan as Plan, periodo = d.periodo as Periodo;
        const items = [{ price: await precio("base", plan, periodo), quantity: 1 }];
        if (c.extras > 0) items.push({ price: await precio("extra", plan, periodo), quantity: c.extras });
        const s = await stripe.checkout.sessions.create({
          mode: "subscription",
          customer: await cliente(),
          client_reference_id: user.id,
          line_items: items,
          metadata: { dueno: user.id, encender: q?.id ?? "" },
          subscription_data: { metadata: { dueno: user.id } },
          allow_promotion_codes: true,
          locale: d.idioma === "es" ? "es" : "en",
          success_url: q ? alEditor(q.id, "&pago=ok") : volver + "?pago=ok",
          cancel_url: q ? alEditor(q.id, "&pago=cancelado") : volver + "?pago=cancelado",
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
        // Plan nuevo, periodo nuevo: los lugares pagados del anterior ya no cuentan.
        await admin.from("cuentas").update({ extras_pagados: 0, pagados_hasta: null }).eq("dueno", user.id);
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
        // En los 3 días gratis solo funcionan los QR que activó: los extras, después del primer cobro.
        if (nuevo > actual && s.status === "trialing") return json({ error: "en_prueba" }, 409);
        const items = ex
          ? [nuevo === 0 ? { id: ex.id, deleted: true } : { id: ex.id, quantity: nuevo }]
          : [{ price: await precio("extra", m[1] as Plan, m[2] as Periodo), quantity: 1 }];
        // Añadir: se cobra al momento lo que queda del periodo. Quitar: sin reembolso del periodo actual.
        // Si ese lugar ya se pagó en este periodo, hoy no se cobra otra vez: se suma desde el próximo pago.
        const n = await stripe.subscriptions.update(s.id, {
          items, ...cobroDeCambio(s, nuevo > actual && pagados() <= actual),
          payment_behavior: "error_if_incomplete", expand: ["items.data.price"],
        });
        if (nuevo < actual) await conservarLugar(s, actual);
        await sincronizar(n, user.id);
        return json({ ok: true });
      }

      // Cancelar el plan desde «Mis QR»: funciona hasta el final de lo pagado (o de la prueba) y no se vuelve a cobrar.
      case "cancelar_plan": {
        const s = await suscripcion();
        if (!s) return json({ error: "sin_plan" }, 409);
        // Con un cobro fallido se corta ya, para que no se siga intentando.
        const n = s.status === "past_due"
          ? await stripe.subscriptions.cancel(s.id, { expand: ["items.data.price"] })
          : await stripe.subscriptions.update(s.id, { cancel_at_period_end: true, expand: ["items.data.price"] });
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
        const hechas = await stripe.checkout.sessions.list({ customer: cu, status: "complete", limit: 100 });
        for (const s of hechas.data) await aplicarBoda(s);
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

