/* CheapQR — portada de "Cobrar": se arma y se prueba aquí mismo. */
document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  var V = window.VQR, en = V.lang === "en", tel = document.getElementById("tel"), t = 0;
  var p = { tipo: "cobro", idioma: en ? "en" : "es", nombre: en ? "Moon Café" : "Café Luna", moneda: "USD", color: window.Cobro.COLORES[0], modo: "libre", propina: true, porcentajes: [10, 15, 20],
    precios: en ? [{ que: "Haircut", c: 2000 }, { que: "Haircut and beard", c: 3000 }] : [{ que: "Corte de pelo", c: 2000 }, { que: "Corte y barba", c: 3000 }] };
  function ver() { window.Cobro.montar(tel, p, { idioma: p.idioma, muestra: true, pagar: function () { return new Promise(function (r) { setTimeout(r, 700); }); } }); }
  window.Cobro.formulario(document.getElementById("creador"), p, function () { clearTimeout(t); t = setTimeout(ver, 200); });
  document.getElementById("otra").addEventListener("click", ver);
  document.getElementById("crear-esp").addEventListener("click", function () { V.aviso("Es una muestra: todavía no se pueden crear QR de cobro.", "bad"); });
  ver();
  V.api("yo").then(function (yo) {
    if (!yo.sesion) return; var e = document.querySelector('[data-zona="entrar"]'), c = document.querySelector('[data-zona="crear"]');
    e.textContent = "Mis QR"; e.href = "panel.html"; c.textContent = "Ir a mi panel"; c.href = "panel.html";
  }).catch(function () {});
});
