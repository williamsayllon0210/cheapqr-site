/* CheapQR — "Leer la carta": prepara en el editor el audio de la carta con la voz elegida.
 * El servidor (función leer-carta) corrige las faltas y crea la voz; aquí se nivela, se pasa
 * a MP3 para que suene en cualquier celular y se guarda. */
(function () {
  "use strict";
  var F = 48000, V = window.VQR, lame = null;
  function ver() { var s = document.querySelector('script[src*="js/voz.js"]'), m = s && s.src.match(/\?.*$/); return m ? m[0] : ""; }
  function cargar() {
    if (!lame) lame = new Promise(function (ok, mal) { var s = document.createElement("script"); s.src = "lib/lame.js" + ver(); s.onload = ok; s.onerror = function () { lame = null; mal(new Error("Failed to fetch")); }; document.head.appendChild(s); });
    return lame;
  }
  function decodificar(blob) {
    var C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    return blob.arrayBuffer().then(function (b) { return new Promise(function (ok, mal) { var p = new C(1, 1, F).decodeAudioData(b, ok, mal); if (p && p.catch) p.catch(mal); }); });
  }
  function mp3(blob) {
    return Promise.all([decodificar(blob), cargar()]).then(function (r) {
      var x = r[0].getChannelData(0), s = 0, n = 0, pico = 0, i;
      for (i = 0; i < x.length; i++) { var a = Math.abs(x[i]); if (a > .01) { s += a * a; n++; } if (a > pico) pico = a; }
      if (!n) throw new Error("lectura_error");
      var k = Math.min(.95 / pico, .14 / Math.sqrt(s / n)), c = new window.lamejs.Mp3Encoder(1, F, 80), out = [], T = 1152; i = 0;
      return new Promise(function (ok) {
        (function tanda() {
          for (var j = 0; j < 150 && i < x.length; j++, i += T) {
            var p = new Int16Array(T); for (var q = 0; q < T && i + q < x.length; q++) p[q] = x[i + q] * k * 32767;
            var d = c.encodeBuffer(p); if (d.length) out.push(d);
          }
          if (i < x.length) { setTimeout(tanda, 0); return; }
          var f = c.flush(); if (f.length) out.push(f); ok(new Blob(out, { type: "audio/mpeg" }));
        })();
      });
    });
  }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  /** Estado de la lectura en el editor. o = { id, pagina, guardar(): Promise, listo(pagina) }.
   *  Devuelve la función que hay que llamar en cada cambio (true = acaba de elegir voz). */
  function lectura(caja, o) {
    var p = o.pagina, espera = 0, viva = false, visto = "";
    caja.setAttribute("role", "status");
    function huella() { return window.Presenta.huella(p); }
    function alDia() { return !!p.voz && p.leida === huella(); }
    /** La voz se oye aquí igual que al abrir el QR: con la música elegida por debajo. */
    function conMusica(a) {
      var P = window.Presenta, fin = 0;
      a.addEventListener("play", function () { clearTimeout(fin); P.fondo(p.musica, ""); });
      a.addEventListener("pause", function () { if (!a.ended) P.parar(); });
      a.addEventListener("ended", function () { if (P.sonando() !== p.musica) return; P.sube(); fin = setTimeout(P.parar, 3500); });
    }
    function musica() {
      var m = window.Presenta.MUSICAS[p.musica], x = el("p", "ayuda"); x.appendChild(el("span", "", m ? "Música de fondo:" : "Sin música de fondo"));
      if (m) { x.appendChild(document.createTextNode(" ")); x.appendChild(el("b", "", m)); } return x;
    }
    function pinta(que, error) {
      var clave = que + (que === "lista" ? p.musica : ""); if (clave === visto && !error) return;
      var antes = caja.querySelector("audio"); if (antes && !antes.paused) { antes.pause(); window.Presenta.parar(); }
      visto = clave; caja.textContent = "";
      if (que === "vacia") caja.appendChild(el("p", "ayuda", "Escribe tu mensaje y la voz lo leerá."));
      if (que === "prepara") { caja.appendChild(el("p", "voz-lim", "Preparando la voz…")); caja.appendChild(el("span", "voz-barra")); }
      if (que === "lista") { var a = el("audio"); a.controls = true; a.preload = "metadata"; a.src = V.voz(p.voz); conMusica(a); caja.appendChild(el("p", "voz-ok", "✓ Así suena tu carta")); caja.appendChild(a); caja.appendChild(musica()); }
      if (que === "propia") grabadora();
      if (que === "propia-lista") {
        var s = el("audio"), otra = el("button", "btn btn-s btn-sm", "Cambiar mi audio"); s.controls = true; s.preload = "metadata"; s.src = V.voz(p.voz); conMusica(s); otra.type = "button"; otra.style.marginTop = "10px";
        otra.addEventListener("click", function () { pinta("propia"); });
        caja.appendChild(el("p", "voz-ok", "✓ Así suena tu mensaje")); caja.appendChild(s); caja.appendChild(musica()); caja.appendChild(otra);
      }
      if (que === "error") { var b = el("button", "btn btn-s btn-sm", "Intentar otra vez"); b.type = "button"; b.addEventListener("click", preparar); caja.appendChild(el("p", "voz-mal", error)); caja.appendChild(b); }
    }
    /** Tu propia voz: se graba aquí o se sube un audio. Pasa a MP3 en el celular y se guarda. */
    function grabadora() {
      var TOPE = 180, rec = null, reloj = 0, t0 = 0, graba = el("button", "btn btn-p", "● Grabar mi voz"), sube = el("label", "btn btn-s", "Subir un audio"), i = el("input"), av = el("p", "ayuda", "Hasta 3 minutos. Usa tu voz o la de alguien que te dio permiso."), f = el("div", "voz-mia");
      graba.type = "button"; i.type = "file"; i.accept = "audio/*"; i.className = "sr"; sube.appendChild(i); av.setAttribute("role", "status");
      if (window.MediaRecorder && navigator.mediaDevices) f.appendChild(graba); f.appendChild(sube); caja.appendChild(f); caja.appendChild(av);
      function guarda(b) {
        pinta("prepara"); viva = true;
        o.guardar().then(function () { return decodificar(b); }).then(function (a) {
          if (a.duration > TOPE + 2) throw { dicho: true, message: "El audio dura más de 3 minutos. Elige uno más corto." };
          return mp3(b);
        }, function () { throw { dicho: true, message: "No pudimos leer ese audio. Prueba con un MP3, M4A o WAV." }; })
          .then(function (m) { return V.api("voz", { id: o.id, archivo: new File([m], "voz.mp3", { type: "audio/mpeg" }), leida: huella() }); })
          .then(function (r) { p.voz = r.qr.pagina.voz; p.leida = r.qr.pagina.leida; viva = false; visto = ""; o.listo(); revisar(); },
            function (e) { viva = false; visto = ""; pinta("propia"); var m = el("p", "voz-mal", e && e.dicho ? e.message : V.humano(e)); m.setAttribute("role", "alert"); caja.appendChild(m); });
      }
      i.addEventListener("change", function () { var a = i.files[0]; if (!a) return; if (a.size > 25 * 1024 * 1024) { av.textContent = "Ese archivo pesa más de 25 MB. Elige uno más corto."; i.value = ""; return; } guarda(a); });
      graba.addEventListener("click", function () {
        if (rec) { rec.stop(); return; }
        graba.disabled = true;
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (flujo) {
          var trozos = []; rec = new MediaRecorder(flujo); t0 = Date.now(); graba.disabled = false; sube.classList.add("hidden"); window.Presenta.parar();
          rec.ondataavailable = function (x) { if (x.data.size) trozos.push(x.data); };
          rec.onstop = function () { clearInterval(reloj); flujo.getTracks().forEach(function (x) { x.stop(); }); var b = new Blob(trozos, { type: rec.mimeType }); rec = null; if (caja.contains(f)) guarda(b); };
          function marca() { var s = Math.floor((Date.now() - t0) / 1000); if (!caja.contains(f) || s >= TOPE) { if (rec) rec.stop(); return; } graba.textContent = "■ Terminar " + Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
          rec.start(); marca(); reloj = setInterval(marca, 500);
        }).catch(function () { graba.disabled = false; av.textContent = "No tenemos permiso para usar el micrófono. Actívalo en tu navegador o sube un audio."; });
      });
    }
    function revisar(eligio) {
      clearTimeout(espera);
      if (!p.lector) return pinta("nada");
      if (p.lector === "propia") return pinta(viva ? "prepara" : alDia() ? "propia-lista" : "propia");
      if (!String(p.mensaje || "").trim()) return pinta("vacia");
      if (alDia()) return pinta("lista");
      pinta("prepara"); if (!viva) espera = setTimeout(preparar, eligio ? 2500 : 9000);
    }
    function preparar() {
      if (viva) return; clearTimeout(espera); viva = true; pinta("prepara"); var h = huella();
      o.guardar().then(function () { return V.leerCarta(o.id); }).then(mp3).then(function (b) {
        return V.api("voz", { id: o.id, archivo: new File([b], "carta.mp3", { type: "audio/mpeg" }), leida: h });
      }).then(function (r) { p.voz = r.qr.pagina.voz; p.leida = r.qr.pagina.leida; viva = false; o.listo(); revisar(); },
        function (e) { viva = false; if (h !== huella()) { revisar(); return; } pinta("error", V.humano(e)); });
    }
    revisar(true);
    return revisar;
  }
  window.Voz = { lectura: lectura, mp3: mp3 };
})();
