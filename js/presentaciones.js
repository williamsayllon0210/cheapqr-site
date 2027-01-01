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
    es: { dia: { madre: ["Feliz Día de la Madre", "Toca para abrir"], padre: ["Feliz Día del Padre", "Toca para abrir"] }, regalo: ["Tienes un regalo", "Toca para abrirlo"], noel: ["Tienes una carta de Papá Noel", "Toca para recibirla"], nuevo: ["Se acerca la medianoche", "Toca para celebrar"],
      amor: ["Tienes una carta de amor", "Toca para abrirla"], madre: ["Un ramo para ti", "Toca para que florezca"], padre: ["Nuestro álbum", "Toca para abrirlo"],
      para: "Para ", boda: "Nos casamos", bautizo: "Te invitamos al bautizo de", cumple: "¡Estás en la lista!", inv: "Tienes una invitación", abrirInv: "Toca para abrirla",
      anos: ["cumple 1 año", "cumple # años"], dias: "días", horas: "horas", min: "min", hoy: "¡Es hoy!", confirmar: "Confirmar asistencia", cambiar: "Cambiar mi respuesta", llegar: "Cómo llegar",
      agenda: "Añadir al calendario", evento: { boda: "Boda", bautizo: "Bautizo", cumple: "Cumpleaños" }, subir: "Subir mis fotos", subirMas: "Subir más fotos", subirTxt: "Las verá solo quien te invitó. Elige hasta 20 a la vez.", elegir: "Elegir fotos", subiendo: "Subiendo # de @…", subidas: ["¡Gracias! Tu foto ya está en el álbum.", "¡Gracias! Tus # fotos ya están en el álbum."], noSub: "Fotos que no se subieron: #. Revisa tu conexión e inténtalo de nuevo.", lleno: "El álbum ya está lleno.", albCerrado: "El álbum está cerrado en este momento.", previaF: "Es una vista previa: las fotos no se guardan.", ropa: "Código de vestimenta", hotel: "Dónde hospedarse", regalos: "Mesa de regalos", programa: "Programa", tuNombre: "Tu nombre", cuantos: "¿Cuántas personas van, contigo?", si: "Sí, voy a ir", no: "No podré ir", cerrar: "Cerrar", menos: "Una persona menos", mas: "Una persona más",
      falta: "Escribe tu nombre.", error: "No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.", listoSi: "¡Gracias, #! Tu asistencia está confirmada.", listoNo: "Gracias por avisar, #.",
      lugares: ["1 persona", "# personas"], previa: "Es una vista previa: esta respuesta no se guardó.", previa2: "Vista previa. Solo tú la ves hasta que enciendas el QR.", creada: "Creado con", saltar: "Ver el mensaje", otra: "Escuchar otra vez", oir: "Escuchar el mensaje", callar: "Detener la voz", ia: "Voz creada con IA", grande: "Ver las fotos en grande", sonido: "Silenciar la música", tuNom: "Nombre", fecha: "Fecha por confirmar" },
    en: { dia: { madre: ["Happy Mother's Day", "Tap to open"], padre: ["Happy Father's Day", "Tap to open"] }, regalo: ["You have a gift", "Tap to open it"], noel: ["You have a letter from Santa", "Tap to receive it"], nuevo: ["Midnight is almost here", "Tap to celebrate"],
      amor: ["You have a love letter", "Tap to open it"], madre: ["A bouquet for you", "Tap to make it bloom"], padre: ["Our album", "Tap to open it"],
      para: "For ", boda: "We're getting married", bautizo: "You're invited to the baptism of", cumple: "You're on the list!", inv: "You have an invitation", abrirInv: "Tap to open it",
      anos: ["turns 1", "turns #"], dias: "days", horas: "hours", min: "min", hoy: "It's today!", confirmar: "RSVP", cambiar: "Change my answer", llegar: "Get directions",
      agenda: "Add to calendar", evento: { boda: "Wedding", bautizo: "Baptism", cumple: "Birthday" }, subir: "Add my photos", subirMas: "Add more photos", subirTxt: "Only your host will see them. Choose up to 20 at a time.", elegir: "Choose photos", subiendo: "Uploading # of @…", subidas: ["Thank you! Your photo is in the album.", "Thank you! Your # photos are in the album."], noSub: "Photos not uploaded: #. Check your connection and try again.", lleno: "The album is full.", albCerrado: "The album is closed right now.", previaF: "This is a preview: photos are not saved.", ropa: "Dress code", hotel: "Where to stay", regalos: "Gift registry", programa: "Schedule", tuNombre: "Your name", cuantos: "How many people are coming, including you?", si: "Yes, I'll be there", no: "I can't make it", cerrar: "Close", menos: "One person less", mas: "One person more",
      falta: "Please enter your name.", error: "Couldn't send it. Check your connection and try again.", listoSi: "Thank you, #! You're on the list.", listoNo: "Thanks for letting us know, #.",
      lugares: ["1 person", "# people"], previa: "This is a preview: this answer was not saved.", previa2: "Preview. Only you can see it until you turn the QR code on.", creada: "Created with", saltar: "See the message", otra: "Listen again", oir: "Listen to the message", callar: "Stop the voice", ia: "AI-generated voice", grande: "See the photos full screen", sonido: "Mute the music", tuNom: "Name", fecha: "Date to be announced" }
  };

  /* Voces que leen la carta (las crea la función leer-carta; las claves deben coincidir). */
  var LECTORES = { mateo: ["Mateo", "Hombre joven"], daniel: ["Daniel", "Hombre joven"], andres: ["Andrés", "Hombre de unos 40"], javier: ["Javier", "Hombre de unos 40"],
    lucia: ["Lucía", "Mujer joven"], sofia: ["Sofía", "Mujer joven"], elena: ["Elena", "Mujer de unos 40"], carmen: ["Carmen", "Mujer de unos 40"] };
  /** Marca del texto, la voz y el idioma: si algo cambia, una lectura vieja deja de sonar. */
  function huella(p) {
    if (p.lector === "propia") return "9109a"; // su propio audio no depende del texto
    var x = [p.lector, p.nombre, p.mensaje, p.de, p.idioma === "en" ? "en" : "es"].map(function (v) { return String(v || "").trim(); }).join("\n"), h = 5381;
    for (var i = 0; i < x.length; i++) h = (h * 33 ^ x.charCodeAt(i)) >>> 0;
    return h.toString(16);
  }

  /* ---------------- Utilidades ---------------- */
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function web(v) { try { var u = new URL(v); return u.protocol === "https:" || u.protocol === "http:" ? u.href : ""; } catch (e) { return ""; } }
  function con(t, x) { return t.replace("#", function () { return x; }); }
  function hora(h, lg) {
    var m = /^(\d\d):(\d\d)$/.exec(h || ""); if (!m) return "";
    return new Date(2020, 0, 1, +m[1], +m[2]).toLocaleTimeString(lg === "en" ? "en-US" : "es", { hour: "numeric", minute: "2-digit", hour12: true });
  }

  /* ---------------- Música (archivos: así suena también con el iPhone en silencio) ---------------- */
  var audio = null, pista = "", habla = null, tv = 0;
  function parar() { clearInterval(tv); if (audio) { audio.pause(); audio = null; pista = ""; } if (habla) { habla.pause(); habla = null; } }
  // El iPhone no deja bajar el volumen desde la página: ahí se usa una versión suave de cada música.
  var fijo = (function () { try { var a = new Audio(); a.volume = .5; return a.volume !== .5; } catch (e) { return false; } })();
  /** Baja o sube la música poco a poco (para que la voz se oiga por encima). */
  function volumen(v) {
    clearInterval(tv); if (!audio || fijo) return;
    var a = audio, i = 0, de = a.volume; tv = setInterval(function () { a.volume = de + (v - de) * Math.min(1, ++i / 12); if (i >= 12) clearInterval(tv); }, 50);
  }
  function sonar(k, base, bucle, suave) {
    parar();
    if (!MUSICAS[k]) return null;
    audio = new Audio((base || "") + "musica/" + (suave && fijo ? "suave/" : "") + k + ".mp3"); pista = k;
    audio.loop = bucle !== false; audio.volume = .8;
    var p = audio.play(); if (p && p.catch) p.catch(function () {});
    return audio;
  }
  /** Música baja, para oír la voz encima; sube() la devuelve a su volumen. */
  function fondo(k, base) { if (sonar(k, base, true, true) && !fijo) audio.volume = .11; }
  document.addEventListener("visibilitychange", function () {
    [audio, habla].forEach(function (a) {
      if (!a) return;
      if (document.hidden) { a._iba = !a.paused; a.pause(); } else if (a._iba) { var p = a.play(); if (p && p.catch) p.catch(function () {}); }
    });
  });

  /* ---------------- Escenas con imágenes (img/festivos) ---------------- */
  var IMG3 = ((document.currentScript && document.currentScript.src) || "js/x.js").replace(/js\/[^\/]*$/, "img/festivos/");
  // Fondo de cada plantilla que tiene imágenes propias. Las que no estén aquí usan su dibujo.
  var FOTO3 = {
    regalo: { clasico: "regalo-fondo", baston: "regalo-fondo-vino", nordico: "regalo-fondo-azul", kraft: "regalo-fondo", dorado: "regalo-fondo-vino", lunares: "regalo-fondo-vino", redonda: "regalo-fondo-azul", bolsa: "regalo-fondo", cuadros: "regalo-fondo-azul", elegante: "regalo-fondo", rosa: "regalo-fondo-morado", saco: "regalo-fondo-azul" },
    noel: { trineo: "noel-fondo", cohete: "noel-fondo", chimenea: "fondo-sala", casita: "fondo-polo", bola: "fondo-sala", buzon: "fondo-polo", sello: "noel-fondo", taller: "fondo-taller" },
    nuevo: { reloj: "fondo-ciudad", brindis: "fondo-ciudad", champan: "fondo-ciudad", disco: "fondo-ciudad", globos: "fondo-ciudad", uvas: "fondo-ciudad", bengala: "fondo-ciudad", fiesta: "fondo-ciudad" }
  };
  function im3(n, c) { return '<img class="' + c + '" src="' + IMG3 + n + '.webp" alt="" draggable="false">'; }
  function k3(e, k) { var l = PLANTILLAS[e] || {}; return l[k] ? k : Object.keys(l)[0]; }
  // Los globos llevan el año en la imagen: si ya es otro, vuelve el dibujo, que lo calcula.
  function es3(e, k) { k = k3(e, k); return !!(FOTO3[e] && FOTO3[e][k]) && (k !== "globos" || anoNuevo() === "2027"); }
  function mini3(e, k) { k = k3(e, k); return im3("mini-" + e + (k === "clasico" || k === "trineo" ? "" : "-" + k), "mini3"); }
  function arte3(e, k) {
    k = k3(e, k);
    if (k === "trineo") return '<div class="art trineo3">' + im3("noel-trineo", "") + "</div>";
    if (e !== "regalo") return '<div class="art fig3"><i class="sombra3"></i>' + im3(e + "-" + k, "") + (k === "chimenea" ? '<i class="lumbre3"></i>' : "") + "</div>";
    var f = k === "clasico" ? "" : "-" + k;
    return '<div class="art caja3"><i class="sombra3"></i>' + (k === "saco" ? im3("regalo-abierto-saco", "abre3") + im3("regalo-caja-saco", "cierra3") : im3("regalo-caja" + f, "")) + '<i class="luz3"></i><i class="polvo3"></i>' + (k === "saco" || k === "bolsa" ? "" : im3("regalo-tapa" + f, "tapa3d")) + "</div>";
  }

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
    nuevo: '<svg class="art reloj" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="#fdf6e0" stroke="#e3b955" stroke-width="6"/><g stroke="#2a2150" stroke-linecap="round"><path d="M60 13v9M60 98v9M13 60h9M98 60h9" stroke-width="4"/><path d="M60 60V30" stroke-width="5"/><path d="M60 60L54 20" stroke-width="3"/></g><circle cx="60" cy="60" r="5" fill="#2a2150"/></svg>',
    amor: '<svg class="art sobre" viewBox="0 0 220 150" aria-hidden="true"><path d="M8 12h204v130H8z" fill="#e9b9b4"/><path d="M8 142V20l102 74 102-74v122z" fill="#fbe3dc"/><path d="M8 142l84-62q18-12 36 0l84 62z" fill="#f5d2ca"/><path class="solapa" d="M8 12h204L122 84q-12 9-24 0z" fill="#f0c4bd"/><g class="sello"><circle cx="110" cy="78" r="21" fill="#a32450"/><path d="M110 90c-16-10-13-22-6-22 4 0 6 4 6 4s2-4 6-4c7 0 10 12-6 22z" fill="#fbe3dc"/></g></svg>',
    madre: '<svg class="art ramo" viewBox="0 0 220 230" aria-hidden="true"><g stroke="#5f8054" stroke-width="5" fill="none" stroke-linecap="round"><path d="M110 200V60M104 200Q92 130 60 84M116 200q12-70 44-116M100 200Q70 160 34 128M120 200q30-40 66-72"/></g><g fill="#7ea06f"><ellipse cx="84" cy="128" rx="17" ry="7" transform="rotate(48 84 128)"/><ellipse cx="138" cy="128" rx="17" ry="7" transform="rotate(-48 138 128)"/><ellipse cx="120" cy="104" rx="15" ry="6" transform="rotate(-60 120 104)"/></g>' +
      flor(60, 80, 1.15, "#e88aa0", "#f3a9b8") + flor(160, 80, 1.15, "#d9608a", "#e98bab") + flor(34, 126, .95, "#f4b183", "#f8c9a6") + flor(186, 126, .95, "#f4b183", "#f8c9a6") + flor(110, 56, 1.4, "#c93f63", "#e0607f") +
      '<path d="M58 138l52 90 52-90q-52 26-104 0z" fill="#fff8f0"/><path d="M58 138l52 90V150q-30-1-52-12z" fill="#f3e2d4"/><path d="M84 184h52l-5 11H89z" fill="#c93f63"/></svg>',
    padre: ""
  };
  /* Plantillas de Papá Noel y de Año Nuevo. fig: dibujo principal, esc: paisaje de fondo, f: fondo, tn: títulos. Las de Navidad son CAJAS. */
  function T_(d, c, x) { return '<path d="' + d + '" fill="' + c + '"' + (x || "") + "/>"; }
  function L_(d, c, w, x) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (x || "") + "/>"; }
  function C_(x, y, r, c, e) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"' + (e || "") + "/>"; }
  function G_(t, h, k) { return "<g" + (k ? ' class="' + k + '"' : "") + (t ? ' transform="' + t + '"' : "") + ">" + h + "</g>"; }
  function anoNuevo() { var d = new Date(); return String(d.getFullYear() + (d.getMonth() > 5 ? 1 : 0)); }
  function santa() {
    return T_("M50 158h24v18H44q0-10 6-18zM86 158h24q6 8 6 18H86z", "#1d1a2b") + L_("M42 112q-18 12-16 34M118 112q18 12 16 34", "#b3262f", 20) + C_(26, 150, 10, "#fff") + C_(134, 150, 10, "#fff") +
      T_("M32 164C28 118 46 92 80 92s52 26 48 72z", "#d3303c") + T_("M73 96h14v68H73z", "#fff") + T_("M31 136h98v13H31z", "#1d1a2b") + '<rect x="69" y="133" width="22" height="19" rx="3" fill="none" stroke="#f3cf73" stroke-width="4"/>' +
      C_(80, 62, 27, "#f4c7a1") + T_("M51 58c-5 36 13 54 29 54s34-18 29-54c-6 10-14 12-29 12s-23-2-29-12z", "#fff") + T_("M80 72c-6-7-19-5-22 4 9 4 18 2 22-2 4 4 13 6 22 2-3-9-16-11-22-4z", "#ebe5dc") +
      C_(80, 66, 5, "#e39a78") + C_(69, 57, 2.8, "#1d1a2b") + C_(91, 57, 2.8, "#1d1a2b") + T_("M50 46C52 16 84 2 104 14c11 7 17 19 17 32-6-5-11-7-15-6l2 8z", "#d3303c") + '<rect x="46" y="41" width="68" height="13" rx="6.5" fill="#fff"/>' + C_(121, 48, 8, "#fff");
  }
  function pino(x, y, e, c) { return G_("translate(" + x + " " + y + ") scale(" + e + ")", T_("M-5-10h10v14H-5z", "#5b3a24") + T_("M0-96l24 36H13l19 28H19l19 28h-76l19-28h-13l19-28h-11z", c || "#1f5c43") + T_("M0-96l12 18q-6 6-12 0-6 6-12 0z", "#eef4fb")); }
  function nubes(c) { var h = "", p = [[40, 300, 60], [350, 250, 80], [90, 520, 90], [330, 560, 60], [210, 400, 110], [30, 700, 70], [370, 720, 90]]; p.forEach(function (q) { h += C_(q[0], q[1], q[2], c, ' opacity=".09"'); }); return h; }
  function copa(b) {
    return T_("M-19-78h38l-5 66q-3 16-14 16t-14-16z", "#fff", ' opacity=".28"') + T_("M-17-54h34l-3 42q-3 13-14 13t-14-13z", "#f6c84f") + C_(-6, -20, 2.4, "#fff3c0") + C_(5, -32, 3, "#fff3c0") + C_(-3, -43, 2, "#fff3c0") + C_(6, -10, 2, "#fff3c0") +
      L_("M0 4v54M-17 60h34", "#f4efe2", 4) + L_("M-12-70l3 42", "#fff", 2.5, ' opacity=".7"');
  }
  function uvas() { var h = ""; [[62, 98], [87, 98], [113, 98], [138, 98], [74, 78], [100, 78], [126, 78], [87, 58], [113, 58], [100, 39], [50, 80], [150, 80]].forEach(function (q) { h += C_(q[0], q[1], 14.5, "#8dbb4b") + C_(q[0] - 4, q[1] - 5, 4, "#cfe79a"); }); return h; }
  function bola() {
    var h = "", c = ["#e9e4ff", "#b9a8f5", "#8f7be0", "#f7b7e3", "#8fd3ff", "#fff"], r, k, y, a, w, x;
    for (r = -4; r <= 4; r++) { y = 104 + r * 15; a = Math.sqrt(68 * 68 - r * 15 * r * 15); for (k = -4; k < 4; k++) { x = 100 + a * Math.sin(k * .3927); w = 100 + a * Math.sin((k + 1) * .3927); h += '<rect x="' + x.toFixed(1) + '" y="' + (y - 6.5) + '" width="' + Math.max(1, w - x - 1.6).toFixed(1) + '" height="13" fill="' + c[Math.abs(k * 7 + r * 5 + k * r) % 6] + '"/>'; } }
    return h;
  }
  var cuantas = 0, CIUDAD = '<svg class="art ciudad" viewBox="0 0 400 140" preserveAspectRatio="none" aria-hidden="true">' + edificios() + "</svg>";
  var NOEL = {
    trineo: { n: "Trineo y luna", f: "#0a1533,#1f3a6b 75%,#33548a", tn: "#a51f2b", suelo: 1 },
    cohete: { n: "Santa en cohete", f: "#070b2a,#2a1a5e 65%,#6a2f6e", tn: "#a51f2b",
      esc: function () { return C_(318, 330, 46, "#f2d9a8") + C_(302, 316, 9, "#dcbd85") + C_(332, 344, 13, "#dcbd85") + '<g transform="rotate(-18 74 500)">' + C_(74, 500, 30, "#7fb7d9") + '<ellipse cx="74" cy="500" rx="52" ry="10" fill="none" stroke="#d6ecf7" stroke-width="5"/></g>' + '<g fill="#fff" opacity=".12"><ellipse cx="60" cy="790" rx="130" ry="60"/><ellipse cx="220" cy="806" rx="150" ry="66"/><ellipse cx="370" cy="786" rx="110" ry="60"/></g>'; },
      fig: function () {
        return '<g class="vuela"><g class="estela">' + C_(-30, 140, 13, "#fff", ' opacity=".35"') + C_(-56, 146, 18, "#fff", ' opacity=".22"') + C_(-90, 152, 24, "#fff", ' opacity=".12"') + '</g><g class="llama">' + T_("M30 104C2 104-16 122-34 128c18 6 36 24 64 24z", "#f08a2c") + T_("M30 112C12 112 2 122-10 128c12 6 22 16 40 16z", "#ffd65c") + "</g>" +
          G_("translate(48 -8) scale(.74)", santa()) + T_("M46 104L18 82v36zM46 152l-28 22v-36z", "#2f8f57") + T_("M28 128q0-28 26-28h70q46 2 70 28-24 26-70 28H54q-26 0-26-28z", "#f7f3ea") + T_("M146 103q30 6 48 25-18 19-48 25z", "#d3303c") + T_("M28 128q0-28 26-28h6v56h-6q-26 0-26-28z", "#d3303c") + T_("M60 146q50 6 92-1l-6 8q-10 3-22 3H60z", "#000", ' opacity=".1"') +
          C_(132, 124, 9, "#8fd3ff") + '<circle cx="132" cy="124" r="9" fill="none" stroke="#c9a24a" stroke-width="3.500"/>' + T_("M92 98h22v36q12 2 12 12H92z", "#d3303c") + T_("M90 128h26v8H90z", "#fff") + T_("M92 135h22q13 1 13 13H92z", "#1d1a2b") + T_("M66 116h16v24H66z", "#2f8f57") + T_("M72 116h4v24h-4zM66 126h16v4H66z", "#f3cf73") + "</g>";
      } },
    chimenea: { n: "Chimenea", f: "#4a231c,#1f0e0c", tn: "#a51f2b",
      esc: function () { return T_("M0 690h400v110H0z", "#2b1410") + L_("M0 690h400", "#6b3a26", 6) + '<ellipse cx="200" cy="752" rx="190" ry="34" fill="#8f1f2b"/><ellipse cx="200" cy="752" rx="160" ry="25" fill="none" stroke="#f3cf73" stroke-width="3"/>'; },
      fig: function () {
        var id = "ch" + ++cuantas, l = "", y; for (y = 58; y < 184; y += 14) l += "M22 " + y + "h156" + ((y / 14 | 0) % 2 ? "M40 " + y + "v14M160 " + y + "v14M70 " + y + "v14M130 " + y + "v14" : "M30 " + y + "v14M172 " + y + "v14M56 " + y + "v14M145 " + y + "v14M100 " + y + "v14");
        function media(x, c) { return T_("M" + x + " 46h16v26q12 4 12 12 0 8-10 8h-10q-8 0-8-9z", c) + '<rect x="' + (x - 2) + '" y="42" width="20" height="9" rx="4" fill="#fff"/>'; }
        return T_("M22 40h156v146H22z", "#9a4438") + L_(l, "#7a3229", 1.6) + '<clipPath id="' + id + '"><path d="M50 186V112q0-34 50-34t50 34v74z"/></clipPath>' + T_("M50 186V112q0-34 50-34t50 34v74z", "#180b09") +
          '<g clip-path="url(#' + id + ')">' + G_("translate(100 184)", '<g class="fuego">' + T_("M-26 0c-10-24 10-30 8-50 16 10 14 22 18 26 4-10 2-18 8-26 4 18 22 26 16 50z", "#f08a2c") + T_("M-14 0c-6-14 8-20 8-32 10 8 8 14 12 18 6-2 6-8 6-12 6 10 6 18 0 26z", "#ffd65c") + "</g>") + '<g class="baja">' + G_("translate(55 85) scale(.565)", santa()) + "</g></g>" +
          L_("M66 186h68", "#5b3a24", 9) + T_("M8 28h184v16H8z", "#6b4226") + T_("M8 28h184v5H8z", "#8a5a35") + L_("M14 40q30 18 58 2t56 0 58-2", "#2f7a4c", 9) + C_(42, 48, 4.5, "#e23b45") + C_(100, 47, 4.5, "#f3cf73") + C_(158, 48, 4.5, "#e23b45") + media(24, "#d3303c") + media(154, "#2f8f57") +
          '<g>' + T_("M30 12h10v16H30zM160 8h10v20h-10z", "#fff6e2") + T_("M35 0q6 8 0 12-6-4 0-12zM165-4q6 8 0 12-6-4 0-12z", "#ffc94d") + "</g>";
      } },
    casita: { n: "Casita del Polo Norte", f: "#08182f,#154a5e 70%,#2b7a78", tn: "#1d5c63", suelo: 1,
      esc: function () { return L_("M-20 330Q90 220 200 320T420 260", "#5fe0b0", 60, ' opacity=".16"') + L_("M-20 270Q120 200 230 260T420 190", "#8fd3ff", 40, ' opacity=".14"') + pino(40, 700, 1.7, "#17493f") + pino(365, 705, 2, "#17493f") + pino(110, 690, 1, "#1d5a4a") + pino(312, 692, 1.05, "#1d5a4a"); },
      fig: function () {
        return T_("M150 30h20v40h-20z", "#8d3b32") + T_("M146 24h28v10h-28z", "#eef4fb") + T_("M30 90h140v96H30z", "#8a5a35") + L_("M30 106h140M30 122h140M30 138h140M30 154h140M30 170h140", "#6b4226", 2.5) + T_("M100 24L8 98h22l70-54 70 54h22z", "#eef4fb") + T_("M100 44L30 98h140z", "#7a4c2b") + C_(100, 78, 11, "#ffd87a") +
          '<rect x="42" y="116" width="24" height="26" rx="2" fill="#ffd87a"/><rect x="134" y="116" width="24" height="26" rx="2" fill="#ffd87a"/>' + L_("M54 116v26M42 129h24M146 116v26M134 129h24", "#5f361d", 2.5) +
          T_("M77 186v-60q0-20 23-20t23 20v60z", "#ffdf94") + '<g class="aparece">' + G_("translate(66 107) scale(.43)", santa()) + "</g>" + G_("", T_("M77 186v-60q0-20 23-20t23 20v60z", "#b3262f") + G_("translate(100 134)", '<circle r="10" fill="none" stroke="#2f7a4c" stroke-width="6"/>' + C_(0, 10, 3.5, "#f3cf73")) + C_(116, 156, 2.6, "#f3cf73"), "puerta") + T_("M4 190q30-14 66-6h60q40-8 66 6z", "#eef4fb");
      } },
    bola: { n: "Bola de nieve", f: "#5a1838,#1f0818", tn: "#8f1f4b", esc: function () { return nubes("#ffc2d6"); },
      fig: function () {
        var h = ""; [[52, 60], [70, 36], [140, 44], [152, 82], [46, 96], [128, 24], [100, 18], [156, 108], [62, 118], [88, 46]].forEach(function (q) { h += C_(q[0], q[1], 2.6, "#fff"); });
        return C_(100, 80, 76, "#24406f") + T_("M29 108a76 76 0 0 0 142 0q-36-14-71-14t-71 14z", "#eef4fb") + pino(52, 112, .5, "#2f7a5c") + pino(150, 114, .56, "#2f7a5c") + G_("translate(56 24) scale(.56)", santa()) + '<g class="copos">' + h + "</g>" + C_(100, 80, 76, "#fff", ' opacity=".09"') + L_("M42 58q12-28 38-36", "#fff", 6, ' opacity=".6"') +
          T_("M46 144h108l12 40H34z", "#8a5a35") + T_("M46 144h108l3 10H43z", "#6b4226") + '<rect x="70" y="160" width="60" height="15" rx="3" fill="#f3cf73"/>';
      } },
    buzon: { n: "Buzón de Santa", f: "#0f3a2b,#0a2018", tn: "#1f6b45", suelo: 1,
      esc: function () { return pino(56, 705, 2.1, "#134a37") + pino(352, 700, 1.7, "#134a37") + pino(290, 690, 1, "#1a5b44"); },
      fig: function () {
        return T_("M92 128h18v60H92z", "#6b4226") + G_("", T_("M62 58h64v42H62z", "#fffaf0") + L_("M62 58l32 24 32-24", "#d9c9a8", 2.5) + C_(94, 82, 7, "#b3262f"), "sube") + T_("M34 132V84q0-34 34-34h66q34 0 34 34v48z", "#d3303c") + T_("M34 132V84q0-34 34-34t34 34v48z", "#a51f2b") + T_("M46 96h44v7H46z", "#4a0d13") + T_("M54 114h28", "none") + L_("M56 116h24", "#f3cf73", 3) +
          T_("M30 86q0-42 38-42h66q38 0 38 42-12-20-24-18-10 2-16 10-10-14-22-8-10-12-24-6-12-10-24 2-18-6-32 20z", "#fff") + L_("M150 108V74", "#f3cf73", 5) + T_("M150 66h24v15h-24z", "#f3cf73") + C_(128, 112, 9, "#2f7a4c") + C_(120, 118, 4, "#ffd0d4") + T_("M66 190q34-12 70 0z", "#eef4fb");
      } },
    sello: { n: "Carta con sello", f: "#7a1a26,#360a11", tn: "#a51f2b", esc: function () { return nubes("#ffd9a0"); },
      fig: function () {
        var b = "", x; for (x = 12; x < 188; x += 22) b += "M" + x + " 166h11l-5 10h-11z";
        return T_("M6 44h188v132H6z", "#e8d3a6") + T_("M6 176V52l94 66 94-66v124z", "#f8ecd0") + T_("M6 176l78-60q16-10 32 0l78 60z", "#f1e0ba") + T_(b, "#c4303c") + G_("rotate(6 164 140)", T_("M146 124h34v36h-34z", "#fff") + T_("M149 127h28v30h-28z", "#24508c") + G_("translate(149 128) scale(.175)", santa())) + L_("M22 134q8-6 16 0t16 0M22 142q8-6 16 0t16 0", "#a5743f", 2) +
          '<g class="solapa2">' + T_("M6 44h188l-82 70q-12 9-24 0z", "#ecd9ae") + "</g>" + G_("", C_(100, 106, 21, "#b3262f") + C_(100, 106, 15, "#8f1f2b") + T_("M100 94l3.500 8 8.500 1-6.500 5.500 2 8.500-7.500-4.500-7.500 4.500 2-8.500-6.500-5.500 8.500-1z", "#f3cf73"), "lacre");
      } },
    taller: { n: "Taller de juguetes", f: "#23506b,#0e2431", tn: "#a51f2b", suelo: 1,
      esc: function () { return T_("M30 470h340v12H30z", "#7a4c2b") + '<rect x="50" y="430" width="40" height="40" rx="4" fill="#e8415f"/><rect x="66" y="430" width="8" height="40" fill="#f3cf73"/>' + C_(330, 448, 22, "#2f8f57") + L_("M310 442q20 12 40 0", "#f3cf73", 5) + pino(20, 712, 1.2, "#17465a") + pino(384, 712, 1.3, "#17465a"); },
      fig: function () {
        function oso(x, y, e) { return G_("translate(" + x + " " + y + ") scale(" + e + ")", C_(-13, -44, 7, "#a5743f") + C_(13, -44, 7, "#a5743f") + C_(0, -32, 17, "#b98a5a") + '<ellipse cx="0" cy="-9" rx="17" ry="15" fill="#b98a5a"/>' + C_(-6, -35, 2, "#1d1a2b") + C_(6, -35, 2, "#1d1a2b") + '<ellipse cx="0" cy="-27" rx="7" ry="5" fill="#ecd3b0"/>' + C_(0, -29, 2, "#1d1a2b") + T_("M-9-17l9 5 9-5v9l-9-4-9 4z", "#d3303c")); }
        return G_("translate(44 -6) scale(.7)", santa()) + G_("", oso(38, 118, 1) + G_("translate(166 118)", T_("M-9-10h18l-4-34h-10z", "#e8415f") + T_("M-9-10h18v6H-9z", "#fff") + T_("M-16 0q16-12 32 0z", "#8fd3ff") + T_("M-7-44L0-62 7-44z", "#f3cf73")), "salta") + T_("M4 114h192v16H4z", "#8a5a35") + T_("M4 114h192v5H4z", "#a5743f") + T_("M16 130h16v56H16zM168 130h16v56h-16z", "#6b4226") + T_("M36 134h128v38H36z", "#7a4c2b") + L_("M36 153h128", "#5f361d", 2.5) + C_(100, 144, 3.5, "#f3cf73") + C_(100, 163, 3.5, "#f3cf73") + G_("translate(84 112) rotate(-28)", T_("M0-4h34v5H0z", "#c99a69") + T_("M28-11h11v18H28z", "#7d8794"));
      } }
  };
  var NUEVO = {
    reloj: { n: "Reloj y ciudad", f: "#0b0a24,#231a52 70%,#4a2c6d", tn: "#4a2c86", ciudad: 1 },
    brindis: { n: "Brindis", f: "#3a0f2c,#150611", tn: "#8a5a12", esc: function () { return nubes("#ffd65c"); },
      fig: function () { return G_("translate(64 108)", '<g class="izq">' + G_("rotate(13) scale(1.15)", copa()) + "</g>") + G_("translate(136 108)", '<g class="der">' + G_("rotate(-13) scale(1.15)", copa()) + "</g>") + L_("M100 6v-18M82 8L72-6M118 8l10-14", "#ffe08a", 4.5, ' class="chispa"'); } },
    champan: { n: "Champán", f: "#0f3b34,#061a17", tn: "#1d5c50", esc: function () { return nubes("#ffe08a"); },
      fig: function () {
        return L_("M100 10q-26-22-34-6M100 8q0-28 6-34M102 10q20-24 34-10", "#ffe9a8", 5, ' class="chorro"') + G_("rotate(9 100 180)", G_("", T_("M91-8q9-7 18 0l-2 24H93z", "#c99a69"), "corcho") + T_("M88 14h24v40q22 16 22 44v84H66V98q0-28 22-44z", "#1f6b45") + T_("M86 12h28v36l-6 8H92l-6-8z", "#f3cf73") + T_("M66 92h68v40H66z", "#fff6df") + L_("M66 97h68M66 127h68", "#d9a93f", 2) + '<text x="100" y="119" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="21" fill="#8a5a12">' + anoNuevo() + "</text>") +
          T_("M44 144h112l-9 44H53z", "#cfd8e3") + T_("M38 138h124v11H38z", "#eef3f8") + T_("M124 149h28l-8 39h-22z", "#9fb0c2", ' opacity=".6"') + T_("M48 126h18l4 14H44zM138 124l20 4-2 12h-22z", "#e6f4ff");
      } },
    disco: { n: "Bola de disco", f: "#2a0f55,#0d0522", tn: "#5a2aa0", esc: function () { return '<g opacity=".13">' + T_("M200 380L-60 60h110zM200 380L130 0h90zM200 380L330 20h110zM200 380L-60 640v-120zM200 380l260 260V520zM200 380L120 820h120z", "#ff9be8") + "</g>" + nubes("#8fd3ff"); },
      fig: function () { return L_("M100 36V-24", "#cfc6f2", 3) + T_("M90 26h20v12H90z", "#cfc6f2") + C_(100, 104, 71, "#5b46b0") + bola() + '<g class="brillo">' + T_("M66 62l5 14 14 5-14 5-5 14-5-14-14-5 14-5zM142 118l4 10 10 4-10 4-4 10-4-10-10-4 10-4z", "#fff") + "</g>"; } },
    globos: { n: "Globos con el año", f: "#14204f,#090e26 70%,#2b1c46", tn: "#8a5a12", ciudad: 1,
      fig: function () {
        var id = "gl" + ++cuantas, h = '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0b0"/><stop offset=".45" stop-color="#f0b93a"/><stop offset="1" stop-color="#b97a14"/></linearGradient>' +
          L_("M34 60q10 60 60 128M166 60q-10 60-60 128M100 40v148M66 126l32 62M134 126l-32 62", "#cfd6ee", 1.5);
        [[34, 34, "#e8415f"], [100, 14, "#8fd3ff"], [166, 34, "#e8415f"]].forEach(function (q) { h += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="22" ry="27" fill="' + q[2] + '"/><ellipse cx="' + (q[0] - 7) + '" cy="' + (q[1] - 9) + '" rx="5" ry="8" fill="#fff" opacity=".5"/>'; });
        anoNuevo().split("").forEach(function (d, i) { h += '<text x="' + (25 + i * 50) + '" y="' + (i % 2 ? 122 : 130) + '" text-anchor="middle" transform="rotate(' + [-6, 3, -3, 6][i] + " " + (25 + i * 50) + ' 110)" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="70" fill="url(#' + id + ')" stroke="#fff3c4" stroke-width="2.500" paint-order="stroke">' + d + "</text>"; });
        return '<g class="flota">' + h + "</g>";
      } },
    uvas: { n: "Las 12 uvas", f: "#46204f,#190a20", tn: "#5d7d25", esc: function () { return nubes("#cfe79a"); },
      fig: function () { return L_("M100 26q2-16 16-20", "#6b4226", 5) + T_("M114 10q22-14 34 4-20 14-34-4z", "#5f8f3a") + uvas() + T_("M28 104h144q-6 50-52 54h-40q-46-4-52-54z", "#fff", ' opacity=".9"') + T_("M28 104h144l-2 10H30z", "#f3cf73") + T_("M128 114h42q-8 40-50 44 22-14 8-44z", "#cfc3dc", ' opacity=".6"') + T_("M92 156h16v18H92z", "#e9e2ef") + '<ellipse cx="100" cy="178" rx="42" ry="8" fill="#fff"/><text x="100" y="146" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="25" fill="#5a2a66">12</text>'; } },
    bengala: { n: "Luces de bengala", f: "#1a1147,#070418", tn: "#8a5a12", ciudad: 1,
      fig: function () {
        function b(x, y, r, e) { var h = "", i, a; for (i = 0; i < 16; i++) { a = i * .3927; h += "M" + (Math.cos(a) * 8).toFixed(1) + " " + (Math.sin(a) * 8).toFixed(1) + "L" + (Math.cos(a) * (i % 2 ? 26 : 40)).toFixed(1) + " " + (Math.sin(a) * (i % 2 ? 26 : 40)).toFixed(1); } return G_("translate(" + x + " " + y + ") scale(" + e + ")", L_("M0 0L" + r + " 130", "#b9a27a", 4) + '<g class="brillo">' + L_(h, "#ffe08a", 3) + "</g>" + C_(0, 0, 9, "#fff8d8")); }
        return b(48, 62, 34, 1) + b(152, 62, -34, 1) + b(100, 34, 0, 1.15) + T_("M84 176h32v12H84z", "#4a2c86");
      } },
    fiesta: { n: "Gorro y serpentinas", f: "#0f5561,#062229", tn: "#0f5561", esc: function () { return nubes("#ffd65c"); },
      fig: function () {
        return T_("M100 12l52 150q-52 24-104 0z", "#e8415f") + T_("M88 47l-9 26 50 22-10-29zM72 93l-10 28 84 26-9-27z", "#ffd65c") + '<ellipse cx="100" cy="164" rx="54" ry="14" fill="#c22f4b"/>' + C_(100, 12, 15, "#fff") + C_(93, 6, 6, "#8fd3ff") + C_(108, 16, 6, "#ffd65c") + L_("M20 40q18 10 4 24t6 24-8 26 8 24", "#8fd3ff", 6) + L_("M182 30q-18 12-4 26t-6 24 8 26-8 24", "#b9ff9e", 6) +
          G_("translate(22 184) rotate(-24)", T_("M0-7h34v14H0z", "#6a3fd0") + '<g class="soplo">' + T_("M34-6h30v12H34z", "#ffd65c") + C_(66, 0, 9, "#ffb52e") + "</g>") + '<g class="brillo">' + T_("M40 10l4 10 10 4-10 4-4 10-4-10-10-4 10-4zM160 150l4 10 10 4-10 4-4 10-4-10-10-4 10-4z", "#fff") + "</g>";
      } }
  };
  function cora(x, y, e, c, k) { return G_("translate(" + x + " " + y + ") scale(" + e + ")", '<g class="' + (k || "q") + '">' + T_("M0 30C-44 2-36-28-15-28-5-28 0-17 0-17S5-28 15-28C36-28 44 2 0 30z", c) + "</g>"); }
  function rosa(x, y, e, c, d) { return G_("translate(" + x + " " + y + ") scale(" + e + ")", C_(0, 0, 17, c) + T_("M-17 0q4-16 17-17 13 1 17 17-8-8-17-7-9-1-17 7z", d) + L_("M-9 3q2 9 10 9t9-10-9-8-6 7 6 5", d, 3)); }
  function hoja(x, y, g, c) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="17" ry="7" fill="' + c + '" transform="rotate(' + g + " " + x + " " + y + ')"/>'; }
  function tulipan(x, y, c, d) { return G_("translate(" + x + " " + y + ")", '<g class="flor">' + T_("M-17-16l9 9 8-15 8 15 9-9q6 38-17 38t-17-38z", c) + T_("M-8-7L0-22 8-7Q8 14 0 22-8 14-8-7z", d) + "</g>"); }
  function girasol(x, y, e) { var h = "", i; for (i = 0; i < 14; i++) h += '<ellipse cx="0" cy="-23" rx="6" ry="14" fill="' + (i % 2 ? "#f6b52e" : "#ffcf4a") + '" transform="rotate(' + i * 25.7 + ')"/>'; return G_("translate(" + x + " " + y + ") scale(" + e + ")", '<g class="flor">' + h + C_(0, 0, 15, "#6b4226") + C_(0, 0, 9, "#8a5a35") + "</g>"); }
  function vapor(x, c) { return L_("M" + x + " 40q-9-10 0-20t0-20", c, 5, ' class="vapor"'); }
  var AMOR = {
    sobre: { n: "Sobre sellado", f: "#a32450,#6c1238", tn: "#a32450" },
    corazon: { n: "Gran corazón", f: "#d8456b,#7d1539", tn: "#b3264d", esc: function () { return nubes("#fff"); }, fig: function () { return cora(100, 92, 2.6, "#ff5f7e", "late") + cora(100, 92, 1.75, "#ff8aa1", "late") + cora(100, 92, .9, "#fff", "late") + '<g class="brillo">' + T_("M34 14l4 11 11 4-11 4-4 11-4-11-11-4 11-4zM172 132l4 11 11 4-11 4-4 11-4-11-11-4 11-4z", "#fff") + "</g>"; } },
    rosas: { n: "Ramo de rosas", f: "#3d1430,#19060f", tn: "#a32450",
      fig: function () { return L_("M100 186L62 84M100 186L100 60M100 186l38-102", "#3f7a4c", 5) + hoja(56, 106, 40, "#4f9160") + hoja(144, 106, -40, "#4f9160") + '<g class="crece">' + rosa(50, 72, 1.15, "#d8323c", "#a51f2b") + rosa(150, 72, 1.15, "#d8323c", "#a51f2b") + rosa(76, 44, 1.2, "#e8415f", "#b3264d") + rosa(124, 44, 1.2, "#e8415f", "#b3264d") + rosa(100, 78, 1.35, "#c4202e", "#8f1420") + "</g>" + T_("M44 98q56 24 112 0l-46 90H90z", "#fbe3dc") + T_("M44 98q30 14 56 12v78H90z", "#f0c4bd") + T_("M78 148h44l-4 12H82z", "#c4202e") + T_("M100 154l-22 22 6 6 18-22 18 22 6-6z", "#e8415f"); } },
    candado: { n: "Candado del amor", f: "#5b2a7a,#23103a", tn: "#6a2f8c", esc: function () { return L_("M-10 700L90 600 190 700 290 600 410 720M-10 600L90 700 190 600 290 700 410 590", "#fff", 5, ' opacity=".14"'); },
      fig: function () { return G_("", L_("M66 92V58q0-34 34-34t34 34v34", "#d5d9e6", 15), "arco") + '<rect x="42" y="84" width="116" height="98" rx="20" fill="#f0b93a"/>' + T_("M42 150h116v12q0 20-20 20H62q-20 0-20-20z", "#c98f1c") + cora(100, 130, 1.05, "#c4202e", "late") + T_("M100 122a7 7 0 0 1 4 13l3 13H93l3-13a7 7 0 0 1 4-13z", "#5a0d18"); } },
    globo: { n: "Globo de amor", f: "#2f74a6,#e58fa6", tn: "#a32450", esc: function () { return '<g fill="#fff" opacity=".6"><ellipse cx="70" cy="330" rx="60" ry="20"/><ellipse cx="96" cy="316" rx="34" ry="20"/><ellipse cx="330" cy="560" rx="70" ry="22"/><ellipse cx="300" cy="544" rx="36" ry="22"/><ellipse cx="60" cy="690" rx="80" ry="24"/></g>'; },
      fig: function () { return '<g class="flota">' + L_("M70 116l14 40M130 116l-14 40M100 128v28", "#6b4226", 2.5) + cora(100, 66, 2.3, "#e8415f") + '<g opacity=".28">' + cora(88, 62, 1.4, "#fff") + "</g>" + T_("M80 154h40l-5 30H85z", "#a5743f") + T_("M78 152h44v7H78z", "#6b4226") + L_("M83 168h34M85 177h30", "#7a4c2b", 2) + cora(100, 170, .32, "#fff") + "</g>"; } },
    bombones: { n: "Caja de bombones", f: "#6e2a1c,#2b0d08", tn: "#8a3a22",
      fig: function () { var h = "", p = [[66, 74], [134, 74], [100, 86], [72, 106], [128, 106], [100, 122], [100, 152]]; p.forEach(function (q, i) { h += C_(q[0], q[1], 14, "#5a2a1a") + (i % 2 ? L_("M" + (q[0] - 8) + " " + (q[1] - 2) + "q8-8 16 0", "#fbe3dc", 3) : cora(q[0], q[1], .24, "#ff8aa1")); }); return cora(100, 100, 2.75, "#a51f2b") + cora(100, 100, 2.4, "#f7d9cf") + h + '<g class="tapa3">' + cora(100, 96, 2.8, "#d8323c") + T_("M92 48h16v128l-8 6-8-6z", "#f3cf73") + T_("M100 86C80 60 54 64 58 82c3 12 28 10 42 4 14 6 39 8 42-4 4-18-22-22-42 4z", "#f8dc92") + C_(100, 86, 8, "#d9a93f") + "</g>"; } },
    osito: { n: "Osito enamorado", f: "#c94f6f,#8a2f50", tn: "#a32450",
      fig: function () { return C_(58, 30, 18, "#a5743f") + C_(142, 30, 18, "#a5743f") + C_(58, 30, 9, "#ecc9a0") + C_(142, 30, 9, "#ecc9a0") + '<ellipse cx="100" cy="142" rx="54" ry="46" fill="#b98a5a"/><ellipse cx="62" cy="180" rx="22" ry="13" fill="#a5743f"/><ellipse cx="138" cy="180" rx="22" ry="13" fill="#a5743f"/>' + C_(100, 60, 47, "#c59a69") + '<ellipse cx="100" cy="74" rx="21" ry="16" fill="#f1dcbc"/><ellipse cx="100" cy="66" rx="7" ry="5" fill="#3a2420"/>' + L_("M100 71v6q-7 7-12 2M100 77q7 7 12 2", "#3a2420", 2.5) + C_(80, 52, 4.5, "#3a2420") + C_(120, 52, 4.5, "#3a2420") + C_(66, 70, 7, "#f3a9a0") + C_(134, 70, 7, "#f3a9a0") + cora(100, 136, 1.25, "#d8323c", "late") + '<ellipse cx="56" cy="136" rx="15" ry="12" fill="#a5743f"/><ellipse cx="144" cy="136" rx="15" ry="12" fill="#a5743f"/>'; } },
    botella: { n: "Mensaje en la botella", f: "#b8524a,#d9788a 55%,#235a7a 56%,#123a55", tn: "#235a7a", esc: function () { return C_(200, 448, 54, "#ffe3b0") + T_("M-10 448h420v360H-10z", "#235a7a") + L_("M30 520h70M250 500h90M90 600h110M280 640h80M20 700h90", "#8fc6dd", 5, ' opacity=".5"'); },
      fig: function () { return '<g class="flota">' + G_("rotate(-18 100 110)", T_("M20 74h108q18 0 26 12h24v42h-24q-8 12-26 12H20q-14 0-14-14V88q0-14 14-14z", "#cfeef0", ' opacity=".55"') + T_("M34 86h76v42H34z", "#fff3d6") + L_("M44 98h54M44 108h48M44 118h30", "#c9a77a", 3) + '<g class="late">' + cora(110, 108, .62, "#d8323c") + "</g>" + T_("M172 84h16v46h-16z", "#a5743f") + L_("M26 84h70", "#fff", 5, ' opacity=".8"')) + "</g>" + T_("M-318 150q18-14 38 0t38 0 38 0 38 0 38 0 38 0 38 0 38 0 38 0 38 0 38 0 38 0 38 0 38 0 38 0 38 0 38 0 38 0 38 0 38 0 38 0 38 0v90H-318z", "#2f7a9a"); } }
  };
  var MADRE = {
    ramo: { n: "Ramo que florece", f: "#fdeee6,#f6cfc4", tn: "#a63a55" },
    tulipanes: { n: "Tulipanes", f: "#eaf6ee,#bfe0cc", tn: "#2f7a57", fig: function () { return L_("M100 120V50M62 124Q58 90 50 66M138 124q4-34 12-58M82 122Q78 60 76 40M118 122q4-62 6-82", "#5f9a5a", 5) + T_("M60 128Q30 110 34 78q24 14 30 50zM140 128q30-18 26-50-24 14-30 50z", "#7ab56f") + tulipan(48, 56, "#f08aa0", "#f7b1c0") + tulipan(152, 56, "#f08aa0", "#f7b1c0") + tulipan(76, 32, "#f4b13e", "#ffd27a") + tulipan(124, 32, "#f4b13e", "#ffd27a") + tulipan(100, 48, "#d9466f", "#ee7f9b") + T_("M50 120h100l-12 66H62z", "#c9694a") + T_("M44 116h112v18H44z", "#dd8260") + cora(100, 158, .5, "#fbe3dc"); } },
    te: { n: "Té con cariño", f: "#f5ecfb,#d9c3ea", tn: "#7a4a9a", fig: function () { return vapor(70, "#b99ad0") + vapor(96, "#b99ad0") + vapor(122, "#b99ad0") + L_("M146 82q40-8 36 24t-46 32", "#fff", 13) + T_("M34 62h124q2 96-46 108H80Q32 158 34 62z", "#fff") + T_("M124 62h34q2 96-46 108h-14q30-26 26-108z", "#e9dcf2") + '<ellipse cx="96" cy="62" rx="62" ry="12" fill="#b9743f"/>' + flor(82, 116, 1.05, "#c77fb5", "#e3b0d6") + hoja(52, 132, -30, "#8fbf83") + hoja(112, 132, 30, "#8fbf83") + '<ellipse cx="96" cy="178" rx="86" ry="11" fill="#fff"/><ellipse cx="96" cy="176" rx="52" ry="5" fill="#dccbe8"/>'; } },
    pastel: { n: "Pastel para mamá", f: "#fff1dc,#f8c9a6", tn: "#b3563a", fig: function () {
        return '<g class="late">' + cora(100, 22, .75, "#d9466f") + "</g>" + T_("M52 60h96v50H52z", "#f7a8b8") + T_("M52 60h96v14q-8 14-16 0-8 16-16 0-8 14-16 0-8 16-16 0-8 14-16 0-8 16-16 0-8 10-16 0z", "#fff") + T_("M26 110h148v60H26z", "#fbe0c4") + T_("M26 110h148v16q-9 16-18.500 0-9 18-18.500 0-9 16-18.500 0-9 18-18.500 0-9 16-18.500 0-9 18-18.500 0-9 16-18.500 0-9 14-18.500 0z", "#d9466f") + flor(60, 156, .5, "#f08aa0", "#f7b1c0") + flor(100, 156, .5, "#f4b13e", "#ffd27a") + flor(140, 156, .5, "#f08aa0", "#f7b1c0") + flor(76, 56, .55, "#f4b13e", "#ffd27a") + flor(124, 56, .55, "#f4b13e", "#ffd27a") + T_("M10 170h180l-10 10H20z", "#fff") + T_("M84 180h32v8H84z", "#e6d6cc"); } },
    mariposa: { n: "Mariposas", f: "#e4f3fb,#c3d3f3", tn: "#4a5fae", fig: function () {
        function m(x, y, e, a, b) { return G_("translate(" + x + " " + y + ") scale(" + e + ")", '<g class="alas">' + T_("M0 0C-14-46-62-46-56-12-54 8-22 10 0 4zM0 0C14-46 62-46 56-12 54 8 22 10 0 4z", a) + T_("M0 4C-30 4-46 22-34 40-20 52-4 30 0 8zM0 4C30 4 46 22 34 40 20 52 4 30 0 8z", b) + C_(-36, -18, 7, "#fff", ' opacity=".75"') + C_(36, -18, 7, "#fff", ' opacity=".75"') + "</g>" + '<ellipse cx="0" cy="6" rx="4" ry="20" fill="#3d3560"/>' + L_("M0-12q-4-14-12-18M0-12q4-14 12-18", "#3d3560", 2.5)); }
        return m(100, 76, 1.45, "#7a6be0", "#f08ab8") + m(36, 150, .6, "#f4a13e", "#ffd27a") + m(166, 150, .68, "#e8608a", "#f7b1c0") + m(160, 18, .42, "#4fa8c9", "#a9dcea"); } },
    corona: { n: "Corona de flores", f: "#f1f5e4,#d3dfb4", tn: "#5a7a2f", fig: function () { var h = "", i, a, x, y; for (i = 0; i < 20; i++) { a = i * .314; x = 100 + Math.cos(a) * 70; y = 94 + Math.sin(a) * 70; h += hoja(x.toFixed(1), y.toFixed(1), i * 18 + (i % 2 ? 50 : 130), i % 2 ? "#7da05a" : "#9dbb74"); } [[0, 1], [1.05, .8], [2.1, 1], [3.14, .8], [4.2, 1], [5.24, .8]].forEach(function (q, k) { h += flor(+(100 + Math.cos(q[0]) * 70).toFixed(1), +(94 + Math.sin(q[0]) * 70).toFixed(1), q[1] * .85, k % 2 ? "#f4b13e" : "#e8708f", k % 2 ? "#ffd27a" : "#f7a8b8"); }); return h + cora(100, 94, 1.05, "#d9466f", "late"); } },
    regadera: { n: "Regadera con flores", f: "#e1f4f3,#a9d8d6", tn: "#1f7370", fig: function () { return L_("M70 84V46M100 84V30M130 84V48", "#5f9a5a", 5) + hoja(58, 72, 30, "#7ab56f") + hoja(142, 74, -30, "#7ab56f") + flor(66, 42, 1.05, "#f08aa0", "#f7b1c0") + flor(134, 44, 1.05, "#f4b13e", "#ffd27a") + flor(100, 24, 1.2, "#d9466f", "#ee7f9b") + L_("M146 100q48 0 40 40t-46 30", "#2b8f8b", 10) + T_("M56 150L14 100l-8 6 44 66z", "#2b8f8b") + T_("M0 106l22-20 7 9L7 114z", "#1f7370") + T_("M50 84h100l8 100H42z", "#3fb0ab") + T_("M124 84h26l8 100h-28z", "#2b8f8b") + T_("M46 80h108v11H46z", "#d5f0ee") + cora(92, 138, .75, "#fff"); } },
    girasoles: { n: "Girasoles", f: "#fff6d8,#fbd98a", tn: "#9a6410", fig: function () { return L_("M100 130V50M84 130Q70 96 56 78M116 130q14-34 28-52", "#5f8f3a", 6) + hoja(74, 116, 40, "#7aa84f") + hoja(126, 116, -40, "#7aa84f") + girasol(50, 66, 1.05) + girasol(150, 66, 1.05) + girasol(100, 38, 1.25) + T_("M62 112h76l8 60q0 14-14 14H68q-14 0-14-14z", "#6fa8cf") + T_("M114 112h24l8 60q0 14-14 14h-16q8-30-2-74z", "#4f86b0") + T_("M58 106h84v12H58z", "#a9d0ea") + T_("M64 134h72v5H64zM60 160h80v5H60z", "#fff", ' opacity=".7"'); } }
  };
  var PADRE = {
    album: { n: "Álbum de recuerdos", f: "#35505c,#1e313a", tn: "#7b4a2c", mini: function () { return T_("M34 8h132q8 0 8 8v160q0 8-8 8H34z", "#7b4a2c") + T_("M26 8h20v176H26z", "#5f361d") + '<rect x="58" y="22" width="102" height="148" rx="6" fill="none" stroke="#d8b47c" stroke-width="3"/>' + T_("M76 60h66v56H76z", "#f3dcb2") + T_("M82 66h54v40H82z", "#6f97a6") + T_("M82 106l18-22 14 14 8-8 14 16z", "#35505c") + L_("M80 138h58", "#d8b47c", 4); } },
    camisa: { n: "Camisa y corbata", f: "#2b4a7a,#12213d", tn: "#24508c", fig: function () { return T_("M28 34l44-22h56l44 22 6 150H22z", "#e6eef8") + T_("M28 34l20-10v160H22zM172 34l-20-10v160h26z", "#c6d6ea") + L_("M100 60v124", "#c6d6ea", 2) + T_("M128 88h34v38l-17 9-17-9z", "#d3e0f0") + L_("M128 97h34", "#9fb8d6", 2.5) + G_("", T_("M134 66h22v30h-22z", "#fff6df") + cora(145, 80, .22, "#c4303c"), "sube") + T_("M128 96h34v30l-17 9-17-9z", "#d3e0f0") + T_("M72 12l28 34-22 24-22-46zM128 12l-28 34 22 24 22-46z", "#fff") + '<g class="pendulo">' + T_("M90 44h20l6 14-8 12H92l-8-12z", "#8f1f2b") + T_("M92 70h16l12 78-20 24-20-24z", "#b3262f") + T_("M88 92l22-14 2 12-26 17zM85 116l30-19 2 12-34 22zM82 141l37-24 2 13-31 20z", "#f3cf73", ' opacity=".85"') + "</g>"; } },
    taller: { n: "Caja de herramientas", f: "#4a4f5c,#1d2028", tn: "#a8322a", fig: function () { return G_("", G_("rotate(-12 60 100)", T_("M54 40h12v90H54z", "#c99a69") + T_("M38 24h40l6 10-6 10H38z", "#8c95a3")) + G_("rotate(6 104 100)", T_("M98 60h13v70H98z", "#8c95a3") + T_("M92 62q-12-24 4-38v20h16V24q16 14 4 38z", "#aab3c0")) + G_("rotate(14 146 100)", T_("M141 30h8v50h-8z", "#cfd6df") + T_("M136 76h18v50h-18z", "#f0a92e")), "saca") + T_("M18 100h164v84q0 4-4 4H22q-4 0-4-4z", "#d8392f") + T_("M18 130h164v8H18z", "#a8241c") + T_("M84 122h32v24H84z", "#f3cf73") + T_("M95 130h10v9H95z", "#6b4226") + G_("", T_("M12 78h176v24H12z", "#e85248") + L_("M70 78V60h60v18", "#2b2f38", 10), "tapa3"); } },
    parrilla: { n: "Parrillada", f: "#6b2f14,#22100a", tn: "#a8421a", esc: function () { return L_("M-10 210Q110 270 200 220T410 230", "#3a1a0c", 3) + [40, 110, 180, 250, 320, 380].map(function (x, i) { return C_(x, 236 + (i % 2) * 10, 9, "#ffd65c", ' opacity=".9"'); }).join(""); },
      fig: function () { return vapor(62, "#e8d3c4") + vapor(140, "#e8d3c4") + L_("M66 140L44 188M134 140l22 48M100 144v40", "#2b2f38", 7) + '<g class="fuego">' + T_("M56 92q-8-22 8-38 4 14 14 18 2-18 16-28 2 20 14 26 4-12 14-16 14 18 6 38z", "#f08a2c") + T_("M74 92q-4-12 6-20 4 8 10 8 2-10 10-16 4 14 12 16 6 4 4 12z", "#ffd65c") + "</g>" + T_("M20 92h160q-4 52-52 56H72q-48-4-52-56z", "#d8392f") + T_("M130 92h50q-4 52-52 56h-18q26-18 20-56z", "#a8241c") + T_("M14 86h172v9H14z", "#3a3f4a") + '<rect x="40" y="70" width="50" height="15" rx="7.500" fill="#a5502e"/><rect x="104" y="70" width="56" height="15" rx="7.500" fill="#a5502e"/>' + L_("M52 72l-4 10M66 72l-4 10M80 72l-4 10M118 72l-4 10M132 72l-4 10M146 72l-4 10", "#6b2f14", 2.5) + '<g class="tapa3">' + T_("M20 86q4-62 80-62t80 62z", "#e85248") + T_("M120 26q56 8 60 60h-34q-2-40-26-60z", "#c4342a") + L_("M84 22q0-12 16-12t16 12", "#2b2f38", 7) + "</g>"; } },
    trofeo: { n: "Papá campeón", f: "#1f5a3a,#0b2417", tn: "#8a5a12", esc: function () { return nubes("#ffe08a"); }, fig: function () { return L_("M54 40H26q0 48 40 52M146 40h28q0 48-40 52", "#d99a1f", 11) + T_("M48 20h104q2 88-52 98-54-10-52-98z", "#f6c33c") + T_("M124 20h28q2 88-52 98 26-30 24-98z", "#d99a1f") + T_("M44 14h112v13H44z", "#ffdf7a") + T_("M100 40l8 18 20 2-15 13 5 20-18-10-18 10 5-20-15-13 20-2z", "#fff6df") + T_("M90 116h20v28H90z", "#d99a1f") + T_("M70 142h60v12H70z", "#f6c33c") + T_("M56 154h88v32H56z", "#5a3420") + '<rect x="74" y="161" width="52" height="17" rx="3" fill="#f3cf73"/>' + '<g class="brillo">' + T_("M34 2l4 11 11 4-11 4-4 11-4-11-11-4 11-4zM168 106l4 11 11 4-11 4-4 11-4-11-11-4 11-4z", "#fff") + "</g>"; } },
    auto: { n: "Auto clásico", f: "#b8562a,#7a3350 60%,#2b2440", tn: "#1f6f78", esc: function () { return C_(290, 420, 50, "#ffe0a3") + T_("M-10 600l90-90 70 60 90-110 90 100 80-60v300H-10z", "#4a2a4c") + T_("M-10 640h420v170H-10z", "#2b2638") + L_("M10 730h60M120 730h60M230 730h60M340 730h60", "#f3cf73", 7); },
      fig: function () { return '<g class="flota2">' + T_("M46 102l22-42q4-8 14-8h48q8 0 14 6l34 42z", "#1f6f78") + T_("M62 98l16-32q2-4 8-4h14v36zM108 62h20q6 0 10 5l24 31h-54z", "#d5f0f5") + T_("M4 112q0-14 16-14h152q22 4 24 26v26q0 6-6 6H12q-8 0-8-8z", "#2b9aa6") + T_("M4 130h192v7H4z", "#fff6df") + C_(188, 118, 7, "#ffe9a8") + T_("M4 112h10v14H4z", "#e8415f") + T_("M96 112h20v5H96z", "#d5f0f5") + T_("M0 146h30v9H0zM170 146h30v9h-30z", "#cfd6df") + "</g>" + [52, 148].map(function (x) { return C_(x, 158, 24, "#1d1a2b") + C_(x, 158, 12, "#e6ebf2") + G_("translate(" + x + " 158)", '<g class="rueda">' + L_("M-9 0H9M0-9V9", "#8c95a3", 3) + "</g>"); }).join(""); } },
    cafe: { n: "Café de papá", f: "#5a3a26,#24140b", tn: "#7a4a24", esc: function () { return nubes("#f3dcb2"); }, fig: function () { return vapor(66, "#f3e6d6") + vapor(94, "#f3e6d6") + vapor(122, "#f3e6d6") + L_("M150 84h16q24 0 24 30t-24 30h-16", "#2f6f8f", 14) + T_("M32 56h124v112q0 20-20 20H52q-20 0-20-20z", "#3f8fb5") + T_("M126 56h30v112q0 20-20 20h-20q14-10 10-24z", "#2f6f8f") + '<ellipse cx="94" cy="57" rx="62" ry="11" fill="#d5ecf5"/><ellipse cx="94" cy="58" rx="54" ry="8" fill="#4a2a18"/>' + T_("M94 112c-10-14-30-10-34 2-3 8-12 8-16 4 2 18 38 22 50 6 12 16 48 12 50-6-4 4-13 4-16-4-4-12-24-16-34-2z", "#fff6df"); } },
    pesca: { n: "Día de pesca", f: "#b8583f,#eeb07c 50%,#2f7a9a 51%,#164560", tn: "#235a7a", esc: function () { return C_(110, 390, 46, "#fff0c4") + T_("M-10 420l100-70 80 60 90-80 150 90v20H-10z", "#8a6a7a", ' opacity=".55"') + T_("M-10 432h420v380H-10z", "#2f7a9a") + L_("M20 490h80M260 476h90M60 590h90M290 620h80M30 700h100", "#9fd4e6", 5, ' opacity=".5"'); },
      fig: function () { return L_("M84 112L150 6", "#6b4226", 5) + L_("M150 6q36 34 28 96", "#fff", 1.8) + '<g class="salta">' + T_("M160 114q18-20 34 0-16 20-34 0zM162 114l-14-11v22z", "#f0a92e") + C_(184, 111, 2.6, "#1d1a2b") + "</g>" + T_("M52 118V92q0-14 16-14t16 14v26z", "#c4303c") + C_(68, 62, 15, "#f4c7a1") + T_("M48 58q20-10 40 0l4 4H44zM54 57q2-18 14-18t14 18z", "#5f7a3a") + L_("M72 90l16 14", "#c4303c", 9) + '<g class="flota2">' + T_("M8 112h134q-6 42-38 44H46q-32-2-38-44z", "#8a5a35") + T_("M4 106h142v11H4z", "#b98a5a") + "</g>" + T_("M-292 150q16-12 34 0t34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0v90H-292z", "#3b8fb0"); } }
  };
  var PLANTILLAS = { regalo: CAJAS, noel: NOEL, nuevo: NUEVO, amor: AMOR, madre: MADRE, padre: PADRE };
  function plantilla(e, k) { var l = PLANTILLAS[e]; return l ? l[k] || l[Object.keys(l)[0]] : null; }
  function figura(t) { return '<svg class="art fig" viewBox="0 0 200 190" aria-hidden="true">' + t.fig() + "</svg>"; }
  /** Dibujo de una plantilla para el selector. */
  function mini(e, k) { var t = plantilla(e, k), h; if (es3(e, k)) return mini3(e, k); if (e === "regalo") return caja(k); if (t.fig || t.mini) return figura({ fig: t.fig || t.mini }); h = SVG[e]; return h.slice(h.lastIndexOf("<svg")); }
  var DECO = {
    bautizo: '<svg class="deco" viewBox="0 0 320 170" fill="none" stroke="#2f6d99" stroke-width="2.4" aria-hidden="true"><path d="M160 42v62M138 62h44" stroke-width="5" stroke-linecap="round"/><ellipse cx="160" cy="134" rx="20" ry="6"/><ellipse cx="160" cy="134" rx="44" ry="13" opacity=".55"/><ellipse cx="160" cy="134" rx="70" ry="20" opacity=".25"/></svg>',
    cumple: '<svg class="deco" viewBox="0 0 320 206" aria-hidden="true"><g fill="none" stroke="#2a1a4a" stroke-width="1.8"><path d="M108 122q10 40 46 78M160 108v92M212 122q-10 40-46 78"/></g><ellipse cx="108" cy="90" rx="30" ry="36" fill="#e8415f"/><ellipse cx="212" cy="90" rx="30" ry="36" fill="#2bb3a3"/><ellipse cx="160" cy="70" rx="32" ry="38" fill="#6a3fd0"/>' +
      [[26, 74, "#e8415f", 20], [50, 142, "#6a3fd0", 50], [282, 64, "#6a3fd0", -30], [270, 146, "#e8415f", 15], [34, 184, "#2bb3a3", 70], [294, 108, "#2bb3a3", 40], [64, 52, "#fff", 10], [250, 44, "#fff", 60]].map(function (c) {
        return '<rect x="' + c[0] + '" y="' + c[1] + '" width="14" height="7" fill="' + c[2] + '" transform="rotate(' + c[3] + " " + c[0] + " " + c[1] + ')"/>'; }).join("") + "</svg>"
  };
  var SOBRE = { bautizo: ["#2f6d99", "#fff", "#e6f1f8", "#d5e7f2"], cumple: ["#e8415f", "#6a3fd0", "#7d55dd", "#5a32bd"] };
  /* Diseños de boda: n = nombre, f = fondo, t = tinta, s = colores del sobre, d = adorno de arriba (320 de ancho), a = su alto. Los colores y letras de la página van en el CSS (.b-…). */
  function pampa(x, y, g, c) { var h = ""; for (var i = 0; i < 9; i++) h += '<ellipse cx="' + (i % 2 ? 6 : -6) + '" cy="' + (-58 + i * 6) + '" rx="' + (4 + i * .7) + '" ry="10" fill="' + c + '" transform="rotate(' + (i % 2 ? -32 : 32) + " " + (i % 2 ? 6 : -6) + " " + (-58 + i * 6) + ')" opacity=".9"/>'; return G_("translate(" + x + " " + y + ") rotate(" + g + ")", L_("M0 0V-60", "#a97a52", 1.8) + h); }
  function bandera(x, y, c, k) {
    var f = k ? T_("M17 17c-5-7-15-3-12 5 2 6 12 11 12 11s10-5 12-11c3-8-7-12-12-5z", "#fff8e6") : flor(17, 22, .42, "#fff8e6", "#fff8e6");
    return G_("translate(" + x + " " + y + ")", T_("M0 0h34v46l-4.250 5-4.250-5-4.250 5-4.250-5-4.250 5-4.250-5-4.250 5L0 46z", c) + f + [5, 17, 29].map(function (a) { return C_(a, 41, 2, "#fff8e6"); }).join("") + [6, 28].map(function (a) { return T_("M" + a + " 4l3 3.500-3 3.500-3-3.500z", "#fff8e6"); }).join(""));
  }
  var BODAS = {
    olivo: { n: "Olivo", f: "#f4f1e8", t: "#35402f", s: ["#4d5f42", "#e6e4d3", "#d9d6c0", "#cfcbb2"], a: 128, d: function () { return hojas() + hojas(true); } },
    flores: { n: "Flores", f: "#fdf3f1", t: "#5a2f3a", s: ["#a8475f", "#fbe3e0", "#f6d2cf", "#efc0be"], a: 132, d: function () {
      return [[20, 40, 20], [52, 62, 40], [88, 44, -30], [120, 58, 20], [200, 58, -20], [232, 44, 30], [268, 62, -40], [300, 40, -20], [40, 16, -30], [280, 16, 30], [8, 78, 70], [312, 78, -70], [142, 30, -20], [178, 30, 20]].map(function (h, i) { return hoja(h[0], h[1], h[2], i % 2 ? "#a9bd94" : "#8aa47a"); }).join("") +
        flor(28, 34, 1.15, "#d9738a", "#eda5b2") + flor(70, 24, .8, "#f0b7a4", "#f8d3c5") + flor(104, 32, 1, "#c25a74", "#e08fa2") + flor(216, 32, 1, "#c25a74", "#e08fa2") + flor(250, 24, .8, "#f0b7a4", "#f8d3c5") + flor(292, 34, 1.15, "#d9738a", "#eda5b2") + flor(160, 24, 1.05, "#f0b7a4", "#f8d3c5") + flor(12, 74, .6, "#f0b7a4", "#f8d3c5") + flor(308, 74, .6, "#f0b7a4", "#f8d3c5") + flor(136, 50, .5, "#d9738a", "#eda5b2") + flor(184, 50, .5, "#d9738a", "#eda5b2"); } },
    moderno: { n: "Moderno", f: "#ffffff", t: "#1b1a1a", s: ["#1b1a1a", "#f1efec", "#e6e3de", "#d9d5ce"], a: 132, d: function () { return '<g fill="none" stroke="#1b1a1a" stroke-width="1.6"><circle cx="147" cy="84" r="25"/><circle cx="173" cy="84" r="25"/></g>' + L_("M24 84h86M210 84h86", "#1b1a1a", 1); } },
    elegante: { n: "Noche y oro", f: "#12182b", t: "#f3e7c9", s: ["#b98f3a", "#f3e7c9", "#e4d3a8", "#d3bd85"], a: 140, d: function () {
      var h = "", i, a; for (i = 0; i <= 12; i++) { a = Math.PI * i / 12; h += L_("M" + (160 + Math.cos(a) * 26).toFixed(1) + " " + (118 - Math.sin(a) * 26).toFixed(1) + "L" + (160 + Math.cos(a) * (i % 2 ? 74 : 92)).toFixed(1) + " " + (118 - Math.sin(a) * (i % 2 ? 74 : 92)).toFixed(1), "#d8b25c", i % 2 ? 1.2 : 2.2); }
      return h + '<path d="M134 118a26 26 0 0 1 52 0M60 118a100 100 0 0 1 200 0" fill="none" stroke="#d8b25c" stroke-width="2"/>' + T_("M160 100l9 11-9 11-9-11z", "#d8b25c") + L_("M14 118h38M268 118h38M26 126h26M268 126h26", "#d8b25c", 1.6); } },
    boho: { n: "Boho", f: "#f6e7d8", t: "#5c3524", s: ["#b05a38", "#f1d8c0", "#e7c5a6", "#dbb18d"], a: 142, d: function () {
      return '<g fill="none" stroke-width="9">' + [[62, "#c9744c"], [48, "#dd9a6c"], [34, "#ecc09a"]].map(function (x) { return '<path d="M' + (160 - x[0]) + " 132v-34a" + x[0] + " " + x[0] + " 0 0 1 " + x[0] * 2 + ' 0v34" stroke="' + x[1] + '"/>'; }).join("") + "</g>" + C_(160, 98, 15, "#b05a38") + pampa(70, 134, -16, "#e2bf98") + pampa(48, 136, -34, "#d3a679") + pampa(250, 134, 16, "#e2bf98") + pampa(272, 136, 34, "#d3a679") + hoja(84, 126, -40, "#a3a078") + hoja(236, 126, 40, "#a3a078"); } },
    playa: { n: "Playa", f: "#e6f4f6", t: "#17475a", s: ["#1f7a8c", "#fdf3dc", "#f6e4bd", "#edd5a0"], a: 138, d: function () {
      function ola(y, c, d) { var p = "M-20 " + y; for (var i = 0; i < 9; i++) p += "q10-12 20 0t20 0"; return G_("translate(" + d + " 0)", T_(p + "V140H-20z", c)); }
      return C_(160, 74, 32, "#f6b95c") + [0, 1, 2, 3, 4, 5, 6].map(function (i) { var a = Math.PI * i / 6; return L_("M" + (160 + Math.cos(a) * 42).toFixed(1) + " " + (74 - Math.sin(a) * 42).toFixed(1) + "L" + (160 + Math.cos(a) * 54).toFixed(1) + " " + (74 - Math.sin(a) * 54).toFixed(1), "#f6b95c", 3); }).join("") + L_("M52 40q9-10 18 0 9-10 18 0M238 28q8-9 16 0 8-9 16 0", "#17475a", 2.2) + ola(92, "#a5d8de", 0) + ola(104, "#5fb3c0", -12) + ola(118, "#1f7a8c", 4); } },
    encaje: { n: "Moños", f: "#fdf0f4", t: "#6b2744", s: ["#b0446c", "#fbdde7", "#f5cad9", "#ecb5c9"], a: 136, d: function () {
      var h = ""; for (var i = 0; i < 11; i++) h += '<path d="M' + (i * 32 - 16) + ' 0a16 16 0 0 0 32 0z" fill="#f7cfdc"/>' + C_(i * 32, 20, 2.6, "#b0446c") + C_(i * 32, 7, 3, "#fdf0f4");
      return h + T_("M160 78C132 44 92 44 92 72s40 26 68 10zM160 78c28-34 68-34 68-6s-40 26-68 10z", "#d9779a") + T_("M152 84c-10 16-20 30-34 44l16-3 6 11c12-18 18-34 20-50zM168 84c10 16 20 30 34 44l-16-3-6 11c-12-18-18-34-20-50z", "#c55f86") + T_("M108 66q24-6 44 12-24 10-44 0zM212 66q-24-6-44 12 24 10 44 0z", "#b0446c", ' opacity=".35"') + '<rect x="149" y="68" width="22" height="22" rx="8" fill="#b0446c"/>'; } },
    papel: { n: "Papel picado", f: "#fff8e6", t: "#3b2350", s: ["#c9265c", "#ffe2a8", "#ffd07a", "#f8ba4c"], a: 112, d: function () {
      return '<path d="M-4 8Q160 44 324 8" fill="none" stroke="#3b2350" stroke-width="1.6"/>' + [[2, 11, "#d8326b"], [42, 18, "#1f8f8a"], [82, 23, "#f08a1d"], [122, 26, "#7a3fb0"], [162, 26, "#d8326b"], [202, 23, "#2f8f3f"], [242, 18, "#f08a1d"], [282, 11, "#1f8f8a"]].map(function (b, i) { return bandera(b[0], b[1], b[2], i % 2); }).join("") + cora(160, 98, .3, "#d8326b"); } }
  };
  function estiloBoda(k) { return Object.prototype.hasOwnProperty.call(BODAS, k || "") ? k : "olivo"; }
  function decoBoda(k) { var b = BODAS[k]; return '<svg class="deco" viewBox="0 0 320 ' + b.a + '" aria-hidden="true">' + b.d() + "</svg>"; }
  function miniBoda(k) { var b = BODAS[k]; return '<svg viewBox="0 0 320 196" aria-hidden="true">' + b.d() + '<text x="160" y="182" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="42" fill="' + b.t + '">L &amp; M</text></svg>'; }
  function sobre(c) {
    return '<svg viewBox="0 0 220 150" aria-hidden="true"><path d="M8 12h204v130H8z" fill="' + c[1] + '"/><path d="M8 142l84-62q18-12 36 0l84 62z" fill="' + c[2] + '"/><path d="M8 12h204L122 84q-12 9-24 0z" fill="' + c[3] + '"/><circle cx="110" cy="78" r="17" fill="' + c[0] + '"/></svg>';
  }

  /* ---------------- Partículas: nieve, corazones, pétalos, fuegos y confeti ---------------- */
  function particulas(cv, modo, cols) {
    var c = cv.getContext("2d"), W, H, ps = [], vivo = true, t = 0, d = Math.min(2, window.devicePixelRatio || 1);
    function medir() { var r = cv.getBoundingClientRect(); W = cv.offsetWidth || r.width || 300; H = cv.offsetHeight || r.height || 560; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); }
    medir(); window.addEventListener("resize", medir);
    var R = Math.random, COL = { corazones: ["#ff9db4", "#ffd0d9", "#f2708f"], petalos: ["#e88aa0", "#f3a9b8", "#f8c9a6"], confeti: ["#e8415f", "#6a3fd0", "#2bb3a3", "#fff"], fuegos: ["#ffe08a", "#ff8fa3", "#8fd3ff", "#b9ff9e", "#d9b3ff"] };
    if (cols) COL[modo] = cols;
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
    var esc = ESCENAS.indexOf(p.escena) >= 0 ? p.escena : "regalo", ev = EVENTOS.indexOf(p.evento) >= 0 ? p.evento : "boda", bd = estiloBoda(p.estilo);
    var ple = plantilla(esc, p.caja), tx = ple && ple.fig && T.dia[esc] || T[esc];
    var nombre = String(p.nombre || "").trim(), msj = String(p.mensaje || "").trim();
    var s = el("div", "pz " + (fest ? "fes e-" + esc : "inv v-" + ev + (ev === "boda" ? " b-" + bd : "")) + (o.abierto ? " ya" : ""));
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

    /* ---- Voz y fotos a pantalla completa ---- */
    var voz = p.lector && p.voz && o.voz && p.leida === huella(p) ? o.voz(p.voz) : "", mudo = false, cine = null, bv = null;
    var gran = fest && o.img ? (p.galeria || []).map(function (f) { return { u: f && o.img(f.img), t: f && f.titulo || "" }; }).filter(function (f) { return f.u; }) : [];
    if (voz) { habla = new Audio(voz); habla.preload = "auto"; }
    if (gran.length) {
      cine = el("div", "cine"); cine.hidden = true;
      gran.forEach(function (f) {
        var x = el("div", "lam"), a = el("img", "fdo"), i = el("img", "fto"); a.alt = ""; a.src = i.src = f.u; i.alt = f.t; x.appendChild(a); x.appendChild(i);
        if (f.t) x.appendChild(el("p", "", f.t)); cine.appendChild(x);
      });
      s.appendChild(cine);
    }
    /** Dice la voz con la música baja; avisa al terminar (también si no se pudo oír). */
    function decir(fin2) {
      var h = habla, ya = false; if (!h) { if (fin2) fin2(); return; }
      function acabar() { if (ya) return; ya = true; h.onended = h.onerror = null; volumen(.8); if (bv && !cine) bv.textContent = T.oir; if (fin2) fin2(); }
      h.onended = h.onerror = acabar; h._fin = acabar;
      try { h.currentTime = 0; } catch (e) {}
      h.muted = mudo; volumen(.11); if (bv && !cine) bv.textContent = T.callar;
      var q = h.play(); if (q && q.catch) q.catch(function (e) { if (e && e.name !== "AbortError") acabar(); });
    }
    function callar() { if (habla) { habla.pause(); if (habla._fin) habla._fin(); } }
    /** Fotos a pantalla completa, una tras otra, mientras suena la voz. Al terminar aparece el mensaje. */
    function pasarFotos(alFin) {
      var l = cine.querySelectorAll(".lam"), n = l.length, i = -1, hablo = !habla, t = 0, cerrado = false, d = habla && isFinite(habla.duration) ? habla.duration : 0;
      var cada = d ? Math.max(3500, Math.min(7000, d * 1000 / n)) : 4500, sal = el("button", "sal", T.saltar); sal.type = "button";
      function cerrar() {
        if (cerrado) return; cerrado = true; clearTimeout(t); callar(); cine.classList.remove("ve"); s.classList.remove("en-cine"); sal.remove();
        relojes.push(setTimeout(function () { cine.hidden = true; }, quieto ? 0 : 700));
        var k = s.querySelector(".tarj"); if (k) k.focus({ preventScroll: true }); if (alFin) alFin();
      }
      function otra() {
        if (cerrado) return; i++;
        if (i >= n && hablo) { cerrar(); return; }
        l.forEach(function (x, j) { x.classList.toggle("ve", j === i % n); });
        t = setTimeout(otra, cada); relojes.push(t);
      }
      l.forEach(function (x) { x.classList.remove("ve"); });
      cine.hidden = false; void cine.offsetWidth; cine.classList.add("ve"); s.classList.add("en-cine"); sal.addEventListener("click", cerrar); cine.appendChild(sal); sal.focus({ preventScroll: true });
      if (habla) decir(function () { hablo = true; if (!cerrado && i >= n - 1) { clearTimeout(t); t = setTimeout(cerrar, 1200); relojes.push(t); } });
      otra();
    }
    /** Botón de la tarjeta para volver a verlo y oírlo. */
    function repetir(padre) {
      if (!cine && !habla) return null;
      bv = el("button", "rep", cine ? (habla ? T.otra : T.grande) : T.oir); bv.type = "button";
      bv.addEventListener("click", function () { if (cine) pasarFotos(function () { bv.focus({ preventScroll: true }); }); else if (habla.paused) decir(); else callar(); });
      if (padre) { padre.appendChild(bv); if (habla && p.lector !== "propia") padre.appendChild(el("p", "ia", T.ia)); } return bv;
    }

    var alAbrir;
    if (fest) {
      var d3 = es3(esc, p.caja);
      if (d3) { s.classList.add("d3", "t-" + k3(esc, p.caja)); cv.insertAdjacentHTML("beforebegin", im3(FOTO3[esc][k3(esc, p.caja)], "fondo3")); }
      if (esc === "noel" && !d3 && plantilla(esc, p.caja).suelo) { s.classList.add("con-suelo"); s.appendChild(el("div", "suelo")); }
      var inn = el("div", "in"); s.appendChild(inn);
      var tit = el("div", esc === "padre" && !plantilla(esc, p.caja).fig ? "tapa-al" : "tit"); tit.appendChild(el("h2", "", tx[0])); if (nombre) tit.appendChild(el("p", "", T.para + nombre)); inn.appendChild(tit);
      var pl = plantilla(esc, p.caja);
      if (pl) s.style.background = "linear-gradient(" + pl.f + ")";
      if (pl && pl.fig) s.classList.add("fg", "f-" + (PLANTILLAS[esc][p.caja] ? p.caja : Object.keys(PLANTILLAS[esc])[0]));
      if (pl && pl.esc && !d3) cv.insertAdjacentHTML("beforebegin", '<svg class="paisaje" viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + pl.esc() + "</svg>");
      if (pl && pl.ciudad && !d3) inn.insertAdjacentHTML("beforebegin", CIUDAD);
      inn.insertAdjacentHTML("beforeend", d3 ? arte3(esc, p.caja) : esc === "regalo" ? caja(p.caja) : pl && pl.fig ? figura(pl) : SVG[esc]);
      if (esc === "nuevo") ["3", "2", "1"].forEach(function (n) { inn.appendChild(el("p", "num", n)); });
      var k = el("div", "tarj"); k.tabIndex = -1; if (pl) k.style.setProperty("--tn", pl.tn);
      if (d3 && esc === "noel") { var pg = el("div", "perga"); pg.style.borderImageSource = "url(" + IMG3 + "noel-carta.webp)"; pg.appendChild(k); inn.appendChild(pg); } else inn.appendChild(k);
      if (esc === "noel") {
        var mano = el("div", "mano"), hoja = mano; k.appendChild(mano); repetir(k); fotos(k);
        var carta = (nombre ? nombre + ":\n\n" : "") + msj + (p.de ? "\n\n" + p.de : "");
        // El pergamino mide desde el principio lo que ocupará la carta completa.
        if (d3) { hoja.classList.add("hoja3"); mano = el("div", "escrito"); var hueco = el("div", "hueco", carta); hueco.setAttribute("aria-hidden", "true"); hoja.appendChild(hueco); hoja.appendChild(mano); }
        alAbrir = function (visto) {
          var x = Array.from(carta), i = 0;
          if (o.abierto || quieto) { mano.textContent = carta; return; }
          relojes.push(setTimeout(function w() { mano.textContent = x.slice(0, ++i).join(""); if (i < x.length) { k.scrollTop = mano.offsetHeight - k.clientHeight + 40; relojes.push(setTimeout(w, 42)); } }, visto ? 500 : d3 ? { trineo: 4600, cohete: 3800 }[k3(esc, p.caja)] || 2700 : p.caja === "cohete" ? 3300 : pl.fig ? 2300 : 3700));
        };
      } else {
        if (nombre) k.appendChild(el("h2", "", nombre));
        if (msj) k.appendChild(el("p", "msj", msj));
        if (p.de) k.appendChild(el("p", "fir", p.de));
        repetir(k); fotos(k);
        if ((esc === "regalo" || esc === "padre" && pl.fig) && !o.abierto) alAbrir = function () {
          relojes.push(setTimeout(function () { var cf = el("canvas"); cf.style.zIndex = 4; s.appendChild(cf); fin.push(particulas(cf, "confeti", d3 && ["#f3cf73", "#d9a93f", "#fff1c4", "#c4303c"])); }, 900));
        };
        if (esc === "nuevo") alAbrir = function () { relojes.push(setTimeout(function () { fin.push(particulas(cv, "fuegos")); }, o.abierto || quieto ? 0 : 2700)); };
      }
      var modo = { regalo: "nieve", noel: "nieve", amor: "corazones", madre: "petalos" }[esc]; if (modo) fin.push(particulas(cv, modo, d3 && /^(chimenea|bola|taller)$/.test(k3(esc, p.caja)) && ["#ffd98a66", "#ffe9b84d", "#ffc65c40"]));
      if (o.credito) s.appendChild(credito());
    } else {
      cv.style.zIndex = 4;
      alAbrir = invitacion();
    }

    if (o.previa) { var pv = el("div", "previa"); pv.appendChild(el("span", "", T.previa2)); s.appendChild(pv); }
    var son = el("button", "son"); son.type = "button"; son.setAttribute("aria-label", T.sonido); son.setAttribute("aria-pressed", "false");
    son.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="si" d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/><path class="no" d="M17 9.5l5 5M22 9.5l-5 5"/></svg>';
    son.addEventListener("click", function () { var m = son.getAttribute("aria-pressed") !== "true"; son.setAttribute("aria-pressed", m); mudo = m; if (audio) audio.muted = m; if (habla) habla.muted = m; });
    if ((MUSICAS[p.musica] || habla) && !o.abierto) s.appendChild(son);

    var b = el("button", "toca"); b.type = "button"; b.appendChild(el("span", "", fest ? tx[1] : T.abrirInv)); s.appendChild(b);
    function abrir() { s.classList.add("on"); 
      if (o.abierto) { if (alAbrir) alAbrir(); return; }
      var m = habla; if (m) habla = null; sonar(p.musica, o.base, true, !!m); habla = m;
      // El navegador solo deja sonar lo que arranca con el toque: la voz arranca ya, callada, y se oye en su momento.
      if (m) { m.muted = true; var q = m.play(); if (q && q.catch) q.catch(function () {}); }
      if (alAbrir && !(cine && esc === "noel")) alAbrir();
      if (cine) relojes.push(setTimeout(function () { pasarFotos(function () { if (esc === "noel") alAbrir(true); }); }, quieto ? 300 : { regalo: 2000, noel: 2600, nuevo: 3000 }[esc] || 1700));
      else if (m) relojes.push(setTimeout(function () { decir(); }, quieto ? 300 : fest && { nuevo: 3000, noel: 3000 }[esc] || 1800));
    }
    b.addEventListener("click", abrir);
    if (o.abierto) abrir();
    cont._pz = function () { relojes.forEach(clearTimeout); relojes.forEach(clearInterval); fin.forEach(function (f) { f(); }); parar(); cont._pz = null; };
    return cont._pz;

    /* ---- Invitaciones ---- */
    function invitacion() {
      var tapa = el("div", "tapa-in"), ti = el("div", "in"); ti.innerHTML = sobre(ev === "boda" ? BODAS[bd].s : SOBRE[ev]); ti.appendChild(el("h2", "", T.inv)); tapa.appendChild(ti); s.appendChild(tapa);
      var hoja = el("div", "hoja"), col = el("div", "col"), n = 0; hoja.appendChild(col); s.appendChild(hoja);
      col.insertAdjacentHTML("beforeend", ev === "boda" ? decoBoda(bd) : DECO[ev]);
      function ap(e, sin) { e.classList.add("ap"); e.style.animationDelay = Math.min(4.6, .5 + n++ * .45) + "s"; col.appendChild(e); return e; }
      ap(el("p", "pre", T[ev])); ap(el("h2", "nom", nombre || T.tuNom));
      var ed = parseInt(p.edad, 10); if (ev === "cumple" && ed > 0) ap(el("p", "edad", ed === 1 ? T.anos[0] : con(T.anos[1], ed)));
      var f = /^\d{4}-\d\d-\d\d$/.test(p.dia || "") ? new Date(p.dia + "T" + (/^\d\d:\d\d$/.test(p.hora || "") ? p.hora : "00:00")) : null; if (f && isNaN(f)) f = null;
      var a = el("p", "dt"); a.appendChild(el("b", "", f ? f.toLocaleDateString(lg === "en" ? "en-US" : "es", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : T.fecha)); if (f && p.hora) a.appendChild(document.createTextNode(hora(p.hora, lg))); ap(a);
      var c = p.contacto || {}, dir = String(c.direccion || "").trim(), lug = String(p.lugar || "").trim();
      if (lug || dir) { var l = el("p", "dt"); if (lug) l.appendChild(el("b", "", lug)); if (dir) l.appendChild(document.createTextNode(dir)); ap(l); }
      if (p.vestimenta) { var vt = el("p", "dt"); vt.appendChild(el("b", "", T.ropa)); vt.appendChild(document.createTextNode(p.vestimenta)); ap(vt); }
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
      if (habla) { ap(repetir()); if (p.lector !== "propia") ap(el("p", "ia", T.ia)); }
      var bts = el("div", "bts"), mapa = web(c.mapa) || (lug || dir ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([lug, dir].filter(Boolean).join(", ")) : "");
      /* Google Calendar con la fecha de la fiesta (4 horas, o todo el día si no hay hora). */
      function cita() {
        function n(v) { return ("0" + v).slice(-2); } function d(x, h) { return x.getFullYear() + n(x.getMonth() + 1) + n(x.getDate()) + (h ? "T" + n(x.getHours()) + n(x.getMinutes()) + "00" : ""); }
        var fin = new Date(f); if (p.hora) fin.setHours(fin.getHours() + 4); else fin.setDate(fin.getDate() + 1);
        return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent((nombre || "") + " · " + T.evento[ev]) + "&dates=" + d(f, p.hora) + "/" + d(fin, p.hora) + "&location=" + encodeURIComponent([lug, dir].filter(Boolean).join(", "));
      }
      function enlace(t, u) { var x = el("a", "bt", t); x.href = u; x.target = "_blank"; x.rel = "noopener"; bts.appendChild(x); }
      if (p.confirmar) bts.appendChild(confirmar());
      if (p.album) bts.appendChild(album());
      if (mapa) enlace(T.llegar, mapa);
      if (f && f > new Date()) enlace(T.agenda, cita());
      if (web(p.hospedaje)) enlace(T.hotel, web(p.hospedaje));
      if (web(p.regalos)) enlace(T.regalos, web(p.regalos));
      if (bts.children.length) ap(bts);
      var pr = (p.programa || []).filter(function (x) { return x && x.texto; });
      if (pr.length) { var d = el("div"); d.appendChild(el("h3", "", T.programa)); var u = el("ul", "prog"); pr.forEach(function (x) { var li = el("li"); li.appendChild(el("b", "", hora(x.hora, lg))); li.appendChild(el("span", "", x.texto)); u.appendChild(li); }); d.appendChild(u); ap(d); }
      var fd = el("div"); if (fotos(fd)) ap(fd);
      if (o.credito) col.appendChild(credito());
      return function () { if (ev === "cumple" && !o.abierto) fin.push(particulas(cv, "confeti")); };
    }

    /* Los invitados suben fotos al álbum privado. El celular las reduce antes, y así pierden también la ubicación. */
    function album() {
      var b = el("button", "bt", T.subir), hoja = el("div", "conf"); b.type = "button"; hoja.setAttribute("role", "dialog"); hoja.setAttribute("aria-modal", "true"); hoja.setAttribute("aria-label", T.subir); s.appendChild(hoja);
      var vivo = false; function cerrar() { if (vivo) return; hoja.classList.remove("on"); b.focus({ preventScroll: true }); }
      hoja.addEventListener("click", function (e) { if (e.target === hoja) cerrar(); }); hoja.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrar(); });
      function reducir(a) {
        return new Promise(function (si, no) {
          var u = URL.createObjectURL(a), im = new Image();
          im.onload = function () {
            var k = Math.min(1, 2000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
            c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (x) { c.width = c.height = 0; x ? si(x) : no(new Error("foto")); }, "image/jpeg", .82);
          };
          im.onerror = function () { URL.revokeObjectURL(u); no(new Error("foto")); }; im.src = u;
        });
      }
      function abrirForm(dicho) {
        var f = el("form"), i = el("input"), l = el("label", "bt p", typeof dicho === "string" ? T.subirMas : T.elegir), er = el("p", "er"), x = el("button", "bt x", T.cerrar); hoja.textContent = ""; hoja.appendChild(f); er.setAttribute("role", "alert"); x.type = "button"; x.onclick = cerrar;
        f.addEventListener("submit", function (e) { e.preventDefault(); });
        f.appendChild(el("h2", "", T.subir)); if (typeof dicho === "string" && dicho) { var g = el("p", "ok", dicho); g.setAttribute("role", "status"); f.appendChild(g); } f.appendChild(el("p", "ok", o.foto ? T.subirTxt : T.previaF));
        i.type = "file"; i.accept = "image/*"; i.multiple = true; i.className = "oculto"; l.appendChild(i); f.appendChild(er); f.appendChild(l); f.appendChild(x);
        i.addEventListener("change", function () {
          var a = Array.from(i.files).slice(0, 20), bien = 0, mal = 0, alto = ""; if (!a.length || !o.foto) return; er.textContent = ""; vivo = true; l.style.display = x.style.display = "none"; var av = el("p", "ok"); av.setAttribute("role", "status"); f.appendChild(av);
          a.reduce(function (pr, y, n) { return pr.then(function () {
            if (alto) { mal++; return; } av.textContent = T.subiendo.replace("#", n + 1).replace("@", a.length);
            return reducir(y).then(o.foto).then(function () { bien++; }, function (e) { mal++; if (e && /^(lleno|cerrado)$/.test(e.message)) alto = e.message; });
          }); }, Promise.resolve()).then(function () {
            vivo = false; if (bien) b.textContent = T.subirMas; abrirForm(bien ? (bien === 1 ? T.subidas[0] : con(T.subidas[1], bien)) : ""); if (mal) hoja.querySelector(".er").textContent = alto === "lleno" ? T.lleno : alto ? T.albCerrado : con(T.noSub, mal);
          });
        });
        hoja.classList.add("on"); x.focus({ preventScroll: true });
      }
      b.addEventListener("click", abrirForm); return b;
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

  window.Presenta = { LECTORES: LECTORES, huella: huella, fondo: fondo, sube: function () { volumen(.8); }, montar: montar, sonar: sonar, parar: parar, sonando: function () { return audio && !audio.paused ? pista : ""; }, ESCENAS: ESCENAS, EVENTOS: EVENTOS, MUSICAS: MUSICAS, MUS_DE: MUS_DE, PLANTILLAS: PLANTILLAS, mini: mini, BODAS: BODAS, estiloBoda: estiloBoda, miniBoda: miniBoda };
})();
