/* CheapQR — la carta del QR de Menú: secciones, carrito y pago. Los importes van en céntimos; el servidor
 * (supabase/functions/_shared/pedidos.ts) vuelve a hacer las mismas cuentas con el menú guardado. */
(function () {
  "use strict";
  var TX = {
    es: { llamar: "Llamar", llegar: "Cómo llegar", mesa: "Mesa", agotado: "Agotado", anadir: "Añadir", ver: "Ver pedido", tu: "Tu pedido", cerrar: "Cerrar", menos: "Quitar uno", mas: "Añadir uno", donde: "Mesa o nombre", dondeEj: "Ej.: Mesa 4, o Ana", nota: "¿Algo que deba saber la cocina?", op: "(opcional)", notaEj: "Ej.: sin cebolla",
      alergia: "Si tienes una alergia, avísale también al personal.", propina: "Propina", sin: "Sin propina", sub: "Subtotal", imp: "Impuesto", total: "Total", pagar: "Pagar #", yendo: "Abriendo el pago…", seguro: "Pago seguro con Stripe", falta: "Escribe tu mesa o tu nombre.", min: "El pedido mínimo es #", listo: "¡Pedido recibido!", num: "Tu número", para: "Para", muestra: "Es una muestra: no se cobró nada.", otro: "Volver al menú", previa: "Vista previa. Solo tú ves esta página.", hecho: "Menú hecho con", secs: "Secciones del menú", vacio: "El menú está casi listo. Vuelve pronto." },
    en: { llamar: "Call", llegar: "Directions", mesa: "Table", agotado: "Sold out", anadir: "Add", ver: "View order", tu: "Your order", cerrar: "Close", menos: "Remove one", mas: "Add one", donde: "Table or name", dondeEj: "E.g. Table 4, or Ana", nota: "Anything the kitchen should know?", op: "(optional)", notaEj: "E.g. no onion",
      alergia: "If you have an allergy, please tell the staff too.", propina: "Tip", sin: "No tip", sub: "Subtotal", imp: "Tax", total: "Total", pagar: "Pay #", yendo: "Opening payment…", seguro: "Secure payment with Stripe", falta: "Enter your table or your name.", min: "The minimum order is #", listo: "Order received!", num: "Your number", para: "For", muestra: "This is a sample: nothing was charged.", otro: "Back to the menu", previa: "Preview. Only you can see this page.", hecho: "Menu made with", secs: "Menu sections", vacio: "The menu is almost ready. Check back soon." }
  };
  var MIN = { MXN: 1000 };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function bot(c, x, fn) { var b = el("button", c, x); b.type = "button"; if (fn) b.addEventListener("click", fn); return b; }
  function web(u) { try { var x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ""; } catch (e) { return ""; } }
  function dinero(c, m, lg) { return new Intl.NumberFormat(lg === "en" ? "en-US" : "es-US", { style: "currency", currency: m || "USD", currencyDisplay: "narrowSymbol", minimumFractionDigits: c % 100 ? 2 : 0 }).format(c / 100); }
  function impuesto(sub, tasa) { tasa = Number(tasa); return tasa > 0 && tasa <= 25 ? Math.round(sub * tasa / 100) : 0; }

  /** o: { idioma, img, pide (acepta pedidos), mesa, previa, muestra, credito, clave, pagar(datos) → promesa, recibo, otro } */
  function montar(cont, p, o) {
    var lg = o.idioma === "en" ? "en" : "es", T = TX[lg], mon = p.moneda || "USD", din = function (c) { return dinero(c, mon, lg); };
    var K = "cqr-pedido-" + (o.clave || ""), car = {}, e = { donde: o.mesa ? T.mesa + " " + o.mesa : "", nota: "", tip: 0 };
    var menu = (p.menu || []).map(function (s, si) { return { t: s.titulo, l: (s.cosas || []).map(function (x, i) { return { s: si, i: i, que: x.que, det: x.det, precio: x.precio, c: x.c || 0, ago: x.agotado === true, foto: x.foto ? foto(x.foto) : "" }; }) }; }).filter(function (s) { return s.l.length; });
    var todo = {}; menu.forEach(function (s) { s.l.forEach(function (x) { todo[x.s + "-" + x.i] = x; }); });
    function foto(n) { var g = (p.galeria || []).filter(function (y) { return y.img === n || String(y.img).split("/").pop() === n; })[0]; return g && o.img ? o.img(g.img) : ""; }
    // El carrito sobrevive si la persona vuelve atrás desde la página de pago.
    if (o.clave) try { var g = JSON.parse(sessionStorage.getItem(K)); if (g) { Object.keys(g.car).forEach(function (k) { var x = todo[k]; if (x && x.que === g.car[k].que && x.c && !x.ago) car[k] = Math.min(20, g.car[k].n); }); e.nota = g.nota || ""; if (!o.mesa) e.donde = g.donde || ""; } } catch (_) {}
    function guarda() { if (!o.clave) return; try { var x = {}; Object.keys(car).forEach(function (k) { x[k] = { n: car[k], que: todo[k].que }; }); sessionStorage.setItem(K, JSON.stringify({ car: x, nota: e.nota, donde: e.donde })); } catch (_) {} }
    function cuantos() { return Object.keys(car).reduce(function (t, k) { return t + car[k]; }, 0); }
    function sub() { return Object.keys(car).reduce(function (t, k) { return t + car[k] * todo[k].c; }, 0); }
    function cuentas() { var s = sub(), i = impuesto(s, p.impuesto), t = p.propina ? Math.round(s * e.tip / 100) : 0; return { s: s, i: i, t: t, todo: s + i + t }; }
    function poner(k, d) { var n = Math.max(0, Math.min(20, (car[k] || 0) + d)); if (n) car[k] = n; else delete car[k]; guarda(); }

    cont.textContent = ""; var r = el("div", "mn"); r.style.setProperty("--m", /^#[0-9a-f]{6}$/i.test(p.color || "") ? p.color : "#b4232f"); cont.appendChild(r);
    if (o.recibo) return fin(o.recibo);
    var barra, lis;
    if (o.previa) r.appendChild(el("p", "mn-av", T.previa));
    var por = p.portada && o.img ? o.img(p.portada) : ""; if (por) { var d = el("div", "mn-por"); d.style.backgroundImage = 'url("' + por + '")'; r.appendChild(d); }
    var cab = el("header", "mn-cab"), lo = p.logo && o.img ? o.img(p.logo) : "", nom = p.nombre || (lg === "en" ? "Your restaurant" : "Tu restaurante");
    if (lo) { var im = el("img"); im.src = lo; im.alt = ""; cab.appendChild(im); } else cab.appendChild(el("span", "ini", nom.trim().charAt(0).toUpperCase()));
    var tx = el("div"); tx.appendChild(el("h1", "", nom)); if (p.eslogan) tx.appendChild(el("p", "", p.eslogan)); cab.appendChild(tx); r.appendChild(cab);
    var c = p.contacto || {}, con = el("div", "mn-con"), tel = String(c.telefono || "").replace(/[^0-9+]/g, ""), mapa = web(c.mapa) || (c.direccion ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(c.direccion) : "");
    if (tel) { var a = el("a", "", T.llamar); a.href = "tel:" + tel; con.appendChild(a); } if (mapa) { var b = el("a", "", T.llegar); b.href = mapa; b.target = "_blank"; b.rel = "noopener"; con.appendChild(b); }
    Object.keys(p.redes || {}).forEach(function (k) { var u = web(p.redes[k]); if (u) { var z = el("a", "", k === "x" ? "X" : k.charAt(0).toUpperCase() + k.slice(1).replace("tok", "Tok").replace("tube", "Tube")); z.href = u; z.target = "_blank"; z.rel = "noopener"; con.appendChild(z); } });
    if (con.children.length) r.appendChild(con);
    if (o.mesa && o.pide) r.appendChild(el("div", "mn-mesa", T.mesa + " " + o.mesa));
    var nav = el("nav", "mn-sec"); nav.setAttribute("aria-label", T.secs); var con2 = menu.filter(function (s) { return s.t; });
    lis = el("div", "mn-lis"); if (!menu.length) lis.appendChild(el("p", "", T.vacio));
    menu.forEach(function (s) {
      var h = el("h2", "", s.t || ""); if (s.t) lis.appendChild(h);
      if (s.t && con2.length > 1) { var q = bot("", s.t, function () { h.scrollIntoView({ behavior: "smooth" }); }); s.b = q; s.h = h; nav.appendChild(q); }
      s.l.forEach(function (x) { lis.appendChild(plato(x)); });
    });
    if (nav.children.length) {
      r.appendChild(nav); var marca = function () { var y = null; menu.forEach(function (s) { if (s.h && s.h.getBoundingClientRect().top < 130) y = s; }); y = y || con2[0]; menu.forEach(function (s) { if (s.b) s.b.setAttribute("aria-current", s === y); }); };
      window.addEventListener("scroll", marca, { passive: true, capture: true }); setTimeout(marca);
    }
    r.appendChild(lis);
    if (o.credito) { var cr = el("p", "mn-cre", T.hecho + " "), ca = el("a", "", "CheapQR"); ca.href = "https://cheapqr.online/"; ca.target = "_blank"; ca.rel = "noopener"; cr.appendChild(ca); r.appendChild(cr); }
    barra = bot("mn-car", "", abrir); barra.appendChild(el("span")); barra.appendChild(el("span")); r.appendChild(barra); pinta();

    function pinta() {
      var n = cuantos(); barra.hidden = !n; barra.style.display = n ? "" : "none"; lis.classList.toggle("conb", !!n);
      barra.children[0].textContent = T.ver + " · " + n; barra.children[1].textContent = din(sub());
      lis.querySelectorAll(".mas").forEach(function (b) { var q = car[b._k] || 0; b.textContent = q || "+"; b.classList.toggle("n", !!q); b.setAttribute("aria-label", T.anadir + " " + todo[b._k].que + (q ? " (" + q + ")" : "")); });
    }
    function plato(x) {
      var f = el("div", "mn-pl" + (x.ago ? " ago" : "")), t = el("div"); t.appendChild(el("b", "", x.que)); if (x.det) t.appendChild(el("p", "", x.det));
      if (x.ago) t.appendChild(el("span", "mn-ag", T.agotado)); else if (x.c || x.precio) t.appendChild(el("span", "pr", x.c ? din(x.c) : x.precio)); f.appendChild(t);
      var m = null; if (o.pide && x.c && !x.ago) { m = bot("mas", "+", function () { poner(x.s + "-" + x.i, 1); pinta(); }); m._k = x.s + "-" + x.i; }
      if (x.foto) { var w = el("div", "ft"), i = el("img"); i.src = x.foto; i.alt = ""; i.loading = "lazy"; w.appendChild(i); if (m) w.appendChild(m); f.appendChild(w); } else if (m) f.appendChild(m);
      return f;
    }
    function abrir() {
      var h = el("div", "mn-hoja"), f = el("form"), ls = el("div"), dl = el("dl"), er = el("p", "er"), pg = el("button", "pg"), tips = null; f.noValidate = true; h.setAttribute("role", "dialog"); h.setAttribute("aria-modal", "true"); h.setAttribute("aria-label", T.tu); er.setAttribute("role", "alert"); pg.type = "submit";
      function cerrar() { h.remove(); document.removeEventListener("keydown", esc); pinta(); if (!barra.hidden) barra.focus(); }
      function esc(x) { if (x.key === "Escape") cerrar(); }
      document.addEventListener("keydown", esc); h.addEventListener("click", function (x) { if (x.target === h) cerrar(); });
      var c0 = el("div", "cb0"), eq = bot("x", "×", cerrar); eq.setAttribute("aria-label", T.cerrar); c0.appendChild(el("h2", "", T.tu)); c0.appendChild(eq); f.appendChild(c0); f.appendChild(ls);
      function campo(t, k, ej, max, op) { var l = el("label", "c", t + " "), i = el("input", "in"); if (op) l.appendChild(el("small", "", T.op)); i.maxLength = max; i.placeholder = ej; i.value = e[k]; i.addEventListener("input", function () { e[k] = i.value; guarda(); }); l.appendChild(i); f.appendChild(l); return i; }
      var iM = null; if (!o.mesa) iM = campo(T.donde, "donde", T.dondeEj, 40); campo(T.nota, "nota", T.notaEj, 160, true); f.appendChild(el("p", "sq", T.alergia));
      if (p.propina) {
        f.appendChild(el("label", "c", T.propina)); tips = el("div", "tips");
        [0].concat(p.porcentajes || [15, 18, 20]).forEach(function (v) { var z = bot("", v ? v + "%" : T.sin, function () { e.tip = v; linea(); }); z._v = v; if (v) z.appendChild(el("small")); tips.appendChild(z); }); f.appendChild(tips);
      }
      f.appendChild(dl); f.appendChild(er); f.appendChild(pg); f.appendChild(el("p", "sq", T.seguro));
      function linea() {
        ls.textContent = ""; Object.keys(car).forEach(function (k) {
          var x = todo[k], w = el("div", "mn-ln"), ct = el("div", "ct"), me = bot("", "−", function () { poner(k, -1); cuantos() ? linea() : cerrar(); }), ma = bot("", "+", function () { poner(k, 1); linea(); });
          me.setAttribute("aria-label", T.menos + ": " + x.que); ma.setAttribute("aria-label", T.mas + ": " + x.que); ct.appendChild(me); ct.appendChild(el("b", "", car[k])); ct.appendChild(ma);
          w.appendChild(el("span", "", x.que)); w.appendChild(ct); w.appendChild(el("em", "", din(x.c * car[k]))); ls.appendChild(w);
        });
        var q = cuentas(); dl.textContent = ""; function d(t, v, k) { dl.appendChild(el("dt", k, t)); dl.appendChild(el("dd", k, din(v))); }
        if (q.i || q.t) d(T.sub, q.s); if (q.i) d(T.imp, q.i); if (q.t) d(T.propina, q.t); d(T.total, q.todo, "tt"); pg.textContent = T.pagar.replace("#", din(q.todo)); er.textContent = "";
        if (tips) [].forEach.call(tips.children, function (z) { z.setAttribute("aria-pressed", z._v === e.tip); var s = z.querySelector("small"); if (s) s.textContent = din(Math.round(q.s * z._v / 100)); });
      }
      f.addEventListener("submit", function (x) {
        x.preventDefault(); var q = cuentas(), mi = MIN[mon] || 100;
        if (!e.donde.trim()) { er.textContent = T.falta; if (iM) iM.focus(); return; }
        if (q.s < mi) { er.textContent = T.min.replace("#", din(mi)); return; }
        var ped = Object.keys(car).map(function (k) { var z = todo[k]; return { s: z.s, i: z.i, n: car[k], c: z.c, que: z.que }; }), det = ped.map(function (z) { return z.n + "× " + z.que; }).join("\n");
        pg.disabled = true; pg.textContent = T.yendo;
        o.pagar({ pedido: ped, propina: q.t, total: q.todo, donde: e.donde.trim(), nota: e.nota.trim() }).then(function (v) { if (v === "sigue") return; h.remove(); document.removeEventListener("keydown", esc); car = {}; guarda(); fin({ numero: 27, detalle: det, total: q.todo, donde: e.donde.trim() }); },
          function (z) { pg.disabled = false; linea(); er.textContent = z.message; });
      });
      linea(); h.appendChild(f); r.appendChild(h); eq.focus({ preventScroll: true });
    }
    function fin(d) {
      if (o.clave) try { sessionStorage.removeItem(K); } catch (_) {}
      r.textContent = ""; var f = el("div", "mn-fin"); f.setAttribute("role", "status"); f.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="32" r="28"/><path d="M20 33l8 8 16-17"/></svg>');
      f.appendChild(el("h1", "", T.listo)); if (d.numero) { f.appendChild(el("p", "", T.num)); f.appendChild(el("div", "num", d.numero)); } if (d.donde) f.appendChild(el("p", "", T.para + " " + d.donde));
      if (d.detalle) f.appendChild(el("pre", "", d.detalle)); f.appendChild(el("p", "", T.total + ": " + din(d.total))); if (o.muestra) f.appendChild(el("p", "", T.muestra));
      f.appendChild(bot("pg", T.otro, function () { if (o.otro) o.otro(); else montar(cont, p, o); })); r.appendChild(f); window.scrollTo(0, 0);
    }
  }
  window.Menu = { montar: montar, impuesto: impuesto, dinero: dinero };
})();
