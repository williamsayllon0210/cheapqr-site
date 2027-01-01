/* CheapQR — fotos que subieron los invitados. Solo las ve quien creó la invitación: verlas, descargarlas o eliminarlas. */
document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  var V = window.VQR, en = V.lang === "en", $ = function (i) { return document.getElementById(i); }, ID = new URLSearchParams(location.search).get("id") || "", fotos = [], sel = {}, ver = -1, nombre = "", porBorrar = [], ocupado = false;
  if (!/^[a-z0-9]{4,16}$/.test(ID)) { location.replace("panel.html"); return; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function elegidas() { return fotos.filter(function (f) { return sel[f.ruta]; }); }
  function cuantas(n) { return n + (en ? (n === 1 ? " photo" : " photos") : n === 1 ? " foto" : " fotos"); }
  function hora(f) { return new Date(f.creada).toLocaleString(en ? "en-US" : "es", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); }
  function barra() {
    var n = elegidas().length; $("barra").classList.toggle("hidden", !n); $("b-n").textContent = cuantas(n);
    $("total").textContent = cuantas(fotos.length) + (en ? " of 300" : " de 300"); $("vacio").classList.toggle("hidden", !!fotos.length); $("todas").disabled = !fotos.length || ocupado;
  }
  function pintar() {
    var c = $("fotos"); c.textContent = "";
    fotos.forEach(function (f, i) {
      var d = el("div", "fo"), b = el("button", "v"), im = el("img"), l = el("label"), ck = el("input"); b.type = "button"; b.setAttribute("aria-label", (en ? "Open photo " : "Abrir foto ") + (i + 1));
      im.src = f.url; im.alt = ""; im.loading = "lazy"; im.decoding = "async"; b.appendChild(im); b.addEventListener("click", function () { abrir(i); });
      ck.type = "checkbox"; ck.checked = !!sel[f.ruta]; ck.setAttribute("aria-label", (en ? "Select photo " : "Elegir foto ") + (i + 1)); ck.addEventListener("change", function () { if (ck.checked) sel[f.ruta] = 1; else delete sel[f.ruta]; barra(); }); l.appendChild(ck);
      d.appendChild(b); d.appendChild(l); c.appendChild(d);
    }); barra();
  }
  function cargar() {
    return V.api("album", { id: ID }).then(function (r) {
      var igual = r.fotos.length === fotos.length && r.fotos.every(function (f, i) { return f.ruta === fotos[i].ruta; }); if (igual && fotos.length) return;
      fotos = r.fotos; Object.keys(sel).forEach(function (k) { if (!fotos.some(function (f) { return f.ruta === k; })) delete sel[k]; }); pintar();
    });
  }
  /* ---- Foto en grande ---- */
  function abrir(i) { ver = (i + fotos.length) % fotos.length; var f = fotos[ver]; $("g-img").src = f.url; $("g-txt").textContent = (ver + 1) + " / " + fotos.length + " · " + hora(f); $("grande").classList.add("on"); $("g-cerrar").focus({ preventScroll: true }); }
  function cerrar() { $("grande").classList.remove("on"); ver = -1; }
  $("g-cerrar").addEventListener("click", cerrar); $("g-ant").addEventListener("click", function () { abrir(ver - 1); }); $("g-sig").addEventListener("click", function () { abrir(ver + 1); });
  $("grande").addEventListener("click", function (e) { if (e.target === this) cerrar(); });
  document.addEventListener("keydown", function (e) { if (ver < 0 || $("m-borrar").classList.contains("on")) return; if (e.key === "Escape") cerrar(); if (e.key === "ArrowLeft") abrir(ver - 1); if (e.key === "ArrowRight") abrir(ver + 1); });
  $("g-bajar").addEventListener("click", function () { bajar([fotos[ver]]); }); $("g-borrar").addEventListener("click", function () { pedir([fotos[ver]]); });
  /* ---- Descargar: una sola foto sale como JPG; varias, en un ZIP (100 por archivo para no llenar la memoria del celular) ---- */
  function traer(f) { return fetch(f.url).then(function (r) { if (!r.ok) throw new Error("red"); return r.arrayBuffer(); }).then(function (b) { return new Uint8Array(b); }); }
  function archivo(f, i) { var d = new Date(f.creada), n = function (v) { return ("0" + v).slice(-2); }; return d.getFullYear() + "-" + n(d.getMonth() + 1) + "-" + n(d.getDate()) + "_" + ("00" + (i + 1)).slice(-3) + ".jpg"; }
  function bajar(l) {
    if (!l.length || ocupado) return; ocupado = true; barra(); var base = (en ? "guest-photos-" : "fotos-invitados-") + ID, partes = Math.ceil(l.length / 100), av = $("avance");
    var fin = l.length === 1 ? traer(l[0]).then(function (b) { V.descargar(new Blob([b], { type: "image/jpeg" }), archivo(l[0], fotos.indexOf(l[0]))); }) : (function parte(k) {
      if (k >= partes) return Promise.resolve(); var tr = l.slice(k * 100, k * 100 + 100), zip = [];
      return tr.reduce(function (p, f, i) { return p.then(function () { av.textContent = (en ? "Preparing " : "Preparando ") + (k * 100 + i + 1) + " / " + l.length + "…"; return traer(f); }).then(function (b) { zip.push({ n: archivo(f, k * 100 + i), b: b }); }); }, Promise.resolve())
        .then(function () { V.descargar(comprimir(zip), base + (partes > 1 ? "-" + (k + 1) : "") + ".zip"); return new Promise(function (si) { setTimeout(si, 900); }); }).then(function () { return parte(k + 1); });
    })(0);
    fin.then(function () { V.aviso(en ? "Download ready." : "Descarga lista.", "ok"); }).catch(function () { V.aviso(en ? "Couldn't download. Check your connection and try again." : "No se pudo descargar. Revisa tu conexión e inténtalo de nuevo.", "bad"); }).then(function () { ocupado = false; av.textContent = ""; barra(); });
  }
  /** ZIP sin comprimir: los JPG ya vienen comprimidos. */
  function comprimir(l) {
    var T = comprimir.t || (comprimir.t = Array.from({ length: 256 }, function (_, n) { for (var k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; })), pos = 0, sal = [], ind = [], tam = 0;
    l.forEach(function (x) {
      var n = new TextEncoder().encode(x.n), c = ~0, i; for (i = 0; i < x.b.length; i++) c = T[(c ^ x.b[i]) & 255] ^ (c >>> 8); c = ~c >>> 0;
      function cab(firma, largo, extra) { var d = new DataView(new ArrayBuffer(largo)), o = 4; d.setUint32(0, firma, true); if (extra) { d.setUint16(o, 20, true); o += 2; } d.setUint16(o, 20, true); d.setUint16(o + 8, 33, true); d.setUint32(o + 10, c, true); d.setUint32(o + 14, x.b.length, true); d.setUint32(o + 18, x.b.length, true); d.setUint16(o + 22, n.length, true); if (extra) d.setUint32(42, pos, true); return new Uint8Array(d.buffer); }
      var a = cab(0x04034b50, 30), b = cab(0x02014b50, 46, true); sal.push(a, n, x.b); ind.push(b, n); pos += a.length + n.length + x.b.length; tam += b.length + n.length;
    });
    var f = new DataView(new ArrayBuffer(22)); f.setUint32(0, 0x06054b50, true); f.setUint16(8, l.length, true); f.setUint16(10, l.length, true); f.setUint32(12, tam, true); f.setUint32(16, pos, true);
    return new Blob(sal.concat(ind, [f]), { type: "application/zip" });
  }
  $("todas").addEventListener("click", function () { bajar(fotos.slice()); }); $("b-bajar").addEventListener("click", function () { bajar(elegidas()); });
  $("b-nada").addEventListener("click", function () { sel = {}; pintar(); }); $("b-borrar").addEventListener("click", function () { pedir(elegidas()); });
  /* ---- Eliminar ---- */
  function pedir(l) { porBorrar = l; $("mb-n").textContent = cuantas(l.length); V.abrir("m-borrar"); }
  $("mb-ok").addEventListener("click", function () {
    var b = this; b.disabled = true;
    V.api("album_borrar", { rutas: porBorrar.map(function (f) { return f.ruta; }) }).then(function () {
      fotos = fotos.filter(function (f) { return porBorrar.indexOf(f) < 0; }); porBorrar.forEach(function (f) { delete sel[f.ruta]; }); V.cerrar("m-borrar"); pintar(); if (ver >= 0) { if (fotos.length) abrir(Math.min(ver, fotos.length - 1)); else cerrar(); }
    }).catch(function (e) { V.aviso(e.message, "bad"); }).then(function () { b.disabled = false; });
  });
  V.exigirSesion().then(function () { return V.api("qr_get", { id: ID }); }).then(function (r) {
    var p = r.qr.pagina; if (p.tipo !== "fiesta") { location.replace("panel.html"); return; }
    nombre = p.nombre; $("fiesta").textContent = nombre; $("editar").href = "editor.html?id=" + encodeURIComponent(ID); $("apagado").classList.toggle("hidden", p.album);
    return cargar().then(function () { $("cuerpo").classList.remove("hidden"); $("carga").classList.add("hidden"); setInterval(function () { if (!document.hidden && !ocupado && ver < 0) cargar().catch(function () {}); }, 30000); });
  }).catch(function (e) { if (e.message !== "sin sesión" && e.status !== 401) { V.aviso(e.message, "bad"); $("carga").textContent = e.message; } });
});
