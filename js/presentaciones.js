/* CheapQR — presentaciones de Festivos y Fiestas.
 * Las usan las portadas (festivos.html, fiestas.html) y la página pública (q/).
 * Todo lo que escribe el cliente entra como texto, nunca como HTML. */
(function () {
  "use strict";
  var quieto = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;

  /* ---------------- Catálogo ---------------- */
  var ESCENAS = ["regalo", "noel", "nuevo", "amor", "madre", "padre"], EVENTOS = ["boda", "bautizo", "cumple"];
  // Todas son melodías de dominio público, interpretadas y grabadas para CheapQR.
  var MUSICAS = { jingle: "Jingle Bells", noche: "Noche de paz", wish: "We Wish You a Merry Christmas", auld: "Auld Lang Syne",
    canon: "Canon de Pachelbel", novia: "Marcha nupcial", bach: "Jesús, alegría de los hombres", cuna: "Canción de cuna de Brahms",
    alegria: "Himno a la alegría", cumple: "Cumpleaños feliz", companero: "Es un buen compañero", elisa: "Para Elisa",
    deck: "Deck the Halls", mundo: "Al mundo paz", arbol: "Oh, árbol de Navidad", santos: "Cuando los santos marchan", verdes: "Greensleeves",
    gracia: "Sublime gracia", estrellita: "Estrellita, ¿dónde estás?", minueto: "Minueto en sol" };
  var MUS_DE = {
    regalo: ["jingle", "noche", "wish", "deck", "mundo", "arbol"], noel: ["jingle", "noche", "wish", "deck", "mundo", "arbol"], nuevo: ["auld", "alegria", "santos"], amor: ["canon", "elisa", "verdes", "minueto"],
    madre: ["cuna", "elisa", "alegria", "verdes", "minueto"], padre: ["companero", "alegria", "canon", "santos"],
    boda: ["novia", "canon", "bach", "minueto", "verdes"], bautizo: ["cuna", "bach", "alegria", "gracia", "estrellita"], cumple: ["cumple", "companero", "alegria", "santos", "estrellita"]
  };

  var TX = {
    es: { regalo: ["Tienes un regalo", "Toca para abrirlo"], noel: ["Tienes una carta de Papá Noel", "Toca para recibirla"], nuevo: ["Se acerca la medianoche", "Toca para celebrar"],
      amor: ["Tienes una carta de amor", "Toca para abrirla"], madre: ["Un ramo para ti", "Toca para que florezca"], padre: ["Nuestro álbum", "Toca para abrirlo"],
      para: "Para ", boda: "Nos casamos", bautizo: "Te invitamos al bautizo de", cumple: "¡Estás en la lista!", inv: "Tienes una invitación", abrirInv: "Toca para abrirla",
      anos: ["cumple 1 año", "cumple # años"], dias: "días", horas: "horas", min: "min", hoy: "¡Es hoy!", confirmar: "Confirmar asistencia", cambiar: "Cambiar mi respuesta", llegar: "Cómo llegar",
      regalos: "Mesa de regalos", programa: "Programa", tuNombre: "Tu nombre", cuantos: "¿Cuántas personas van, contigo?", si: "Sí, voy a ir", no: "No podré ir", cerrar: "Cerrar", menos: "Una persona menos", mas: "Una persona más",
      falta: "Escribe tu nombre.", error: "No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.", listoSi: "¡Gracias, #! Tu asistencia está confirmada.", listoNo: "Gracias por avisar, #.",
      lugares: ["1 persona", "# personas"], previa: "Es una vista previa: esta respuesta no se guardó.", previa2: "Vista previa. Solo tú la ves hasta que enciendas el QR.", creada: "Creado con", sonido: "Silenciar la música", tuNom: "Nombre", fecha: "Fecha por confirmar" },
    en: { regalo: ["You have a gift", "Tap to open it"], noel: ["You have a letter from Santa", "Tap to receive it"], nuevo: ["Midnight is almost here", "Tap to celebrate"],
      amor: ["You have a love letter", "Tap to open it"], madre: ["A bouquet for you", "Tap to make it bloom"], padre: ["Our album", "Tap to open it"],
      para: "For ", boda: "We're getting married", bautizo: "You're invited to the baptism of", cumple: "You're on the list!", inv: "You have an invitation", abrirInv: "Tap to open it",
      anos: ["turns 1", "turns #"], dias: "days", horas: "hours", min: "min", hoy: "It's today!", confirmar: "RSVP", cambiar: "Change my answer", llegar: "Get directions",
      regalos: "Gift registry", programa: "Schedule", tuNombre: "Your name", cuantos: "How many people are coming, including you?", si: "Yes, I'll be there", no: "I can't make it", cerrar: "Close", menos: "One person less", mas: "One person more",
      falta: "Please enter your name.", error: "Couldn't send it. Check your connection and try again.", listoSi: "Thank you, #! You're on the list.", listoNo: "Thanks for letting us know, #.",
      lugares: ["1 person", "# people"], previa: "This is a preview: this answer was not saved.", previa2: "Preview. Only you can see it until you turn the QR code on.", creada: "Created with", sonido: "Mute the music", tuNom: "Name", fecha: "Date to be announced" }
  };

  /* ---------------- Utilidades ---------------- */
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function web(v) { try { var u = new URL(v); return u.protocol === "https:" || u.protocol === "http:" ? u.href : ""; } catch (e) { return ""; } }
  function con(t, x) { return t.replace("#", function () { return x; }); }
  function hora(h, lg) {
    var m = /^(\d\d):(\d\d)$/.exec(h || ""); if (!m) return "";
    return new Date(2020, 0, 1, +m[1], +m[2]).toLocaleTimeString(lg === "en" ? "en-US" : "es", { hour: "numeric", minute: "2-digit", hour12: true });
  }

  /* ---------------- Música (archivos: así suena también con el iPhone en silencio) ---------------- */
  var audio = null, pista = "";
  function parar() { if (audio) { audio.pause(); audio = null; pista = ""; } }
  function sonar(k, base, bucle) {
    parar();
    if (!MUSICAS[k]) return null;
    audio = new Audio((base || "") + "musica/" + k + ".mp3"); pista = k;
    audio.loop = bucle !== false; audio.volume = .8;
    var p = audio.play(); if (p && p.catch) p.catch(function () {});
    return audio;
  }
  document.addEventListener("visibilitychange", function () {
    if (!audio) return;
    if (document.hidden) audio.pause(); else { var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
  });

  /* ---------------- Dibujos ---------------- */
  function flor(x, y, s, c1, c2) {
    var h = '<g class="flor">';
    for (var i = 0; i < 7; i++) h += '<ellipse cx="' + x + '" cy="' + (y - 13 * s) + '" rx="' + 8.5 * s + '" ry="' + 13 * s + '" fill="' + (i % 2 ? c1 : c2) + '" transform="rotate(' + i * 360 / 7 + " " + x + " " + y + ')"/>';
    return h + '<circle cx="' + x + '" cy="' + y + '" r="' + 7 * s + '" fill="#f5c453"/></g>';
  }
  function edificios() {
    var a = [[0, 60, 34], [34, 92, 26], [60, 48, 40], [100, 110, 30], [130, 70, 36], [166, 126, 24], [190, 58, 42], [232, 96, 32], [264, 66, 38], [302, 114, 28], [330, 54, 40], [370, 84, 30]], h = "";
    a.forEach(function (b, i) {
      h += '<rect x="' + b[0] + '" y="' + (140 - b[1]) + '" width="' + (b[2] + 1) + '" height="' + b[1] + '" fill="' + (i % 2 ? "#120f2e" : "#1a1540") + '"/>';
      for (var y = 150 - b[1]; y < 134; y += 15) for (var x = b[0] + 6; x < b[0] + b[2] - 6; x += 10) if ((x * 7 + y * 3) % 5 < 2) h += '<rect x="' + x + '" y="' + y + '" width="4" height="6" fill="#ffd879"/>';
    });
    return h;
  }
  function hojas(espejo) {
    return "<g" + (espejo ? ' transform="translate(320) scale(-1 1)"' : "") + '><path d="M0 6Q86 18 160 118" fill="none" stroke="#6f8060" stroke-width="1.6"/>' +
      [[24, 13, -40], [30, 26, 62], [54, 24, -30], [56, 42, 75], [82, 42, -20], [80, 60, 85], [108, 66, -8], [104, 84, 95], [132, 92, 4], [128, 108, 105]].map(function (h, i) {
        return '<ellipse cx="' + h[0] + '" cy="' + h[1] + '" rx="16" ry="6.5" fill="' + (i % 3 ? "#8b9c78" : "#b9c4a5") + '" transform="rotate(' + h[2] + " " + h[0] + " " + h[1] + ')"/>';
      }).join("") + "</g>";
  }
  /* Estilos de la caja en la presentación "Regalo". c: caja, t: tapa, l y s: lazo, f: fondo, tn: títulos, d y dt: dibujos en caja y tapa. */
  var CAJAS = {
    clasico: { n: "Clásico", c: '#c4303c', t: '#d83c49', l: '#f3cf73', s: '#d9a93f', f: '#12382f,#0b241f', tn: '#b3262f' },
    baston: { n: "Bastón de caramelo", c: '#fff6f2', t: '#ffffff', l: '#2f8f57', s: '#1f6b3e', f: '#8f1f2b,#4d0d16', tn: '#b3262f', d: '<path fill="#d8323c" d="M42 88h12v96h-12zM66 88h12v96h-12zM118 88h12v96h-12zM142 88h12v96h-12z"/>', dt: '<path fill="#d8323c" d="M34 64h12v30h-12zM58 64h12v30h-12zM124 64h12v30h-12zM148 64h12v30h-12z"/>' },
    nordico: { n: "Nórdico", c: '#24508c', t: '#2f62a8', l: '#e9eef6', s: '#b9c6da', f: '#16325c,#0a1a36', tn: '#24508c', d: '<path fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" d="M58.0 103.0L58.0 121.0M65.8 107.5L50.2 116.5M65.8 116.5L50.2 107.5M142.0 103.0L142.0 121.0M149.8 107.5L134.2 116.5M149.8 116.5L134.2 107.5M58.0 151.0L58.0 169.0M65.8 155.5L50.2 164.5M65.8 164.5L50.2 155.5M142.0 151.0L142.0 169.0M149.8 155.5L134.2 164.5M149.8 164.5L134.2 155.5"/><path fill="#fff" d="M42 136a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM72 136a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM124 136a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM154 136a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z"/>', dt: '<path fill="none" stroke="#fff" stroke-width="2" d="M32 88l6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6M116 88l6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6"/>' },
    kraft: { n: "Papel kraft", c: '#b98a5a', t: '#c99a69', l: '#b3262f', s: '#8b1a22', f: '#4a3423,#22160d', tn: '#7a4a24', d: '<path d="M34 118h54M112 118h54M34 150h54M112 150h54" stroke="#a87a4b" stroke-width="1.500" opacity=".7"/>', lazo: '<g transform="translate(100 66)"><path d="M0 0C-14-2-34-6-50-20M0 0C14-2 34-6 50-20" stroke="#2c5e3a" stroke-width="3" fill="none"/><path d="M-12-2l-6-11M-12-2l-10 7M-24-7l-5-12M-24-7l-11 5M-36-12l-4-12M-36-12l-12 2M12-2l6-11M12-2l10 7M24-7l5-12M24-7l11 5M36-12l4-12M36-12l12 2" stroke="#3f8a53" stroke-width="4" stroke-linecap="round"/><circle cx="-7" cy="-5" r="6" fill="#d8323c"/><circle cx="7" cy="-5" r="6" fill="#d8323c"/><circle cx="0" cy="-14" r="6" fill="#e5484d"/></g>' },
    dorado: { n: "Dorado", c: '#d9a93f', t: '#e8bd58', l: '#ffffff', s: '#d9d3c4', f: '#3a1020,#17060d', tn: '#9a6b12', d: '<path fill="#fff6cf" d="M58 104l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM142 146l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM140 104l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM60 158l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>' },
    lunares: { n: "Lunares", c: '#1f7a52', t: '#2a9465', l: '#e5484d', s: '#b3262f', f: '#7f1a28,#3d0a13', tn: '#1f7a52', d: '<path fill="#fff" d="M43 104a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM69 104a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM56 122a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM43 140a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM69 140a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM56 158a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM43 174a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM69 174a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM121 104a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM147 104a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM134 122a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM121 140a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM147 140a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM134 158a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM121 174a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM147 174a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z"/>', dt: '<path fill="#fff" d="M36 79a4 4 0 1 0 8 0a4 4 0 1 0 -8 0zM54 79a4 4 0 1 0 8 0a4 4 0 1 0 -8 0zM72 79a4 4 0 1 0 8 0a4 4 0 1 0 -8 0zM120 79a4 4 0 1 0 8 0a4 4 0 1 0 -8 0zM138 79a4 4 0 1 0 8 0a4 4 0 1 0 -8 0zM156 79a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z"/>' },
    redonda: { n: "Caja redonda", c: '#7a2f5e', t: '#93396f', l: '#f6d9e6', s: '#dba9c2', f: '#2b2350,#130e2b', tn: '#7a2f5e', forma: 'redonda' },
    bolsa: { n: "Bolsa de regalo", c: '#c4303c', t: '#d83c49', l: '#f3cf73', s: '#d9a93f', f: '#1c4a5a,#0a2029', tn: '#b3262f', forma: 'bolsa' },
    cuadros: { n: "Cuadros", c: '#23804a', t: '#2a9357', l: '#d8323c', s: '#a81f2a', f: '#5b1520,#26070c', tn: '#1d6b3e', d: '<path fill="#14532f" d="M34 100h132v14H34zM34 132h132v14H34zM34 164h132v14H34z" opacity=".75"/><path fill="#14532f" d="M44 88h14v96H44zM70 88h14v96H70zM116 88h14v96h-14zM142 88h14v96h-14z" opacity=".75"/><path fill="#f3cf73" d="M34 122h132v2H34zM34 154h132v2H34zM63 88h2v96h-2zM135 88h2v96h-2z"/>', dt: '<path fill="#14532f" d="M26 72h148v13H26z" opacity=".75"/><path fill="#14532f" d="M38 64h14v30H38zM66 64h14v30H66zM120 64h14v30h-14zM148 64h14v30h-14z" opacity=".75"/>' },
    elegante: { n: "Blanco elegante", c: '#f4f1ea', t: '#ffffff', l: '#c4202e', s: '#8f1420', f: '#4a4f5c,#1b1e27', tn: '#b3262f' },
    rosa: { n: "Rosa con corazones", c: '#ec8fae', t: '#f5a6c0', l: '#ffffff', s: '#f3d3df', f: '#7a2748,#360f20', tn: '#a63a5f', d: '<path fill="#fff" d="M61 112c-3-7-13-5-12 3 1 6 8 9 12 13 4-4 11-7 12-13 1-8-9-10-12-3z"/><path fill="#fff" d="M139 112c-3-7-13-5-12 3 1 6 8 9 12 13 4-4 11-7 12-13 1-8-9-10-12-3z"/><path fill="#fff" d="M61 150c-3-7-13-5-12 3 1 6 8 9 12 13 4-4 11-7 12-13 1-8-9-10-12-3z"/><path fill="#fff" d="M139 150c-3-7-13-5-12 3 1 6 8 9 12 13 4-4 11-7 12-13 1-8-9-10-12-3z"/>' },
    saco: { n: "Saco de Papá Noel", c: '#b3262f', t: '#c93640', l: '#f3cf73', s: '#d9a93f', f: '#1b2c5c,#0a1129', tn: '#b3262f', forma: 'saco' }
  };
  var cajas = 0;
  function caja(k) {
    var g = CAJAS[k] || CAJAS.clasico, bolsa = g.forma === "bolsa", red = g.forma === "redonda";
    function f(d, c, x) { return '<path d="' + d + '" fill="' + c + '"' + (x || "") + "/>"; }
    var lazo = g.lazo || f("M100 64C84 20 40 26 48 48c5 14 34 16 52 16zM100 64c16-44 60-38 52-16-5 14-34 16-52 16z", g.l) +
      f("M100 64C88 40 62 38 64 48c2 9 22 14 36 16zM100 64c12-24 38-26 36-16-2 9-22 14-36 16z", g.s) + f("M91 56h18a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H91a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4z", g.l);
    var gid = "luz" + ++cajas, luz = '<g class="luz"><linearGradient id="' + gid + '" gradientUnits="userSpaceOnUse" x1="0" y1="92" x2="0" y2="-40"><stop stop-color="#fff0b0" stop-opacity=".95"/><stop offset="1" stop-color="#fff0b0" stop-opacity="0"/></linearGradient>' + f("M52 92L4-40h192L148 92z", "url(#" + gid + ")") + "</g>";
    var papel = f("M50 90l8-20 12 12 10-18 14 18 12-18 10 18 14-14 8 20z", "#fffaf0");
    var h = '<ellipse cx="100" cy="186" rx="82" ry="7" fill="#000" opacity=".25"/>';
    if (g.forma === "saco") h += '<g transform="translate(34 -10) scale(.66 1)">' + luz + "</g>" + f("M68 76h64l-5 14H73z", "#4a0d13") + f("M70 82c-26 22-46 46-44 74 1 20 10 28 24 28h100c14 0 23-8 24-28 2-28-18-52-44-74z", g.c) +
      f("M130 82c26 22 46 46 44 74-1 20-10 28-24 28h-26c26-20 26-66 6-102z", "#000", ' opacity=".14"') + f("M100 112l8 17 19 2-14 13 4 18-17-9-17 9 4-18-14-13 19-2z", g.l) +
      '<g class="tapa">' + f("M70 84c-10-16-16-24-14-34 10 6 14-6 22-4 6 2 8-8 22-8s16 10 22 8c8-2 12 10 22 4 2 10-4 18-14 34z", g.t) + f("M68 74h64a5 5 0 0 1 5 5v5a5 5 0 0 1-5 5H68a5 5 0 0 1-5-5v-5a5 5 0 0 1 5-5z", g.l) + f("M116 88c10 6 12 16 8 26l-5-2c2-8 0-14-7-20zM110 88c2 9-1 16-8 22l-4-4c5-4 7-10 6-17z", g.s) + "</g>";
    else if (bolsa) h += luz + f("M44 80h112l-6 12H50z", "#0006") + f("M40 82h120l8 102H32z", g.c) + f("M136 82h24l8 102h-24z", "#000", ' opacity=".13"') +
      '<path d="M72 98c0-22 6-34 28-34s28 12 28 34" fill="none" stroke="' + g.l + '" stroke-width="5" stroke-linecap="round"/>' + f("M100 112l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z", g.l) +
      '<g class="tapa">' + f("M46 84l6-28 14 16 10-26 16 24 12-28 12 28 14-22 8 24 12-14 4 26z", "#fffaf0") + f("M60 84l10-20 12 14 14-22 14 20 12-16 14 24z", "#f1e4cf") + "</g>";
    else if (red) h += luz + f("M40 90v80a60 14 0 0 0 120 0V90z", g.c) + f("M136 101v81c15-3 24-7 24-12V90c0 4-9 8-24 11z", "#000", ' opacity=".15"') + f("M89 90h22v94H89z", g.l) + '<ellipse cx="100" cy="90" rx="60" ry="14" fill="#3b1029"/>' +
      '<g class="tapa">' + f("M32 70v18a68 15 0 0 0 136 0V70z", g.t) + f("M89 78h22v25H89z", g.l) + '<ellipse cx="100" cy="70" rx="68" ry="14" fill="' + g.t + '"/><ellipse cx="100" cy="70" rx="62" ry="11" fill="#fff" opacity=".12"/>' + lazo + "</g>";
    else h += luz + f("M34 90l12-20h108l12 20z", "#2a0f0f") + papel + f("M34 88h132v92a4 4 0 0 1-4 4H38a4 4 0 0 1-4-4z", g.c) + (g.d || "") + f("M88 88h24v96H88z", g.l) + f("M106 88h6v96h-6z", g.s, ' opacity=".5"') + f("M34 94h132v7H34z", "#000", ' opacity=".14"') +
      '<g class="tapa">' + f("M30 64h140a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H30a4 4 0 0 1-4-4V68a4 4 0 0 1 4-4z", g.t) + (g.dt || "") + f("M88 64h24v30H88z", g.l) + lazo + "</g>";
    return '<svg class="art caja" viewBox="0 0 200 190" aria-hidden="true">' + h + "</svg>";
  }

  var SVG = {
    noel: '<div class="art luna"></div><svg class="art trineo" viewBox="0 0 240 116" aria-hidden="true"><g stroke="#6b4226" stroke-width="5" stroke-linecap="round" fill="none"><path d="M50 70l-8 16-7 6M56 72l-2 18-6 8M76 70l8 14-2 12M80 68l12 10 4 12"/></g><path d="M44 62Q40 48 36 42l12-6q4 14 14 16h18q10 2 8 12-4 12-20 12H58q-12 0-14-14z" fill="#8a5a35"/><ellipse cx="35" cy="37" rx="12" ry="8" fill="#8a5a35" transform="rotate(-14 35 37)"/><circle cx="23" cy="40" r="4" fill="#e23b45"/><circle cx="35" cy="34" r="1.7" fill="#1d1a2b"/><path d="M42 30q0-12-8-18M41 20h-11M44 30q6-10 14-14M49 22l1-10" stroke="#d9b98c" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M46 52h12" stroke="#f3cf73" stroke-width="4"/><path d="M56 54Q100 74 158 58" stroke="#f3cf73" stroke-width="1.8" fill="none"/><path d="M196 62q-6-34 16-34t16 34z" fill="#a5743f"/><path d="M203 30q9 5 18 0" stroke="#f3cf73" stroke-width="3" fill="none"/><path d="M156 74q-4-36 20-36t24 36z" fill="#d3303c"/><path d="M170 50q-8 8-16 8" stroke="#d3303c" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="152" cy="58" r="4.5" fill="#fff"/><circle cx="174" cy="29" r="11" fill="#f4c7a1"/><path d="M163 30q-2 20 12 20t13-22q-6 6-12 5-8 0-13-3z" fill="#fff"/><path d="M163 24q2-20 20-18 10 2 14 14l-10 4z" fill="#d3303c"/><path d="M162 24q12-5 25-1" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="198" cy="21" r="4.5" fill="#fff"/><circle cx="169" cy="29" r="1.5" fill="#1d1a2b"/><path d="M140 56q-2 38 30 40h40q26-2 24-44-12 0-14 14h-54q-12 0-14-12-6-4-12 2z" fill="#a51f2b"/><path d="M148 72q6 14 24 15h36q12-2 16-14" stroke="#f3cf73" stroke-width="2.5" fill="none"/><path d="M164 96v10M212 96v10M134 92q-6 14 10 14h80q12 0 12-10" stroke="#f3cf73" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
    nuevo: '<svg class="art ciudad" viewBox="0 0 400 140" preserveAspectRatio="none" aria-hidden="true">' + edificios() + '</svg><svg class="art reloj" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="#fdf6e0" stroke="#e3b955" stroke-width="6"/><g stroke="#2a2150" stroke-linecap="round"><path d="M60 13v9M60 98v9M13 60h9M98 60h9" stroke-width="4"/><path d="M60 60V30" stroke-width="5"/><path d="M60 60L54 20" stroke-width="3"/></g><circle cx="60" cy="60" r="5" fill="#2a2150"/></svg>',
    amor: '<svg class="art sobre" viewBox="0 0 220 150" aria-hidden="true"><path d="M8 12h204v130H8z" fill="#e9b9b4"/><path d="M8 142V20l102 74 102-74v122z" fill="#fbe3dc"/><path d="M8 142l84-62q18-12 36 0l84 62z" fill="#f5d2ca"/><path class="solapa" d="M8 12h204L122 84q-12 9-24 0z" fill="#f0c4bd"/><g class="sello"><circle cx="110" cy="78" r="21" fill="#a32450"/><path d="M110 90c-16-10-13-22-6-22 4 0 6 4 6 4s2-4 6-4c7 0 10 12-6 22z" fill="#fbe3dc"/></g></svg>',
    madre: '<svg class="art ramo" viewBox="0 0 220 230" aria-hidden="true"><g stroke="#5f8054" stroke-width="5" fill="none" stroke-linecap="round"><path d="M110 200V60M104 200Q92 130 60 84M116 200q12-70 44-116M100 200Q70 160 34 128M120 200q30-40 66-72"/></g><g fill="#7ea06f"><ellipse cx="84" cy="128" rx="17" ry="7" transform="rotate(48 84 128)"/><ellipse cx="138" cy="128" rx="17" ry="7" transform="rotate(-48 138 128)"/><ellipse cx="120" cy="104" rx="15" ry="6" transform="rotate(-60 120 104)"/></g>' +
      flor(60, 80, 1.15, "#e88aa0", "#f3a9b8") + flor(160, 80, 1.15, "#d9608a", "#e98bab") + flor(34, 126, .95, "#f4b183", "#f8c9a6") + flor(186, 126, .95, "#f4b183", "#f8c9a6") + flor(110, 56, 1.4, "#c93f63", "#e0607f") +
      '<path d="M58 138l52 90 52-90q-52 26-104 0z" fill="#fff8f0"/><path d="M58 138l52 90V150q-30-1-52-12z" fill="#f3e2d4"/><path d="M84 184h52l-5 11H89z" fill="#c93f63"/></svg>',
    padre: ""
  };
  var DECO = {
    boda: '<svg class="deco" viewBox="0 0 320 128" aria-hidden="true">' + hojas() + hojas(true) + "</svg>",
    bautizo: '<svg class="deco" viewBox="0 0 320 170" fill="none" stroke="#2f6d99" stroke-width="2.4" aria-hidden="true"><path d="M160 42v62M138 62h44" stroke-width="5" stroke-linecap="round"/><ellipse cx="160" cy="134" rx="20" ry="6"/><ellipse cx="160" cy="134" rx="44" ry="13" opacity=".55"/><ellipse cx="160" cy="134" rx="70" ry="20" opacity=".25"/></svg>',
    cumple: '<svg class="deco" viewBox="0 0 320 206" aria-hidden="true"><g fill="none" stroke="#2a1a4a" stroke-width="1.8"><path d="M108 122q10 40 46 78M160 108v92M212 122q-10 40-46 78"/></g><ellipse cx="108" cy="90" rx="30" ry="36" fill="#e8415f"/><ellipse cx="212" cy="90" rx="30" ry="36" fill="#2bb3a3"/><ellipse cx="160" cy="70" rx="32" ry="38" fill="#6a3fd0"/>' +
      [[26, 74, "#e8415f", 20], [50, 142, "#6a3fd0", 50], [282, 64, "#6a3fd0", -30], [270, 146, "#e8415f", 15], [34, 184, "#2bb3a3", 70], [294, 108, "#2bb3a3", 40], [64, 52, "#fff", 10], [250, 44, "#fff", 60]].map(function (c) {
        return '<rect x="' + c[0] + '" y="' + c[1] + '" width="14" height="7" fill="' + c[2] + '" transform="rotate(' + c[3] + " " + c[0] + " " + c[1] + ')"/>'; }).join("") + "</svg>"
  };
  var SOBRE = { boda: ["#4d5f42", "#e6e4d3", "#d9d6c0", "#cfcbb2"], bautizo: ["#2f6d99", "#fff", "#e6f1f8", "#d5e7f2"], cumple: ["#e8415f", "#6a3fd0", "#7d55dd", "#5a32bd"] };
  function sobre(ev) {
    var c = SOBRE[ev];
    return '<svg viewBox="0 0 220 150" aria-hidden="true"><path d="M8 12h204v130H8z" fill="' + c[1] + '"/><path d="M8 142l84-62q18-12 36 0l84 62z" fill="' + c[2] + '"/><path d="M8 12h204L122 84q-12 9-24 0z" fill="' + c[3] + '"/><circle cx="110" cy="78" r="17" fill="' + c[0] + '"/></svg>';
  }

  /* ---------------- Partículas: nieve, corazones, pétalos, fuegos y confeti ---------------- */
  function particulas(cv, modo) {
    var c = cv.getContext("2d"), W, H, ps = [], vivo = true, t = 0, d = Math.min(2, window.devicePixelRatio || 1);
    function medir() { var r = cv.getBoundingClientRect(); W = cv.offsetWidth || r.width || 300; H = cv.offsetHeight || r.height || 560; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); }
    medir(); window.addEventListener("resize", medir);
    var R = Math.random, COL = { corazones: ["#ff9db4", "#ffd0d9", "#f2708f"], petalos: ["#e88aa0", "#f3a9b8", "#f8c9a6"], confeti: ["#e8415f", "#6a3fd0", "#2bb3a3", "#fff"], fuegos: ["#ffe08a", "#ff8fa3", "#8fd3ff", "#b9ff9e", "#d9b3ff"] };
    function uno(ini) {
      var p = { x: R() * W, y: R() * H, r: 1.2 + R() * 2.6, v: .4 + R() * .9, f: R() * 6, c: (COL[modo] || ["#fff"])[Math.floor(R() * 5) % (COL[modo] || [1]).length] };
      if (modo === "corazones") { p.r = 5 + R() * 9; if (!ini) p.y = H + 20; } else if (modo === "petalos") { p.r = 4 + R() * 5; if (!ini) p.y = -20; }
      else if (modo === "confeti") { p.y = -20 - R() * H * .8; p.v = 2 + R() * 2.6; p.r = 5 + R() * 5; } else if (!ini) p.y = -6;
      return p;
    }
    if (modo !== "fuegos") for (var i = 0, n = { nieve: Math.min(150, 40 + W * H / 5200), corazones: 16, petalos: 18, confeti: 90 }[modo]; i < n; i++) ps.push(uno(true));
    function estalla() {
      var x = W * (.15 + R() * .7), y = H * (.08 + R() * .66), k = COL.fuegos[Math.floor(R() * 5)];
      for (var i = 0; i < 46; i++) { var a = i / 46 * 6.283, v = 1.6 + R() * 1.6; ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: k }); }
    }
    function paso() {
      if (!vivo || !cv.isConnected) { window.removeEventListener("resize", medir); return; }
      c.clearRect(0, 0, W, H); t++;
      if (modo === "fuegos") {
        if (t % 42 === 1) estalla();
        ps = ps.filter(function (p) { p.x += p.vx; p.y += p.vy; p.vy += .022; p.vx *= .985; p.l -= .013; if (p.l <= 0) return false; c.globalAlpha = p.l; c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, 2.1, 0, 7); c.fill(); return true; });
        c.globalAlpha = 1;
      } else ps.forEach(function (p, i) {
        p.f += .02; c.fillStyle = p.c;
        if (modo === "corazones") {
          p.y -= p.v; p.x += Math.sin(p.f) * .4; if (p.y < -24) ps[i] = uno();
          var s = p.r / 10; c.globalAlpha = .75; c.beginPath(); c.moveTo(p.x, p.y + 9 * s); c.bezierCurveTo(p.x - 14 * s, p.y - 2 * s, p.x - 7 * s, p.y - 11 * s, p.x, p.y - 4 * s); c.bezierCurveTo(p.x + 7 * s, p.y - 11 * s, p.x + 14 * s, p.y - 2 * s, p.x, p.y + 9 * s); c.fill(); c.globalAlpha = 1;
        } else if (modo === "nieve") {
          p.y += p.v; p.x += Math.sin(p.f) * .35; if (p.y > H + 5) ps[i] = uno(); c.globalAlpha = .85; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); c.globalAlpha = 1;
        } else {
          p.y += p.v; p.x += Math.sin(p.f) * .7; if (p.y > H + 20 && modo !== "confeti") ps[i] = uno();
          c.save(); c.translate(p.x, p.y); c.rotate(p.f * (modo === "confeti" ? 4 : 1.4));
          if (modo === "confeti") c.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); else { c.beginPath(); c.ellipse(0, 0, p.r, p.r * .55, 0, 0, 7); c.fill(); } c.restore();
        }
      });
      if (!quieto) requestAnimationFrame(paso);
    }
    if (quieto && (modo === "fuegos" || modo === "confeti")) { if (modo === "fuegos") { estalla(); estalla(); for (var z = 0; z < 30; z++) ps.forEach(function (p) { p.x += p.vx; p.y += p.vy; }); t = 1; paso(); } }
    else paso();
    return function () { vivo = false; };
  }

  /* ---------------- Montar una presentación ---------------- */
  /** o: { idioma, img(ruta), base, id, confirmar(datos)→promesa, previa, abierto, credito } */
  function montar(cont, p, o) {
    o = o || {}; parar();
    if (cont._pz) cont._pz();
    var lg = o.idioma === "en" ? "en" : "es", T = TX[lg], fest = p.tipo !== "fiesta", relojes = [], fin = [];
    var esc = ESCENAS.indexOf(p.escena) >= 0 ? p.escena : "regalo", ev = EVENTOS.indexOf(p.evento) >= 0 ? p.evento : "boda";
    var nombre = String(p.nombre || "").trim(), msj = String(p.mensaje || "").trim();
    var s = el("div", "pz " + (fest ? "fes e-" + esc : "inv v-" + ev) + (o.abierto ? " ya" : ""));
    s.lang = lg; s.setAttribute("data-no-tr", "");
    cont.textContent = ""; cont.appendChild(s);
    var cv = el("canvas"); s.appendChild(cv);

    function credito() {
      var c = el("p", "cred", T.creada + " "), a = el("a", "", "CheapQR"); a.href = "https://cheapqr.online/"; a.target = "_blank"; a.rel = "noopener"; c.appendChild(a); return c;
    }
    function fotos(padre, cls) {
      var g = (p.galeria || []).map(function (f) { return f && o.img ? { u: o.img(f.img), t: f.titulo || "" } : { u: "" }; }).filter(function (f) { return f.u; });
      if (!g.length) return null;
      var d = el("div", "fots" + (cls ? " " + cls : ""));
      g.forEach(function (f) { var x = el("figure"), i = el("img"); i.src = f.u; i.alt = f.t; i.loading = "lazy"; x.appendChild(i); if (f.t) x.appendChild(el("figcaption", "", f.t)); d.appendChild(x); });
      padre.appendChild(d); return d;
    }

    var alAbrir;
    if (fest) {
      if (esc === "noel") s.appendChild(el("div", "suelo"));
      var inn = el("div", "in"); s.appendChild(inn);
      var tit = el("div", esc === "padre" ? "tapa-al" : "tit"); tit.appendChild(el("h2", "", T[esc][0])); if (nombre) tit.appendChild(el("p", "", T.para + nombre)); inn.appendChild(tit);
      inn.insertAdjacentHTML("beforeend", esc === "regalo" ? caja(p.caja) : SVG[esc]);
      if (esc === "regalo") { var cj = CAJAS[p.caja] || CAJAS.clasico; s.style.background = "linear-gradient(" + cj.f + ")"; }
      if (esc === "nuevo") ["3", "2", "1"].forEach(function (n) { inn.appendChild(el("p", "num", n)); });
      var k = el("div", "tarj"); k.tabIndex = -1; if (cj) k.style.setProperty("--tn", cj.tn); inn.appendChild(k);
      if (esc === "noel") {
        var mano = el("div", "mano"); k.appendChild(mano); fotos(k);
        var carta = (nombre ? nombre + ":\n\n" : "") + msj + (p.de ? "\n\n" + p.de : "");
        alAbrir = function () {
          var x = Array.from(carta), i = 0;
          if (o.abierto || quieto) { mano.textContent = carta; return; }
          relojes.push(setTimeout(function w() { mano.textContent = x.slice(0, ++i).join(""); if (i < x.length) { k.scrollTop = mano.offsetHeight - k.clientHeight + 40; relojes.push(setTimeout(w, 42)); } }, 3700));
        };
      } else {
        if (nombre) k.appendChild(el("h2", "", nombre));
        if (msj) k.appendChild(el("p", "msj", msj));
        if (p.de) k.appendChild(el("p", "fir", p.de));
        fotos(k);
        if (esc === "regalo" && !o.abierto) alAbrir = function () {
          relojes.push(setTimeout(function () { var cf = el("canvas"); cf.style.zIndex = 4; s.appendChild(cf); fin.push(particulas(cf, "confeti")); }, 900));
        };
        if (esc === "nuevo") alAbrir = function () { relojes.push(setTimeout(function () { fin.push(particulas(cv, "fuegos")); }, o.abierto || quieto ? 0 : 2700)); };
      }
      var modo = { regalo: "nieve", noel: "nieve", amor: "corazones", madre: "petalos" }[esc]; if (modo) fin.push(particulas(cv, modo));
      if (o.credito) s.appendChild(credito());
    } else {
      cv.style.zIndex = 4;
      alAbrir = invitacion();
    }

    if (o.previa) { var pv = el("div", "previa"); pv.appendChild(el("span", "", T.previa2)); s.appendChild(pv); }
    var son = el("button", "son"); son.type = "button"; son.setAttribute("aria-label", T.sonido); son.setAttribute("aria-pressed", "false");
    son.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="si" d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/><path class="no" d="M17 9.5l5 5M22 9.5l-5 5"/></svg>';
    son.addEventListener("click", function () { var m = son.getAttribute("aria-pressed") !== "true"; son.setAttribute("aria-pressed", m); if (audio) audio.muted = m; });
    if (MUSICAS[p.musica] && !o.abierto) s.appendChild(son);

    var b = el("button", "toca"); b.type = "button"; b.appendChild(el("span", "", fest ? T[esc][1] : T.abrirInv)); s.appendChild(b);
    function abrir() { s.classList.add("on"); if (!o.abierto) sonar(p.musica, o.base); if (alAbrir) alAbrir(); }
    b.addEventListener("click", abrir);
    if (o.abierto) abrir();
    cont._pz = function () { relojes.forEach(clearTimeout); relojes.forEach(clearInterval); fin.forEach(function (f) { f(); }); parar(); cont._pz = null; };
    return cont._pz;

    /* ---- Invitaciones ---- */
    function invitacion() {
      var tapa = el("div", "tapa-in"), ti = el("div", "in"); ti.innerHTML = sobre(ev); ti.appendChild(el("h2", "", T.inv)); tapa.appendChild(ti); s.appendChild(tapa);
      var hoja = el("div", "hoja"), col = el("div", "col"), n = 0; hoja.appendChild(col); s.appendChild(hoja);
      col.insertAdjacentHTML("beforeend", DECO[ev]);
      function ap(e, sin) { e.classList.add("ap"); e.style.animationDelay = Math.min(4.6, .5 + n++ * .45) + "s"; col.appendChild(e); return e; }
      ap(el("p", "pre", T[ev])); ap(el("h2", "nom", nombre || T.tuNom));
      var ed = parseInt(p.edad, 10); if (ev === "cumple" && ed > 0) ap(el("p", "edad", ed === 1 ? T.anos[0] : con(T.anos[1], ed)));
      var f = /^\d{4}-\d\d-\d\d$/.test(p.dia || "") ? new Date(p.dia + "T" + (/^\d\d:\d\d$/.test(p.hora || "") ? p.hora : "00:00")) : null; if (f && isNaN(f)) f = null;
      var a = el("p", "dt"); a.appendChild(el("b", "", f ? f.toLocaleDateString(lg === "en" ? "en-US" : "es", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : T.fecha)); if (f && p.hora) a.appendChild(document.createTextNode(hora(p.hora, lg))); ap(a);
      var c = p.contacto || {}, dir = String(c.direccion || "").trim(), lug = String(p.lugar || "").trim();
      if (lug || dir) { var l = el("p", "dt"); if (lug) l.appendChild(el("b", "", lug)); if (dir) l.appendChild(document.createTextNode(dir)); ap(l); }
      if (f) {
        var cu = el("div", "cta"), pinta = function () {
          var ahora = new Date(), m = Math.floor((f - ahora) / 6e4); cu.textContent = "";
          if (f.toDateString() === ahora.toDateString() && (m <= 0 || !p.hora)) { cu.appendChild(el("b", "", T.hoy)); return true; }
          if (m < 0) return false;
          [[Math.floor(m / 1440), T.dias], [Math.floor(m / 60) % 24, T.horas], [m % 60, T.min]].forEach(function (x) { var q = el("div"); q.appendChild(el("b", "", x[0])); q.appendChild(document.createTextNode(x[1])); cu.appendChild(q); });
          return true;
        };
        if (pinta()) { ap(cu); relojes.push(setInterval(pinta, 20000)); }
      }
      if (msj) ap(el("p", "msj", msj));
      var bts = el("div", "bts"), mapa = web(c.mapa) || (lug || dir ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([lug, dir].filter(Boolean).join(", ")) : "");
      function enlace(t, u) { var x = el("a", "bt", t); x.href = u; x.target = "_blank"; x.rel = "noopener"; bts.appendChild(x); }
      if (p.confirmar) bts.appendChild(confirmar());
      if (mapa) enlace(T.llegar, mapa);
      if (web(p.regalos)) enlace(T.regalos, web(p.regalos));
      if (bts.children.length) ap(bts);
      var pr = (p.programa || []).filter(function (x) { return x && x.texto; });
      if (pr.length) { var d = el("div"); d.appendChild(el("h3", "", T.programa)); var u = el("ul", "prog"); pr.forEach(function (x) { var li = el("li"); li.appendChild(el("b", "", hora(x.hora, lg))); li.appendChild(el("span", "", x.texto)); u.appendChild(li); }); d.appendChild(u); ap(d); }
      var fd = el("div"); if (fotos(fd)) ap(fd);
      if (o.credito) col.appendChild(credito());
      return function () { if (ev === "cumple" && !o.abierto) fin.push(particulas(cv, "confeti")); };
    }

    function confirmar() {
      var K = "cqr-asiste-" + o.id, prev = null;
      if (o.id) try { prev = JSON.parse(localStorage.getItem(K)); } catch (e) {}
      var b = el("button", "bt p", prev && prev.nombre ? T.cambiar : T.confirmar); b.type = "button";
      var hoja = el("div", "conf"); hoja.setAttribute("role", "dialog"); hoja.setAttribute("aria-modal", "true"); hoja.setAttribute("aria-label", T.confirmar);
      s.appendChild(hoja);
      function cerrar() { hoja.classList.remove("on"); b.focus({ preventScroll: true }); }
      hoja.addEventListener("click", function (e) { if (e.target === hoja) cerrar(); });
      hoja.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrar(); });
      function boton(t, c, fn) { var x = el("button", "bt " + c, t); x.type = "button"; x.addEventListener("click", fn); return x; }
      function abrirForm() {
        var f = el("form"), n = Math.max(1, (prev && prev.personas) || 1); f.noValidate = true; hoja.textContent = ""; hoja.appendChild(f);
        f.appendChild(el("h2", "", T.confirmar));
        var d = el("div", "campo"), lb = el("label", "", T.tuNombre), i = el("input"), er = el("p", "er"), uid = "conf" + Math.random().toString(36).slice(2, 7);
        lb.htmlFor = i.id = uid; i.maxLength = 80; i.autocomplete = "name"; i.value = (prev && prev.nombre) || ""; er.setAttribute("role", "alert"); d.appendChild(lb); d.appendChild(i); d.appendChild(er); f.appendChild(d);
        f.appendChild(el("span", "etq", T.cuantos));
        var ps = el("div", "paso"), me = el("button", "", "−"), nu = el("b", "", n), ma = el("button", "", "+"); me.type = ma.type = "button"; me.setAttribute("aria-label", T.menos); ma.setAttribute("aria-label", T.mas); nu.setAttribute("aria-live", "polite");
        me.onclick = function () { nu.textContent = n = Math.max(1, n - 1); }; ma.onclick = function () { nu.textContent = n = Math.min(20, n + 1); };
        ps.appendChild(me); ps.appendChild(nu); ps.appendChild(ma); f.appendChild(ps);
        function enviar(va) {
          var nom = i.value.replace(/\s+/g, " ").trim(); if (!nom) { er.textContent = T.falta; i.focus(); return; }
          er.textContent = ""; f.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
          var clave = (prev && prev.clave) || uuid(), datos = { clave: clave, nombre: nom, personas: va ? n : 0, asiste: va };
          Promise.resolve(o.confirmar ? o.confirmar(datos) : null).then(function () {
            if (o.confirmar) { prev = datos; if (o.id) try { localStorage.setItem(K, JSON.stringify(datos)); } catch (e) {} b.textContent = T.cambiar; }
            f.textContent = ""; f.appendChild(el("h2", "", con(va ? T.listoSi : T.listoNo, nom)));
            if (va) f.appendChild(el("p", "ok", n === 1 ? T.lugares[0] : con(T.lugares[1], n)));
            if (!o.confirmar) f.appendChild(el("p", "ok", T.previa));
            var x = boton(T.cerrar, "p", cerrar); f.appendChild(x); x.focus({ preventScroll: true });
          }).catch(function (e) { console.error(e); er.textContent = T.error; f.querySelectorAll("button").forEach(function (x) { x.disabled = false; }); });
        }
        f.addEventListener("submit", function (e) { e.preventDefault(); enviar(true); });
        var si = el("button", "bt p", T.si); si.type = "submit"; f.appendChild(si);
        f.appendChild(boton(T.no, "", function () { enviar(false); })); f.appendChild(boton(T.cerrar, "x", cerrar));
        hoja.classList.add("on"); i.focus({ preventScroll: true });
      }
      b.addEventListener("click", abrirForm);
      return b;
    }
  }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var a = crypto.getRandomValues(new Uint8Array(16)); a[6] = a[6] & 15 | 64; a[8] = a[8] & 63 | 128;
    return Array.from(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("").replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
  }

  window.Presenta = { montar: montar, sonar: sonar, parar: parar, sonando: function () { return audio && !audio.paused ? pista : ""; }, ESCENAS: ESCENAS, EVENTOS: EVENTOS, MUSICAS: MUSICAS, MUS_DE: MUS_DE, CAJAS: CAJAS, caja: caja };
})();
