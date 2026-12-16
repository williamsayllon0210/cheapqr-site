/* CheapQR — panel con la lista de QR del cliente */
(function () {
  "use strict";
  var V = window.VQR, esc = V.esc, aBorrar = null;

  function tarjeta(q, precio, moneda) {
    var p = q.pagina, activo = q.estado === "activo";
    var nombre = p.nombre || "QR sin nombre";
    return '<article class="item card" data-id="' + esc(q.id) + '">' +
      '<div class="arr"><div class="qr' + (activo ? "" : " borr") + '" data-qr="' + esc(q.id) + '"></div><div style="min-width:0">' +
      "<h3>" + esc(nombre) + "</h3>" +
      (activo ? '<span class="tag tag-ok">● Activo</span>' : '<span class="tag tag-warn">Borrador · sin activar</span>') +
      '<div class="url">' + esc(q.url.replace(/^https?:\/\//, "")) + "</div></div></div>" +
      (activo ? '<div class="stats"><div><b>' + q.escaneos.total + '</b><span>escaneos</span></div><div><b>' + q.escaneos.ultimos7 + '</b><span>últimos 7 días</span></div><div><b>' + q.escaneos.hoy + "</b><span>hoy</span></div></div>"
              : '<p style="margin:0;color:var(--mu);font-size:14px">Termina tu página y actívala por ' + V.dinero(precio, moneda) + " para descargar el QR.</p>") +
      '<div class="bt"><a class="btn btn-p btn-sm" href="editor.html?id=' + encodeURIComponent(q.id) + '">' + (activo ? "Editar" : "Continuar") + "</a>" +
      '<a class="btn btn-s btn-sm" href="q/?id=' + encodeURIComponent(q.id) + '" target="_blank" rel="noopener">' + (activo ? "Ver página" : "Vista previa") + "</a>" +
      '<button class="btn btn-g btn-sm" type="button" data-borrar="' + esc(q.id) + '" data-nombre="' + esc(nombre) + '" data-activo="' + (activo ? 1 : 0) + '">Eliminar</button></div>' +
      "</article>";
  }

  function cargar() {
    return V.api("qr_lista").then(function (r) {
      var c = document.getElementById("contenido");
      if (!r.qrs.length) {
        c.innerHTML = '<div class="vacio card"><div class="ic"><svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3zM14 18h3v3h-3zM18 14h3v3h-3z"/></svg></div>' +
          "<h2>Crea tu primer QR</h2><p>Arma la página de tu negocio con fotos, redes y contacto. Es gratis hasta que decidas activarla.</p>" +
          '<button class="btn btn-p btn-lg" type="button" data-crear>Crear mi primer QR</button></div>';
        return;
      }
      c.innerHTML = '<div class="lista">' + r.qrs.map(function (q) { return tarjeta(q, r.precio, r.moneda); }).join("") + "</div>";
      r.qrs.forEach(function (q) {
        var el = c.querySelector('[data-qr="' + q.id + '"]');
        V.safe(function () { el.innerHTML = V.qrSVG(q.url, { color: q.diseno.color, fondo: q.diseno.fondo, estilo: q.diseno.estilo }); });
      });
    }).catch(function (e) {
      if (e.status !== 401) document.getElementById("contenido").innerHTML = '<div class="vacio card"><p>' + esc(e.message) + '</p><button class="btn btn-s" onclick="location.reload()">Reintentar</button></div>';
    });
  }

  function pagos(yo) {
    if (!yo.pagos || !yo.pagos.length) return;
    var t = document.querySelector("#pagos tbody");
    t.innerHTML = yo.pagos.slice().reverse().map(function (p) {
      return "<tr><td>" + V.fecha(p.fecha) + "</td><td>" + esc(p.concepto || "QR") + "</td><td>" + V.dinero(p.monto, p.moneda) + (p.modo === "demo" ? ' <span class="tag tag-warn">demo</span>' : "") + "</td><td>" + esc(p.ref) + "</td></tr>";
    }).join("");
    document.getElementById("pagos").classList.remove("hidden");
  }

  function crear(btn) {
    btn.disabled = true;
    V.api("qr_crear").then(function (r) { location.href = "editor.html?id=" + encodeURIComponent(r.id); })
      .catch(function (e) { V.aviso(e.message, "bad"); btn.disabled = false; });
  }

  document.addEventListener("DOMContentLoaded", function () {
    V.exigirSesion().then(function (yo) { cargar(); pagos(yo); }).catch(function () {});
    document.getElementById("crear").addEventListener("click", function () { crear(this); });
    document.addEventListener("click", function (e) {
      var c = e.target.closest("[data-crear]");
      if (c) return crear(c);
      var b = e.target.closest("[data-borrar]");
      if (!b) return;
      aBorrar = b.dataset.borrar;
      document.getElementById("mb-txt").textContent = b.dataset.activo === "1"
        ? "«" + b.dataset.nombre + "» está activo. Si lo eliminas, el QR impreso dejará de funcionar y no se puede deshacer. El pago no se reembolsa."
        : "Se borrará «" + b.dataset.nombre + "» y sus fotos. No se puede deshacer.";
      V.abrir("m-borrar");
    });
    document.getElementById("mb-ok").addEventListener("click", function () {
      var btn = this; btn.disabled = true;
      V.api("qr_borrar", { id: aBorrar }).then(function () {
        V.cerrar("m-borrar"); V.aviso("QR eliminado.", "ok"); return cargar();
      }).catch(function (e) { V.aviso(e.message, "bad"); }).finally(function () { btn.disabled = false; });
    });
  });
})();
