/* CheapQR — pagos y propinas recibidos con un QR para cobrar (solo los ve su dueño). */
document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  var V = window.VQR, en = V.lang === "en", $ = function (i) { return document.getElementById(i); }, ID = new URLSearchParams(location.search).get("id") || "", lista = [], moneda = "USD", vistos = -1, menu = false, audio = null;
  if (!/^[a-z0-9]{4,16}$/.test(ID)) { location.replace("panel.html"); return; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function din(c, m) { return window.Cobro.dinero(c, m || moneda, V.lang); }
  function neto(a) { return a.monto + a.propina - a.devuelto; }
  function cuando(f) { return new Date(f).toLocaleString(en ? "en-US" : "es", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); }
  function que(a) { return [a.detalle ? a.concepto + " · " + a.detalle.replace(/\n/g, ", ") : a.concepto || (a.monto ? (en ? "Payment" : "Pago") : (en ? "Tip only" : "Solo propina")), a.nota].filter(Boolean).join(" · "); }
  function pintar() {
    var h = new Date(), hoy = new Date(h.getFullYear(), h.getMonth(), h.getDate()), mes = new Date(h.getFullYear(), h.getMonth(), 1), t = { h: 0, m: 0, p: 0 };
    // Los totales van en la moneda actual del QR: no se mezclan monedas distintas.
    lista.forEach(function (a) { if (a.moneda !== moneda) return; var f = new Date(a.fecha); if (f >= hoy) t.h += neto(a); if (f >= mes) { t.m += neto(a); t.p += a.devuelto >= a.monto + a.propina ? 0 : a.propina; } });
    if (menu) return dias();
    $("n-hoy").textContent = din(t.h); $("n-mes").textContent = din(t.m); $("n-pro").textContent = din(t.p);
    $("vacio").classList.toggle("hidden", !!lista.length); $("tabla").classList.toggle("hidden", !lista.length); $("csv").disabled = !lista.length;
    var tb = $("tabla").querySelector("tbody"); tb.textContent = "";
    lista.forEach(function (a) {
      var r = el("tr"), n = el("td", "nm", que(a)), z = el("td", "nu"); n.setAttribute("data-no-tr", "");
      r.appendChild(el("td", "fe", cuando(a.fecha))); r.appendChild(n); r.appendChild(el("td", "nu", a.propina ? din(a.propina, a.moneda) : "–"));
      z.appendChild(el("b", "", din(a.monto + a.propina, a.moneda))); if (a.devuelto) { z.appendChild(document.createTextNode(" ")); z.appendChild(el("span", "tag tag-warn", (en ? "Refunded " : "Devuelto ") + din(a.devuelto, a.moneda))); }
      r.appendChild(z); tb.appendChild(r);
    });
  }
  /* Pedidos del QR de Menú, del más antiguo al más nuevo. Los devueltos por completo no se preparan. */
  function cocina() {
    if (!menu) return; var c = $("peds"), p = lista.filter(function (a) { return a.detalle && !a.listo && a.devuelto < a.monto + a.propina; }).reverse(); c.textContent = ""; $("sin-ped").classList.toggle("hidden", !!p.length);
    p.forEach(function (a) {
      var k = el("div", "ped card"), h = el("div", "a"), b = el("button", "btn btn-p btn-block", en ? "Done" : "Listo"), m = Math.max(0, Math.floor((Date.now() - new Date(a.fecha)) / 6e4)); k.setAttribute("data-no-tr", ""); b.type = "button";
      h.appendChild(el("span", "n", "#" + ((a.id - 1) % 999 + 1))); h.appendChild(el("small", "", m < 1 ? (en ? "just now" : "ahora") : m < 120 ? m + " min" : cuando(a.fecha))); k.appendChild(h);
      k.appendChild(el("div", "d", a.concepto)); k.appendChild(el("pre", "", a.detalle)); if (a.nota) k.appendChild(el("div", "no", a.nota)); k.appendChild(el("small", "", (en ? "Paid " : "Pagado ") + din(a.monto + a.propina, a.moneda)));
      b.addEventListener("click", function () { b.disabled = true; V.api("pedido_listo", { id: a.id, listo: true }).then(function () { a.listo = new Date().toISOString(); cocina(); dias(); }).catch(function (e) { b.disabled = false; V.aviso(e.message, "bad"); }); }); k.appendChild(b); c.appendChild(k);
    });
    document.title = (p.length ? "(" + p.length + ") " : "") + (en ? "Orders" : "Órdenes") + " — CheapQR";
  }
  /* Órdenes por día: se descargan en PDF y se borran de CheapQR. Nada de esto se queda guardado más de 7 días. */
  function dia(f) { f = new Date(f); return new Date(f.getFullYear(), f.getMonth(), f.getDate()); }
  function entera(a) { return a.devuelto >= a.monto + a.propina; }
  function hora(f) { return new Date(f).toLocaleTimeString(en ? "en-US" : "es-US", { hour: "numeric", minute: "2-digit" }); }
  function num(a) { return "#" + ((a.id - 1) % 999 + 1); }
  function sumas(l) { var t = { s: 0, i: 0, p: 0, d: 0 }; l.forEach(function (a) { t.s += a.monto - a.impuesto; t.i += a.impuesto; t.p += a.propina; t.d += a.devuelto; }); t.t = t.s + t.i + t.p - t.d; return t; }
  function estado(a) { return entera(a) ? (en ? "Refunded" : "Devuelto") : a.listo ? (en ? "Done" : "Entregado") : (en ? "To prepare" : "Por preparar"); }
  function dias() {
    var c = $("dias"), hoy = dia(new Date()), g = {}, orden = []; c.textContent = "";
    lista.forEach(function (a) { var k = +dia(a.fecha); if (!g[k]) { g[k] = []; orden.push(k); } g[k].push(a); }); if (!g[+hoy]) { g[+hoy] = []; orden.push(+hoy); } orden.sort(function (a, b) { return b - a; });
    var antes = orden.filter(function (k) { return k < +hoy; }).length; $("av-dias").classList.toggle("hidden", !antes);
    var th = sumas(g[+hoy]); $("n-hoy").textContent = g[+hoy].length; $("n-mes").textContent = din(th.t); $("n-pro").textContent = din(th.p);
    orden.forEach(function (k) {
      var l = g[k], t = sumas(l), d = new Date(k), s = el("section", "card dia"), h = el("div", "cab"), x = el("div"), bt = el("div", "bt"); s.setAttribute("data-no-tr", "");
      x.appendChild(el("h2", "", (k === +hoy ? (en ? "Today, " : "Hoy, ") : "") + d.toLocaleDateString(en ? "en-US" : "es", { weekday: k === +hoy ? undefined : "long", day: "numeric", month: "long" })));
      var vence = new Date(k); vence.setDate(vence.getDate() + 7); x.appendChild(el("p", "", l.length ? l.length + (en ? (l.length === 1 ? " order · " : " orders · ") : l.length === 1 ? " orden · " : " órdenes · ") + din(t.t) + (k === +hoy ? "" : (en ? " · deleted on " : " · se borra el ") + vence.toLocaleDateString(en ? "en-US" : "es", { day: "numeric", month: "short" })) : (en ? "No orders yet." : "Todavía no hay órdenes."))); h.appendChild(x);
      if (l.length) {
        var b = el("button", "btn btn-s btn-sm", en ? "Download PDF" : "Descargar PDF"), z = el("button", "btn btn-p btn-sm", en ? "Close the day" : "Cerrar el día"); b.type = z.type = "button";
        b.addEventListener("click", function () { b.disabled = true; pdf(l, d).catch(mal).then(function () { b.disabled = false; }); });
        z.addEventListener("click", function () {
          if (l.some(function (a) { return !a.listo && !entera(a); })) { V.aviso(en ? "There are still orders to prepare that day." : "Ese día todavía tiene órdenes por preparar.", "bad"); return; }
          z.disabled = true; pdf(l, d).then(function () { cierre = { l: l, desde: d, t: x.firstChild.textContent }; $("mc-d").textContent = cierre.t + " · " + l.length + (en ? " orders" : " órdenes"); V.abrir("m-cerrar"); }).catch(mal).then(function () { z.disabled = false; });
        });
        bt.appendChild(b); bt.appendChild(z); h.appendChild(bt);
      }
      s.appendChild(h);
      l.forEach(function (a) {
        var r = el("div", "ord"), m = el("div", "q"); r.appendChild(el("b", "h", hora(a.fecha))); m.appendChild(el("b", "", num(a) + " · " + a.concepto)); m.appendChild(el("p", "", a.detalle.replace(/\n/g, ", "))); if (a.nota) m.appendChild(el("p", "no", a.nota)); r.appendChild(m);
        var v = el("div", "v"); v.appendChild(el("b", "", din(a.monto + a.propina, a.moneda))); v.appendChild(el("small", "", estado(a))); r.appendChild(v); s.appendChild(r);
      }); c.appendChild(s);
    });
  }
  var cierre = null, libPDF = null, local = "";
  function mal(e) { console.error(e); V.aviso(en ? "Couldn't create the PDF. Check your connection and try again." : "No se pudo crear el PDF. Revisa tu conexión e inténtalo de nuevo.", "bad"); }
  function conPDF() { return libPDF || (libPDF = new Promise(function (si, no) { var s = document.createElement("script"); s.src = "lib/jspdf.js?v=20270205"; s.onload = function () { si(window.jspdf.jsPDF); }; s.onerror = function () { libPDF = null; no(new Error("pdf")); }; document.head.appendChild(s); })); }
  function pdf(l, d) {
    return conPDF().then(function (J) {
      // Las letras del PDF no traen emojis: se quitan para que no salgan signos raros.
      function tx(v) { return String(v).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/[^\n\x20-\x7e\u00a1-\u00ff]/g, " ").replace(/ +/g, " ").trim(); }
      var D = new J({ unit: "pt", format: "letter" }), y = 0, M = 40, X = [M, 100, 145, 235, 490, 572], al = D.internal.pageSize.getHeight(), t = sumas(l);
      function fila(c, neg) { D.setFont("helvetica", neg ? "bold" : "normal"); [0, 1, 2, 3].forEach(function (k) { D.text(c[k], X[k], y); }); D.text(c[4], X[4], y, { align: "right" }); D.text(c[5], X[5], y, { align: "right" }); }
      function cabeza(d0) { y = d0 || 50; D.setFontSize(10); D.setTextColor(95, 92, 112); fila(en ? ["Time", "No.", "Table / name", "Order", "Tip", "Total"] : ["Hora", "N.º", "Mesa / nombre", "Orden", "Propina", "Total"], true); D.setDrawColor(200); D.line(M, y + 6, X[5], y + 6); D.setTextColor(27, 26, 36); y += 22; }
      D.setFont("helvetica", "bold"); D.setFontSize(20); D.text(D.splitTextToSize(tx(local) || "CheapQR", 530)[0], M, 56); D.setFont("helvetica", "normal"); D.setFontSize(12);
      D.text(tx((en ? "Orders for " : "Órdenes del ") + d.toLocaleDateString(en ? "en-US" : "es", { weekday: "long", day: "numeric", month: "long", year: "numeric" })), M, 76);
      D.setFillColor(241, 239, 250); D.roundedRect(M, 92, 532, 48, 8, 8, "F"); D.setFontSize(12); D.text(tx(l.length + (en ? (l.length === 1 ? " order" : " orders") : l.length === 1 ? " orden" : " órdenes")), M + 16, 120);
      D.setFont("helvetica", "bold"); D.setFontSize(18); D.text(tx((en ? "Day total: " : "Total del día: ") + din(t.t)), X[5] - 16, 122, { align: "right" }); cabeza(170);
      l.slice().reverse().forEach(function (a) {
        D.setFontSize(10); D.setFont("helvetica", "normal"); var q = D.splitTextToSize(tx(a.detalle) + (a.nota ? "\n" + (en ? "Note: " : "Nota: ") + tx(a.nota) : "") + (a.devuelto ? "\n" + (en ? "Refunded " : "Devuelto ") + tx(din(a.devuelto, a.moneda)) : ""), 205), w = D.splitTextToSize(tx(a.concepto), 84), alto = Math.max(q.length, w.length) * 11.5 + 12;
        if (y + alto > al - 50) { D.addPage(); cabeza(); D.setFontSize(10); }
        fila([tx(hora(a.fecha)), num(a), w, q, a.propina ? tx(din(a.propina, a.moneda)) : "-", tx(din(a.monto + a.propina, a.moneda))]); y += alto; D.setDrawColor(235); D.line(M, y - 9, X[5], y - 9); y += 4;
      });
      if (y > al - 150) { D.addPage(); y = 60; } y += 10; D.setFontSize(11);
      [[en ? "Orders" : "Órdenes", String(l.length)], ["Subtotal", din(t.s)], t.i ? [en ? "Tax" : "Impuesto", din(t.i)] : 0, [en ? "Tips" : "Propinas", din(t.p)], t.d ? [en ? "Refunds" : "Devoluciones", "-" + din(t.d)] : 0, ["Total", din(t.t)]].filter(Boolean).forEach(function (k, i, z) { D.setFont("helvetica", i === z.length - 1 ? "bold" : "normal"); D.text(k[0], 400, y); D.text(tx(k[1]), X[5], y, { align: "right" }); y += 17; });
      D.setFont("helvetica", "normal"); D.setFontSize(9); D.setTextColor(95, 92, 112); D.text(en ? "Before Stripe's fee." : "Antes de la comisión de Stripe.", M, y + 8);
      var n = D.getNumberOfPages(); for (var i = 1; i <= n; i++) { D.setPage(i); D.text(i + " / " + n, X[5], al - 24, { align: "right" }); D.text("CheapQR", M, al - 24); }
      function z2(v) { return ("0" + v).slice(-2); } V.descargar(D.output("blob"), (en ? "orders-" : "ordenes-") + d.getFullYear() + "-" + z2(d.getMonth() + 1) + "-" + z2(d.getDate()) + ".pdf");
    });
  }
  $("mc-ok").addEventListener("click", function () {
    var b = this, f = new Date(cierre.desde); f.setDate(f.getDate() + 1); b.disabled = true;
    // Solo hasta la última orden que está en el PDF: si entró otra mientras tanto, se queda.
    var ult = cierre.l.reduce(function (m, a) { return Math.max(m, +new Date(a.fecha)); }, 0) + 1;
    V.api("pedidos_cerrar", { id: ID, desde: cierre.desde.toISOString(), hasta: new Date(Math.min(+f, ult)).toISOString() }).then(cargar).then(function () { V.cerrar("m-cerrar"); V.aviso(en ? "Day closed. The orders are only in your PDF." : "Día cerrado. Las órdenes quedan solo en tu PDF.", "ok"); }).catch(function (e) { V.aviso(e.message, "bad"); }).then(function () { b.disabled = false; });
  });
  function timbre() { if (!audio) return; [0, .22, .44].forEach(function (t) { var o = audio.createOscillator(), g = audio.createGain(), i = audio.currentTime + t; o.frequency.value = 880; g.gain.setValueAtTime(.0001, i); g.gain.exponentialRampToValueAtTime(.5, i + .02); g.gain.exponentialRampToValueAtTime(.0001, i + .2); o.connect(g); g.connect(audio.destination); o.start(i); o.stop(i + .22); }); }
  $("sonido").addEventListener("click", function () { var C = window.AudioContext || window.webkitAudioContext; if (!C) return; if (!audio) audio = new C(); audio.resume(); timbre(); despierta(); this.textContent = en ? "✓ Sound on" : "✓ Sonido activado"; });
  /* Con el sonido puesto, la tablet no se apaga sola mientras esta página esté a la vista. */
  function despierta() { if (audio && navigator.wakeLock && !document.hidden) navigator.wakeLock.request("screen").catch(function () {}); }
  document.addEventListener("visibilitychange", despierta);
  function cargar() {
    return V.api("cobros", { id: ID, pedidos: menu }).then(function (r) {
      lista = r.cobros; pintar(); cocina(); var ult = lista.reduce(function (m, a) { return !m || a.id > m.id ? a : m; }, null), u = ult ? ult.id : 0;
      if (vistos >= 0 && u > vistos) { V.aviso((menu ? (en ? "New order: " : "Nueva orden: ") : en ? "New payment: " : "Nuevo pago: ") + din(ult.monto + ult.propina, ult.moneda), "ok"); timbre(); } vistos = Math.max(vistos, u);
    });
  }
  V.exigirSesion().then(function () { return V.api("qr_get", { id: ID }); }).then(function (r) {
    var p = r.qr.pagina; menu = p.clase === "menu"; if (p.tipo !== "cobro" && !menu) { location.replace("panel.html"); return; }
    moneda = p.moneda; if (menu) { document.querySelector("h1").textContent = en ? "Orders" : "Órdenes"; $("cocina").classList.remove("hidden"); $("lista").classList.add("hidden"); $("csv").classList.add("hidden"); $("ordenes").classList.remove("hidden"); [["n-hoy", en ? "orders today" : "órdenes hoy"], ["n-mes", en ? "sales today" : "ventas de hoy"], ["n-pro", en ? "tips today" : "propinas de hoy"]].forEach(function (x) { var q = $(x[0]).nextElementSibling; q.setAttribute("data-no-tr", ""); q.textContent = x[1]; }); } local = p.nombre; $("negocio").textContent = p.nombre; $("editar").href = "editor.html?id=" + encodeURIComponent(ID);
    return cargar().then(function () { $("cuerpo").classList.remove("hidden"); $("carga").classList.add("hidden"); setInterval(function () { if (menu || !document.hidden) cargar().catch(function () {}); }, menu ? 8000 : 15000); });
  }).catch(function (e) { if (e.message !== "sin sesión" && e.status !== 401) { V.aviso(e.message, "bad"); $("carga").textContent = e.message; } });
  $("csv").addEventListener("click", function () {
    function c(v) { v = String(v); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
    function n(x) { return (x / 100).toFixed(2); }
    var t = [en ? ["Date", "Description", "Amount", "Tip", "Refunded", "Currency"] : ["Fecha", "Concepto", "Monto", "Propina", "Devuelto", "Moneda"]].concat(lista.map(function (a) { return [cuando(a.fecha), que(a), n(a.monto), n(a.propina), n(a.devuelto), a.moneda]; }))
      .map(function (f) { return f.map(c).join(","); }).join("\r\n");
    V.descargar(new Blob(["\ufeff" + t], { type: "text/csv;charset=utf-8" }), (en ? "payments-" : "pagos-") + ID + ".csv");
  });
});
