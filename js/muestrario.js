/* CheapQR — muestrario: todos los tipos de QR, con un celular que enseña lo que se abre al escanear cada uno.
 * Va en el inicio y en Festivos, Fiestas, Cobrar y Link QR (<div id="muestrario" data-ver="…">).
 * El celular muestra la página pública de verdad (q/) con datos de ejemplo; no guarda ni cuenta nada. */
(function () {
  "use strict";
  var V = window.VQR, en = V.lang === "en", L = en ? "en" : "es", $ = function (q, d) { return (d || document).querySelector(q); };
  function t(es, ing) { return en ? ing : es; }
  function dentro(dias) { var d = new Date(Date.now() + dias * 864e5); d.setDate(d.getDate() + (6 - d.getDay())); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }

  /* ---------------- Datos de ejemplo ---------------- */
  var REDES = { instagram: "https://instagram.com/", facebook: "https://facebook.com/", tiktok: "https://www.tiktok.com/" };
  function negocio(x) { return Object.assign({ idioma: L, enlaces: [], redes: REDES, galeria: [] }, x); }
  function festivo(escena, musica, nombre, mensaje, x) { return Object.assign({ tipo: "festivo", idioma: L, escena: escena, musica: musica, nombre: nombre, de: "Andrés", mensaje: mensaje, galeria: [] }, x); }
  function fiesta(evento, musica, x) { return Object.assign({ tipo: "fiesta", idioma: L, evento: evento, musica: musica, contacto: {}, confirmar: true, programa: [], galeria: [] }, x); }
  var CASA = "https://cheapqr.online/";

  var MENSUAL = t("$9 al mes por cada QR, sin prueba gratis. Lo armas gratis y pagas para encenderlo.", "$9 a month per QR code, no free trial. Build it for free and pay to turn it on.");
  var PRUEBA = t("Prueba gratis de 3 días. Después, desde $5 al mes pagando el año.", "Free 3-day trial. Then from $5 a month, billed yearly.");
  var ICO = {
    negocio: "M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-6h4v6", video: "M3 6h12v12H3zM15 10l6-3v10l-6-3", cobro: "M3 6h18v12H3zM3 10h18M7 15h4",
    resenas: "M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.200 9.400l6.100-.8z", menu: "M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1",
    regalo: "M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7S7 7 7 4.500 11 3 12 7zM12 7s5 0 5-2.500S13 3 12 7z", noel: "M3 6h18v12H3zM3 7l9 7 9-7",
    nuevo: "M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3", amor: "M12 20C2 13 4 5 8.500 5 11 5 12 8 12 8s1-3 3.500-3C20 5 22 13 12 20z",
    madre: "M12 12v9M12 17c-4 0-5-2-5-4M12 12a4 4 0 0 1-4-4c0-2 1-4 1-4l3 2 3-2s1 2 1 4a4 4 0 0 1-4 4z", padre: "M5 3h14v18H5zM9 3v18M12.500 8h3.500M12.500 12h3.500",
    boda: "M9 20a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM15 20a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM7 5l2-2 2 2-2 3z", bautizo: "M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z", cumple: "M4 21v-8h16v8zM4 17c3 2 5-2 8 0s5 2 8 0M12 13V8M12 4.500v1"
  };

  // [clave, nombre, explicación, precio, qué se crea, página de ejemplo (q/) o maqueta]
  var TIPOS = [
    { k: "negocio", n: t("Negocio", "Business"), d: t("Tu página completa: fotos de tus trabajos, botón para llamarte, WhatsApp, redes, horario y cómo llegar. La cambias cuando quieras y el QR impreso sigue siendo el mismo.", "Your full page: photos of your work, one-tap calling, WhatsApp, social media, hours and directions. Change it anytime and the printed QR code stays the same."), p: PRUEBA, crear: null,
      pagina: function () { return negocio({ nombre: t("Luz del Valle", "Valley Light Electric"), color: "#b45309", logo: "logo-luz", portada: "luz-2", eslogan: t("Electricistas para tu casa y tu negocio", "Electricians for your home and business"),
        descripcion: t("Instalamos luces, paneles y cargadores para autos eléctricos. Presupuesto gratis en todo Bakersfield.", "We install lighting, panels and EV chargers. Free estimates all over Bakersfield."),
        contacto: { telefono: "(661) 555-0118", whatsapp: "+1 661 555 0118", direccion: "Bakersfield, CA", horario: t("Lunes a sábado, 7:00 a 18:00", "Monday to Saturday, 7 am to 6 pm") },
        galeria: [{ img: "luz-0", titulo: t("Luces de cocina", "Kitchen lighting") }, { img: "luz-1", titulo: t("Panel nuevo", "New panel") }, { img: "luz-2", titulo: t("Luz exterior", "Outdoor lighting") }, { img: "luz-3", titulo: t("Cargador para auto", "EV charger") }] }); } },
    { k: "video", n: "Video", d: t("Pon el enlace de tu video de YouTube, TikTok o Vimeo y se ve dentro de tu página, junto a tus fotos y tu contacto.", "Add the link to your YouTube, TikTok or Vimeo video and it plays inside your page, next to your photos and contact details."), p: t("El video va incluido en el plan Plus, de $19 al mes. Prueba gratis de 3 días.", "Video is included in the Plus plan, $19 a month. Free 3-day trial."), crear: null, plus: true,
      pagina: function () { return negocio({ nombre: t("Piscinas Del Valle", "Del Valle Pools"), color: "#0b76b7", logo: "logo-piscinas", portada: "piscina-0", eslogan: t("La piscina de tus sueños, en tu casa", "The pool of your dreams, at your home"), video: "piscinas",
        contacto: { telefono: "(661) 555-0142", whatsapp: "+1 661 555 0142", direccion: "Bakersfield, CA", horario: t("Lunes a sábado, 7:00 a 18:00", "Monday to Saturday, 7 am to 6 pm") },
        galeria: [{ img: "piscina-1", titulo: t("Moderna", "Modern") }, { img: "piscina-2", titulo: "Jacuzzi" }, { img: "piscina-3", titulo: t("Luces de noche", "Night lighting") }, { img: "piscina-0", titulo: t("Con cascada", "With waterfall") }] }); } },
    { k: "cobro", n: t("Cobrar", "Get paid"), d: t("Tu cliente escanea, paga con tarjeta y deja propina desde su celular, sin instalar nada. El dinero va directo a tu cuenta.", "Your customer scans, pays by card and leaves a tip from their phone, with nothing to install. The money goes straight to your account."), p: t("$9 al mes por cada QR. CheapQR no cobra comisión por venta; Stripe descuenta la suya.", "$9 a month per QR code. CheapQR takes no commission; Stripe deducts its own fee."), crear: { tipo: "cobro" },
      pagina: function () { return { tipo: "cobro", idioma: L, nombre: t("Barbería Don Luis", "Don Luis Barbershop"), moneda: "USD", color: "#1f4e9e", modo: "fijo", propina: true, porcentajes: [10, 15, 20], precios: [{ que: t("Corte de pelo", "Haircut"), c: 2000 }, { que: t("Corte y barba", "Haircut and beard"), c: 3000 }, { que: t("Corte de niño", "Kids' haircut"), c: 1500 }] }; } },
    { k: "resenas", n: t("Reseñas de Google", "Google reviews"), d: t("Tu cliente escanea y llega directo a donde te deja sus estrellas. Ponlo en el mostrador o en la factura.", "Your customer scans and lands right where they leave you stars. Put it on the counter or the invoice."), p: PRUEBA, crear: { clase: "link" }, maqueta: resenas },
    { k: "menu", n: t("Menú o enlace", "Menu or link"), d: t("Abre tu menú, tu web, tus reservas o cualquier enlace que ya tengas. Si el enlace cambia, no hace falta imprimir otro QR.", "Opens your menu, website, bookings or any link you already have. If the link changes, there's no need to print a new QR code."), p: PRUEBA, crear: { clase: "link" }, maqueta: menu },
    { k: "regalo", n: t("Navidad", "Christmas"), d: t("Cae nieve, se abre el regalo y aparece tu mensaje con música. Pega el QR en la caja o en la tarjeta.", "Snow falls, the gift opens and your message appears with music. Stick the QR code on the box or the card."), p: MENSUAL, crear: { tipo: "festivo", escena: "regalo", musica: "jingle" },
      pagina: function () { return festivo("regalo", "jingle", t("Mi familia", "My family"), t("Gracias por estar conmigo todo el año. Tenerlos cerca es mi mejor regalo. ¡Feliz Navidad!", "Thank you for being by my side all year. Having you close is my best gift. Merry Christmas!")); } },
    { k: "nuevo", n: t("Año Nuevo", "New Year"), d: t("Cuenta atrás, fuegos artificiales y tu brindis para quien no puede estar contigo esa noche.", "A countdown, fireworks and your toast for the people who can't be with you that night."), p: MENSUAL, crear: { tipo: "festivo", escena: "nuevo", musica: "auld" },
      pagina: function () { return festivo("nuevo", "auld", t("Mis amigos", "My friends"), t("Gracias por este año juntos. Brindo por todo lo que viene. ¡Feliz Año Nuevo!", "Thank you for this year together. Here's to everything ahead. Happy New Year!")); } },
    { k: "boda", n: t("Boda", "Wedding"), d: t("La invitación completa: fecha, lugar, programa y cómo llegar. Tus invitados confirman ahí mismo y tú ves la lista.", "The complete invitation: date, place, schedule and directions. Guests RSVP right there and you see the list."), p: MENSUAL, crear: { tipo: "fiesta", evento: "boda", musica: "novia", confirmar: true },
      pagina: function () { return fiesta("boda", "novia", { nombre: t("Lucía y Mateo", "Lucía & Mateo"), dia: dentro(170), hora: "17:00", lugar: t("Jardín Los Olivos", "The Olive Grove"), contacto: { direccion: "Bakersfield, CA" }, mensaje: t("Nos encantaría que nos acompañes en este día.", "We would love to have you with us on this day."), programa: [{ hora: "17:00", texto: t("Ceremonia", "Ceremony") }, { hora: "19:00", texto: t("Cena", "Dinner") }, { hora: "21:00", texto: t("Baile", "Dancing") }], galeria: [{ img: "boda", titulo: "" }] }); } },
    { k: "cumple", n: t("Cumpleaños", "Birthday"), d: t("Confeti, música y todos los datos de la fiesta. Quien escanea confirma si va y con cuántas personas.", "Confetti, music and all the party details. Whoever scans it tells you if they're coming and with how many people."), p: MENSUAL, crear: { tipo: "fiesta", evento: "cumple", musica: "cumple", confirmar: true },
      pagina: function () { return fiesta("cumple", "cumple", { nombre: "Diego", edad: "30", dia: dentro(55), hora: "20:00", lugar: t("Terraza Central", "Central Terrace"), contacto: { direccion: "Bakersfield, CA" }, mensaje: t("Habrá música, tacos y muchas ganas de verte.", "There will be music, tacos and we can't wait to see you."), galeria: [{ img: "cumple", titulo: "" }] }); } },
    { k: "bautizo", n: t("Bautizo", "Baptism"), d: t("Una invitación tierna con la foto del bebé, la hora de la ceremonia y el mapa para llegar.", "A sweet invitation with the baby's photo, the time of the ceremony and a map to get there."), p: MENSUAL, crear: { tipo: "fiesta", evento: "bautizo", musica: "cuna", confirmar: true },
      pagina: function () { return fiesta("bautizo", "cuna", { nombre: "Emma Sofía", dia: dentro(80), hora: "11:00", lugar: t("Parroquia San José", "St. Joseph Church"), contacto: { direccion: "Bakersfield, CA" }, mensaje: t("Acompáñanos a celebrar este día tan especial.", "Join us to celebrate this special day."), galeria: [{ img: "bebe", titulo: "" }] }); } },
    { k: "amor", n: t("San Valentín", "Valentine's Day"), d: t("Un sobre que se abre con tu carta de amor y la canción que elijas.", "An envelope that opens with your love letter and the song you choose."), p: MENSUAL, crear: { tipo: "festivo", escena: "amor", musica: "canon" },
      pagina: function () { return festivo("amor", "canon", "Laura", t("Contigo, cualquier día se vuelve especial. Te amo.", "With you, every ordinary day feels special. I love you.")); } },
    { k: "madre", n: t("Día de la Madre", "Mother's Day"), d: t("Un ramo que florece en la pantalla y tus palabras para mamá.", "A bouquet that blooms on the screen, and your words for Mom."), p: MENSUAL, crear: { tipo: "festivo", escena: "madre", musica: "cuna" },
      pagina: function () { return festivo("madre", "cuna", t("Mamá", "Mom"), t("Gracias por tu paciencia, tu fuerza y tu amor. ¡Feliz Día de la Madre!", "Thank you for your patience, your strength and your love. Happy Mother's Day!")); } },
    { k: "padre", n: t("Día del Padre", "Father's Day"), d: t("Un álbum de recuerdos que se abre con tu mensaje para papá.", "An album of memories that opens with your message for Dad."), p: MENSUAL, crear: { tipo: "festivo", escena: "padre", musica: "companero" },
      pagina: function () { return festivo("padre", "companero", t("Papá", "Dad"), t("Gracias por todo lo que me enseñaste sin decir una palabra. ¡Feliz Día del Padre!", "Thank you for everything you taught me without saying a word. Happy Father's Day!")); } },
    { k: "noel", n: t("Carta de Papá Noel", "Letter from Santa"), d: t("Papá Noel llega en trineo con una carta para tus hijos, con el nombre y las palabras que tú escribas.", "Santa arrives on his sleigh with a letter for your kids, with the name and the words you write."), p: MENSUAL, crear: { tipo: "festivo", escena: "noel", musica: "noche" },
      pagina: function () { return festivo("noel", "noche", t("Los niños", "The kids"), t("Este año se portaron muy bien. Gracias por cada abrazo y cada risa. ¡Feliz Navidad!", "You have been so good this year. Thank you for every hug and every laugh. Merry Christmas!"), { de: "" }); } }
  ];

  /* ---------------- Páginas a las que puede llevar un enlace ---------------- */
  function foto(n) { return "img/muestras/" + n + ".webp"; }
  function resenas() {
    var g = t("Reseñas", "Reviews");
    return '<div class="mq mq-r"><img class="mq-c" src="' + foto("rest") + '" alt=""><h3>La Parrilla de Rosa</h3><p class="mq-n"><b>4.9</b> <i>★★★★★</i> <span>128 ' + g.toLowerCase() + '</span></p>' +
      '<div class="mq-t"><p>' + t("¿Cómo te fue?", "How was it?") + '</p><i class="mq-e">★★★★★</i><div class="mq-i">' + t("Cuenta tu experiencia…", "Share your experience…") + "</div><b class=\"mq-b\">" + t("Publicar", "Post") + "</b></div>" +
      [["Marisol G.", t("Los tacos están buenísimos y te atienden con una sonrisa.", "The tacos are amazing and they serve you with a smile.")], ["Kevin R.", t("Vine por el menú del día y ya volví tres veces.", "Came for the daily special and I've been back three times.")]].map(function (x) {
        return '<div class="mq-o"><b>' + x[0] + "</b><i>★★★★★</i><p>" + x[1] + "</p></div>"; }).join("") + "</div>";
  }
  function menu() {
    return '<div class="mq"><img class="mq-c" src="' + foto("rest") + '" alt=""><h3>La Parrilla de Rosa</h3><p class="mq-n">' + t("Menú de hoy", "Today's menu") + "</p>" +
      [["tacos", t("Tacos de la casa", "House tacos"), t("Tres, con cilantro y limón", "Three, with cilantro and lime"), "$9"], ["guacamole", "Guacamole", t("Con totopos recién hechos", "With fresh tortilla chips"), "$8"], ["pollo", t("Pollo a la parrilla", "Grilled chicken"), t("Con arroz y ensalada", "With rice and salad"), "$14"],
        ["churros", "Churros", t("Con salsa de chocolate", "With chocolate sauce"), "$6"], ["jamaica", t("Agua de jamaica", "Hibiscus iced tea"), t("Vaso grande", "Large glass"), "$4"]].map(function (x) {
        return '<div class="mq-p"><img src="' + foto(x[0]) + '" alt=""><div><b>' + x[1] + "</b><span>" + x[2] + "</span></div><b>" + x[3] + "</b></div>"; }).join("") + "</div>";
  }

  /* La página pública (q/?preview&muestra=…) pide aquí sus datos. */
  V.muestra = function (k) { var x = TIPOS.filter(function (y) { return y.k === k; })[0]; return x && x.pagina ? { estado: "activo", plus: !!x.plus, cobra: true, pagina: x.pagina() } : null; };

  /** Festivos abre en la próxima fecha, no siempre en Navidad. */
  function proxima() {
    var d = new Date(), n = (d.getMonth() + 1) * 100 + d.getDate();
    return n <= 106 ? "nuevo" : n <= 214 ? "amor" : n <= 514 ? "madre" : n <= 621 ? "padre" : n <= 1225 ? "regalo" : "nuevo";
  }

  document.addEventListener("DOMContentLoaded", function () {
    var raiz = $("#muestrario"); if (!raiz) return;
    var pedido = new URLSearchParams(location.search).get("ver") || raiz.dataset.ver, i = 0;
    if (pedido === "festivo") pedido = proxima();
    TIPOS.forEach(function (x, j) { if (x.k === pedido) i = j; });
    raiz.setAttribute("data-no-tr", "");
    function flecha(c, d, tx) { return '<button type="button" class="mu-f ' + c + '" aria-label="' + tx + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg></button>'; }
    raiz.innerHTML = '<div class="mu-tipos" role="group" aria-label="' + t("Tipos de QR", "Types of QR codes") + '">' + TIPOS.map(function (x, j) {
      return '<button type="button" data-i="' + j + '" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICO[x.k] + '"/></svg>' + x.n + "</button>"; }).join("") + "</div>" +
      '<div class="mu-esc">' + flecha("ant", "M15 5l-7 7 7 7", t("Anterior", "Previous")) +
      '<div class="mu-tx" aria-live="polite"><h2></h2><p class="mu-d"></p><button type="button" class="btn btn-p btn-lg" id="mu-crear">' + t("Crear QR", "Create QR code") + '</button><p class="mu-p"></p></div>' +
      '<div class="mu-cel"><div class="marco"><div id="mu-pan"></div></div><button type="button" class="btn btn-g btn-sm" id="mu-otra">' + t("Ver desde el principio", "Watch from the start") + "</button></div>" +
      flecha("sig", "M9 5l7 7-7 7", t("Siguiente", "Next")) + "</div>";
    var pan = $("#mu-pan"), tira = $(".mu-tipos"), boton = $("#mu-crear");

    function pantalla() {
      var x = TIPOS[i]; pan.textContent = "";
      if (x.maqueta) { var d = document.createElement("div"); d.className = "mu-hoja"; d.innerHTML = x.maqueta(); d.tabIndex = 0; d.setAttribute("role", "img"); d.setAttribute("aria-label", t("Ejemplo: ", "Example: ") + x.n); pan.appendChild(d); return; }
      var f = document.createElement("iframe"); f.title = t("Ejemplo: ", "Example: ") + x.n; f.allow = "autoplay";
      f.src = "q/?id=muestra&preview&muestra=" + x.k; pan.appendChild(f);
    }
    function elegir(n, mover) {
      i = (n + TIPOS.length) % TIPOS.length; var x = TIPOS[i];
      tira.querySelectorAll("button").forEach(function (b, j) {
        b.setAttribute("aria-pressed", j === i ? "true" : "false");
        if (j === i && tira.scrollWidth > tira.clientWidth) tira.scrollTo({ left: b.offsetLeft - (tira.clientWidth - b.offsetWidth) / 2, behavior: mover ? "smooth" : "auto" });
      });
      $(".mu-tx h2").textContent = x.n; $(".mu-d").textContent = x.d; $(".mu-p").textContent = x.p;
      $("#mu-otra").style.visibility = x.pagina && /festivo|fiesta/.test(x.pagina().tipo || "") ? "" : "hidden";
      pantalla();
    }
    tira.addEventListener("click", function (e) { var b = e.target.closest("[data-i]"); if (b && +b.dataset.i !== i) elegir(+b.dataset.i, true); });
    $(".mu-f.ant").addEventListener("click", function () { elegir(i - 1, true); });
    $(".mu-f.sig").addEventListener("click", function () { elegir(i + 1, true); });
    $("#mu-otra").addEventListener("click", pantalla);
    elegir(i, false);

    /* Un solo botón: abre el editor completo, con el tipo ya elegido. */
    function crear() {
      var p = TIPOS[i].crear && Object.assign({ idioma: L }, TIPOS[i].crear); boton.disabled = true;
      V.api("yo").then(function (yo) {
        if (!yo.sesion) { if (p) return V.Invitado.llevar(p); location.href = "editor.html?nuevo=1"; return; }
        if (p && p.tipo === "cobro") Object.assign(p, { moneda: "USD", modo: "libre", propina: true, color: "#1f4e9e" });
        return (p ? V.crearEspecial(p) : V.api("qr_crear").then(function (r) { return r.id; })).then(function (id) { location.href = "editor.html?id=" + encodeURIComponent(id); });
      }).catch(function (e) { V.aviso(e.message, "bad"); boton.disabled = false; });
    }
    boton.addEventListener("click", crear);
    window.addEventListener("pageshow", function () { boton.disabled = false; });

    var cab = $('header [data-zona="crear"]');
    V.api("yo").then(function (yo) {
      if (!yo.sesion) return;
      var e = $('[data-zona="entrar"]'); e.textContent = "Mis QR"; e.href = "panel.html"; cab.textContent = "Ir a mi panel"; cab.href = "panel.html";
    }).catch(function () {});
  });
})();
