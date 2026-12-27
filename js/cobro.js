/* CheapQR — QR para cobrar: la pantalla que ve quien paga (Cobro.montar) y el formulario del negocio (Cobro.formulario).
 * El dinero se maneja siempre en céntimos (enteros). */
(function () {
  "use strict";
  var MONEDAS = { USD: "Dólar (USD)", MXN: "Peso mexicano (MXN)", EUR: "Euro (EUR)", BRL: "Real (BRL)", CAD: "Dólar canadiense (CAD)", GBP: "Libra (GBP)" };
  var COLORES = ["#1f4e9e", "#0f7a6c", "#b4232f", "#7a3e9d", "#9a5a12", "#22252e"];
  // Mínimo y máximo por pago, iguales que en el servidor (_shared/cobros.ts).
  var LIM = { MXN: [1000, 20000000], BRL: [100, 5000000] };
  var TX = {
    es: { pagar: "Pagar", solo: "Solo propina", cuanto: "¿Cuánto vas a pagar?", elige: "Elige qué vas a pagar", nota: "Mesa o factura (opcional)", propina: "¿Quieres dejar propina?", dejas: "¿Cuánta propina quieres dejar?",
      sin: "Sin propina", otra: "Otra", otraM: "Otra cantidad", total: "Total", incl: "Incluye # de propina", boton: "Pagar #", botonP: "Dejar # de propina", seguro: "Pago seguro con Stripe", listo: "Pago recibido", gracias: "¡Gracias por tu propina!", para: "Para", otro: "Hacer otro pago", muestra: "Es una muestra: no se cobró nada.", negocio: "Tu negocio", min: "Escribe al menos #", max: "El máximo es #", falta: "Elige qué vas a pagar", yendo: "Abriendo el pago…", previa: "Vista previa. Solo tú ves esta página: enciende tu QR para que funcione al escanearlo." },
    en: { pagar: "Pay", solo: "Tip only", cuanto: "How much are you paying?", elige: "Choose what you're paying for", nota: "Table or invoice (optional)", propina: "Would you like to leave a tip?", dejas: "How much would you like to tip?",
      sin: "No tip", otra: "Other", otraM: "Other amount", total: "Total", incl: "Includes # tip", boton: "Pay #", botonP: "Leave a # tip", seguro: "Secure payment with Stripe", listo: "Payment received", gracias: "Thank you for your tip!", para: "To", otro: "Make another payment", muestra: "This is a sample: nothing was charged.", negocio: "Your business", min: "Enter at least #", max: "The maximum is #", falta: "Choose what you're paying for", yendo: "Opening payment…", previa: "Preview. Only you can see this page: turn on your QR code so it works when scanned." }
  };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function boton(c, x) { var b = el("button", c, x); b.type = "button"; return b; }
  function dinero(c, moneda, lg) { return new Intl.NumberFormat(lg === "en" ? "en-US" : "es-US", { style: "currency", currency: MONEDAS[moneda] ? moneda : "USD", currencyDisplay: "narrowSymbol", minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(c / 100); }
  /** "1,250.50", "1.250,50" o "12,5" → céntimos. El último separador con 1 o 2 cifras detrás es el decimal. */
  function centimos(t) {
    t = String(t || "").replace(/[^\d.,]/g, ""); var m = t.match(/^(.*?)[.,](\d{1,2})$/), ent = (m ? m[1] : t).replace(/\D/g, ""), dec = m ? (m[2] + "0").slice(0, 2) : "00";
    return ent || m ? Math.min(+(ent || "0") * 100 + +dec, 1e11) : 0;
  }

  /** o: { idioma, pagar(datos) → promesa }. datos = { concepto (índice) | monto, propina, nota } */
  function montar(cont, p, o) {
    var lg = o.idioma === "en" ? "en" : "es", T = TX[lg], din = function (c) { return dinero(c, p.moneda, lg); };
    var fijo = p.modo === "fijo", MIN = (LIM[p.moneda] || [100])[0], MAX = (LIM[p.moneda] || [0, 1000000])[1], items = (p.precios || []).map(function (x, n) { return { que: x.que, c: x.c, n: n }; }).filter(function (x) { return x.que && x.c >= MIN; });
    var e = { solo: false, item: items.length === 1 ? 0 : -1, monto: 0, texto: "", nota: "", tip: 0, tipOtra: false, tipTexto: "", prop: 0, propTexto: "" };
    cont.textContent = ""; var s = el("div", "cb"); s.style.setProperty("--cb", COLORES.indexOf(p.color) < 0 ? COLORES[0] : p.color); cont.appendChild(s);
    function base() { return fijo ? (items[e.item] ? items[e.item].c : 0) : e.monto; }
    function propina() { return e.solo ? e.prop : !p.propina ? 0 : e.tipOtra ? centimos(e.tipTexto) : Math.round(base() * e.tip / 100); }
    function total() { return (e.solo ? 0 : base()) + propina(); }
    function monto(val, etiqueta, alCambiar, grande) {
      var l = el("label", grande ? "mt gr" : "mt"), i = el("input"); l.appendChild(el("span", "sim", dinero(0, p.moneda, lg).replace(/[\d.,\s]/g, "")));
      i.inputMode = "decimal"; i.autocomplete = "off"; i.placeholder = "0"; i.maxLength = 12; i.value = val; i.setAttribute("aria-label", etiqueta); i.addEventListener("input", function () { alCambiar(i.value); cuentas(); }); l.appendChild(i); return l;
    }
    var tot, sub, pg, err, chips;
    function cuentas() {
      var t = total(), pr = propina(); tot.textContent = din(t); sub.textContent = !e.solo && pr ? T.incl.replace("#", din(pr)) : "";
      pg.textContent = (e.solo ? T.botonP : T.boton).replace("#", t ? din(t) : "").replace(/\s+/g, " ").trim(); err.textContent = "";
      if (chips) chips.forEach(function (c) { var x = c.querySelector("small"); if (x) x.textContent = base() ? din(Math.round(base() * c._p / 100)) : ""; });
    }
    function opcion(txt, puesto, alTocar, small) { var b = boton("ch", txt); b.setAttribute("aria-pressed", !!puesto); if (small) b.appendChild(el("small")); b.addEventListener("click", alTocar); return b; }
    function pinta(foco) {
      s.textContent = ""; chips = null;
      var h = el("div", "cab"), nom = p.nombre || T.negocio; var ini = el("span", "ini", nom.trim().charAt(0).toUpperCase()), foto = p.logo && o.img ? o.img(p.logo) : "";
      if (foto) { ini.textContent = ""; var im = el("img"); im.src = foto; im.alt = ""; ini.appendChild(im); }
      if (o.previa) s.appendChild(el("p", "av", T.previa));
      var por = p.portada && o.img ? o.img(p.portada) : "";
      if (por) { var cu = el("div", "por"); cu.style.backgroundImage = 'url("' + por + '")'; s.appendChild(cu); h.className = "cab con"; }
      h.appendChild(ini); h.appendChild(el("h2", "", nom)); s.appendChild(h);
      var c = el("div", "cu"); s.appendChild(c);
      if (p.propina) {
        var g = el("div", "sg"); [[false, T.pagar], [true, T.solo]].forEach(function (x) { var b = boton("", x[1]); b.setAttribute("aria-pressed", e.solo === x[0]); b.addEventListener("click", function () { if (e.solo !== x[0]) { e.solo = x[0]; pinta(); } }); g.appendChild(b); }); c.appendChild(g);
      }
      if (e.solo) {
        c.appendChild(el("p", "pr", T.dejas)); var ps = el("div", "chs");
        (p.moneda === "MXN" ? [2000, 5000, 10000] : [200, 500, 1000]).forEach(function (v) { ps.appendChild(opcion(din(v), e.prop === v && !e.propTexto, function () { e.prop = v; e.propTexto = ""; pinta(); })); }); c.appendChild(ps);
        c.appendChild(monto(e.propTexto, T.otraM, function (v) { e.propTexto = v; e.prop = centimos(v); ps.querySelectorAll(".ch").forEach(function (b) { b.setAttribute("aria-pressed", false); }); })).insertBefore(el("small", "et", T.otraM), null);
      } else {
        if (fijo) {
          c.appendChild(el("p", "pr", T.elige)); var li = el("div", "li");
          items.forEach(function (x, i) { var b = boton("it"); b.setAttribute("aria-pressed", e.item === i); b.appendChild(el("span", "", x.que)); b.appendChild(el("b", "", din(x.c))); b.addEventListener("click", function () { e.item = i; pinta(); }); li.appendChild(b); }); c.appendChild(li);
        } else {
          c.appendChild(el("p", "pr", T.cuanto)); c.appendChild(monto(e.texto, T.cuanto, function (v) { e.texto = v; e.monto = centimos(v); }, true));
          var n = el("input", "nt"); n.placeholder = T.nota; n.setAttribute("aria-label", T.nota); n.maxLength = 60; n.value = e.nota; n.addEventListener("input", function () { e.nota = n.value; }); c.appendChild(n);
        }
        if (p.propina) {
          c.appendChild(el("p", "pr", T.propina)); var t = el("div", "chs"); chips = [];
          [0].concat(p.porcentajes || [5, 8, 12]).forEach(function (v) { var b = opcion(v + "%", !e.tipOtra && e.tip === v, function () { e.tipOtra = false; e.tip = v; pinta(); }, true); b._p = v; chips.push(b); t.appendChild(b); });
          t.appendChild(opcion(T.otra, e.tipOtra, function () { e.tipOtra = !e.tipOtra; e.tip = 0; pinta(e.tipOtra); })); c.appendChild(t);
          if (e.tipOtra) { var m = monto(e.tipTexto, T.otraM, function (v) { e.tipTexto = v; }); c.appendChild(m); if (foco) m.querySelector("input").focus({ preventScroll: true }); }
        }
      }
      var f = el("div", "pie-cb"), r = el("div", "tt"), d = el("div"); d.appendChild(el("span", "", T.total)); sub = el("small"); d.appendChild(sub); r.appendChild(d); tot = el("strong"); r.appendChild(tot); f.appendChild(r);
      err = el("p", "er"); err.setAttribute("role", "alert"); f.appendChild(err);
      pg = boton("pg"); pg.addEventListener("click", pagar); f.appendChild(pg);
      var q = el("p", "sq", T.seguro + " · CheapQR"); f.appendChild(q); s.appendChild(f); cuentas();
    }
    function pagar() {
      if (!e.solo && fijo && e.item < 0) { err.textContent = T.falta; return; }
      if (!e.solo && base() < MIN || total() < MIN) { err.textContent = T.min.replace("#", din(MIN)); return; }
      if (total() > MAX) { err.textContent = T.max.replace("#", din(MAX)); return; }
      var d = { solo: e.solo, item: !e.solo && fijo ? items[e.item].n : null, que: !e.solo && fijo ? items[e.item].que : "", monto: e.solo ? 0 : base(), propina: propina(), nota: e.solo || fijo ? "" : e.nota.trim() };
      pg.disabled = true; pg.textContent = T.yendo; o.pagar(d).then(function (r) { if (r !== "sigue") listo(d); }, function (x) { pg.disabled = false; cuentas(); err.textContent = x.message; });
    }
    function listo(d) {
      s.textContent = ""; var c = el("div", "ok"); c.setAttribute("role", "status"); c.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="32" r="28"/><path d="M20 33l8 8 16-17"/></svg>');
      c.appendChild(el("h2", "", d.solo ? T.gracias : T.listo)); c.appendChild(el("strong", "", din(d.monto + d.propina))); c.appendChild(el("p", "", T.para + " " + (p.nombre || T.negocio)));
      if (!d.solo && d.propina) c.appendChild(el("p", "", T.incl.replace("#", din(d.propina)))); if (o.muestra) c.appendChild(el("p", "mu", T.muestra));
      var b = boton("ot", T.otro); b.addEventListener("click", function () { if (o.otro) o.otro(); else montar(cont, p, o); }); c.appendChild(b); s.appendChild(c);
    }
    if (o.recibo) listo(o.recibo); else pinta();
  }

  /** Formulario del negocio: modifica p y llama a cambio(). */
  function formulario(cont, p, cambio) {
    var idi = p.idioma;
    cont.textContent = "";
    function grupo(t) { var g = el("fieldset", "grupo"); if (t) g.appendChild(el("legend", "", t)); cont.appendChild(g); return g; }
    function op(k, t, d, puesto, toca) { var b = boton("op"), x = el("span", "", t); if (d) x.appendChild(el("small", "", d)); b.appendChild(x); b.dataset.v = k; b.setAttribute("aria-pressed", puesto); b.addEventListener("click", toca); return b; }
    var g = grupo("Tu negocio"), c = el("div", "campo"), l = el("label", "f", "Nombre que verá tu cliente"), i = el("input", "inp"); i.id = "cb-nombre"; l.htmlFor = i.id; i.maxLength = 40; i.value = p.nombre; i.addEventListener("input", function () { p.nombre = i.value; cambio(); }); c.appendChild(l); c.appendChild(i); g.appendChild(c);
    var fl = el("div", "fila"), cm = el("div", "campo"), lm = el("label", "f", "Moneda"), sm = el("select", "inp"); sm.id = "cb-moneda"; lm.htmlFor = sm.id;
    Object.keys(MONEDAS).forEach(function (k) { var x = el("option", "", MONEDAS[k]); x.value = k; sm.appendChild(x); }); sm.value = p.moneda; sm.addEventListener("change", function () { p.moneda = sm.value; cambio(); }); cm.appendChild(lm); cm.appendChild(sm); fl.appendChild(cm);
    var cc = el("div", "campo"), co = el("div", "cols"); cc.appendChild(el("span", "f-t", "Color")); co.setAttribute("role", "group"); co.setAttribute("aria-label", "Color");
    COLORES.forEach(function (k, n) { var b = boton("col"); b.style.background = k; b.setAttribute("aria-label", "Color " + (n + 1)); b.setAttribute("aria-pressed", p.color === k); b.addEventListener("click", function () { p.color = k; co.querySelectorAll(".col").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); cambio(); }); co.appendChild(b); }); cc.appendChild(co); fl.appendChild(cc); g.appendChild(fl);
    var ci = el("div", "campo"), li = el("label", "f", "Idioma de tu página"), si = el("select", "inp"); si.id = "cb-idioma"; li.htmlFor = si.id;
    [["en", "🇺🇸 English"], ["es", "🇪🇸 Español"]].forEach(function (x) { var y = el("option", "", x[1]); y.value = x[0]; si.appendChild(y); }); si.value = idi === "en" ? "en" : "es";
    si.addEventListener("change", function () { p.idioma = si.value; cambio(); }); ci.appendChild(li); ci.appendChild(si); g.appendChild(ci);

    var gq = grupo("Qué vas a cobrar"), oq = el("div", "ops"), lp = el("div", "pcs");
    [["libre", "Tu cliente escribe el monto", "Restaurantes, tiendas, facturas"], ["fijo", "Precios fijos", "Cortes, clases, servicios"]].forEach(function (x) {
      oq.appendChild(op(x[0], x[1], x[2], p.modo === x[0], function () { p.modo = x[0]; oq.querySelectorAll(".op").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === p.modo); }); lp.classList.toggle("hidden", p.modo !== "fijo"); cambio(); }));
    }); gq.appendChild(oq); gq.appendChild(lp); lp.classList.toggle("hidden", p.modo !== "fijo");
    function precios(foco) {
      lp.textContent = "";
      p.precios.forEach(function (x, n) {
        var r = el("div", "pc"), a = el("input", "inp"), b = el("input", "inp"), q = boton("btn btn-g btn-sm", "Quitar"); a.maxLength = 40; a.placeholder = "Qué es"; a.setAttribute("aria-label", "Qué es"); a.value = x.que; b.inputMode = "decimal"; b.maxLength = 10; b.placeholder = "Precio"; b.setAttribute("aria-label", "Precio"); b.value = x.c ? (x.c / 100).toFixed(x.c % 100 ? 2 : 0) : "";
        a.addEventListener("input", function () { x.que = a.value; cambio(); }); b.addEventListener("input", function () { x.c = centimos(b.value); cambio(); }); q.addEventListener("click", function () { p.precios.splice(n, 1); precios(); cambio(); });
        r.appendChild(a); r.appendChild(b); r.appendChild(q); lp.appendChild(r); if (foco && n === p.precios.length - 1) a.focus();
      });
      if (p.precios.length < 10) { var m = boton("btn btn-s btn-sm", "+ Añadir precio"); m.addEventListener("click", function () { p.precios.push({ que: "", c: 0 }); precios(true); }); lp.appendChild(m); }
    }
    precios();

    var gp = grupo("Propinas"), ot = el("div", "ops"), pp = el("div", "pps"); 
    [["1", "Con propina", "Al pagar, o solo propina"], ["", "Sin propina", "Solo el pago"]].forEach(function (x) { ot.appendChild(op(x[0], x[1], x[2], !!p.propina === !!x[0], function () { p.propina = !!x[0]; ot.querySelectorAll(".op").forEach(function (b) { b.setAttribute("aria-pressed", !!b.dataset.v === p.propina); }); pp.classList.toggle("hidden", !p.propina); cambio(); })); });
    gp.appendChild(ot); gp.appendChild(pp); pp.classList.toggle("hidden", !p.propina); pp.appendChild(el("span", "f-t", "Porcentajes sugeridos"));
    var fp = el("div", "pcts"); p.porcentajes.forEach(function (v, n) { var w = el("label", "pct"), x = el("input", "inp"); x.inputMode = "numeric"; x.maxLength = 2; x.value = v; x.setAttribute("aria-label", "Porcentaje"); x.addEventListener("input", function () { var k = parseInt(x.value, 10); if (k > 0 && k < 100) { p.porcentajes[n] = k; cambio(); } }); x.addEventListener("blur", function () { x.value = p.porcentajes[n]; }); w.appendChild(x); w.appendChild(el("span", "", "%")); fp.appendChild(w); }); pp.appendChild(fp);
  }
  window.Cobro = { montar: montar, formulario: formulario, MONEDAS: Object.keys(MONEDAS), centimos: centimos, dinero: dinero, COLORES: COLORES };
})();
