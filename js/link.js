/* CheapQR — portada de "Link QR": un QR que abre un enlace, sobre todo el de reseñas de Google. */
document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  var V = window.VQR, en = V.lang === "en", $ = function (id) { return document.getElementById(id); }, uso = "resenas";
  function ver() {
    var u = V.destino($("lk-url").value), h = "";
    try { h = u ? new URL(u).hostname.replace(/^www\./, "") : ""; } catch (e) {}
    $("lk-titulo").textContent = uso === "resenas" ? "Déjanos una reseña" : "Escanéame";
    $("lk-abre").textContent = h ? (en ? "Opens " : "Abre ") + h : "";
  }
  // El QR del cartel es de muestra: abre esta misma página.
  V.safe(function () { $("lk-qr").innerHTML = V.qrSVG("https://cheapqr.online/link.html", { color: "#17151f", fondo: "#ffffff", estilo: "redondo", logo: null, centro: "" }); });
  $("lk-url").addEventListener("input", ver);
  $("creador").addEventListener("click", function (e) {
    var b = e.target.closest("[data-uso]"); if (!b) return;
    uso = b.dataset.uso;
    document.querySelectorAll("[data-uso]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    var r = uso === "resenas";
    $("lk-url").placeholder = r ? "https://g.page/r/…/review" : "https://…";
    $("lk-nombre").placeholder = r ? "Ej.: Reseñas de Google" : "Ej.: Menú";
    $("lk-ayuda").classList.toggle("hidden", !r);
    ver();
  });
  $("crear-link").addEventListener("click", function () {
    var btn = this, u = V.destino($("lk-url").value), n = $("lk-nombre").value.trim();
    if (!u) { V.aviso("Pega un enlace válido.", "bad"); $("lk-url").focus(); return; }
    if (!n) n = uso === "resenas" ? (en ? "Google reviews" : "Reseñas de Google") : new URL(u).hostname.replace(/^www\./, "");
    var p = { clase: "link", idioma: en ? "en" : "es", nombre: n, destino: u }; btn.disabled = true;
    V.api("yo").then(function (yo) {
      if (yo.sesion) return V.crearEspecial(p).then(function (id) { location.href = "editor.html?id=" + encodeURIComponent(id); });
      V.guardarBorrador(p); location.href = "entrar.html?modo=registro";
    }).catch(function (e) { V.aviso(e.message, "bad"); btn.disabled = false; });
  });
  window.addEventListener("pageshow", function () { $("crear-link").disabled = false; });
  ver();
  V.api("yo").then(function (yo) {
    if (!yo.sesion) return; var e = document.querySelector('[data-zona="entrar"]'), c = document.querySelector('[data-zona="crear"]');
    e.textContent = "Mis QR"; e.href = "panel.html"; c.textContent = "Ir a mi panel"; c.href = "panel.html";
  }).catch(function () {});
});
