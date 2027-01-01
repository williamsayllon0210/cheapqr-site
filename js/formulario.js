/* CheapQR — formulario de Festivos y Fiestas. Lo usan las portadas y el editor.
 * Formulario(contenedor, pagina, { editor: true|false, cambio: fn }) modifica "pagina" y avisa. */
(function () {
  "use strict";
  var P = window.Presenta, sec = 0;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  var IC = {
    regalo: "M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7S7 7 7 4.5 11 3 12 7zM12 7s5 0 5-2.5S13 3 12 7z", noel: "M3 6h18v12H3zM3 7l9 7 9-7",
    nuevo: "M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3", amor: "M12 20C2 13 4 5 8.5 5 11 5 12 8 12 8s1-3 3.5-3C20 5 22 13 12 20z",
    madre: "M12 12v9M12 17c-4 0-5-2-5-4M12 12a4 4 0 0 1-4-4c0-2 1-4 1-4l3 2 3-2s1 2 1 4a4 4 0 0 1-4 4z", padre: "M5 3h14v18H5zM9 3v18M12.5 8h3.5M12.5 12h3.5",
    boda: "M9 20a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM15 20a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM7 5l2-2 2 2-2 3z", bautizo: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z", cumple: "M4 21v-8h16v8zM4 17c3 2 5-2 8 0s5 2 8 0M12 13V8M12 4.5v1"
  };
  var NOM = { regalo: ["Navidad", "Cae nieve y se abre tu regalo"], noel: ["Carta de Papá Noel", "Llega en trineo con tu carta"], nuevo: ["Año Nuevo", "Cuenta atrás y fuegos artificiales"],
    amor: ["San Valentín", "Un sobre que se abre con tu carta"], madre: ["Día de la Madre", "Un ramo que florece"], padre: ["Día del Padre", "Un álbum de recuerdos"],
    boda: ["Boda"], bautizo: ["Bautizo"], cumple: ["Cumpleaños"] };

  /* Textos de ejemplo en los dos idiomas: al cambiar el idioma se cambian uno por otro. */
  var EJ = {
    mensaje: { en: { regalo: "Thank you for being by my side all year. Having you close is my best gift. Merry Christmas!", noel: "You have been so good this year. Thank you for every hug and every laugh. Merry Christmas!", nuevo: "Thank you for this year together. Here's to everything ahead. Happy New Year!",
        amor: "With you, every ordinary day feels special. I love you.", madre: "Thank you for your patience, your strength and your love. Happy Mother's Day!", padre: "Thank you for everything you taught me without saying a word. Happy Father's Day!" },
      es: { regalo: "Gracias por estar conmigo todo el año. Tenerlos cerca es mi mejor regalo. ¡Feliz Navidad!", noel: "Este año se portaron muy bien. Gracias por cada abrazo y cada risa. ¡Feliz Navidad!", nuevo: "Gracias por este año juntos. Brindo por todo lo que viene. ¡Feliz Año Nuevo!",
        amor: "Contigo, cualquier día se vuelve especial. Te amo.", madre: "Gracias por tu paciencia, tu fuerza y tu amor. ¡Feliz Día de la Madre!", padre: "Gracias por todo lo que me enseñaste sin decir una palabra. ¡Feliz Día del Padre!" } },
    nombre: { en: { regalo: "My family", noel: "The kids", nuevo: "My friends", amor: "Laura", madre: "Mom", padre: "Dad" }, es: { regalo: "Mi familia", noel: "Los niños", nuevo: "Mis amigos", amor: "Laura", madre: "Mamá", padre: "Papá" } }
  };
  var PROG = [["Ceremonia", "Ceremony"], ["Ceremonia religiosa", "Religious ceremony"], ["Ceremonia civil", "Civil ceremony"], ["Misa", "Mass"], ["Bautizo", "Baptism"], ["Recepción", "Reception"],
    ["Bienvenida", "Welcome"], ["Cóctel", "Cocktails"], ["Comida", "Lunch"], ["Cena", "Dinner"], ["Brindis", "Toast"], ["Pastel", "Cake"], ["Primer baile", "First dance"], ["Baile", "Dancing"], ["Fiesta", "Party"], ["Fotos", "Photos"]];
  /* Traducciones ya hechas en esta visita, para recuperar el texto original al volver al otro idioma. */
  var MEMO = { es: {}, en: {} };
  function parejas(m) { return Object.keys(m.es).map(function (k) { return [m.es[k], m.en[k]]; }); }
  var FRASES = parejas(EJ.mensaje), CORTAS = parejas(EJ.nombre).concat(PROG);

  /** ¿En qué idioma está escrito? "" si no se puede saber. */
  function idiomaDe(t) {
    var es = (t.match(/[áéíóúñ¿¡]/gi) || []).length + (t.match(/(^|[^\wáéíóúñ])(el|la|los|las|de|que|en|por|para|con|tu|mi|gracias|feliz|te|un|una|es|nos|este|muy)(?=$|[^\wáéíóúñ])/gi) || []).length;
    var en = (t.match(/\b(the|and|of|to|you|for|with|my|your|is|are|thank|thanks|happy|merry|love|we|this|our|be)\b/gi) || []).length;
    return es > en ? "es" : en > es ? "en" : "";
  }
  /** Cambia lo que ya tenemos en los dos idiomas (ejemplos y palabras del programa). */
  function conocido(t, a) {
    if (MEMO[a][t]) return MEMO[a][t];
    var i = a === "en" ? 0 : 1, c = CORTAS.filter(function (x) { return x[i].toLowerCase() === t.trim().toLowerCase(); })[0];
    if (c) return c[1 - i];
    FRASES.forEach(function (x) { t = t.split(x[i]).join(x[1 - i]); });
    return t;
  }
  /** Traductor propio del navegador (Chrome y Edge de computadora): gratis y sin enviar el texto a nadie. */
  function traductor(de, a) {
    if (!window.Translator || !window.Translator.availability) return Promise.resolve(null);
    var par = { sourceLanguage: de, targetLanguage: a };
    // Si no responde se deja de esperar; si está descargando el idioma, se espera más.
    return new Promise(function (listo) {
      var reloj, espera = function (ms) { clearTimeout(reloj); reloj = setTimeout(function () { listo(null); }, ms); };
      espera(10000);
      par.monitor = function (m) { m.addEventListener("downloadprogress", function () { espera(30000); }); };
      window.Translator.availability({ sourceLanguage: de, targetLanguage: a }).then(function (d) { return d === "unavailable" ? null : window.Translator.create(par); })
        .then(function (t) { clearTimeout(reloj); listo(t); }, function () { listo(null); });
    });
  }
  function conLimite(pr, ms) {
    return new Promise(function (si, no) { setTimeout(no, ms); pr.then(si, no); });
  }

  window.Formulario = function (cont, p, o) {
    o = o || {};
    var id = "fm" + (++sec) + "-", raiz = el("div", "especial"), base = o.base || "";
    p.contacto = p.contacto || {}; p.programa = p.programa || [];
    var alLeer = null;
    function cambio(voz) { if (o.cambio) o.cambio(p); if (alLeer) alLeer(voz === true); }
    function grupo(t) { var f = el("fieldset", "grupo"); f.appendChild(el("legend", "", t)); raiz.appendChild(f); return f; }
    function leer(k) { return k.indexOf("contacto.") === 0 ? p.contacto[k.slice(9)] : p[k]; }
    function poner(k, v) { if (k.indexOf("contacto.") === 0) p.contacto[k.slice(9)] = v; else p[k] = v; }
    function campo(padre, k, t, a) {
      a = a || {}; var d = el("div", "campo"), l = el("label", "f", t), i = el(a.area ? "textarea" : "input", "inp");
      l.htmlFor = i.id = id + k.replace(".", "-"); if (a.nota) { l.appendChild(document.createTextNode(" ")); l.appendChild(el("small", "", a.nota)); }
      if (a.tipo) i.type = a.tipo; if (a.max) i.maxLength = a.max; if (a.ph) i.placeholder = a.ph; if (a.modo) i.inputMode = a.modo;
      if (a.tipo === "number") { i.min = 1; i.max = 120; }
      i.value = leer(k) || ""; i.dataset.campo = k;
      i.addEventListener("input", function () { poner(k, i.value); cambio(); });
      d.appendChild(l); d.appendChild(i); if (a.ayuda) d.appendChild(el("p", "ayuda", a.ayuda)); padre.appendChild(d); return d;
    }
    function opciones(padre, lista, actual, fn) {
      var d = el("div", "ops");
      lista.forEach(function (k) {
        var b = el("button", "op"); b.type = "button"; b.dataset.v = k; b.setAttribute("aria-pressed", k === actual);
        b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' + IC[k] + '"/></svg>';
        var s = el("span", "", NOM[k][0]); if (NOM[k][1]) s.appendChild(el("small", "", NOM[k][1])); b.appendChild(s); d.appendChild(b);
      });
      d.addEventListener("click", function (e) {
        var b = e.target.closest(".op"); if (!b) return;
        d.querySelectorAll(".op").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); fn(b.dataset.v);
      });
      padre.appendChild(d);
    }

    /* Música: solo la que va con la ocasión. Al elegir una, se escucha. */
    var gm, filas = null, guarda;
    function musica(clave) {
      gm.querySelectorAll(".ops,.ayuda").forEach(function (x) { x.remove(); });
      var d = el("div", "ops mus"); P.MUS_DE[clave].concat("").forEach(function (k) {
        var b = el("button", "op"); b.type = "button"; b.dataset.v = k; b.setAttribute("aria-pressed", k === (p.musica || ""));
        b.appendChild(el("span", "tri")); b.appendChild(el("span", "", k ? P.MUSICAS[k] : "Sin música")); d.appendChild(b);
      });
      function marcas() { var s = P.sonando(); d.querySelectorAll(".op").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.v === (p.musica || "")); x.classList.toggle("suena", !!s && x.dataset.v === s); }); }
      d.addEventListener("click", function (e) {
        var b = e.target.closest(".op"); if (!b) return; var v = b.dataset.v, igual = v === (p.musica || "");
        p.musica = v; if (!igual) cambio();
        if (!v || (igual && P.sonando() === v)) P.parar(); else { var a = P.sonar(v, base, false); if (a) { a.onplaying = a.onended = a.onpause = marcas; } }
        marcas();
      });
      gm.appendChild(d); gm.appendChild(el("p", "ayuda", "Tócala para escucharla. Tócala otra vez para pararla."));
    }
    function ocasion(k) { if (p.musica && P.MUS_DE[k].indexOf(p.musica) < 0) p.musica = P.MUS_DE[k][0]; P.parar(); musica(k); }

    /* Leer la carta: un solo botón con lo elegido. Al tocarlo salen "Ninguna" y las voces:
     * el triángulo es para escuchar la muestra y el nombre para elegir (y se vuelve a cerrar). */
    function leerCarta() {
      var g = grupo(""), si = el("button", "op lee"), d = el("div", "ops voces"), n = el("p", "ayuda", "La voz lee en el idioma de la presentación y corrige las faltas. Tu carta se ve tal como la escribas. La voz está creada con inteligencia artificial."), est = el("div", "lectura"), abierto = false, au = null;
      si.type = "button"; si.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>';
      var tx = el("span", "", p.tipo === "fiesta" ? "Mensaje con voz" : "Leer la carta"), cual = el("small"); tx.appendChild(cual); si.appendChild(tx); si.appendChild(el("i", "flecha"));
      var PROPIA = ["Mi propia voz", "Grábala o sube un audio"];
      function quien(k) { return k === "propia" ? PROPIA : P.LECTORES[k]; }
      function calla() { if (au) { au.pause(); au = null; } }
      function marcas() {
        var v = quien(p.lector); si.setAttribute("aria-expanded", abierto); si.classList.toggle("con", !!v); d.hidden = !abierto; n.hidden = p.lector === "propia" || (!abierto && !v);
        cual.textContent = ""; cual.appendChild(el("span", "", v ? v[0] : "Ninguna")); if (v) { cual.appendChild(document.createTextNode(" · ")); cual.appendChild(el("span", "", v[1])); }
        d.querySelectorAll(".op").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.v === (v ? p.lector : "")); });
        d.querySelectorAll(".oir").forEach(function (x) { x.classList.toggle("suena", !!au && au._k === x.dataset.k); });
      }
      ["", "propia"].concat(Object.keys(P.LECTORES)).forEach(function (k) {
        var r = el("div", "vz"), b = el("button", "op"), v = quien(k), t = el("span", "", v ? v[0] : "Ninguna"); b.type = "button"; b.dataset.v = k;
        t.appendChild(el("small", "", v ? v[1] : "Sin voz")); b.appendChild(t); r.appendChild(b);
        if (k === "propia") r.classList.add("ancha"); else if (v) r.classList.add("ia-voz");
        if (v && k !== "propia") { var x = el("button", "oir"); x.type = "button"; x.dataset.k = k; x.id = "oir-" + k; t.id = "voz-" + k; x.setAttribute("aria-label", "Escuchar"); x.setAttribute("aria-describedby", t.id); x.appendChild(el("span", "tri")); r.appendChild(x); }
        d.appendChild(r);
      });
      si.addEventListener("click", function () { abierto = !abierto; calla(); marcas(); });
      d.addEventListener("click", function (e) {
        var x = e.target.closest(".oir"), b = e.target.closest(".op"), k, sonaba;
        if (x) {
          k = x.dataset.k; sonaba = au && au._k === k; calla(); P.parar();
          if (!sonaba) { au = new Audio(base + "voces/" + k + "-" + (p.idioma === "en" ? "en" : "es") + ".mp3"); au._k = k; au.onended = function () { au = null; marcas(); }; au.play().catch(function () {}); }
          marcas();
        } else if (b) {
          k = b.dataset.v; var nueva = (p.lector || "") !== k; calla(); p.lector = k; abierto = false; marcas(); si.focus({ preventScroll: true });
          if (si.getBoundingClientRect().top < 80) si.scrollIntoView({ block: "center" });
          if (nueva) cambio(true);
        }
      });
      raiz.addEventListener("play", calla, true); raiz.addEventListener("click", function (e) { if (!d.contains(e.target) && au) { calla(); marcas(); } });
      g.appendChild(si); g.appendChild(d); g.appendChild(n); g.appendChild(est); marcas();
      if (o.lectura) alLeer = o.lectura(est);
      // Las voces con IA solo se ofrecen si el servidor puede leer (o si ese QR ya tiene una elegida). La propia, siempre.
      if (!P.LECTORES[p.lector]) window.Formulario.lectura().then(function (hay) { if (!hay) d.querySelectorAll(".ia-voz").forEach(function (x) { x.hidden = true; }); });
    }

    if (p.tipo === "festivo") {
      if (P.ESCENAS.indexOf(p.escena) < 0) p.escena = "regalo";
      opciones(grupo("Presentación"), P.ESCENAS, p.escena, function (v) { p.escena = v; cajas(); ocasion(v); if (o.ocasion) o.ocasion(v); cambio(); });
      // Cada presentación enseña solo sus propias plantillas.
      var gc = grupo(""), dc = el("div", "cajas"), cajas = function () {
        var l = P.PLANTILLAS[p.escena]; gc.classList.toggle("hidden", !l); dc.textContent = ""; if (!l) return;
        if (!l[p.caja]) p.caja = Object.keys(l)[0];
        gc.firstChild.textContent = { regalo: "Plantillas de Navidad", noel: "Plantillas de Papá Noel", nuevo: "Plantillas de Año Nuevo", amor: "Plantillas de San Valentín", madre: "Plantillas del Día de la Madre", padre: "Plantillas del Día del Padre" }[p.escena];
        Object.keys(l).forEach(function (k) {
          var b = el("button", ""); b.type = "button"; b.dataset.v = k; b.setAttribute("aria-pressed", k === p.caja);
          b.innerHTML = P.mini(p.escena, k); b.firstChild.style.background = "linear-gradient(" + l[k].f + ")"; b.appendChild(el("span", "", l[k].n)); dc.appendChild(b);
        });
      };
      dc.addEventListener("click", function (e) {
        var b = e.target.closest("[data-v]"); if (!b) return;
        dc.querySelectorAll("[data-v]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); p.caja = b.dataset.v; cambio();
      });
      gc.appendChild(dc); cajas();
      gm = grupo("Música"); musica(p.escena);
      var g = grupo("Tu mensaje"), f = el("div", "fila"); g.appendChild(f);
      campo(f, "nombre", "Para", { max: 80, ph: "Ej.: Mi familia" }); campo(f, "de", "De parte de", { max: 60, ph: "Ej.: Andrés" });
      campo(g, "mensaje", "Mensaje", { area: true, max: 1500, ph: "Escribe lo que quieres decirle…" });
      leerCarta();
    } else {
      if (P.EVENTOS.indexOf(p.evento) < 0) p.evento = "boda";
      var gd, gb, db = el("div", "cajas"), disenos = function () {
        gb.classList.toggle("hidden", p.evento !== "boda"); if (p.evento !== "boda") { p.estilo = ""; return; } p.estilo = P.estiloBoda(p.estilo); db.textContent = "";
        Object.keys(P.BODAS).forEach(function (k) { var b = el("button"); b.type = "button"; b.dataset.v = k; b.setAttribute("aria-pressed", k === p.estilo); b.innerHTML = P.miniBoda(k); b.firstChild.style.background = P.BODAS[k].f; b.appendChild(el("span", "", P.BODAS[k].n)); db.appendChild(b); });
      };
      db.addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (!b) return; db.querySelectorAll("[data-v]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); p.estilo = b.dataset.v; cambio(); });
      opciones(grupo("Tipo de fiesta"), P.EVENTOS, p.evento, function (v) { p.evento = v; disenos(); ocasion(v); if (o.ocasion) o.ocasion(v); datos(); cambio(); });
      gb = grupo("Diseño de tu boda"); gb.appendChild(db); disenos();
      gm = grupo("Música"); musica(p.evento);
      gd = grupo("Datos de la fiesta");
      var datos = function () {
        while (gd.children.length > 1) gd.lastChild.remove();
        if (p.evento === "cumple") { var n = el("div", "fila nom-edad"); gd.appendChild(n); campo(n, "nombre", "Nombre", { max: 80, ph: "Ej.: Diego" }); campo(n, "edad", "Edad que cumple", { tipo: "number", modo: "numeric", ph: "30" }); }
        else campo(gd, "nombre", p.evento === "boda" ? "Nombres de la pareja" : "Nombre del bebé", { max: 80, ph: p.evento === "boda" ? "Ej.: Lucía y Mateo" : "Ej.: Emma Sofía" });
        var h = el("div", "fila"); gd.appendChild(h); campo(h, "dia", "Fecha", { tipo: "date" }); campo(h, "hora", "Hora", { tipo: "time" });
        campo(gd, "lugar", "Nombre del lugar", { max: 100, ph: "Ej.: Jardín Los Olivos" });
        campo(gd, "contacto.direccion", "Dirección", { max: 200, ph: "123 Main St, Ciudad, CA", ayuda: "El botón «Cómo llegar» abre esta dirección en Google Maps." });
        if (o.editor) {
          campo(gd, "contacto.mapa", "Enlace de Google Maps", { nota: "(opcional)", ph: "https://maps.app.goo.gl/…" });
          campo(gd, "vestimenta", "Código de vestimenta", { nota: "(opcional)", max: 100, ph: "Ej.: Formal, sin blanco" });
          campo(gd, "hospedaje", "Enlace del hotel", { nota: "(opcional)", ph: "https://…" });
          campo(gd, "mensaje", "Mensaje para tus invitados", { nota: "(opcional)", area: true, max: 1500, ph: "Ej.: Nos encantará celebrar este día contigo." });
        }
      };
      datos();
      if (o.editor) leerCarta();
      var gc = grupo("Confirmar asistencia"), lc = el("label", "chk2"), ck = el("input"); ck.type = "checkbox"; ck.checked = !!p.confirmar; ck.id = id + "confirmar";
      ck.addEventListener("change", function () { p.confirmar = ck.checked; cambio(); });
      lc.appendChild(ck); lc.appendChild(el("span", "", "Pedir a mis invitados que confirmen")); gc.appendChild(lc);
      gc.appendChild(el("p", "ayuda", "Cada invitado escribe su nombre y cuántas personas van. La lista te llega a tu cuenta, en «Invitados»."));
      var ga = grupo("Fotos de tus invitados"), la = el("label", "chk2"), ca = el("input"); ca.type = "checkbox"; ca.checked = !!p.album; ca.id = id + "album";
      ca.addEventListener("change", function () { p.album = ca.checked; cambio(); });
      la.appendChild(ca); la.appendChild(el("span", "", "Que mis invitados suban sus fotos")); ga.appendChild(la);
      ga.appendChild(el("p", "ayuda", "Las suben desde la invitación, sin instalar nada. Solo tú las ves, y puedes descargarlas o eliminarlas. Caben 300."));
      if (o.editor) {
        var gp = grupo("Programa"); filas = el("div", "prog-ed"); gp.appendChild(filas);
        guarda = function () { p.programa = Array.from(filas.children).map(function (r) { var x = r.querySelectorAll("input"); return { hora: x[0].value, texto: x[1].value }; }); cambio(); };
        var fila = function (x) {
          var r = el("div", "prog-fila"), a = el("input", "inp"), t = el("input", "inp"), q = el("button", "btn btn-g btn-sm", "Quitar"); a.type = "time"; a.value = x.hora || ""; a.setAttribute("aria-label", "Hora");
          t.maxLength = 120; t.value = x.texto || ""; t.placeholder = "Ej.: Ceremonia"; t.setAttribute("aria-label", "Qué pasa a esa hora"); q.type = "button";
          a.addEventListener("input", guarda); t.addEventListener("input", guarda); q.addEventListener("click", function () { r.remove(); guarda(); });
          r.appendChild(a); r.appendChild(t); r.appendChild(q); filas.appendChild(r); return t;
        };
        p.programa.forEach(fila);
        var mas = el("button", "btn btn-s btn-sm", "+ Añadir al programa"); mas.type = "button"; mas.addEventListener("click", function () { if (filas.children.length < 12) fila({}).focus(); }); gp.appendChild(mas);
        campo(grupo("Regalos"), "regalos", "Enlace a tu mesa de regalos", { nota: "(opcional)", ph: "https://…" });
      }
    }
    if (o.editor) {
      var gi = grupo("Idioma de la presentación"), se = el("select", "inp"); se.style.maxWidth = "260px"; se.setAttribute("aria-label", "Idioma de la presentación");
      [["en", "🇺🇸 English"], ["es", "🇪🇸 Español"]].forEach(function (x) { var op = el("option", "", x[1]); op.value = x[0]; se.appendChild(op); });
      se.value = p.idioma || "en"; gi.appendChild(se);
      var av = el("p", "ayuda"), bt = el("button", "btn btn-s btn-sm", "Traducir mi texto"), turno = 0;
      av.setAttribute("role", "status"); bt.type = "button"; gi.appendChild(av); gi.appendChild(bt);
      /* Lo que se ve al escanear: mensaje y programa. Los nombres propios no se tocan, salvo "Mamá", "Mi familia"… */
      var textos = function () {
        var l = [{ v: p.mensaje || "", pon: function (v) { p.mensaje = v; var x = raiz.querySelector('[data-campo="mensaje"]'); if (x) x.value = v; }, lee: function () { return p.mensaje || ""; } }];
        if (filas) Array.from(filas.children).forEach(function (r) { var x = r.querySelectorAll("input")[1]; l.push({ v: x.value, pon: function (v) { x.value = v; guarda(); }, lee: function () { return x.value; } }); });
        return l.filter(function (x) { return x.v.trim(); });
      };
      var faltan = function () { return textos().filter(function (x) { var i = idiomaDe(x.v); return i && i !== p.idioma; }); };
      var avisar = function () {
        var n = faltan().length;
        bt.classList.toggle("hidden", !n);
        av.textContent = !n ? "" : p.idioma === "en" ? "Tu texto está en español. Tradúcelo o escríbelo en inglés para que todo se vea en ese idioma." : "Tu texto está en inglés. Tradúcelo o escríbelo en español para que todo se vea en ese idioma.";
      };
      var traducir = function () {
        var a = p.idioma, de = a === "en" ? "es" : "en", mio = ++turno, nom = conocido(p.nombre || "", a);
        if (nom !== (p.nombre || "")) { p.nombre = nom; raiz.querySelector('[data-campo="nombre"]').value = nom; }
        var pend = textos().filter(function (x) {
          if (idiomaDe(x.v) === a) return false;
          var t = conocido(x.v, a); x.igual = t !== x.v && !/\S/.test(FRASES.reduce(function (s, f) { return s.split(f[a === "en" ? 1 : 0]).join(""); }, t));
          if (t !== x.v && (x.igual || MEMO[a][x.v] || t.length < 25)) { MEMO[de][t] = x.v; x.pon(t); return false; }
          x.parte = t; if (t !== x.v) { MEMO[de][t] = x.v; x.pon(t); } return true;
        });
        cambio(); avisar();
        if (!pend.length) return;
        bt.disabled = true; av.textContent = "Traduciendo…";
        traductor(de, a).then(function (tr) {
          return pend.reduce(function (c, x) {
            return c.then(function () { return tr ? conLimite(tr.translate(x.v), 20000) : ""; }).catch(function () { tr = null; return ""; }).then(function (t) {
              // Si mientras tanto cambió el idioma o el texto, no se pisa lo que escribió la persona.
              if (mio !== turno || x.lee() !== x.parte || !t || t === x.v) return;
              MEMO[de][t] = x.v; x.pon(t);
            });
          }, Promise.resolve()).then(function () { return !!tr; });
        }).then(function (auto) {
          if (mio !== turno) return;
          bt.disabled = false; cambio(); avisar();
          if (faltan().length || !auto) {
            bt.classList.add("hidden");
            av.textContent = a === "en" ? "Este navegador no puede traducir todo tu texto. Revísalo y escríbelo en inglés." : "Este navegador no puede traducir todo tu texto. Revísalo y escríbelo en español.";
          } else av.textContent = "Traducción automática: revísala antes de enviar tu QR.";
        });
      };
      se.addEventListener("change", function () { p.idioma = se.value; traducir(); });
      bt.addEventListener("click", traducir);
      raiz.addEventListener("change", function (e) { if (e.target !== se && !bt.disabled) avisar(); });
      avisar();
    }
    cont.textContent = ""; cont.appendChild(raiz);
    return { enfocar: function (k) { var x = raiz.querySelector('[data-campo="' + k + '"]'); if (x) { x.focus(); x.scrollIntoView({ behavior: "smooth", block: "center" }); } } };
  };
  window.Formulario.EJ = EJ;
  /** ¿Está disponible la lectura en voz alta? Se pregunta una vez por visita. */
  var lee = null;
  window.Formulario.lectura = function () {
    if (!lee) lee = fetch(window.CHEAPQR_CONFIG.supabaseUrl + "/functions/v1/leer-carta").then(function (r) { return r.json(); }).then(function (d) { return d.listo === true; }).catch(function () { return false; });
    return lee;
  };
})();
