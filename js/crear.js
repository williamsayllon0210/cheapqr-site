/* CheapQR — portadas de Festivos y Fiestas: se prueba aquí mismo y se crea con la cuenta. */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", function () {
    var V = window.VQR, tipo = document.body.dataset.tipo, en = V.lang === "en", tel = document.getElementById("tel"), espera = null;
    var MSJ = en ? { regalo: "Thank you for being by my side all year. Having you close is my best gift. Merry Christmas!", noel: "You have been so good this year. Thank you for every hug and every laugh. Merry Christmas!", nuevo: "Thank you for this year together. Here's to everything ahead. Happy New Year!",
        amor: "With you, every ordinary day feels special. I love you.", madre: "Thank you for your patience, your strength and your love. Happy Mother's Day!", padre: "Thank you for everything you taught me without saying a word. Happy Father's Day!" }
      : { regalo: "Gracias por estar conmigo todo el año. Tenerlos cerca es mi mejor regalo. ¡Feliz Navidad!", noel: "Este año se portaron muy bien. Gracias por cada abrazo y cada risa. ¡Feliz Navidad!", nuevo: "Gracias por este año juntos. Brindo por todo lo que viene. ¡Feliz Año Nuevo!",
        amor: "Contigo, cualquier día se vuelve especial. Te amo.", madre: "Gracias por tu paciencia, tu fuerza y tu amor. ¡Feliz Día de la Madre!", padre: "Gracias por todo lo que me enseñaste sin decir una palabra. ¡Feliz Día del Padre!" };
    var PARA = en ? { regalo: "My family", noel: "The kids", nuevo: "My friends", amor: "Laura", madre: "Mom", padre: "Dad" } : { regalo: "Mi familia", noel: "Los niños", nuevo: "Mis amigos", amor: "Laura", madre: "Mamá", padre: "Papá" };
    function en_dias(n) { var d = new Date(Date.now() + n * 864e5); d.setDate(d.getDate() + (6 - d.getDay())); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
    var y = en ? " & " : " y ";
    var FIESTA = {
      boda: { nombre: "Lucía" + y + "Mateo", edad: "", dia: en_dias(170), hora: "17:00", lugar: en ? "Olive Garden Estate" : "Jardín Los Olivos" },
      bautizo: { nombre: "Emma Sofía", edad: "", dia: en_dias(80), hora: "11:00", lugar: en ? "St. Joseph Church" : "Parroquia San José" },
      cumple: { nombre: "Diego", edad: "30", dia: en_dias(55), hora: "20:00", lugar: en ? "Central Terrace" : "Terraza Central" }
    };
    if (en) FIESTA.boda.lugar = "The Olive Grove";
    var p = { tipo: tipo, idioma: en ? "en" : "es", contacto: {}, programa: [], galeria: [] }, ej = {};
    function ejemplo(k) {
      // Cambia los datos de ejemplo al cambiar de ocasión, sin pisar lo que la persona ya escribió.
      var n = tipo === "festivo" ? { nombre: PARA[k], de: "Andrés", mensaje: MSJ[k] } : FIESTA[k];
      Object.keys(n).forEach(function (c) { if (p[c] === undefined || p[c] === ej[c]) p[c] = n[c]; ej[c] = n[c]; });
    }
    if (tipo === "festivo") { p.escena = "regalo"; p.musica = "jingle"; ejemplo("regalo"); }
    else { p.evento = "boda"; p.musica = "novia"; p.confirmar = true; ejemplo("boda"); }
    function ver(abierto) { window.Presenta.montar(tel, p, { idioma: p.idioma, abierto: abierto, credito: false }); }
    var F;
    function formulario() {
      F = window.Formulario(document.getElementById("creador"), p, {
        ocasion: function (k) { ejemplo(k); clearTimeout(espera); setTimeout(function () { formulario(); ver(false); }, 0); },
        cambio: function () { clearTimeout(espera); espera = setTimeout(function () { ver(true); }, 250); }
      });
    }
    formulario(); ver(false);
    // Tras cambiar de ocasión o de canción se vuelve a la portada de la presentación, no al final.
    document.getElementById("creador").addEventListener("click", function (e) {
      if (e.target.closest(".mus")) { clearTimeout(espera); } else if (e.target.closest(".ops")) { setTimeout(function () { clearTimeout(espera); }, 1); }
    });
    document.getElementById("otra").addEventListener("click", function () { ver(false); });
    document.getElementById("crear-esp").addEventListener("click", function () {
      var btn = this, q = JSON.parse(JSON.stringify(p));
      // Los nombres y lugares de ejemplo no se guardan: solo lo que escribió la persona.
      ["nombre", "de", "edad", "lugar", "dia", "hora"].forEach(function (c) { if (q[c] === ej[c]) q[c] = ""; });
      window.Presenta.parar(); btn.disabled = true;
      V.api("yo").then(function (yo) {
        if (yo.sesion) return V.crearEspecial(q).then(function (id) { location.href = "editor.html?id=" + encodeURIComponent(id); });
        V.guardarBorrador(q); location.href = "entrar.html?modo=registro";
      }).catch(function (e) { V.aviso(e.message, "bad"); btn.disabled = false; });
    });
    window.addEventListener("pageshow", function () { document.getElementById("crear-esp").disabled = false; });
    V.api("yo").then(function (yo) {
      if (!yo.sesion) return;
      var e = document.querySelector('[data-zona="entrar"]'), c = document.querySelector('[data-zona="crear"]');
      e.textContent = "Mis QR"; e.href = "panel.html"; c.textContent = "Ir a mi panel"; c.href = "panel.html";
    }).catch(function () {});
  });
})();
