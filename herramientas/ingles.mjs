/* CheapQR — crea las páginas en inglés a partir de las españolas, y el sitemap.
 *   node herramientas/ingles.mjs            las escribe
 *   node herramientas/ingles.mjs --revisar  solo avisa si alguna quedó vieja (sale con error)
 * Después de cambiar index, cobrar, link, fiestas, festivos, qr-con-audio, qr-tarjeta-de-presentacion, qr-para-menu, qr-para-troca o tutoriales hay que volver a ejecutarlo.
 * Los textos salen de la lista EN de js/i18n.js y de TEXTOS, aquí abajo. Si falta alguno, no escribe nada y dice cuál. */
import fs from "node:fs";
const RAIZ = new URL("../", import.meta.url), leer = (f) => fs.readFileSync(new URL(f, RAIZ), "utf8").replace(/\r\n/g, "\n");
const WEB = "https://cheapqr.online/";
export const GEMELAS = { "es.html": "index.html", "cobrar.html": "payment-qr-code.html", "link.html": "google-review-qr-code.html",
  "qr-para-bodas.html": "wedding-qr-code.html", "fiestas.html": "invitation-qr-codes.html", "festivos.html": "holiday-qr-codes.html", "qr-con-audio.html": "audio-qr-code.html",
  "qr-tarjeta-de-presentacion.html": "business-card-qr-code.html", "qr-para-menu.html": "menu-qr-code.html", "qr-para-troca.html": "truck-qr-code.html", "tutoriales.html": "qr-code-tutorials.html" };
/* Estas siguen en una sola dirección y cambian de idioma solas. */
const SUELTAS = ["planes.html", "terminos.html", "privacidad.html"];

const COSTO = "It costs $9 a month, $20 every 3 months or $60 a year, with a free 3-day trial. It's also included in the Business Plan.";
const PAGO = "To turn it on, it costs $9 a month, $20 every 3 months or $60 a year. You pay that same day, with no free trial. You can cancel anytime.";
const TEXTOS = {
  /* Inicio */
  "Código QR para tu negocio: contacto, pagos y reseñas — CheapQR": "QR Codes for Small Business: contact, payments and reviews — CheapQR",
  "Códigos QR para tu negocio": "QR codes for your business",
  "Que te llamen, te pidan, te paguen y te dejen reseñas. Elige uno y mira en el celular lo que ve tu cliente al escanearlo.": "Get calls, orders, payments and reviews. Pick one and see on the phone what your customer sees when they scan it.",
  "¿Cuál necesitas?": "Which one do you need?", "QR de tu negocio": "Your business QR code",
  "Tus fotos, teléfono, redes, horario y mapa en una página que cambias cuando quieras": "Your photos, phone, social media, hours and map on a page you can change anytime",
  "QR para cobrar y recibir propinas": "QR code for payments and tips", "Tu cliente paga con tarjeta desde su celular": "Your customer pays by card from their phone",
  "QR para reseñas de Google": "QR code for Google reviews", "Abre directo la página donde te dejan sus estrellas": "Opens the page where they leave you stars",
  /* Tarjeta, menú, troca y audio propio */
  "Código QR para tarjeta de presentación — CheapQR": "QR Code for Business Cards — CheapQR",
  "Crea un código QR para tu tarjeta de presentación: guardan tu contacto con un toque y ven tus fotos, redes y horario. Cambias los datos sin reimprimir.": "Create a QR code for your business card: people save your contact in one tap and see your photos, social media and hours. Change your details without reprinting.",
  "Un QR para tu tarjeta de presentación": "A QR code for your business card",
  "Tu tarjeta cabe en la mano; tu trabajo no. Con un QR, quien la recibe guarda tu contacto y ve lo que haces.": "Your card fits in a hand; your work doesn't. With a QR code, whoever gets it saves your contact and sees what you do.",
  "Qué se abre al escanearla": "What opens when they scan it",
  "Guardar contacto": "Save contact",
  "Tu nombre, teléfono, correo y dirección pasan a su agenda": "Your name, phone, email and address go to their contacts",
  "Llamar o escribir": "Call or text",
  "Un toque y están hablando contigo": "One tap and they're talking to you",
  "Hasta 12, o 30 con el Business Plan": "Up to 12, or 30 with the Business Plan",
  "Redes, web y horario": "Social media, website and hours",
  "Todo lo que no cabe en el papel": "Everything that doesn't fit on paper",
  "Cómo ponerlo en la tarjeta": "How to put it on your card",
  "1. Arma tu página": "1. Build your page",
  "Empieza sin crear cuenta y mira cómo queda": "Start without an account and see how it looks",
  "2. Descarga el QR": "2. Download the QR code",
  "En SVG para la imprenta o en PNG para Canva": "SVG for the print shop or PNG for Canva",
  "3. Dale espacio": "3. Give it room",
  "Al menos 0.8 pulgadas (2 cm) de ancho y un margen blanco alrededor": "At least 0.8 inches (2 cm) wide, with a white margin around it",
  "4. Pruébalo antes de imprimir": "4. Test it before printing",
  "Escanea la prueba con dos celulares distintos": "Scan the proof with two different phones",
  "¿Puedo cambiar mi teléfono después de imprimir?": "Can I change my phone number after printing?",
  "Sí. Lo cambias en tu cuenta y las tarjetas que ya entregaste muestran el número nuevo.": "Yes. Change it in your account and the cards you already handed out show the new number.",
  "$9 al mes, $20 cada 3 meses o $60 al año, con 3 días de prueba gratis. Necesitas una tarjeta para empezar y puedes cancelar cuando quieras.": "$9 a month, $20 every 3 months or $60 a year, with a free 3-day trial. You need a card to start, and you can cancel anytime.",
  "¿Mis clientes tienen que instalar algo?": "Do my customers have to install anything?",
  "No. Abren la cámara de su celular, apuntan al QR y se abre tu página.": "No. They open their phone camera, point it at the QR code and your page opens.",
  "¿Puede llevar mi logo y mis colores?": "Can it have my logo and colors?",
  "Sí. Eliges el color, el estilo y si quieres tu logo en el centro. Usa un color oscuro sobre fondo claro para que se lea bien.": "Yes. Pick the color, the style and whether you want your logo in the center. Use a dark color on a light background so it scans well.",
  "¿Qué pasa con el QR si cancelo?": "What happens to the QR code if I cancel?",
  "Funciona hasta el final del periodo que ya pagaste. Por eso conviene imprimir en cantidad cuando ya decidiste quedarte.": "It works until the end of the period you already paid for. That's why it's best to print in bulk once you've decided to stay.",
  "Código QR para menú de restaurante — CheapQR": "Menu QR Code for Restaurants and Food Trucks — CheapQR",
  "Crea un código QR para el menú de tu restaurante o lonchera: platos, precios y fotos en el celular. Cambias un precio sin volver a imprimir.": "Create a menu QR code for your restaurant or food truck: dishes, prices and photos on the phone. Change a price without reprinting.",
  "Un QR para el menú de tu restaurante": "A menu QR code for your restaurant",
  "Tus clientes escanean y ven platos, precios y fotos en su celular, sin abrir un PDF.": "Customers scan and see dishes, prices and photos on their phone, with no PDF to open.",
  "Qué lleva tu menú": "What your menu includes",
  "Secciones": "Sections",
  "Entradas, platos, bebidas, postres… hasta 12": "Starters, mains, drinks, desserts… up to 12",
  "Precio y descripción": "Price and description",
  "Hasta 120 platos en total": "Up to 120 dishes in total",
  "Fotos": "Photos",
  "De los platos que quieres vender más": "Of the dishes you want to sell more",
  "Teléfono y mapa": "Phone and map",
  "Para pedidos y para saber cómo llegar": "For orders and directions",
  "Dónde poner el QR": "Where to put the QR code",
  "En la mesa": "On the table",
  "Un cartel pequeño o una calcomanía": "A small sign or a sticker",
  "En la ventana": "On the window",
  "Para quien pasa cuando está cerrado": "For people who walk by when you're closed",
  "En la lonchera": "On the food truck",
  "Así la fila ya llega sabiendo qué pedir": "So the line already knows what to order",
  "En la bolsa para llevar": "On the to-go bag",
  "Para el siguiente pedido": "For the next order",
  "¿Cómo cambio un precio?": "How do I change a price?",
  "Entras a tu cuenta, lo cambias y se guarda solo. El QR impreso muestra el precio nuevo.": "Go to your account, change it and it saves by itself. The printed QR code shows the new price.",
  "¿Pueden pedir y pagar desde el menú?": "Can they order and pay from the menu?",
  "El menú es para ver los platos. Para cobrar tienes el": "The menu is for viewing dishes. To take payments, use the",
  "QR para cobrar": "payment QR code",
  ", y el Business Plan incluye los dos.": ", and the Business Plan includes both.",
  "¿Sirve para otros negocios?": "Does it work for other businesses?",
  "Sí. La misma lista sirve para los servicios y precios de una barbería, un salón o un taller.": "Yes. The same list works for the services and prices of a barbershop, a salon or an auto shop.",
  "Código QR para tu troca o van de trabajo — CheapQR": "QR Code for Your Work Truck or Van — CheapQR",
  "Pon un código QR en tu troca o van: los vecinos escanean, ven fotos de tus trabajos y te llaman con un toque. Consejos de tamaño y lugar.": "Put a QR code on your truck or van: neighbors scan, see photos of your work and call you in one tap. Tips on decal size and placement.",
  "Un QR para tu troca o van de trabajo": "A QR code for your work truck or van",
  "Cada casa donde trabajas tiene vecinos. Deja que escaneen, vean tus trabajos y te llamen.": "Every house you work at has neighbors. Let them scan, see your work and call you.",
  "Dónde ponerlo": "Where to put it",
  "La puerta de atrás": "The tailgate or back door",
  "Es lo que más se ve cuando estás estacionado": "It's what people see most when you're parked",
  "El costado que da a la banqueta": "The side facing the sidewalk",
  "A la altura del pecho, fácil de escanear de pie": "At chest height, easy to scan standing up",
  "Un letrero en el jardín": "A yard sign",
  "Mientras haces el trabajo, con permiso del dueño": "While you do the job, with the owner's permission",
  "No en vidrios curvos": "Not on curved glass",
  "El QR se deforma y cuesta leerlo": "The QR code bends and is hard to read",
  "Cómo hacer la calcomanía": "How to make the decal",
  "Tamaño": "Size",
  "Como regla práctica, 1 pulgada de ancho por cada 10 de distancia: 12 pulgadas para leerlo a 10 pies": "As a rule of thumb, 1 inch wide for every 10 inches of distance: 12 inches to scan from 10 feet",
  "Contraste": "Contrast",
  "Oscuro sobre blanco, con margen alrededor": "Dark on white, with a margin around it",
  "Una frase corta": "A short line",
  "«Escanea y mira mi trabajo» dice para qué sirve": "“Scan to see my work” tells people why to scan",
  "Archivo para la imprenta": "File for the print shop",
  "Descárgalo en SVG: no pierde calidad al agrandarlo": "Download it as SVG: it stays sharp at any size",
  "¿Ustedes envían la calcomanía?": "Do you ship the decal?",
  "No. Descargas el archivo y lo imprimes en cualquier tienda de letreros o calcomanías.": "No. You download the file and print it at any sign or decal shop.",
  "¿Y si cambio de número o de servicios?": "What if my number or services change?",
  "Lo cambias en tu cuenta. La calcomanía sigue siendo la misma.": "Change it in your account. The decal stays the same.",
  "¿Cómo sé si la escanean?": "How do I know if people scan it?",
  "En tu cuenta ves cuántas personas abrieron tu página. Con el Business Plan, también por día durante los últimos 30.": "Your account shows how many people opened your page. With the Business Plan, you also see it by day for the last 30 days.",
  "QR para tu tarjeta de presentación": "QR code for your business card",
  "Guardan tu contacto con un toque": "They save your contact in one tap",
  "QR para el menú": "Menu QR code",
  "Platos y precios que cambias sin reimprimir": "Dishes and prices you change without reprinting",
  "QR para tu troca": "QR code for your truck",
  "Los vecinos ven tus trabajos y te llaman": "Neighbors see your work and call you",
  "Código QR con audio: graba tu voz o sube un MP3 — CheapQR": "Audio QR Code: record your voice or upload an MP3 — CheapQR",
  "Crea un código QR con audio: graba tu voz, sube un MP3 o elige una de 8 voces que lee tu mensaje. Para regalos, tarjetas, cartas e invitaciones.": "Create an audio QR code: record your voice, upload an MP3 or pick one of 8 voices to read your message. For gifts, cards, letters and invitations.",
  "Un QR con audio: tu voz o la que elijas": "An audio QR code with your voice, or one you pick",
  "Grábate, sube un audio o deja que una voz lea tu mensaje. Suena cuando lo escanean. Elige una ocasión y mira cómo se abre.": "Record yourself, upload audio or let a voice read your message. It plays when they scan it. Pick an occasion and see how it opens.",
  "¿No quieres grabarte? Escucha las 8 voces": "Don't want to record yourself? Listen to the 8 voices",
  "2. Pones el audio": "2. Add the audio",
  "Tu voz grabada, un archivo o una de las 8 voces": "Your recorded voice, a file or one of the 8 voices",
  "El audio se prepara al crear tu cuenta gratis": "The audio is prepared when you create your free account",
  "Sí. Te grabas desde el celular o subes un audio, por ejemplo un MP3, de hasta 3 minutos.": "Yes. Record yourself on your phone or upload audio, such as an MP3, up to 3 minutes long.",
  "Sí. Cambias el texto o el audio en tu cuenta y el QR impreso sigue siendo el mismo.": "Yes. Change the text or the audio in your account and the printed QR code stays the same.",
  "Añadir al calendario": "Add to calendar",
  "La fecha queda en su Google Calendar": "The date goes into their Google Calendar",
  "Mensaje con tu voz": "A message in your voice",
  "Lo grabas y suena al abrir la invitación": "Record it and it plays when the invitation opens",
  /* Precios propios */
  "El QR de Menú no va en ningún plan: cuesta $19 USD al mes y se renueva cada mes hasta que lo canceles. La primera vez tiene 3 días gratis: añades tu tarjeta, ese día pagas $0 y, si no cancelas antes de que terminen, se cobran $19 USD automáticamente. Cada QR extra de Menú cuesta $7 USD al mes, no tiene prueba gratis y se cobra el día que lo enciendes. Si cancelas el de $19 y conservas algún extra, el más antiguo pasa a costar $19 USD desde su próximo pago.": "The Menu QR code is not part of any plan: it costs $19 USD a month and renews every month until you cancel it. Your first time includes 3 free days: you add your card, pay $0 that day and, if you don't cancel before they end, $19 USD is charged automatically. Each extra Menu QR code costs $7 USD a month, has no free trial and is charged the day you turn it on. If you cancel the $19 one and keep an extra, the oldest extra goes to $19 USD from its next payment.",
  "$19 al mes, con 3 días gratis. Lo armas, añades tu tarjeta al final y hoy pagas $0. Si no cancelas en 3 días, se cobra solo. Cada QR extra de Menú cuesta $7 al mes y se paga el día que lo enciendes. Se paga aparte de los planes Normal y Business.": "$19 a month, with 3 days free. Build it, add your card at the end and pay $0 today. If you don't cancel within 3 days, you're charged automatically. Each extra Menu QR code is $7 a month, paid the day you turn it on. It's paid separately from the Normal and Business plans.",
  "Para restaurantes y loncheras": "For restaurants and food trucks",
  "Para restaurantes y loncheras.": "For restaurants and food trucks.",
  "1 QR con el menú de tu restaurante": "1 QR code with your restaurant menu",
  "Tus clientes piden y pagan desde la mesa": "Customers order and pay from the table",
  "Panel de órdenes y PDF con el total del día": "Orders panel and a PDF with the day's total",
  "QR extra de Menú: $7 al mes cada uno": "Extra Menu QR code: $7 a month each",
  "1 QR con la invitación de tu boda": "1 QR code with your wedding invitation",
  "8 diseños, música y confirmación de asistencia": "8 designs, music and RSVP",
  "Álbum privado con las fotos de tus invitados": "Private album with your guests' photos",
  "Funciona durante 1 año y no se renueva solo": "Works for 1 year and doesn't renew on its own",
  "Cada boda se paga aparte: no lleva QR extra": "Each wedding is paid separately: no extra QR codes",
  "Pagar QR de Menú": "Pay Menu QR",
  "Pagar QR de Boda": "Pay Wedding QR",
  "Un solo pago": "One-time payment",
  "Un solo pago.": "One-time payment.",
  "una vez": "one time",
  "Para una sola boda.": "For one wedding.",
  "3 días gratis. Hoy pagas $0.": "3 days free. You pay $0 today.",
  "3 días gratis para probarlo": "3 days free to try it",
  "Se paga el día que lo enciendes.": "You pay the day you turn it on.",
  "Menú": "Menu",
  "Normal, Menú y Business empiezan con 3 días gratis. Boda es un solo pago, sin prueba.": "Normal, Menu and Business start with 3 free days. Wedding is a one-time payment, with no free trial.",
  "¿Necesitas más QR? Añádelos a tu plan Normal o Business desde $3 al mes cada uno.": "Need more QR codes? Add them to your Normal or Business plan from $3 a month each.",
  "🎁 Normal y Business: 3 días gratis, hoy pagas $0": "🎁 Normal and Business: 3 days free, pay $0 today",
  "Forma de pago de Normal y Business": "Payment frequency for Normal and Business",
  "Normal y Business sirven para QR de Negocio, Reseñas, un enlace, Cobrar, Festivos, cumpleaños y bautizos. Menú y Boda se pagan aparte. Si eliminas un QR extra, deja de cobrarse en tu próximo pago.": "Normal and Business work for Business, Reviews, a link, Get paid, Holiday, birthday and baptism QR codes. Menu and Wedding are paid separately. If you delete an extra QR code, you stop paying for it from your next payment.",
  "El precio de este QR cambió. Recarga la página para ver el actual.": "The price of this QR code changed. Reload the page to see the current one.",
  "QR extra de Menú": "Extra Menu QR code",
  "Precio de QR extra, porque ya tienes un Menú. Se cobra hoy y cada mes.": "Extra QR code price, because you already have a Menu. Charged today and every month.",
  "Tu plan sirve para QR de Negocio, Reseñas, un enlace, Cobrar, Festivos, cumpleaños y bautizos. Menú ($19 al mes) y Bodas ($39, un solo pago) se pagan aparte. Si eliminas un QR extra, deja de cobrarse en tu próximo pago.": "Your plan works for Business, Reviews, a link, Get paid, Holiday, birthday and baptism QR codes. Menu ($19 a month) and Weddings ($39, one-time payment) are paid separately. If you delete an extra QR code, you stop paying for it from your next payment.",
  "Tu plan sirve para los QR de negocio, para cobrar, de enlace, de Festivos, de cumpleaños y de bautizo. CheapQR no cobra comisión por venta.": "Your plan works for business, payment, link, Holiday, birthday and baptism QR codes. CheapQR takes no commission on sales.",
  "Sí, menos los de Menú ($19 al mes) y Bodas ($39, un solo pago), que se pagan aparte. Si necesitas más QR, añades uno extra. La primera vez tienes 3 días gratis, menos en Festivos y Fiestas, que se pagan el día que los enciendes. Si eliminas un QR extra, deja de cobrarse en tu próximo pago; eliminar un QR no cancela tu plan: para eso está «Cancelar plan» en «Mis QR».": "Yes, except for Menu ($19 a month) and Weddings ($39, one-time payment), which are paid separately. If you need more QR codes, you can add an extra one. Your first time includes 3 free days, except for Holiday and Party QR codes, which you pay for the day you turn them on. If you delete an extra QR code, you stop paying for it from your next payment; deleting a QR code doesn't cancel your plan: for that, use “Cancel plan” in “My QR codes”.",
  "3 QR: Negocio, Cobrar y Reseñas de Google": "3 QR codes: Business, Get paid and Google reviews",
  "¿Mi plan sirve para todos los tipos de QR?": "Does my plan work for every type of QR code?",
  "El QR de Menú no va en ningún plan: cuesta $19 USD al mes, se cobra el día que lo enciendes y se renueva cada mes hasta que lo canceles.": "The Menu QR code is not part of any plan: it costs $19 USD a month, is charged the day you turn it on and renews every month until you cancel it.",
  "El QR de Boda no va en ningún plan: cuesta $39 USD, un solo pago que no se renueva. Funciona durante 1 año desde que lo pagas y sus fotos se borran 3 meses después de que termine.": "The Wedding QR code is not part of any plan: it costs $39 USD, a one-time payment that does not renew. It works for 1 year from the day you pay, and its photos are deleted 3 months after it ends.",
  "Última actualización: 1 de enero de 2027.": "Last updated: January 1, 2027.",
  "$19 al mes. Lo armas gratis y pagas el día que lo enciendes. Cancelas cuando quieras. Se paga aparte de los planes de CheapQR.": "$19 a month. Build it for free and pay the day you turn it on. Cancel anytime. It's paid separately from CheapQR plans.",
  "Hasta 120 platos, 30 de ellos con foto": "Up to 120 dishes, 30 of them with a photo",
  "$39, un solo pago. Armarla es gratis y pagas el día que la enciendes. Funciona durante 1 año y no se renueva sola.": "$39, one-time payment. Building it is free and you pay the day you turn it on. It works for 1 year and doesn't renew on its own.",
  "El año que dura tu QR y 3 meses más. Después se borran, así que descárgalas antes.": "For the year your QR code works, plus 3 more months. After that they're deleted, so download them first.",
  "Armarla es gratis. Un cumpleaños o bautizo cuesta $9 al mes, $20 cada 3 meses o $60 al año. Una boda cuesta $39, un solo pago. Pagas el día que la enciendes.": "Building it is free. A birthday or baptism costs $9 a month, $20 every 3 months or $60 a year. A wedding costs $39, a one-time payment. You pay the day you turn it on.",
  "Este QR se paga aparte: los planes no lo incluyen.": "This QR code is paid separately: plans don't include it.",
  "QR de Boda": "Wedding QR code",
  "QR de Menú": "Menu QR code",
  "Un solo pago. Funciona durante 1 año.": "One-time payment. It works for 1 year.",
  "Se cobra hoy y cada mes. Cancelas cuando quieras.": "Charged today and every month. Cancel anytime.",
  "Un solo pago de $39. Ábrelo en el editor para encenderlo.": "One-time payment of $39. Open it in the editor to turn it on.",
  "$19 al mes. Ábrelo en el editor para encenderlo.": "$19 a month. Open it in the editor to turn it on.",
  "Menú · $19 al mes": "Menu · $19 a month",
  "Boda · $39 una sola vez": "Wedding · $39 one time",
  "Invitación, confirmaciones y fotos de tus invitados": "Invitation, RSVPs and your guests' photos",
  "Cumpleaños o bautizo, con lista de invitados": "Birthday or baptism, with a guest list",
  "Boda": "Wedding",
  "Estos QR no tienen prueba gratis: se pagan el día que los enciendes.": "These QR codes have no free trial: you pay for them the day you turn them on.",
  "/mes": "/month",
  /* Bodas */
  "Código QR para bodas: invitación, confirmación y fotos — CheapQR": "Wedding QR Code: Invitation, RSVP and Guest Photos — CheapQR",
  "Crea el código QR de tu boda con 8 diseños: invitación con música, confirmación de asistencia, mapa, programa y un álbum donde tus invitados suben sus fotos.": "Create your wedding QR code with 8 designs: an invitation with music, RSVP, map, schedule and a private album where guests add their photos.",
  "Un código QR para tu boda": "A QR code for your wedding",
  "Tus invitados escanean, confirman si van y suben sus fotos a un álbum que solo ves tú. Elige entre 8 diseños y mira cómo se abre.": "Guests scan, RSVP and add their photos to an album only you can see. Choose from 8 designs and see how it opens.",
  "Las fotos de tus invitados": "Your guests' photos",
  "Ábrelas desde «Mis QR», con el botón «Ver fotos».": "Open them from \"My QR codes\", with the \"View photos\" button.",
  "La invitación con el botón para que un invitado suba sus fotos": "The invitation with the button for a guest to add photos",
  "Las suben desde la invitación": "They add them from the invitation",
  "Sin instalar nada ni crear una cuenta. Eligen hasta 20 fotos a la vez.": "Nothing to install and no account to create. They choose up to 20 photos at a time.",
  "El álbum de los novios con las fotos de los invitados": "The couple's album with the guests' photos",
  "Solo tú ves el álbum": "Only you see the album",
  "Ábrelas en grande, elimina las que no quieras y descarga las demás. Caben 300.": "Open them full size, delete the ones you don't want and download the rest. Up to 300.",
  "Todo lo que puede llevar": "Everything it can include",
  "Confirmación de asistencia": "RSVP",
  "Ves quién va y cuántas personas son": "See who's coming and how many people",
  "Cuenta regresiva y calendario": "Countdown and calendar",
  "Mapa y hotel": "Map and hotel",
  "Cómo llegar y dónde hospedarse": "How to get there and where to stay",
  "Ceremonia, cena, baile y sus horas": "Ceremony, dinner, dancing and their times",
  "Código de vestimenta": "Dress code",
  "Para que nadie tenga que preguntarte": "So no one has to ask you",
  "Música": "Music",
  "Marcha nupcial, Canon y otras piezas clásicas": "Bridal Chorus, Canon and other classical pieces",
  "Dónde poner el QR de tu boda": "Where to put your wedding QR code",
  "En la invitación": "On the invitation",
  "Impresa o por WhatsApp": "Printed or by text",
  "En la entrada": "At the entrance",
  "Para consultar el programa al llegar": "To check the schedule on arrival",
  "En cada mesa": "On each table",
  "Para que suban las fotos ahí mismo": "So they add their photos right there",
  "En el recuerdo": "On the favors",
  "Para quien se acuerde de las fotos al llegar a casa": "For anyone who remembers the photos once they get home",
  "¿Cuánto cuesta el QR de mi boda?": "How much does my wedding QR code cost?",
  "¿Quién puede ver las fotos?": "Who can see the photos?",
  "Solo tú, desde tu cuenta. Los invitados no ven las fotos de los demás.": "Only you, from your account. Guests don't see each other's photos.",
  "¿Cuánto tiempo se guardan las fotos?": "How long are the photos kept?",
  "Mientras conserves tu QR. Descárgalas antes de cancelar: los QR de fiestas que dejan de pagarse se borran con sus fotos a los 3 meses del último pago.": "As long as you keep your QR code. Download them before you cancel: party QR codes that are no longer paid for are deleted with their photos 3 months after the last payment.",
  "¿Puedo cambiar el diseño después?": "Can I change the design later?",
  "Sí. Cambias el diseño, la hora o el lugar en tu cuenta y el QR impreso sigue siendo el mismo.": "Yes. Change the design, time or place in your account and the printed QR code stays the same.",
  "Bodas": "Weddings",
  /* QR de Menú con pedidos */
  "Tu panel de órdenes": "Your orders panel",
  "Ábrelo en una tableta o en tu celular: entra en «Mis QR» y toca «Abrir órdenes».": "Open it on a tablet or your phone: go to \"My QR codes\" and tap \"Open orders\".",
  "Panel de órdenes con lo que falta por preparar, las ventas de hoy y la lista del día": "Orders panel with what's left to prepare, today's sales and the day's list",
  "Las órdenes, al momento": "Orders as they come in",
  "Cada orden suena al entrar, con su mesa y su nota. Tocas «Listo» y pasa a la lista del día, con su hora.": "Each order rings when it arrives, with its table and note. Tap \"Done\" and it moves to the day's list, with its time.",
  "PDF del día con cada orden, su hora, las propinas y el total": "Daily PDF with each order, its time, the tips and the total",
  "Tu PDF con el total del día": "Your PDF with the day's total",
  "Al cerrar descargas todas las órdenes con su hora, el impuesto, las propinas y lo que vendiste.": "At closing you download every order with its time, the tax, the tips and what you sold.",
  "¿Ustedes guardan mis órdenes?": "Do you keep my orders?",
  "No las conservamos. Al cerrar el día descargas tu PDF y se borran de CheapQR. Si se te olvida, se borran solas a los 7 días. Solo queda el importe y la fecha de cada pago.": "We don't hold on to them. When you close the day, you download your PDF and they're deleted from CheapQR. If you forget, they're deleted automatically after 7 days. Only the amount and date of each payment remain.",
  "Álbum de fotos": "Photo album",
  "Tus invitados suben las suyas; solo tú las ves, descargas o eliminas": "Guests add theirs; only you can see, download or delete them",
  "QR para menú de restaurante": "Restaurant menu QR code",
  "Tus clientes ven la carta, piden y pagan desde la mesa": "Customers see the menu, order and pay from the table",
  "3 QR, los que elijas: Negocio, Menú, Cobrar o Reseñas de Google": "3 QR codes, your pick: Business, Menu, Get paid or Google reviews",
  "Código QR para menú, con pedidos y pago — CheapQR": "Menu QR Code with Ordering and Payment — CheapQR",
  "Crea un código QR para el menú de tu restaurante o lonchera: tus clientes ven platos y fotos, piden y pagan desde su celular. Sin comisión de CheapQR.": "Create a menu QR code for your restaurant or food truck: customers see dishes and photos, order and pay from their phone. No CheapQR commission.",
  "Tus clientes escanean, ven la carta con fotos, piden y pagan desde la mesa. Tú decides si solo quieres enseñar el menú.": "Customers scan, see the menu with photos, order and pay from the table. Or just show the menu; it's up to you.",
  "Cómo funciona un pedido": "How an order works",
  "1. Escanea su mesa": "1. They scan their table",
  "Cada mesa puede tener su propio QR con su número": "Each table can have its own QR code with its number",
  "2. Elige y paga": "2. They choose and pay",
  "Platos, notas para la cocina, impuesto y propina": "Dishes, kitchen notes, tax and tip",
  "3. Te llega a la cocina": "3. It reaches your kitchen",
  "Suena en tu pantalla, con la mesa y lo que pidió": "Your screen rings, with the table and the order",
  "4. El dinero es tuyo": "4. The money is yours",
  "Va directo a tu Stripe, sin comisión de CheapQR": "It goes straight to your Stripe, with no CheapQR commission",
  "Foto, precio y descripción": "Photo, price and description",
  "Hasta 120 platos, y 12 con foto (30 con el Business Plan)": "Up to 120 dishes, 12 with a photo (30 with the Business Plan)",
  "Agotado": "Sold out",
  "Lo marcas en un toque y nadie lo puede pedir": "Mark it in one tap and no one can order it",
  "¿Tengo que aceptar pedidos?": "Do I have to take orders?",
  "No. Puedes usarlo solo para enseñar la carta. Cuando quieras recibir pedidos, lo enciendes y conectas tu cuenta de Stripe.": "No. You can use it just to show your menu. When you want to take orders, turn them on and connect your Stripe account.",
  "¿Cuánto cobran por pedido?": "How much do you charge per order?",
  "CheapQR, nada. Stripe descuenta su propia comisión de cada pago con tarjeta.": "CheapQR, nothing. Stripe deducts its own fee from each card payment.",
  "¿Qué necesito en la cocina?": "What do I need in the kitchen?",
  "Una tableta, computadora o celular con internet y la página de pedidos abierta. Por ahora no se conecta con impresoras ni con tu punto de venta.": "A tablet, computer or phone with internet and the orders page open. For now it doesn't connect to printers or your POS.",
  "¿Y si tengo que devolver un pedido?": "What if I have to refund an order?",
  "Lo devuelves desde tu cuenta de Stripe y queda marcado en tu lista.": "Refund it from your Stripe account and it gets marked in your list.",
  /* Con audio */
  "Con audio": "Audio",
  "Código QR con audio: tu mensaje leído en voz alta — CheapQR": "Audio QR Code: your message read aloud — CheapQR",
  "Crea un código QR con audio: escribes tu mensaje, eliges una de 8 voces y suena al escanearlo. Para regalos, tarjetas, cartas e invitaciones.": "Create an audio QR code: write your message, pick one of 8 voices and it plays when scanned. For gifts, cards, letters and invitations.",
  "Un QR con audio que lee tu mensaje": "An audio QR code that reads your message",
  "Tú lo escribes, eliges la voz y la música, y suena cuando lo escanean. Elige una ocasión y mira cómo se abre.": "You write it, pick the voice and the music, and it plays when they scan it. Pick an occasion and see how it opens.",
  "Escucha las 8 voces": "Listen to the 8 voices", "Son voces creadas con inteligencia artificial. Toca una para oír una muestra.": "These are AI-generated voices. Tap one to hear a sample.",
  "1. Escribes tu mensaje": "1. Write your message", "Una carta, una felicitación o una invitación": "A letter, a greeting or an invitation",
  "2. Eliges la voz": "2. Pick the voice", "Y la canción que suena por debajo": "And the song that plays underneath",
  "3. Lo escuchas antes": "3. Listen first", "La voz se prepara al crear tu cuenta gratis": "The voice is prepared when you create your free account",
  "4. Imprimes el QR": "4. Print the QR code", "Para la caja, la tarjeta o el marco de fotos": "For the box, the card or the photo frame",
  "Ideas para usarlo": "Ways to use it", "Regalos y fechas especiales": "Gifts and special days", "Navidad, San Valentín, Día de la Madre y del Padre": "Christmas, Valentine's Day, Mother's Day and Father's Day",
  "Invitaciones": "Invitations", "Boda, bautizo o cumpleaños, con tu mensaje en voz alta": "Wedding, baptism or birthday, with your message read aloud",
  "Llega en trineo y les lee la carta a tus hijos": "Santa arrives on his sleigh and reads the letter to your kids",
  "¿Puedo grabar mi propia voz?": "Can I record my own voice?", "Por ahora no. Escribes el mensaje y lo lee una de las 8 voces.": "Not yet. You write the message and one of the 8 voices reads it.",
  "¿Puedo cambiar el mensaje después?": "Can I change the message later?", "Sí. Lo cambias en tu cuenta, la voz lo vuelve a leer y el QR impreso sigue siendo el mismo.": "Yes. Change it in your account, the voice reads it again and the printed QR code stays the same.",
  "Crea un código QR que abre la página de tu negocio: fotos, botón para llamar, WhatsApp, redes, horario y ubicación. Lo editas cuando quieras. Prueba gratis de 3 días.": "Create a QR code that opens your business page: photos, one-tap calling, WhatsApp, social media, hours and location. Edit it anytime. Free 3-day trial.",
  "Fotos, redes sociales, contacto y ubicación en un solo QR que puedes editar siempre. Prueba gratis 3 días.": "Photos, social media, contact and location in a single QR code you can always edit. Free 3-day trial.",
  /* Cobrar */
  "Código QR para cobrar y recibir propinas — CheapQR": "Payment QR Code for Small Business: cards and tips — CheapQR",
  "Pon un código QR en tu negocio: tus clientes escanean, pagan con tarjeta y dejan propina desde el celular. Sin comisión de CheapQR. Pruébalo 3 días gratis.": "Put a QR code in your business: customers scan, pay by card and leave a tip from their phone. No CheapQR commission. Try it free for 3 days.",
  "Para qué negocios sirve": "Which businesses it's for",
  "Restaurantes y loncheras": "Restaurants and food trucks", "Tu cliente escribe el monto y el número de mesa, y paga sin esperar la cuenta": "Your customer enters the amount and table number, and pays without waiting for the check",
  "Barberías y salones": "Barbershops and salons", "Pones cada corte o servicio con su precio y el cliente solo elige": "List each cut or service with its price and the customer just picks one",
  "Contratistas y jardineros": "Contractors and landscapers", "Cobras al terminar el trabajo; el cliente anota el número de factura": "Get paid when the job is done; the customer notes the invoice number",
  "Músicos y artistas": "Musicians and performers", "Con «Solo propina» te dejan dinero sin tener que comprar nada": "With “Tip only”, people can leave you money without buying anything",
  "¿Cuánto cuesta un QR para cobrar?": "How much does a payment QR code cost?",
  "Cuesta $9 al mes, $20 cada 3 meses o $60 al año, con 3 días de prueba gratis. También va incluido en el Business Plan. CheapQR no cobra comisión por venta; Stripe descuenta la suya de cada pago.": COSTO + " CheapQR takes no commission on sales; Stripe deducts its own fee from each payment.",
  "Ver los planes": "See the plans",
  "¿Mi cliente tiene que instalar algo?": "Does my customer have to install anything?",
  "No. Escanea el QR con la cámara de su celular, se abre la página de pago y paga con tarjeta.": "No. They scan the QR code with their phone camera, the payment page opens and they pay by card.",
  "¿Qué necesito para empezar?": "What do I need to get started?",
  "Una cuenta de Stripe, que es la que recibe el dinero y lo envía a tu banco. La conectas desde CheapQR y Stripe te pide tus datos una sola vez.": "A Stripe account, which receives the money and sends it to your bank. You connect it from CheapQR, and Stripe asks for your details just once.",
  "¿Puedo poner precios fijos?": "Can I set fixed prices?",
  "Sí. Puedes añadir hasta 10 productos o servicios con su precio, o dejar que tu cliente escriba el monto.": "Yes. You can add up to 10 products or services with their prices, or let your customer enter the amount.",
  "¿Cómo funcionan las propinas?": "How do tips work?",
  "Tú eliges los porcentajes que se sugieren. Tu cliente puede tocar uno, escribir otra cantidad o no dejar propina.": "You choose the suggested percentages. Your customer can tap one, enter another amount or leave no tip.",
  "¿Dónde veo lo que me pagaron?": "Where do I see what I've been paid?",
  "En tu cuenta de CheapQR tienes la lista de pagos y propinas. Las devoluciones se hacen desde tu cuenta de Stripe.": "Your CheapQR account has the list of payments and tips. Refunds are made from your Stripe account.",
  /* Reseñas */
  "Código QR para reseñas de Google — CheapQR": "Google Review QR Code for Your Business — CheapQR",
  "Crea un código QR que lleva a tus clientes directo a dejarte una reseña en Google. Ponlo en el mostrador, la factura o tu troca. Pruébalo 3 días gratis.": "Create a QR code that takes customers straight to your Google review page. Put it on the counter, the invoice or your truck. Try it free for 3 days.",
  "Dónde ponerlo": "Where to put it",
  "En el mostrador o la caja": "On the counter or register", "Lo ven justo cuando terminan de pagar": "They see it right when they finish paying",
  "En la factura o el recibo": "On the invoice or receipt", "Para los clientes que atiendes en su casa": "For customers you serve at their home",
  "En tu troca o tu van": "On your truck or van", "Quien te ve trabajar puede leer lo que dicen de ti": "People who see you working can read what others say about you",
  "En tu tarjeta": "On your business card", "La persona la guarda y te deja la reseña después": "They keep it and leave you a review later",
  "¿Cómo consigo el enlace de mis reseñas de Google?": "How do I get my Google review link?",
  "Busca tu negocio en Google con tu cuenta, toca «Pedir reseñas» y copia el enlace. Después lo pegas en CheapQR.": "Search for your business on Google while signed in, tap “Ask for reviews” and copy the link. Then paste it into CheapQR.",
  "Cuesta $9 al mes, $20 cada 3 meses o $60 al año, con 3 días de prueba gratis. También va incluido en el Business Plan.": COSTO,
  "¿Puedo cambiar el enlace después de imprimir el QR?": "Can I change the link after printing the QR code?",
  "Sí. Lo cambias desde tu cuenta y el mismo QR impreso abre el enlace nuevo.": "Yes. You change it from your account and the same printed QR code opens the new link.",
  "¿Sirve para otros enlaces?": "Does it work with other links?",
  "Sí. También puede abrir tu menú, tu página web o cualquier otro enlace.": "Yes. It can also open your menu, your website or any other link.",
  "¿Puedo dar un descuento a cambio de una reseña?": "Can I offer a discount in exchange for a review?",
  "No. Google no permite ofrecer regalos ni descuentos a cambio de reseñas. Pide una opinión sincera a todos tus clientes.": "No. Google doesn't allow gifts or discounts in exchange for reviews. Ask all your customers for their honest opinion.",
  /* Fiestas */
  "Invitaciones con código QR para bodas, bautizos y cumpleaños — CheapQR": "Wedding QR Code Invitation with RSVP, plus Birthdays — CheapQR",
  "Crea una invitación con código QR para tu boda, bautizo o cumpleaños: fecha, lugar, mapa, música y confirmación de asistencia. Ármala gratis.": "Create a QR code invitation for your wedding, baptism or birthday: date, place, map, music and RSVP. Build it for free.",
  "Cómo se hace": "How to make one",
  "1. Eliges la fiesta": "1. Pick the party", "Boda, bautizo o cumpleaños, cada una con su diseño": "Wedding, baptism or birthday, each with its own design",
  "2. Pones los datos": "2. Add the details", "Fecha, hora, lugar, foto, música y tu mensaje": "Date, time, place, photo, music and your message",
  "3. Compartes el QR": "3. Share the QR code", "Lo imprimes en la tarjeta o lo mandas por WhatsApp": "Print it on the card or send it by text or WhatsApp",
  "4. Ves quién va": "4. See who's coming", "Cada respuesta llega a tu lista de invitados": "Every reply goes to your guest list",
  "¿Cuánto cuesta una invitación con QR?": "How much does a QR code invitation cost?",
  "Armarla es gratis. Para encenderla cuesta $9 al mes, $20 cada 3 meses o $60 al año, y se paga ese mismo día, sin prueba gratis. Puedes cancelar cuando quieras.": "Building it is free. " + PAGO,
  "¿Mis invitados tienen que instalar algo?": "Do my guests have to install anything?",
  "No. Escanean el QR con la cámara o abren el enlace que les mandes.": "No. They scan the QR code with their camera or open the link you send them.",
  "¿Cómo confirman si van?": "How do they RSVP?",
  "Escriben su nombre y cuántas personas van. Tú ves la lista completa en tu cuenta.": "They enter their name and how many people are coming. You see the full list in your account.",
  "¿Y si cambia la hora o el lugar?": "What if the time or place changes?",
  "Lo corriges en tu cuenta y el mismo QR muestra los datos nuevos. No tienes que imprimir otra invitación.": "You update it in your account and the same QR code shows the new details. You don't have to print another invitation.",
  "¿Cuánto tiempo funciona?": "How long does it work?",
  "Mientras tu plan esté activo. Si cancelas, funciona hasta el final del periodo que ya pagaste.": "As long as your plan is active. If you cancel, it works until the end of the period you already paid for.",
  /* Festivos */
  "Código QR para Navidad, San Valentín y fechas especiales — CheapQR": "QR Codes for Christmas, Valentine's Day and Holidays — CheapQR",
  "Crea un código QR que se abre como un regalo: tu mensaje con música, fotos y animación para Navidad, San Valentín, el Día de la Madre y más. Ármalo gratis.": "Create a QR code that opens like a gift: your message with music, photos and animation for Christmas, Valentine's Day, Mother's Day and more. Build it for free.",
  "Una idea para cada fecha": "An idea for every holiday",
  "Cae nieve, se abre el regalo y aparece tu mensaje": "Snow falls, the gift opens and your message appears", "Llega en trineo con una carta para tus hijos": "He arrives on his sleigh with a letter for your kids",
  "Cuenta atrás, fuegos artificiales y tu brindis": "A countdown, fireworks and your toast", "Un sobre que se abre con tu carta de amor": "An envelope that opens with your love letter",
  "Un ramo que florece en la pantalla": "A bouquet that blooms on the screen", "Un álbum de recuerdos con tus palabras": "An album of memories with your words",
  "Armarlo es gratis. Para encenderlo cuesta $9 al mes, $20 cada 3 meses o $60 al año, y se paga ese mismo día, sin prueba gratis. Puedes cancelar cuando quieras.": "Building it is free. " + PAGO,
  "¿Dónde pongo el QR?": "Where do I put the QR code?",
  "Pégalo en la caja del regalo, en una tarjeta o en un ramo de flores. También puedes mandarlo por WhatsApp.": "Stick it on the gift box, a card or a bouquet of flowers. You can also send it by text or WhatsApp.",
  "¿Puedo poner fotos y música?": "Can I add photos and music?", "Sí. Eliges la canción y añades hasta 5 fotos.": "Yes. You choose the song and add up to 5 photos.",
  "¿Quien lo recibe tiene que instalar algo?": "Does the person who gets it have to install anything?", "No. Lo escanea con la cámara de su celular y se abre.": "No. They scan it with their phone camera and it opens.",
  "¿Sirve para un negocio?": "Can a business use it?", "Sí. Puedes usarlo para dar las gracias a tus clientes en Navidad o en Año Nuevo.": "Yes. You can use it to thank your customers at Christmas or New Year.",
  /* Tutoriales */
  "Tutoriales — CheapQR": "How to Install Your QR Code: Video Tutorials — CheapQR"
};
const EN = Object.assign(new Function("return " + leer("js/i18n.js").match(/var EN = (\{[\s\S]*?\n  \});/)[1])(), TEXTOS);
const IGUAL = /^(CheapQR|Normal|Business Plan|WhatsApp|English|© 2026 CheapQR|customservice@cheapqr\.online|[\d$.,×+→←·\s]+|\/)$/;
const faltan = [];
const texto = (s) => s.replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const html = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function traducir(t, donde) {
  const k = texto(t).replace(/\s+/g, " ").trim();
  if (!k || IGUAL.test(k)) return t;
  let r = Object.hasOwn(EN, k) ? EN[k] : null;
  const a = k.match(/^Ahorras (\d+)%$/), b = k.match(/^o (\$\d+) cada 3 meses$/);
  if (a) r = `Save ${a[1]}%`; if (b) r = `or ${b[1]} every 3 months`;
  if (r === null) { if (!/^[^A-Za-zÀ-ÿ]*$/.test(k)) faltan.push(donde + ": " + k); return t; }
  return t.match(/^\s*/)[0] + html(r) + t.match(/\s*$/)[0];
}
/* La portada en inglés es la raíz del sitio; la española, es.html. */
const raiz = (f) => f === "index.html" ? "" : f;
function enlace(h) { const [f, r] = h.split(/(?=[#?])/); return GEMELAS[f] ? (raiz(GEMELAS[f]) || "./") + (r ?? "") : h; }

function inglesa(es) {
  const en = GEMELAS[es]; let salta = 0, pila = [];
  const trozos = leer(es).match(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>|<[^>]+>|[^<]+/g), sale = [];
  for (let z of trozos) {
    if (/^<(!--|style|!doctype)/i.test(z)) { sale.push(z); continue; }
    if (/^<script/.test(z)) { if (/ld\+json/.test(z)) z = z.replace(/("description": ")([^"]*)"/g, (_, p, d) => p + traducir(d, es) + '"'); sale.push(z); continue; }
    if (z[0] !== "<") { sale.push(salta ? z : traducir(z, es)); continue; }
    const cierra = z[1] === "/", nombre = z.match(/^<\/?([a-z0-9]+)/i)[1].toLowerCase(), vacia = /^(meta|link|img|br|input|source|path|rect|circle|hr)$/.test(nombre) || /\/>$/.test(z);
    if (!cierra && !vacia) { const s = / data-no-tr/.test(z); pila.push([nombre, s]); if (s) salta++; }
    if (cierra) { const p = pila.pop(); if (p[0] !== nombre) throw new Error(`${es}: etiquetas mal cerradas en ${z}`); if (p[1]) salta--; }
    if (nombre === "html" && !cierra) z = '<html lang="en" data-idioma="en">';
    if (nombre === "link" && /canonical/.test(z)) z = z.replace(/href="[^"]*"/, `href="${WEB}${raiz(en)}"`);
    if (nombre === "meta" && /og:url/.test(z)) z = z.replace(/content="[^"]*"/, `content="${WEB}${raiz(en)}"`);
    else if (nombre === "meta" && /(name="description"|og:title|og:description)/.test(z)) z = z.replace(/content="([^"]*)"/, (_, c) => `content="${traducir(c, es).replace(/"/g, "&quot;")}"`);
    if (!salta) z = z.replace(/ (placeholder|title|aria-label|alt)="([^"]+)"/g, (_, a, v) => ` ${a}="${traducir(v, es).replace(/"/g, "&quot;")}"`);
    if (nombre === "a" && !cierra) z = /hreflang="en"/.test(z) ? `<a href="${es}" hreflang="es" lang="es" data-no-tr>` : z.replace(/href="([^"]*)"/, (_, h) => `href="${enlace(h)}"`);
    sale.push(z);
  }
  return sale.join("").replace(/(hreflang="es" lang="es" data-no-tr>)English/, "$1Español").replace("<head>", `<head>\n<!-- No editar aquí: se crea desde ${es} con herramientas/ingles.mjs -->`);
}
function mapa() {
  const hoy = process.argv.find((a) => /^\d{4}-\d\d-\d\d$/.test(a)) || new Date().toLocaleDateString("sv"), fila = (f, alt) => `  <url><loc>${WEB}${f === "index.html" ? "" : f}</loc><lastmod>${hoy}</lastmod>${alt}</url>`;
  const u = (f) => WEB + (f === "index.html" ? "" : f);
  const pares = Object.entries(GEMELAS).flatMap(([es, en]) => {
    const alt = [["es", es], ["en", en], ["x-default", en]].map(([l, f]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${u(f)}"/>`).join("");
    return [fila(es, alt), fila(en, alt)];
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pares.concat(SUELTAS.map((f) => fila(f, ""))).join("\n")}\n</urlset>\n`;
}
const salida = Object.fromEntries(Object.entries(GEMELAS).map(([es, en]) => [en, inglesa(es).replace(/(img\/(?:menu|bodas)\/[a-z]+)-es\.webp/g, "$1-en.webp")]));
if (faltan.length) { console.error("Faltan traducciones:\n" + [...new Set(faltan)].join("\n")); process.exit(1); }
if (process.argv.includes("--revisar")) {
  const viejas = Object.keys(salida).filter((f) => !fs.existsSync(new URL(f, RAIZ)) || leer(f) !== salida[f]);
  console.log(viejas.length ? "Hay que volver a crear: " + viejas.join(", ") : "Las páginas en inglés están al día."); process.exit(viejas.length ? 1 : 0);
}
salida["sitemap.xml"] = mapa();
for (const [f, t] of Object.entries(salida)) fs.writeFileSync(new URL(f, RAIZ), t.replace(/\n/g, "\r\n"));
console.log("Creadas: " + Object.keys(salida).join(", "));
