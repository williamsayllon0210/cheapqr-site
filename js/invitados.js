/* CheapQR — lista de invitados que confirmaron asistencia (solo la ve el dueño de la fiesta). */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", function () {
    var V = window.VQR, $ = function (i) { return document.getElementById(i); }, ID = new URLSearchParams(location.search).get("id") || "", lista = [], nombre = "", borrar = null;
    if (!/^[a-z0-9]{4,16}$/.test(ID)) { location.replace("panel.html"); return; }
    function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    function pintar() {
      var van = lista.filter(function (a) { return a.asiste; }), per = van.reduce(function (s, a) { return s + a.personas; }, 0);
      $("n-per").textContent = per; $("n-si").textContent = van.length; $("n-no").textContent = lista.length - van.length;
      $("vacio").classList.toggle("hidden", !!lista.length); $("tabla").classList.toggle("hidden", !lista.length); $("csv").disabled = !lista.length;
      var tb = $("tabla").querySelector("tbody"); tb.textContent = "";
      lista.forEach(function (a) {
        var r = el("tr"), n = el("td", "nm", a.nombre); n.setAttribute("data-no-tr", ""); r.appendChild(n);
        var e = el("td"); e.appendChild(el("span", "tag " + (a.asiste ? "tag-ok" : "tag-warn"), a.asiste ? "Sí va" : "No va")); r.appendChild(e);
        r.appendChild(el("td", "nu", a.asiste ? a.personas : "–")); r.appendChild(el("td", "fe", V.fecha(a.editado)));
        var q = el("td"), b = el("button", "btn btn-g btn-sm", "Quitar"); b.type = "button"; b.addEventListener("click", function () { borrar = a; $("mq-nom").textContent = a.nombre; V.abrir("m-quitar"); }); q.appendChild(b); r.appendChild(q); tb.appendChild(r);
      });
    }
    function cargar() { return V.api("invitados", { id: ID }).then(function (r) { lista = r.invitados; pintar(); }); }
    V.exigirSesion().then(function () { return V.api("qr_get", { id: ID }); }).then(function (r) {
      if (r.qr.pagina.tipo !== "fiesta") { location.replace("panel.html"); return; }
      nombre = r.qr.pagina.nombre; $("fiesta").textContent = nombre; $("editar").href = "editor.html?id=" + encodeURIComponent(ID);
      return cargar().then(function () { $("cuerpo").classList.remove("hidden"); $("carga").classList.add("hidden"); setInterval(function () { if (!document.hidden) cargar().catch(function () {}); }, 30000); });
    }).catch(function (e) { if (e.message !== "sin sesión" && e.status !== 401) { V.aviso(e.message, "bad"); $("carga").textContent = e.message; } });
    $("mq-ok").addEventListener("click", function () {
      var b = this; b.disabled = true;
      V.api("invitado_borrar", { id: borrar.id }).then(cargar).then(function () { V.cerrar("m-quitar"); }).catch(function (e) { V.aviso(e.message, "bad"); }).finally(function () { b.disabled = false; });
    });
    $("csv").addEventListener("click", function () {
      var en = V.lang === "en";
      function c(v) { v = String(v); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
      var t = [en ? ["Name", "Coming", "People", "Date"] : ["Nombre", "Asiste", "Personas", "Fecha"]].concat(lista.map(function (a) { return [a.nombre, a.asiste ? (en ? "Yes" : "Sí") : "No", a.personas, V.fecha(a.editado)]; }))
        .map(function (f) { return f.map(c).join(","); }).join("\r\n");
      V.descargar(new Blob(["\ufeff" + t], { type: "text/csv;charset=utf-8" }), (en ? "guests-" : "invitados-") + ID + ".csv");
    });
  });
})();
