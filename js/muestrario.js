/* CheapQR — muestrario: todos los tipos de QR, con un celular que enseña lo que se abre al escanear cada uno.
 * Cada página enseña solo los de su sección (<div id="muestrario" data-grupo="negocio|festivo|fiesta|audio" data-ver="…">).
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
  function boda8(k, n, d, quien, mus) {
    return { k: k, n: n, d: d, p: BODA, crear: { tipo: "fiesta", evento: "boda", estilo: k, musica: mus, confirmar: true, album: true },
      pagina: function () { return fiesta("boda", mus, { estilo: k, album: true, nombre: quien, dia: dentro(170), hora: "17:00", lugar: t("Jardín Los Olivos", "The Olive Grove"), vestimenta: t("Formal", "Formal attire"), contacto: { direccion: "Bakersfield, CA" }, mensaje: t("Nos encantaría que nos acompañes en este día.", "We would love to have you with us on this day."), programa: [{ hora: "17:00", texto: t("Ceremonia", "Ceremony") }, { hora: "19:00", texto: t("Cena", "Dinner") }, { hora: "21:00", texto: t("Baile", "Dancing") }] }); } };
  }
  function fiesta(evento, musica, x) { return Object.assign({ tipo: "fiesta", idioma: L, evento: evento, musica: musica, contacto: {}, confirmar: true, programa: [], galeria: [] }, x); }
  var CASA = "https://cheapqr.online/";

  var SUELTO = t("Solo este QR: $9 al mes, $20 cada 3 meses o $60 al año, con 3 días de prueba gratis.", "This QR code alone: $9 a month, $20 every 3 months or $60 a year, with a free 3-day trial.");
  // Festivos y Fiestas: sin prueba gratis, se cobran el día que se encienden.
  // Menú y Bodas se pagan aparte de los planes (V.PRECIO_PROPIO).
  var MENU = t("$19 al mes. Se paga el día que lo enciendes y cancelas cuando quieras. CheapQR no cobra comisión por pedido; Stripe descuenta la suya.", "$19 a month. You pay the day you turn it on and cancel anytime. CheapQR takes no commission on orders; Stripe deducts its own fee.");
  var BODA = t("$39, un solo pago. Lo armas gratis y pagas el día que lo enciendes. Funciona durante 1 año.", "$39, one-time payment. Build it for free and pay the day you turn it on. It works for 1 year.");
  var HOY = t("Solo este QR: $9 al mes, $20 cada 3 meses o $60 al año. Se paga el día que lo enciendes, sin prueba gratis.", "This QR code alone: $9 a month, $20 every 3 months or $60 a year. You pay the day you turn it on, with no free trial.");
  // Qué tipos enseña cada sección y en qué página vive [español, inglés].
  var GRUPOS = {
    negocio: { ver: ["negocio", "menu", "cobro", "resenas"], en: ["es.html", "./"] },
    festivo: { ver: ["regalo", "noel", "nuevo", "amor", "madre", "padre"], en: ["festivos.html", "holiday-qr-codes.html"] },
    bodas: { ver: ["olivo", "flores", "moderno", "elegante", "boho", "playa", "encaje", "papel"], en: ["qr-para-bodas.html", "wedding-qr-code.html"] },
    fiesta: { ver: ["boda", "cumple", "bautizo"], en: ["fiestas.html", "invitation-qr-codes.html"] },
    audio: { ver: ["amor", "madre", "padre", "noel", "cumple", "boda"], en: ["qr-con-audio.html", "audio-qr-code.html"] },
    menu: { ver: ["menu"], en: ["qr-para-menu.html", "menu-qr-code.html"] },
    tarjeta: { ver: ["tarjeta"], en: ["qr-tarjeta-de-presentacion.html", "business-card-qr-code.html"] },
    troca: { ver: ["troca"], en: ["qr-para-troca.html", "truck-qr-code.html"] }
  };
  var ICO = {
    menu: "M5 3v8a3 3 0 0 0 6 0V3M8 3v18M17 3c-2 1-3 4-3 7s1 4 3 4v7",
    negocio: "M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-6h4v6", cobro: "M3 6h18v12H3zM3 10h18M7 15h4",
    resenas: "M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.200 9.400l6.100-.8z",
    regalo: "M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7S7 7 7 4.500 11 3 12 7zM12 7s5 0 5-2.500S13 3 12 7z", noel: "M3 6h18v12H3zM3 7l9 7 9-7",
    nuevo: "M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3", amor: "M12 20C2 13 4 5 8.500 5 11 5 12 8 12 8s1-3 3.500-3C20 5 22 13 12 20z",
    madre: "M12 12v9M12 17c-4 0-5-2-5-4M12 12a4 4 0 0 1-4-4c0-2 1-4 1-4l3 2 3-2s1 2 1 4a4 4 0 0 1-4 4z", padre: "M5 3h14v18H5zM9 3v18M12.500 8h3.500M12.500 12h3.500",
    boda: "M9 20a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM15 20a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM7 5l2-2 2 2-2 3z", bautizo: "M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z", cumple: "M4 21v-8h16v8zM4 17c3 2 5-2 8 0s5 2 8 0M12 13V8M12 4.500v1"
  };

  // [clave, nombre, explicación, precio, qué se crea, página de ejemplo (q/) o maqueta]
  var TIPOS = [
    { k: "negocio", n: t("Negocio", "Business"), d: t("Una página con los datos de tu negocio: fotos de tus trabajos, botones para llamarte, WhatsApp y mensajes, redes, horario y cómo llegar. La cambias cuando quieras y el QR impreso sigue siendo el mismo.", "A page with your business details: photos of your work, buttons to call, WhatsApp or text you, social media, hours and directions. Change it anytime and the printed QR code stays the same."), p: SUELTO, crear: null,
      pagina: function () { return negocio({ nombre: t("Luz del Valle", "Valley Light Electric"), color: "#b45309", logo: "logo-luz", portada: "luz-2", eslogan: t("Electricistas para tu casa y tu negocio", "Electricians for your home and business"),
        descripcion: t("Instalamos luces, paneles y cargadores para autos eléctricos. Presupuesto gratis en todo Bakersfield.", "We install lighting, panels and EV chargers. Free estimates all over Bakersfield."),
        contacto: { telefono: "(661) 555-0118", whatsapp: "+1 661 555 0118", mensajes: true, direccion: "Bakersfield, CA", resenas: "https://g.page/r/ejemplo/review", horario: t("Lunes a sábado, 7:00 a 18:00", "Monday to Saturday, 7 am to 6 pm") },
        galeria: [{ img: "luz-0", titulo: t("Luces de cocina", "Kitchen lighting") }, { img: "luz-1", titulo: t("Panel nuevo", "New panel") }, { img: "luz-2", titulo: t("Luz exterior", "Outdoor lighting") }, { img: "luz-3", titulo: t("Cargador para auto", "EV charger") }] }); } },
    { k: "cobro", n: t("Cobrar", "Get paid"), d: t("Tu cliente escanea, paga con tarjeta y deja propina desde su celular, sin instalar nada. El dinero va directo a tu cuenta.", "Your customer scans, pays by card and leaves a tip from their phone, with nothing to install. The money goes straight to your account."), p: SUELTO + " " + t("CheapQR no cobra comisión por venta; Stripe descuenta la suya.", "CheapQR takes no commission; Stripe deducts its own fee."), crear: { tipo: "cobro" },
      pagina: function () { return { tipo: "cobro", idioma: L, nombre: "La Parrilla de Rosa", portada: "rest", logo: "logo-rosa", moneda: "USD", color: "#b4232f", modo: "fijo", propina: true, porcentajes: [10, 15, 20], precios: [{ que: t("Menú del día", "Daily special"), c: 1400 }, { que: t("Tacos de la casa", "House tacos"), c: 900 }, { que: t("Parrillada para dos", "Grill for two"), c: 3200 }] }; } },
    { k: "resenas", n: t("Reseñas de Google", "Google reviews"), d: t("Tu cliente escanea y llega directo a donde te deja sus estrellas. Ponlo en el mostrador o en la factura.", "Your customer scans and lands right where they leave you stars. Put it on the counter or the invoice."), p: SUELTO, crear: { clase: "link" }, maqueta: resenas },
    { k: "regalo", n: t("Navidad", "Christmas"), d: t("Cae nieve, se abre el regalo y aparece tu mensaje con música. Pega el QR en la caja o en la tarjeta.", "Snow falls, the gift opens and your message appears with music. Stick the QR code on the box or the card."), p: HOY, crear: { tipo: "festivo", escena: "regalo", musica: "jingle" },
      pagina: function () { return festivo("regalo", "jingle", t("Mi familia", "My family"), t("Gracias por estar conmigo todo el año. Tenerlos cerca es mi mejor regalo. ¡Feliz Navidad!", "Thank you for being by my side all year. Having you close is my best gift. Merry Christmas!")); } },
    { k: "nuevo", n: t("Año Nuevo", "New Year"), d: t("Cuenta atrás, fuegos artificiales y tu brindis para quien no puede estar contigo esa noche.", "A countdown, fireworks and your toast for the people who can't be with you that night."), p: HOY, crear: { tipo: "festivo", escena: "nuevo", musica: "auld" },
      pagina: function () { return festivo("nuevo", "auld", t("Mis amigos", "My friends"), t("Gracias por este año juntos. Brindo por todo lo que viene. ¡Feliz Año Nuevo!", "Thank you for this year together. Here's to everything ahead. Happy New Year!")); } },
    { k: "boda", n: t("Boda", "Wedding"), d: t("La invitación completa: fecha, lugar, programa y cómo llegar. Tus invitados confirman ahí mismo y suben sus fotos a tu álbum privado.", "The complete invitation: date, place, schedule and directions. Guests RSVP right there and add their photos to your private album."), p: BODA, crear: { tipo: "fiesta", evento: "boda", musica: "novia", confirmar: true, album: true }, mas: t(["Ver los 8 diseños de boda", "qr-para-bodas.html"], ["See all 8 wedding designs", "wedding-qr-code.html"]),
      pagina: function () { return fiesta("boda", "novia", { album: true, nombre: t("Lucía y Mateo", "Lucía & Mateo"), dia: dentro(170), hora: "17:00", lugar: t("Jardín Los Olivos", "The Olive Grove"), contacto: { direccion: "Bakersfield, CA" }, mensaje: t("Nos encantaría que nos acompañes en este día.", "We would love to have you with us on this day."), programa: [{ hora: "17:00", texto: t("Ceremonia", "Ceremony") }, { hora: "19:00", texto: t("Cena", "Dinner") }, { hora: "21:00", texto: t("Baile", "Dancing") }], galeria: [{ img: "boda", titulo: "" }] }); } },
    /* Los 8 diseños de boda. */
    boda8("olivo", t("Olivo", "Olive"), t("Hojas de olivo sobre crema, clásico y fresco.", "Olive leaves on cream, classic and fresh."), t("Lucía y Mateo", "Lucía & Mateo"), "novia"),
    boda8("flores", t("Flores", "Floral"), t("Rosas y hojas en tonos suaves, con letra de pluma.", "Roses and leaves in soft tones, with a handwritten font."), t("Camila y Andrés", "Camila & Andrew"), "canon"),
    boda8("moderno", t("Moderno", "Modern"), t("Blanco, negro y dos anillos. Nada más.", "White, black and two rings. Nothing else."), t("Ana y Julián", "Anna & Julian"), "bach"),
    boda8("elegante", t("Noche y oro", "Midnight & gold"), t("Azul noche con dorado, para una boda de gala.", "Midnight blue with gold, for a black-tie wedding."), t("Victoria y Gabriel", "Victoria & Gabriel"), "minueto"),
    boda8("boho", t("Boho", "Boho"), t("Arcos de barro y pampas, para campo o rancho.", "Terracotta arches and pampas grass, for a barn or ranch."), t("Valentina y Leo", "Valentina & Leo"), "verdes"),
    boda8("playa", t("Playa", "Beach"), t("Sol y olas, para casarse frente al mar.", "Sun and waves, for a wedding by the sea."), t("Marina y Tomás", "Marina & Thomas"), "canon"),
    boda8("encaje", t("Moños", "Bows"), t("Un moño rosa con borde de encaje.", "A pink bow with a lace edge."), t("Sofía y Daniel", "Sophie & Daniel"), "novia"),
    boda8("papel", t("Papel picado", "Papel picado"), t("Banderitas de colores, para una boda con sabor mexicano.", "Colorful cut-paper banners, for a wedding with Mexican flavor."), t("Guadalupe y Javier", "Guadalupe & Javier"), "canon"),
    { k: "cumple", n: t("Cumpleaños", "Birthday"), d: t("Confeti, música y todos los datos de la fiesta. Quien escanea confirma si va y con cuántas personas.", "Confetti, music and all the party details. Whoever scans it tells you if they're coming and with how many people."), p: HOY, crear: { tipo: "fiesta", evento: "cumple", musica: "cumple", confirmar: true },
      pagina: function () { return fiesta("cumple", "cumple", { nombre: "Diego", edad: "30", dia: dentro(55), hora: "20:00", lugar: t("Terraza Central", "Central Terrace"), contacto: { direccion: "Bakersfield, CA" }, mensaje: t("Habrá música, tacos y muchas ganas de verte.", "There will be music, tacos and we can't wait to see you."), galeria: [{ img: "cumple", titulo: "" }] }); } },
    { k: "bautizo", n: t("Bautizo", "Baptism"), d: t("Una invitación tierna con la foto del bebé, la hora de la ceremonia y el mapa para llegar.", "A sweet invitation with the baby's photo, the time of the ceremony and a map to get there."), p: HOY, crear: { tipo: "fiesta", evento: "bautizo", musica: "cuna", confirmar: true },
      pagina: function () { return fiesta("bautizo", "cuna", { nombre: "Emma Sofía", dia: dentro(80), hora: "11:00", lugar: t("Parroquia San José", "St. Joseph Church"), contacto: { direccion: "Bakersfield, CA" }, mensaje: t("Acompáñanos a celebrar este día tan especial.", "Join us to celebrate this special day."), galeria: [{ img: "bebe", titulo: "" }] }); } },
    { k: "amor", n: t("San Valentín", "Valentine's Day"), d: t("Un sobre que se abre con tu carta de amor y la canción que elijas.", "An envelope that opens with your love letter and the song you choose."), p: HOY, crear: { tipo: "festivo", escena: "amor", musica: "canon" },
      pagina: function () { return festivo("amor", "canon", "Laura", t("Contigo, cualquier día se vuelve especial. Te amo.", "With you, every ordinary day feels special. I love you.")); } },
    { k: "madre", n: t("Día de la Madre", "Mother's Day"), d: t("Un ramo que florece en la pantalla y tus palabras para mamá.", "A bouquet that blooms on the screen, and your words for Mom."), p: HOY, crear: { tipo: "festivo", escena: "madre", musica: "cuna" },
      pagina: function () { return festivo("madre", "cuna", t("Mamá", "Mom"), t("Gracias por tu paciencia, tu fuerza y tu amor. ¡Feliz Día de la Madre!", "Thank you for your patience, your strength and your love. Happy Mother's Day!")); } },
    { k: "padre", n: t("Día del Padre", "Father's Day"), d: t("Un álbum de recuerdos que se abre con tu mensaje para papá.", "An album of memories that opens with your message for Dad."), p: HOY, crear: { tipo: "festivo", escena: "padre", musica: "companero" },
      pagina: function () { return festivo("padre", "companero", t("Papá", "Dad"), t("Gracias por todo lo que me enseñaste sin decir una palabra. ¡Feliz Día del Padre!", "Thank you for everything you taught me without saying a word. Happy Father's Day!")); } },
    { k: "noel", n: t("Carta de Papá Noel", "Letter from Santa"), d: t("Papá Noel llega en trineo con una carta para tus hijos, con el nombre y las palabras que tú escribas.", "Santa arrives on his sleigh with a letter for your kids, with the name and the words you write."), p: HOY, crear: { tipo: "festivo", escena: "noel", musica: "noche" },
      pagina: function () { return festivo("noel", "noche", t("Los niños", "The kids"), t("Este año se portaron muy bien. Gracias por cada abrazo y cada risa. ¡Feliz Navidad!", "You have been so good this year. Thank you for every hug and every laugh. Merry Christmas!"), { de: "" }); } },
    { k: "menu", n: t("Menú", "Menu"), d: t("¿Por qué gastar dinero en software anticuado? Con un simple QR tienes todo tu menú, vinculado directo a tu cuenta para recibir pagos. Tu cliente pide y paga desde la mesa.", "Why spend money on outdated software? One simple QR code holds your whole menu and links straight to your own account to get paid. Customers order and pay from the table."), p: MENU, crear: { clase: "menu", color: "#b4232f" }, cobra: true, mas: t(["Ver el panel de órdenes y el PDF del día", "qr-para-menu.html"], ["See the orders panel and the daily PDF", "menu-qr-code.html"]),
      pagina: function () { return negocio({ clase: "menu", nombre: "La Parrilla de Rosa", color: "#b4232f", logo: "logo-rosa", portada: "rest", eslogan: t("Cocina mexicana de la casa", "Homestyle Mexican food"), redes: {}, contacto: { telefono: "(661) 555-0142", direccion: "Bakersfield, CA" }, pedidos: true, propina: true, porcentajes: [15, 18, 20], moneda: "USD", impuesto: 0,
        menu: [{ titulo: t("Platos", "Mains"), cosas: [{ que: t("Tacos de la casa", "House tacos"), det: t("Tres, con cebolla y cilantro", "Three, with onion and cilantro"), c: 900, foto: "tacos" }, { que: t("Pollo a la parrilla", "Grilled chicken"), det: t("Con arroz y frijoles", "With rice and beans"), c: 1400, foto: "pollo" }] },
          { titulo: t("Para compartir", "To share"), cosas: [{ que: t("Guacamole con totopos", "Guacamole & chips"), det: t("Hecho al momento", "Made to order"), c: 800, foto: "guacamole" }] },
          { titulo: t("Postres y bebidas", "Desserts & drinks"), cosas: [{ que: "Churros", c: 600, foto: "churros" }, { que: t("Agua de jamaica", "Hibiscus agua fresca"), c: 400, foto: "jamaica" }] }],
        galeria: ["tacos", "pollo", "guacamole", "churros", "jamaica"].map(function (k) { return { img: k, titulo: "" }; }) }); } },
    /* Ejemplos del QR de Negocio para páginas de un solo tema. */
    { k: "tarjeta", n: t("Tu tarjeta, con todo adentro", "Your card, with everything inside"), d: t("Escanean tu tarjeta y guardan tu contacto con un toque. También ven tus trabajos, tus redes y tu horario. Si cambias de número, no vuelves a imprimir.", "They scan your card and save your contact in one tap. They also see your work, your social media and your hours. If your number changes, there's no need to reprint."), p: SUELTO, crear: null,
      pagina: function () { return negocio({ nombre: "Daniel Ortiz", color: "#b45309", logo: "logo-luz", portada: "luz-1", eslogan: t("Electricista · Luz del Valle", "Electrician · Valley Light Electric"), contacto: { telefono: "(661) 555-0118", mensajes: true, email: "daniel@example.com", direccion: "Bakersfield, CA", horario: t("Lunes a sábado, 7:00 a 18:00", "Monday to Saturday, 7 am to 6 pm") },
        galeria: [{ img: "luz-0", titulo: t("Luces de cocina", "Kitchen lighting") }, { img: "luz-3", titulo: t("Cargador para auto", "EV charger") }] }); } },
    { k: "troca", n: t("Tu troca trabaja estacionada", "Your truck works while it's parked"), d: t("Un vecino ve tu troca, escanea y encuentra fotos de tus trabajos, tus servicios y un botón para llamarte.", "A neighbor sees your truck, scans it and finds photos of your work, your services and a button to call you."), p: SUELTO, crear: null,
      pagina: function () { return negocio({ nombre: t("Piscinas Agua Clara", "Clear Water Pools"), color: "#0b76b7", logo: "logo-piscinas", portada: "piscinas", eslogan: t("Limpieza y reparación de piscinas", "Pool cleaning and repair"), menuNombre: "servicios", contacto: { telefono: "(661) 555-0177", mensajes: true, direccion: "Bakersfield, CA" },
        menu: [{ titulo: "", cosas: [{ que: t("Limpieza semanal", "Weekly cleaning"), precio: t("Desde $35", "From $35") }, { que: t("Cambio de filtro", "Filter replacement"), precio: "$90" }, { que: t("Revisión de bomba", "Pump check"), precio: t("Gratis", "Free") }] }],
        galeria: [0, 1, 2, 3].map(function (i) { return { img: "piscina-" + i, titulo: "" }; }) }); } }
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

  /* La página pública (q/?preview&muestra=…) pide aquí sus datos. */
  V.muestra = function (k) { var x = TIPOS.filter(function (y) { return y.k === k; })[0]; return x && x.pagina ? { estado: "activo", plus: !!x.plus, cobra: true, pagina: x.pagina() } : null; };

  /** Festivos abre en la próxima fecha, no siempre en Navidad. */
  function proxima() {
    var d = new Date(), n = (d.getMonth() + 1) * 100 + d.getDate();
    return n <= 106 ? "nuevo" : n <= 214 ? "amor" : n <= 514 ? "madre" : n <= 621 ? "padre" : n <= 1225 ? "regalo" : "nuevo";
  }

  document.addEventListener("DOMContentLoaded", function () {
    var raiz = $("#muestrario"); if (!raiz) return;
    var grupo = GRUPOS[raiz.dataset.grupo] || GRUPOS.negocio, otro = new URLSearchParams(location.search).get("ver"), pedido = otro || raiz.dataset.ver, i = 0;
    if (pedido === "festivo") pedido = proxima();
    // Un enlace viejo (?ver=boda en el inicio) va a la sección donde está ahora ese tipo.
    if (otro && grupo.ver.indexOf(pedido) < 0) for (var g in GRUPOS) if (GRUPOS[g].ver.indexOf(pedido) >= 0) { location.replace(GRUPOS[g].en[en ? 1 : 0] + location.search + location.hash); return; }
    var LISTA = grupo.ver.map(function (k) { return TIPOS.filter(function (x) { return x.k === k; })[0]; });
    LISTA.forEach(function (x, j) { if (x.k === pedido) i = j; });
    raiz.setAttribute("data-no-tr", "");
    function flecha(c, d, tx) { return '<button type="button" class="mu-f ' + c + '" aria-label="' + tx + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg></button>'; }
    raiz.innerHTML = '<div class="mu-tipos" role="group" aria-label="' + t("Tipos de QR", "Types of QR codes") + '"><div class="mu-mas' + (LISTA.length < 4 ? " pocos" : "") + '">' + LISTA.map(function (x, j) {
      return '<button type="button" data-i="' + j + '" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (ICO[x.k] || ICO.boda) + '"/></svg>' + x.n + "</button>"; }).join("") + "</div>" +
      (grupo === GRUPOS.negocio ? '<p class="mu-tres">' + t("Negocio, Cobrar o Reseñas: uno desde $9 al mes, o los 3 en el Business Plan por $19. El Menú va aparte: $19 al mes.", "Business, Get paid or Reviews: one from $9 a month, or all 3 in the Business Plan for $19. Menu is separate: $19 a month.") + "</p>" : "") + "</div>" +
      '<div class="mu-esc">' + flecha("ant", "M15 5l-7 7 7 7", t("Anterior", "Previous")) +
      '<div class="mu-tx" aria-live="polite"><h2></h2><p class="mu-d"></p><button type="button" class="btn btn-p btn-lg" id="mu-crear">' + t("Crear QR", "Create QR code") + '</button><p class="mu-p"></p></div>' +
      '<div class="mu-cel"><div class="marco"><div id="mu-pan"></div></div><button type="button" class="btn btn-g btn-sm" id="mu-otra">' + t("Ver desde el principio", "Watch from the start") + "</button></div>" +
      flecha("sig", "M9 5l7 7-7 7", t("Siguiente", "Next")) + "</div>";
    if (LISTA.length < 2) raiz.classList.add("mu-uno");
    var pan = $("#mu-pan"), tira = $(".mu-tipos"), mas = $(".mu-mas"), boton = $("#mu-crear");

    function pantalla() {
      var x = LISTA[i]; pan.textContent = "";
      if (x.maqueta) { var d = document.createElement("div"); d.className = "mu-hoja"; d.innerHTML = x.maqueta(); d.tabIndex = 0; d.setAttribute("role", "img"); d.setAttribute("aria-label", t("Ejemplo: ", "Example: ") + x.n); pan.appendChild(d); return; }
      var f = document.createElement("iframe"); f.title = t("Ejemplo: ", "Example: ") + x.n; f.allow = "autoplay";
      f.src = "q/?id=muestra&preview&muestra=" + x.k; pan.appendChild(f);
    }
    function elegir(n, mover) {
      i = (n + LISTA.length) % LISTA.length; var x = LISTA[i];
      tira.querySelectorAll("button").forEach(function (b, j) {
        b.setAttribute("aria-pressed", j === i ? "true" : "false");
        if (j === i && b.parentNode === mas && mas.scrollWidth > mas.clientWidth) mas.scrollTo({ left: b.offsetLeft - (mas.clientWidth - b.offsetWidth) / 2, behavior: mover ? "smooth" : "auto" });
      });
      $(".mu-tx h2").textContent = x.n; $(".mu-d").textContent = x.d; $(".mu-p").textContent = x.p; if (x.mas && !/(qr-para-menu|menu-qr-code)/.test(location.pathname)) { var am = document.createElement("a"); am.href = x.mas[1]; am.textContent = x.mas[0]; am.style.cssText = "display:block;margin-top:10px;font-weight:600"; $(".mu-p").appendChild(am); }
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
      var p = LISTA[i].crear && Object.assign({ idioma: L }, LISTA[i].crear); if (p && raiz.dataset.voz && /^(festivo|fiesta)$/.test(p.tipo)) p.lector = raiz.dataset.voz; boton.disabled = true;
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
