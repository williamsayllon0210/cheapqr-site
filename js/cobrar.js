/* CheapQR — portada de "Cobrar": se arma y se prueba aquí mismo. */
document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  var V = window.VQR, en = V.lang === "en", tel = document.getElementById("tel"), t = 0;
  var EJ = en ? "Moon Café" : "Café Luna", p = { tipo: "cobro", idioma: en ? "en" : "es", nombre: EJ, moneda: "USD", color: window.Cobro.COLORES[0], modo: "libre", propina: true, porcentajes: [10, 15, 20],
    precios: en ? [{ que: "Haircut", c: 2000 }, { que: "Haircut and beard", c: 3000 }] : [{ que: "Corte de pelo", c: 2000 }, { que: "Corte y barba", c: 3000 }] };
  var PRE = JSON.stringify(p.precios);
  function ver() { window.Cobro.montar(tel, p, { idioma: p.idioma, muestra: true, pagar: function () { return new Promise(function (r) { setTimeout(r, 700); }); } }); }
  window.Cobro.formulario(document.getElementById("creador"), p, function () { clearTimeout(t); t = setTimeout(ver, 200); });
  document.getElementById("otra").addEventListener("click", ver);
  document.getElementById("crear-esp").addEventListener("click", function () {
    var btn = this, q = JSON.parse(JSON.stringify(p)); btn.disabled = true;
    // Lo de ejemplo no se guarda: solo lo que escribió la persona.
    if (q.nombre === EJ) q.nombre = ""; if (JSON.stringify(q.precios) === PRE) q.precios = [];
    V.api("yo").then(function (yo) {
      if (yo.sesion) return V.crearEspecial(q).then(function (id) { location.href = "editor.html?id=" + encodeURIComponent(id); });
      V.guardarBorrador(q); location.href = "entrar.html?modo=registro";
    }).catch(function (e) { V.aviso(e.message, "bad"); btn.disabled = false; });
  });
  window.addEventListener("pageshow", function () { document.getElementById("crear-esp").disabled = false; });
  ver();
  V.api("yo").then(function (yo) {
    if (!yo.sesion) return; var e = document.querySelector('[data-zona="entrar"]'), c = document.querySelector('[data-zona="crear"]');
    e.textContent = "Mis QR"; e.href = "panel.html"; c.textContent = "Ir a mi panel"; c.href = "panel.html";
  }).catch(function () {});
});
