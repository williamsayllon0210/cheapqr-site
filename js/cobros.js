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
      b.addEventListener("click", function () { b.disabled = true; V.api("pedido_listo", { id: a.id, listo: true }).then(function () { a.listo = new Date().toISOString(); cocina(); }).catch(function (e) { b.disabled = false; V.aviso(e.message, "bad"); }); }); k.appendChild(b); c.appendChild(k);
    });
    document.title = (p.length ? "(" + p.length + ") " : "") + (en ? "Orders" : "Pedidos") + " — CheapQR";
  }
  function timbre() { if (!audio) return; [0, .22, .44].forEach(function (t) { var o = audio.createOscillator(), g = audio.createGain(), i = audio.currentTime + t; o.frequency.value = 880; g.gain.setValueAtTime(.0001, i); g.gain.exponentialRampToValueAtTime(.5, i + .02); g.gain.exponentialRampToValueAtTime(.0001, i + .2); o.connect(g); g.connect(audio.destination); o.start(i); o.stop(i + .22); }); }
  $("sonido").addEventListener("click", function () { var C = window.AudioContext || window.webkitAudioContext; if (!C) return; if (!audio) audio = new C(); audio.resume(); timbre(); this.textContent = en ? "✓ Sound on" : "✓ Sonido activado"; });
  function cargar() {
    return V.api("cobros", { id: ID, pedidos: menu }).then(function (r) {
      lista = r.cobros; pintar(); cocina(); var ult = lista.reduce(function (m, a) { return !m || a.id > m.id ? a : m; }, null), u = ult ? ult.id : 0;
      if (vistos >= 0 && u > vistos) { V.aviso((menu ? (en ? "New order: " : "Nuevo pedido: ") : en ? "New payment: " : "Nuevo pago: ") + din(ult.monto + ult.propina, ult.moneda), "ok"); timbre(); } vistos = u;
    });
  }
  V.exigirSesion().then(function () { return V.api("qr_get", { id: ID }); }).then(function (r) {
    var p = r.qr.pagina; menu = p.clase === "menu"; if (p.tipo !== "cobro" && !menu) { location.replace("panel.html"); return; }
    moneda = p.moneda; if (menu) { document.querySelector("h1").textContent = en ? "Orders" : "Pedidos"; $("cocina").classList.remove("hidden"); } $("negocio").textContent = p.nombre; $("editar").href = "editor.html?id=" + encodeURIComponent(ID);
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
