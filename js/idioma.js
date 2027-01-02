/* CheapQR — páginas que tienen una versión en cada idioma (la española y su gemela en inglés).
 * Va en el <head>, sin defer, para decidir antes de que se vea nada. Google ve cada página siempre en su idioma.
 *  - Quien ya eligió idioma, o llega de un anuncio o de otra página de CheapQR, pasa solo a su versión.
 *  - A los demás no se les cambia de página: si su navegador está en el otro idioma, sale un aviso arriba.
 * Las páginas en inglés se crean con: node herramientas/ingles.mjs */
(function () {
  "use strict";
  var CLAVE = "cheapqr-lang", V = window.CheapQR = window.CheapQR || {}, raiz = document.documentElement;
  var AQUI = raiz.getAttribute("data-idioma"), OTRO = AQUI === "es" ? "en" : "es";
  function leer() { try { return localStorage.getItem(CLAVE); } catch (e) { return null; } }
  function guardar(l) { try { localStorage.setItem(CLAVE, l); } catch (e) {} }
  /** Va a la misma página en el otro idioma, sin perder de qué anuncio viene. */
  V.irA = function (l) {
    var a = l !== AQUI && document.querySelector('link[rel="alternate"][hreflang="' + l + '"]');
    if (!a) return false;
    location.replace(new URL(a.href).pathname + location.search + location.hash);
    return true;
  };

  var q = new URLSearchParams(location.search), camp = (q.get("utm_campaign") || "").match(/_(es|en)$/i);
  var suyo = /^es\b/i.test(navigator.language || "") ? "es" : "en", anuncio = q.has("utm_source") || q.has("fbclid") || q.has("gclid"),
    deAqui = document.referrer.indexOf(location.origin + "/") === 0;
  // El idioma del anuncio manda; luego lo que eligió; luego, solo si viene de un anuncio o de otra página de aquí (el panel, los planes), el de su navegador.
  // La portada (la raíz) está en inglés: quien ya eligió español, o llega de un anuncio con su navegador en español, pasa a es.html.
  var portada = AQUI === "en" && /\/(index\.html)?$/.test(location.pathname);
  var ir = camp ? camp[1].toLowerCase() : portada ? leer() || (anuncio ? suyo : null) : AQUI === "es" ? leer() || (anuncio || deAqui ? suyo : null) : null;
  if (camp) guardar(ir);
  if (ir === OTRO && V.irA(ir)) { raiz.style.visibility = "hidden"; return; }

  // Al tocar algo en esta página, el editor, los planes y la cuenta se abren en este idioma.
  document.addEventListener("click", function (e) {
    var t = e.target; if (!t.closest || t.closest(".lang-sw, .otro-idioma button")) return;
    var a = t.closest("a[hreflang]"); guardar(a ? a.getAttribute("hreflang") : AQUI);
  }, true);

  document.addEventListener("DOMContentLoaded", function () {
    var pref = leer() || suyo, a = document.querySelector('link[rel="alternate"][hreflang="' + OTRO + '"]');
    if (camp || pref === AQUI || !a) return;
    var d = document.createElement("div"), x = document.createElement("a"), b = document.createElement("button"), es = OTRO === "es";
    d.className = "otro-idioma"; d.lang = OTRO; d.setAttribute("data-no-tr", "");
    x.href = new URL(a.href).pathname + location.search; x.hreflang = OTRO; x.textContent = es ? "Ver esta página en español" : "View this page in English";
    b.type = "button"; b.textContent = "×"; b.setAttribute("aria-label", es ? "Cerrar" : "Close");
    b.addEventListener("click", function () { d.remove(); });
    d.appendChild(x); d.appendChild(b); document.body.insertBefore(d, document.body.firstChild);
  });
})();
