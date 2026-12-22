/* CheapQR — idioma de la web (Español / English).
 * La web está escrita en español; si el visitante elige inglés, este archivo cambia
 * cada texto por su traducción (también los que aparecen después, como avisos).
 * Para añadir o corregir una traducción: edita la lista EN de abajo. */
(function () {
  "use strict";
  var CLAVE = "cheapqr-lang";

  function idiomaInicial() {
    try {
      var g = localStorage.getItem(CLAVE);
      if (g === "es" || g === "en") return g;
    } catch (e) {}
    // Público de EE. UU.: inglés salvo que el navegador esté en español.
    return /^es\b/i.test(navigator.language || "") ? "es" : "en";
  }
  var LANG = idiomaInicial();
  window.CheapQR = window.CheapQR || {};
  window.CheapQR.lang = LANG;
  document.documentElement.lang = LANG;

  /* ------------------------------------------------------------------ */
  var EN = {
    /* Tutoriales */
    "Tutoriales": "Tutorials", "Tutoriales — CheapQR": "Tutorials — CheapQR",
    "Tutoriales: cómo instalar tu QR": "Tutorials: how to install your QR code",
    "Estos videos ayudan a los emprendedores a instalar su QR en su negocio: en la troca, el local o una tarjeta. Uno está en español y el otro en inglés.": "These videos help entrepreneurs install their QR code at their business: on their truck, their shop or a card. One is in Spanish and the other in English.",
    "En español": "In Spanish",
    "Cómo instalar tu QR en tu troca o tu negocio": "How to install your QR code on your truck or business (Spanish)",
    "Videos tutoriales de CheapQR: cómo instalar tu QR en tu troca o tu negocio, en español y en inglés.": "CheapQR video tutorials: how to install your QR code on your truck or business, in Spanish and English.",
    "¿Tienes dudas? Escríbenos a": "Questions? Write to us at",
    /* Festivos, Fiestas e invitados */
    "Negocios": "Business",
    "Festivos": "Holidays",
    "Fiestas": "Parties",
    "Secciones": "Sections",
    "Negocio": "Business",
    "Festivo": "Holiday",
    "Fiesta": "Party",
    "QR para Navidad y fechas especiales — CheapQR": "QR codes for Christmas and special days — CheapQR",
    "Regala un mensaje que se abre al escanear: un regalo con nieve, una carta de Papá Noel, un ramo o un álbum, con música y tus palabras.": "Give a message that opens when scanned: a gift in the snow, a letter from Santa, a bouquet or an album, with music and your own words.",
    "Regala un mensaje que se abre al escanear": "Give a message that opens when they scan",
    "Elige una presentación y una canción, escribe tu mensaje y pon el QR en el regalo, la tarjeta o el árbol.": "Pick a scene and a song, write your message and put the QR code on the gift, the card or the tree.",
    "Crear mi QR festivo": "Create my holiday QR code",
    "Ver desde el principio": "Watch from the start",
    "Qué puedes hacer con tu QR festivo": "What you can do with your holiday QR code",
    "Añadir fotos": "Add photos",
    "Se ven junto a tu mensaje": "They appear next to your message",
    "Cambiar el mensaje": "Change the message",
    "El mismo QR impreso muestra lo nuevo": "The same printed QR code shows the new one",
    "Imprimirlo o enviarlo": "Print it or send it",
    "En PNG para WhatsApp o SVG para imprenta": "PNG for WhatsApp or SVG for print shops",
    "Saber si lo abrieron": "Know if they opened it",
    "Ves cuántas veces se escaneó": "See how many times it was scanned",
    "Invitaciones con QR para bodas, bautizos y cumpleaños — CheapQR": "QR invitations for weddings, baptisms and birthdays — CheapQR",
    "Crea una invitación que se abre al escanear un QR: fecha, lugar, cómo llegar, música y confirmación de asistencia.": "Create an invitation that opens from a QR code: date, place, directions, music and RSVP.",
    "Tu invitación completa en un QR": "Your whole invitation in one QR code",
    "Elige una plantilla y rellena los datos. Tus invitados escanean, ven la fecha y el lugar, y confirman si van.": "Pick a template and fill in the details. Your guests scan it, see the date and place, and tell you if they're coming.",
    "Crear mi invitación": "Create my invitation",
    "Qué más puede llevar tu invitación": "What else your invitation can include",
    "Lista de invitados": "Guest list",
    "Quién va y cuántas personas son": "Who's coming and how many people",
    "Programa": "Schedule",
    "Ceremonia, comida, baile y sus horas": "Ceremony, dinner, dancing and their times",
    "Fotos": "Photos",
    "De la pareja, el bebé o el festejado": "Of the couple, the baby or the birthday person",
    "Mesa de regalos": "Gift registry",
    "Un enlace a tu lista": "A link to your list",
    "Presentación": "Scene",
    "Música": "Music",
    "Tu mensaje": "Your message",
    "Para": "To",
    "De parte de": "From",
    "Mensaje": "Message",
    "Escribe lo que quieres decirle…": "Write what you want to say…",
    "Ej.: Mi familia": "E.g. My family",
    "Ej.: Andrés": "E.g. Andrew",
    "Regalo": "Gift",
    "Cae nieve y se abre la caja": "Snow falls and the box opens",
    "Carta de Papá Noel": "Letter from Santa",
    "Llega en trineo con tu carta": "He arrives by sleigh with your letter",
    "Año Nuevo": "New Year",
    "Cuenta atrás y fuegos artificiales": "Countdown and fireworks",
    "San Valentín": "Valentine's Day",
    "Un sobre que se abre con tu carta": "An envelope that opens with your letter",
    "Día de la Madre": "Mother's Day",
    "Un ramo que florece": "A bouquet that blooms",
    "Día del Padre": "Father's Day",
    "Un álbum de recuerdos": "An album of memories",
    "Noche de paz": "Silent Night",
    "Canon de Pachelbel": "Pachelbel's Canon",
    "Marcha nupcial": "Bridal Chorus",
    "Jesús, alegría de los hombres": "Jesu, Joy of Man's Desiring",
    "Canción de cuna de Brahms": "Brahms' Lullaby",
    "Himno a la alegría": "Ode to Joy",
    "Cumpleaños feliz": "Happy Birthday",
    "Es un buen compañero": "For He's a Jolly Good Fellow",
    "Para Elisa": "Für Elise",
    "Sin música": "No music",
    "Tócala para escucharla. Tócala otra vez para pararla.": "Tap to listen. Tap again to stop.",
    "Tipo de fiesta": "Type of party",
    "Boda": "Wedding",
    "Bautizo": "Baptism",
    "Cumpleaños": "Birthday",
    "Datos de la fiesta": "Party details",
    "Nombre": "Name",
    "Edad que cumple": "Age they're turning",
    "Nombres de la pareja": "Couple's names",
    "Nombre del bebé": "Baby's name",
    "Ej.: Diego": "E.g. Diego",
    "Ej.: Lucía y Mateo": "E.g. Lucy & Matthew",
    "Ej.: Emma Sofía": "E.g. Emma Sophia",
    "Hora": "Time",
    "Nombre del lugar": "Venue name",
    "Ej.: Jardín Los Olivos": "E.g. The Olive Grove",
    "El botón «Cómo llegar» abre esta dirección en Google Maps.": "The “Get directions” button opens this address in Google Maps.",
    "Mensaje para tus invitados": "Message for your guests",
    "Ej.: Nos encantará celebrar este día contigo.": "E.g. We'd love to celebrate this day with you.",
    "Confirmar asistencia": "RSVP",
    "Pedir a mis invitados que confirmen": "Ask my guests to RSVP",
    "Cada invitado escribe su nombre y cuántas personas van. La lista te llega a tu cuenta, en «Invitados».": "Each guest enters their name and how many people are coming. The list goes to your account, under “Guests”.",
    "Qué pasa a esa hora": "What happens at that time",
    "Ej.: Ceremonia": "E.g. Ceremony",
    "+ Añadir al programa": "+ Add to the schedule",
    "Regalos": "Gifts",
    "Enlace a tu mesa de regalos": "Link to your gift registry",
    "Idioma de la presentación": "Language of the presentation",
    "¿Qué QR quieres crear?": "What kind of QR code do you want?",
    "Tu página con fotos, redes y contacto": "Your page with photos, social links and contact info",
    "Un mensaje con música que se abre al escanear": "A message with music that opens when scanned",
    "Una invitación con lista de invitados": "An invitation with a guest list",
    "Crea, edita y descarga los QR de tus negocios, festivos y fiestas.": "Create, edit and download the QR codes for your business, holidays and parties.",
    "Invitados": "Guests",
    "Ver lista de invitados": "See guest list",
    "Lista de invitados — CheapQR": "Guest list — CheapQR",
    "Editar invitación": "Edit invitation",
    "Descargar lista": "Download list",
    "personas van": "people coming",
    "dijeron que sí": "said yes",
    "dijeron que no": "said no",
    "Todavía no ha respondido nadie": "No one has replied yet",
    "Cuando un invitado confirme desde tu QR, aparecerá aquí.": "When a guest replies from your QR code, they'll show up here.",
    "Respuesta": "Reply",
    "Personas": "People",
    "Sí va": "Coming",
    "No va": "Not coming",
    "¿Quitar de la lista?": "Remove from the list?",
    "Sí, quitar": "Yes, remove",
    "Antes de activarlo, escribe el nombre.": "Before turning it on, enter the name.",
    "Sin prueba gratis: $9 al mes por cada QR. Lo armas gratis y pagas para encenderlo, descargarlo y enviarlo. Cancela cuando quieras; a los 3 meses del último pago se borran sus datos.": "No free trial: $9 a month per QR code. Build it for free, then pay to turn it on, download it and send it. Cancel anytime; its data is deleted 3 months after the last payment.",
    "Sí. Cada QR de Festivos o Fiestas cuesta $9 al mes, no tiene prueba gratis y no gasta los QR de tu plan. Lo armas gratis y pagas para encenderlo, descargarlo y enviarlo. Si dejas de pagar, se apaga, y a los 3 meses del último pago se borran sus datos.": "Yes. Each Holiday or Party QR code costs $9 a month, has no free trial and doesn't use up your plan's QR codes. Build it for free, then pay to turn it on, download it and send it. If you stop paying it turns off, and its data is deleted 3 months after the last payment.",
    "QR de Festivos y Fiestas: $9 USD al mes por cada QR, sin prueba gratis. Se pagan aparte y no forman parte de los planes Normal ni Plus.": "Holiday and Party QR codes: $9 USD a month per QR code, with no free trial. They are paid separately and are not part of the Normal or Plus plans.",
    "En los QR de Festivos y Fiestas, si dejas de pagar, el QR se apaga y a los 3 meses de tu último pago eliminamos sus datos de forma definitiva: la página, las fotos, la lista de invitados y los escaneos.": "For Holiday and Party QR codes, if you stop paying, the QR code turns off and 3 months after your last payment we permanently delete its data: the page, photos, guest list and scans.",
    "Los QR de Festivos y Fiestas no usan estos planes: cuestan $9 al mes cada uno.": "Holiday and Party QR codes don't use these plans: they cost $9 a month each.",
    "También puedes añadir hasta 12 fotos: las subes en el siguiente paso.": "You can also add up to 12 photos: you upload them in the next step.",
    "Traducir mi texto": "Translate my text",
    "Tu texto está en español. Tradúcelo o escríbelo en inglés para que todo se vea en ese idioma.": "Your text is in Spanish. Translate it or write it in English so everything shows in that language.",
    "Tu texto está en inglés. Tradúcelo o escríbelo en español para que todo se vea en ese idioma.": "Your text is in English. Translate it or write it in Spanish so everything shows in that language.",
    "Traduciendo…": "Translating…",
    "Este navegador no puede traducir todo tu texto. Revísalo y escríbelo en inglés.": "This browser can't translate all of your text. Check it and write it in English.",
    "Este navegador no puede traducir todo tu texto. Revísalo y escríbelo en español.": "This browser can't translate all of your text. Check it and write it in Spanish.",
    "Traducción automática: revísala antes de enviar tu QR.": "Automatic translation: check it before you send your QR code.",
    "Dibujo en el centro": "Picture in the center",
    "Árbol de Navidad": "Christmas tree",
    "Cara de Santa": "Santa's face",
    "Copo de nieve": "Snowflake",
    "Campana": "Bell",
    "Estrella": "Star",
    "Corazón": "Heart",
    "Flor": "Flower",
    "Anillos": "Rings",
    "Pastel": "Cake",
    "Globo": "Balloon",
    "Gota de agua": "Water drop",
    "Al mundo paz": "Joy to the World",
    "Oh, árbol de Navidad": "O Christmas Tree",
    "Cuando los santos marchan": "When the Saints Go Marching In",
    "Sublime gracia": "Amazing Grace",
    "Estrellita, ¿dónde estás?": "Twinkle, Twinkle, Little Star",
    "Minueto en sol": "Minuet in G",
    "Ninguno": "None",
    "Copas de brindis": "Champagne glasses",
    "Fuegos artificiales": "Fireworks",
    "Reloj de medianoche": "Midnight clock",
    "Corbata": "Tie",
    "Trofeo": "Trophy",
    "Paloma": "Dove",
    "Cruz": "Cross",
    "Enviar por WhatsApp": "Send on WhatsApp",
    "Mensaje u otra app": "Message or other app",
    "Copiar enlace": "Copy link",
    "Envíalo por mensaje": "Send it in a message",
    "Llega como la imagen de un QR. La tocan y se abre, sin escanear.": "It arrives as a picture of a QR code. They tap it and it opens, no scanning.",
    "Descargar imagen con link": "Download image with link",
    "Cómo funciona la imagen con link": "How the image with link works",
    "La imagen que se toca:": "The image people tap:",
    "usa «Enviar por WhatsApp» o pega el link en un mensaje. Aparece la imagen de un QR y, al tocarla, se abre tu página.": "use “Send on WhatsApp” or paste the link in a message. A picture of a QR code appears, and tapping it opens your page.",
    "La imagen descargada:": "The downloaded image:",
    "se puede imprimir y escanear. Una foto sola no se puede tocar, por eso copiamos también el link: pégalo en el mismo mensaje.": "you can print it and scan it. A photo on its own can't be tapped, so we also copy the link: paste it in the same message.",
    "Imagen descargada y link copiado. Envíalos juntos en el mensaje.": "Image downloaded and link copied. Send them together in the message.",
    "Imagen descargada. Copia también el link y envíalos juntos.": "Image downloaded. Copy the link too and send them together.",
    "Primero paga este QR para encenderlo.": "Pay for this QR code first to turn it on.",
    "Este QR no se puede cambiar de tipo. Crea uno nuevo.": "This QR code can't change type. Create a new one.",
    "No pudimos cancelar el pago de este QR. Inténtalo de nuevo en un momento.": "We couldn't cancel this QR code's payment. Try again in a moment.",
    "Facturas y tarjeta": "Invoices and card",
    "Cancelar pago": "Cancel payment",
    "Este QR está pagado. Enciéndelo cuando quieras.": "This QR code is paid for. Turn it on whenever you want.",
    "No pudimos cobrar la renovación. Actualiza tu tarjeta y el mismo QR volverá a funcionar.": "We couldn't charge the renewal. Update your card and the same QR code will work again.",
    "Actualizar mi tarjeta": "Update my card",
    "El pago de este QR terminó. Vuelve a pagar y funcionará el mismo QR impreso.": "This QR code's payment ended. Pay again and the same printed QR code will work.",
    "Ahora solo tú puedes ver tu página. Al pagar, tu QR se enciende y puedes descargarlo y enviarlo.": "Only you can see your page right now. Once you pay, your QR code turns on and you can download and send it.",
    "Pagar $9 y activar": "Pay $9 and activate",
    "$9 al mes por este QR. Se renueva cada mes y puedes cancelar cuando quieras. A los 3 meses del último pago se borran sus datos.": "$9 a month for this QR code. It renews every month and you can cancel anytime. Its data is deleted 3 months after the last payment.",
    "Primero enciende tu QR para descargarlo.": "Turn on your QR code first to download it.",
    "Primero paga tu QR para descargarlo y enviarlo.": "Pay for your QR code first to download and send it.",
    "¡Pago recibido! Encendiendo tu QR…": "Payment received! Turning on your QR code…",
    "Ábrelo en el editor para encenderlo.": "Open it in the editor to turn it on.",
    "Ábrelo en el editor para pagarlo y encenderlo.": "Open it in the editor to pay for it and turn it on.",
    "¿Los QR de Festivos y Fiestas se pagan aparte?": "Do Holiday and Party QR codes cost extra?",
    "Invitados a fiestas:": "Party guests:",
    "si un invitado confirma su asistencia, guardamos el nombre que escribe, cuántas personas van y su respuesta. Solo los ve quien creó la invitación, que puede borrarlos. Al eliminar el QR se borra toda la lista.": "when a guest replies to an invitation, we store the name they enter, how many people are coming and their answer. Only the person who created the invitation can see them, and they can delete them. Deleting the QR code deletes the whole list.",
    /* Comunes */
    "Entrar": "Log in", "Crear cuenta": "Sign up", "Salir": "Log out", "Mis QR": "My QR codes", "← Mis QR": "← My QR codes",
    "Ir a mi panel": "Go to my dashboard", "Cargando…": "Loading…", "Cancelar": "Cancel", "Quitar": "Remove",
    "Términos": "Terms", "Privacidad": "Privacy", "Reembolsos": "Refunds", "© 2026 CheapQR": "© 2026 CheapQR",
    "⚠️ MODO DEMO — los pagos son simulados, no se cobra nada": "⚠️ DEMO MODE — payments are simulated, nothing is charged",
    "MODO DEMO": "DEMO MODE", "— los pagos son simulados, no se cobra nada.": "— payments are simulated, nothing is charged.",

    /* Entrar / crear cuenta */
    "Entrar — CheapQR": "Log in — CheapQR", "Bienvenido de nuevo": "Welcome back",
    "Entra para ver y editar tus QR.": "Log in to see and edit your QR codes.",
    "Crea tu cuenta gratis": "Create your free account",
    "Lo que preparaste está guardado. Crea tu cuenta para terminarlo.": "What you prepared is saved. Create your account to finish it.",
    "Arma la página de tu negocio y actívala cuando esté lista.": "Build your business page and activate it when it's ready.",
    "Tu nombre": "Your name", "(opcional)": "(optional)", "Correo": "Email", "Contraseña": "Password",
    "Mínimo 8 caracteres.": "At least 8 characters.",
    "Al crear tu cuenta aceptas los": "By creating your account you agree to the", "términos": "terms", "y la": "and the",
    "política de privacidad": "privacy policy",

    /* Errores y avisos */
    "El correo o la contraseña no coinciden.": "The email or password is incorrect.",
    "Primero confirma tu correo: te enviamos un enlace al registrarte.": "Please confirm your email first: we sent you a link when you signed up.",
    "Ya hay una cuenta con ese correo. Prueba a entrar.": "There's already an account with that email. Try logging in.",
    "La contraseña debe tener al menos 8 caracteres.": "Your password must be at least 8 characters.",
    "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.": "Too many attempts. Wait a few minutes and try again.",
    "Escribe un correo válido.": "Enter a valid email.",
    "Has llegado al máximo de 50 QR por cuenta.": "You've reached the limit of 50 QR codes per account.",
    "Este QR ya está activo. No hace falta pagar otra vez.": "This QR code is already active. No need to pay again.",
    "Antes de activarlo, ponle al menos el nombre del negocio.": "Before activating it, add at least your business name.",
    "Antes de activarlo, escribe el nombre de tu negocio.": "Before activating it, enter your business name.",
    "No encontramos ese QR en tu cuenta.": "We couldn't find that QR code in your account.",
    "Tu sesión ha caducado. Vuelve a entrar.": "Your session expired. Please log in again.",
    "La foto pesa demasiado. Máximo 5 MB.": "That photo is too large. 5 MB max.",
    "Ese archivo no es una imagen válida. Usa JPG, PNG o WEBP.": "That file isn't a valid image. Use JPG, PNG or WEBP.",
    "No hay conexión. Revisa tu internet e inténtalo de nuevo.": "No connection. Check your internet and try again.",
    "Algo salió mal. Inténtalo de nuevo en un momento.": "Something went wrong. Please try again in a moment.",
    "La galería admite hasta 12 fotos. Quita alguna para añadir otra.": "The gallery holds up to 12 photos. Remove one to add another.",
    "Los pagos reales aún no están conectados.": "Real payments aren't connected yet.",
    "Elige una imagen (JPG, PNG o WEBP).": "Choose an image (JPG, PNG or WEBP).",
    "Puedes poner hasta 8 botones.": "You can add up to 8 buttons.",
    "Enlace copiado.": "Link copied.", "QR eliminado.": "QR code deleted.",
    "Cambios sin guardar…": "Unsaved changes…", "Guardando…": "Saving…", "✓ Guardado": "✓ Saved", "No se pudo guardar": "Couldn't save",
    "No se pudo crear la imagen.": "Couldn't create the image.", "Reintentar": "Try again", "Procesando…": "Processing…",

    /* Inicio */
    "CheapQR — Tu negocio entero en un código QR": "CheapQR — QR Code for Your Business Page | Editable, Free Trial",
    "Crea un código QR que abre la página de tu negocio: fotos de tus trabajos, botón para llamarte directo, WhatsApp, redes sociales, horario y ubicación. Lo editas cuando quieras. Prueba gratis 3 días.":
      "Create a QR code that opens your business page: photos of your work, a one-tap call button, WhatsApp, social media, hours and location. Edit it anytime. Free 3-day trial.",
    "Fotos, redes sociales, contacto y ubicación en un solo QR que puedes editar siempre. Prueba gratis 3 días.":
      "Photos, social media, contact info and location in one QR code you can always edit. Free 3-day trial.",
    "Cómo funciona": "How it works", "Precio": "Pricing", "Crear mi QR": "Create my QR",
    "✨ Un QR, toda tu información": "✨ One QR code, all your info",
    "Tu negocio entero en": "Your whole business in", "un código QR": "one QR code",
    "Quien lo escanee verá una página con tus fotos, tus trabajos, tu WhatsApp, tus redes sociales y cómo llegar, y podrá llamarte directo con un solo toque. Y tú la cambias cuando quieras, sin imprimir un QR nuevo.":
      "Anyone who scans it sees a page with your photos, your work, your WhatsApp, your social media and directions, and can call you directly with one tap. And you can change it anytime, without printing a new QR code.",
    "Ver un ejemplo": "See an example", "Pago único de $9": "One-time payment of $9", "Sin mensualidades": "No monthly fees",
    "Editable para siempre": "Editable forever", "Panadería Aurora": "Aurora Bakery",
    "Pan artesanal recién horneado cada mañana": "Artisan bread, freshly baked every morning",
    "Llamar": "Call", "Cómo llegar": "Directions", "SÍGUENOS": "FOLLOW US", "NUESTROS TRABAJOS": "OUR WORK", "CONTACTO": "CONTACT",
    "🕗 Lun a Sáb · 7:00 – 20:00": "🕗 Mon–Sat · 7 AM – 8 PM", "Escanéame": "Scan me",
    "Ejemplo de página de un negocio": "Example of a business page",
    "Listo en 3 pasos": "Ready in 3 steps",
    "No necesitas saber de diseño ni de páginas web. Rellenas lo que quieras mostrar y nosotros hacemos el resto.":
      "You don't need to know anything about design or websites. Fill in what you want to show and we do the rest.",
    "Crea tu cuenta": "Create your account", "Solo con tu correo y una contraseña. Gratis.": "Just your email and a password. Free.",
    "Arma tu página": "Build your page",
    "Sube tu logo y fotos de tus trabajos, añade tu teléfono, WhatsApp, redes, horario y dirección. Ves cómo queda al momento.":
      "Upload your logo and photos of your work, add your phone number, WhatsApp, social media, hours and address. See how it looks instantly.",
    "Activa y descarga": "Activate and download",
    "Pagas $9 una sola vez, descargas tu QR en alta calidad y lo imprimes donde quieras.":
      "Pay $9 just once, download your high-quality QR code and print it wherever you want.",
    "Todo lo que tu cliente necesita, al escanear": "Everything your customer needs, in one scan",
    "Una página bonita, rápida y pensada para el celular.": "A beautiful, fast page designed for phones.",
    "Fotos de tus trabajos": "Photos of your work",
    "Una galería con hasta 12 fotos para mostrar lo que haces: cortes, platos, proyectos, productos.":
      "A gallery with up to 12 photos to show what you do: haircuts, dishes, projects, products.",
    "Todas tus redes": "All your social media",
    "Instagram, Facebook, TikTok, YouTube, X, LinkedIn y más, cada una con su botón.": "Instagram, Facebook, TikTok, YouTube, X, LinkedIn and more, each with its own button.",
    "Contacto en un toque": "One-tap contact",
    "Botones para llamar, escribir por WhatsApp o correo, y guardar tu contacto en el teléfono.":
      "Buttons to call, message on WhatsApp or email, and save your contact to their phone.",
    "Tu dirección y horario, con un botón que abre el mapa directamente.": "Your address and hours, with a button that opens the map directly.",
    "Edítalo cuando quieras": "Edit it anytime",
    "¿Nuevo horario, nuevas fotos, otra red social? Cámbialo y el mismo QR impreso muestra lo nuevo.":
      "New hours, new photos, another social network? Change it and the same printed QR code shows the update.",
    "Sabes cuántos lo escanean": "Know how many people scan it",
    "Mira cuántas personas han visto tu página, hoy y en los últimos días.": "See how many people viewed your page, today and over the last few days.",
    "💈 Barberías": "💈 Barbershops", "🍽️ Restaurantes": "🍽️ Restaurants", "💅 Salones de belleza": "💅 Beauty salons",
    "🔧 Talleres": "🔧 Repair shops", "📸 Fotógrafos": "📸 Photographers", "🏠 Inmobiliarias": "🏠 Real estate",
    "🛍️ Tiendas": "🛍️ Stores", "👷 Contratistas": "👷 Contractors",
    "Un precio, sin sorpresas": "One price, no surprises",
    "Pagas una vez por cada QR y es tuyo. Sin mensualidades ni letra pequeña.": "Pay once for each QR code and it's yours. No monthly fees, no fine print.",
    "PAGO ÚNICO": "ONE-TIME PAYMENT", "USD por QR": "USD per QR code", "Impuestos incluidos": "Taxes included",
    "Página completa de tu negocio": "A complete page for your business",
    "Galería de hasta 12 fotos de tus trabajos": "Gallery of up to 12 photos of your work",
    "Llamada directa, WhatsApp, redes, mapa y horario": "One-tap calling, WhatsApp, social media, map and hours",
    "Cambios ilimitados, para siempre": "Unlimited changes, forever",
    "QR con tus colores y tu logo, en PNG y SVG": "QR code with your colors and logo, in PNG and SVG",
    "Contador de escaneos": "Scan counter",
    "Crear la cuenta y armar tu página es gratis. Solo pagas al activar el QR.": "Creating your account and building your page is free. You only pay when you activate the QR code.",
    "Ver": "See", "política de reembolsos": "refund policy",
    "Preguntas frecuentes": "Frequently asked questions",
    "¿Tengo que pagar cada mes?": "Do I have to pay every month?",
    "No. Pagas $9 una sola vez por cada QR y queda activo. Puedes editar su página todas las veces que quieras sin coste.":
      "No. You pay $9 just once per QR code and it stays active. You can edit its page as many times as you want at no cost.",
    "Si cambio mi información, ¿tengo que imprimir otro QR?": "If I change my info, do I have to print a new QR code?",
    "No. El QR siempre lleva a tu página, y lo que cambies en ella se ve al momento. Imprimes una vez y listo.":
      "No. The QR code always leads to your page, and whatever you change shows up instantly. Print once and you're done.",
    "¿Puedo ver cómo queda antes de pagar?": "Can I see how it looks before paying?",
    "Sí. Creas tu cuenta gratis, armas tu página y la ves en vista previa. Solo pagas cuando te guste y quieras activarla.":
      "Yes. Create your free account, build your page and see it in preview. You only pay when you like it and want to activate it.",
    "¿Puedo tener varios QR?": "Can I have several QR codes?",
    "Sí, por ejemplo uno para cada sucursal o cada negocio. Cada QR cuesta $9.": "Yes, for example one for each location or each business. Each QR code costs $9.",
    "¿Funciona con cualquier celular?": "Does it work with any phone?",
    "Sí. Cualquier teléfono con cámara lee el QR, sin instalar nada. La página está pensada para verse perfecta en el celular.":
      "Yes. Any phone with a camera reads the QR code, no app needed. The page is designed to look perfect on phones.",
    "Haz que tu negocio se vea a un escaneo de distancia": "Put your business one scan away",
    "Crea tu página gratis y actívala cuando esté lista.": "Create your page for free and activate it when it's ready.",
    "Empezar ahora": "Get started",

    /* Panel */
    "Mis QR — CheapQR": "My QR codes — CheapQR", "Crea, edita y descarga los QR de tus negocios.": "Create, edit and download your business QR codes.",
    "+ Crear nuevo QR": "+ Create new QR", "Crea tu primer QR": "Create your first QR code",
    "Arma la página de tu negocio con fotos, redes y contacto. Es gratis hasta que decidas activarla.":
      "Build your business page with photos, social media and contact info. It's free until you decide to activate it.",
    "Crear mi primer QR": "Create my first QR", "QR sin nombre": "Unnamed QR",
    "● Activo": "● Active", "Borrador · sin activar": "Draft · not active", "Borrador": "Draft",
    "escaneos": "scans", "últimos 7 días": "last 7 days", "7 días": "7 days", "hoy": "today",
    "Editar": "Edit", "Continuar": "Continue", "Ver página": "View page", "Vista previa": "Preview", "Eliminar": "Delete",
    "Historial de pagos": "Payment history", "Fecha": "Date", "Concepto": "Item", "Importe": "Amount", "Referencia": "Reference",
    "¿Eliminar este QR?": "Delete this QR code?", "Sí, eliminar": "Yes, delete",

    /* Editor */
    "Editar QR — CheapQR": "Edit QR — CheapQR", "Nuevo QR": "New QR", "Nuevo QR — CheapQR": "New QR — CheapQR", "Abrir página": "Open page",
    "Tu negocio": "Your business", "Lo primero que verá quien escanee tu QR.": "The first thing people see when they scan your QR code.",
    "Logo": "Logo", "Subir logo": "Upload logo", "JPG o PNG": "JPG or PNG", "Foto de portada": "Cover photo",
    "(la imagen de arriba)": "(the image at the top)", "Subir portada": "Upload cover",
    "Una foto horizontal de tu local o tu trabajo": "A horizontal photo of your place or your work",
    "Nombre del negocio *": "Business name *", "Frase corta": "Tagline", "Sobre tu negocio": "About your business",
    "Color de tu página": "Your page color",
    "Idioma de tu página": "Your page language",
    "Los botones y títulos de tu página (Llamar, Síguenos…) se mostrarán en este idioma. Tus propios textos se muestran tal como los escribas.":
      "Your page's buttons and headings (Call, Follow us…) will show in this language. Your own text appears exactly as you write it.",
    "Contacto": "Contact", "Rellena solo lo que quieras mostrar. Los campos vacíos no aparecen.": "Fill in only what you want to show. Empty fields won't appear.",
    "Con el código de país (+1 en EE. UU.).": "Include the country code (+1 in the US).",
    "Teléfono": "Phone", "Página web": "Website", "Dirección": "Address",
    "Enlace de Google Maps": "Google Maps link",
    "Si lo dejas vacío, el botón «Cómo llegar» buscará tu dirección.": "If you leave it empty, the “Directions” button will search for your address.",
    "Horario": "Hours", "Redes sociales": "Social media",
    "Pega el": "Paste the", "enlace directo": "direct link",
    "a tu página (copiado desde la app, con «Compartir perfil» → «Copiar enlace») o solo tu usuario (por ejemplo @minegocio). Al escanear tu QR, cada botón abrirá directamente esa app.":
      "to your page (copied from the app with “Share profile” → “Copy link”) or just your username (for example @mybusiness). When someone scans your QR code, each button opens that app directly.",
    "💬 Tu": "💬 Your",
    "va en la sección 2 «Contacto». ¿Usas otra app que no está aquí (Calendly, Linktree, tu tienda, Google Reseñas…)? Agrégala en la sección 5 «Botones extra».":
      "goes in section 2 “Contact”. Using another app that isn't listed here (Calendly, Linktree, your store, Google Reviews…)? Add it in section 5 “Extra buttons”.",
    "Hasta 12 fotos. Puedes ponerle un título a cada una y cambiar el orden.": "Up to 12 photos. You can give each one a title and change the order.",
    "+ Añadir fotos": "+ Add photos", "Arrástralas aquí o haz clic · máx. 5 MB cada una": "Drag them here or click · 5 MB max each",
    "Botones extra": "Extra buttons", "Enlaces a tu menú, catálogo, reservas, tienda online…": "Links to your menu, catalog, bookings, online store…",
    "+ Añadir botón": "+ Add button", "Quitar botón": "Remove button", "Título (opcional)": "Title (optional)",
    "Mover antes": "Move earlier", "Mover después": "Move later",
    "Estado": "Status", "Tu QR funciona. Los cambios que hagas se ven al momento.": "Your QR code is live. Any changes you make show up instantly.",
    "Ahora solo tú puedes ver tu página. Actívala para que funcione al escanear el QR y para descargarlo.":
      "Right now only you can see your page. Activate it so it works when scanned and so you can download the QR code.",
    "Pago único · cambios ilimitados para siempre": "One-time payment · unlimited changes forever",
    "Copiar enlace de mi página": "Copy my page link",
    "Diseño de tu QR": "Your QR design", "Color": "Color", "Fondo": "Background", "Cuadrado": "Square", "Redondo": "Rounded", "Puntos": "Dots",
    "Poner mi logo en el centro": "Put my logo in the center",
    "⚠️ Poco contraste: algunos celulares podrían no leerlo. Usa un color oscuro sobre fondo claro.":
      "⚠️ Low contrast: some phones might not read it. Use a dark color on a light background.",
    "Descargar PNG": "Download PNG", "Descargar SVG": "Download SVG",
    "PNG para redes y WhatsApp · SVG para imprenta": "PNG for social media and WhatsApp · SVG for printing",
    "Primero sube tu logo en «Tu negocio»": "First upload your logo in “Your business”",
    "Así se verá en el celular": "How it will look on a phone", "Actualizar": "Refresh", "Vista previa de la página": "Page preview",
    "Activar tu QR": "Activate your QR code", "pago único": "one-time payment", "Tarjeta de prueba": "Test card",
    "Simular pago": "Simulate payment", "Ahora no": "Not now", "¡Tu QR está activo!": "Your QR code is active!",
    "Ya puedes descargarlo e imprimirlo. Todo lo que cambies en tu página se verá al escanearlo.":
      "You can now download and print it. Everything you change on your page will show when it's scanned.",
    "Descargar mi QR": "Download my QR", "Otro color": "Other color", "Elegir otro color": "Choose another color",
    "Ej.: Barbería El Clásico": "E.g.: Classic Cuts Barbershop", "Ej.: Cortes clásicos y modernos desde 2010": "E.g.: Classic and modern cuts since 2010",
    "Cuenta qué haces, qué te hace especial, qué servicios ofreces…": "Tell people what you do, what makes you special, what services you offer…",
    "hola@minegocio.com": "hello@mybusiness.com", "minegocio.com": "mybusiness.com", "@minegocio": "@mybusiness",
    "facebook.com/minegocio": "facebook.com/mybusiness",
    "123 Main St, Ciudad, CA": "123 Main St, City, CA",
    "Lunes a viernes: 9:00 – 19:00\nSábados: 9:00 – 14:00": "Monday–Friday: 9 AM – 7 PM\nSaturday: 9 AM – 2 PM",
    "Texto del botón (ej.: Ver menú)": "Button text (e.g.: See menu)",

    /* Legales */
    "Términos y condiciones — CheapQR": "Terms and conditions — CheapQR", "Términos y condiciones": "Terms and conditions",
    "Última actualización: 15 de diciembre de 2026. Responsable del servicio:": "Last updated: December 15, 2026. Service provider:",
    "Última actualización: 15 de diciembre de 2026. Responsable:": "Last updated: December 15, 2026. Data controller:",
    "[Tu nombre o empresa]": "[Your name or company]", "[país]": "[country]", ". Contacto:": ". Contact:",
    "Última actualización: 17 de diciembre de 2026.": "Last updated: December 17, 2026.",
    "Última actualización: 21 de diciembre de 2026.": "Last updated: December 21, 2026.",
    "CheapQR (cheapqr.online) es un servicio operado por Williams Ayllon, persona física con domicilio en California, Estados Unidos.":
      "CheapQR (cheapqr.online) is a service operated by Williams Ayllon, an individual based in California, United States.",
    "Responsable de tus datos: Williams Ayllon, que opera CheapQR (cheapqr.online) desde California, Estados Unidos.":
      "Data controller: Williams Ayllon, who operates CheapQR (cheapqr.online) from California, United States.",
    "Contacto:": "Contact:", "escribiendo a": "by writing to",
    "1. El servicio": "1. The service",
    "CheapQR permite crear una página para tu negocio y un código QR que lleva a ella. Puedes editar el contenido de la página en cualquier momento desde tu cuenta.":
      "CheapQR lets you create a page for your business and a QR code that leads to it. You can edit the page content at any time from your account.",
    "2. Precio y pago": "2. Price and payment",
    "Crear una cuenta y preparar la página es gratis. Activar cada QR cuesta": "Creating an account and preparing your page is free. Activating each QR code costs",
    "$9 USD, pago único": "$9 USD, one-time payment",
    ", impuestos incluidos. No hay mensualidades. El pago lo procesa una plataforma de pagos externa; nunca guardamos los datos de tu tarjeta.":
      ", taxes included. There are no monthly fees. Payment is processed by an external payment platform; we never store your card details.",
    "3. Reembolsos": "3. Refunds",
    "Puedes ver la vista previa completa de tu página antes de pagar. Si tienes un problema con tu QR, escríbenos en los 14 días siguientes al pago y lo resolveremos o te devolveremos el importe.":
      "You can see a full preview of your page before paying. If you have a problem with your QR code, write to us within 14 days of payment and we'll fix it or refund you.",
    "4. Tu contenido": "4. Your content",
    "Eres responsable de los textos, fotos y enlaces que publiques. No se permite contenido ilegal, engañoso, que infrinja derechos de terceros o que suplante a otra persona. Podemos desactivar páginas que incumplan estas normas.":
      "You are responsible for the text, photos and links you publish. Illegal or misleading content, content that infringes third-party rights, or content that impersonates someone else is not allowed. We may deactivate pages that break these rules.",
    "5. Disponibilidad": "5. Availability",
    "Hacemos lo posible para que tu página esté siempre disponible, pero no podemos garantizar un funcionamiento sin interrupciones. Si eliminas un QR, la página deja de funcionar y no se puede recuperar.":
      "We do our best to keep your page always available, but we can't guarantee uninterrupted service. If you delete a QR code, its page stops working and can't be recovered.",
    "6. Cambios": "6. Changes",
    "Podemos actualizar estos términos. Si el cambio es importante, te avisaremos por correo.": "We may update these terms. If a change is significant, we'll let you know by email.",
    "Política de privacidad — CheapQR": "Privacy policy — CheapQR", "Política de privacidad": "Privacy policy",
    "Qué datos guardamos": "What data we store", "Tu cuenta:": "Your account:",
    "correo, nombre (opcional) y tu contraseña cifrada (nunca la vemos).": "email, name (optional) and your encrypted password (we never see it).",
    "Tu página:": "Your page:",
    "los textos, fotos y enlaces que subes para mostrarlos públicamente cuando alguien escanea tu QR.": "the text, photos and links you upload to be shown publicly when someone scans your QR code.",
    "Pagos:": "Payments:",
    "la fecha, el importe y una referencia. Los datos de la tarjeta los gestiona la plataforma de pagos, no nosotros.": "the date, amount and a reference. Card details are handled by the payment platform, not by us.",
    "Estadísticas:": "Statistics:",
    "contamos cuántas veces se abre tu página por día. No guardamos datos personales de quien escanea.": "we count how many times your page is opened per day. We don't store personal data about people who scan.",
    "Dónde se guardan": "Where it's stored",
    "Tus datos y fotos se guardan en Supabase, un proveedor de bases de datos en la nube, y la web se sirve desde Render.":
      "Your data and photos are stored with Supabase, a cloud database provider, and the website is served from Render.",
    "Para qué los usamos": "What we use it for",
    "También usamos tu correo para enviarte avisos de tu cuenta y de tus pagos, y recordatorios sobre tu prueba gratis. Los envía Resend, nuestro proveedor de correo. Puedes dejar de recibir los recordatorios con el enlace que llevan al final.":
      "We also use your email to send you notices about your account and payments, and reminders about your free trial. They are sent by Resend, our email provider. You can stop the reminders with the link at the bottom of them.",
    "Para darte el servicio: mostrar tu página, dejarte editarla y llevar el registro de tus pagos. No vendemos tus datos.":
      "To provide the service: showing your page, letting you edit it and keeping a record of your payments. We don't sell your data.",
    "Cuánto tiempo": "How long",
    "Mientras tengas la cuenta. Si eliminas un QR, se borran su página y sus fotos. Los QR de Festivos y Fiestas se borran solos a los 3 meses del último pago, con sus fotos y su lista de invitados. Para borrar tu cuenta completa, escríbenos.": "As long as you have an account. If you delete a QR code, its page and photos are deleted. Holiday and Party QR codes are deleted automatically 3 months after the last payment, along with their photos and guest list. To delete your whole account, write to us.",
    "Tus derechos": "Your rights",
    "Puedes pedir ver, corregir o borrar tus datos escribiendo a": "You can ask to see, correct or delete your data by writing to",
    "Cookies": "Cookies",
    "Guardamos en tu navegador un dato técnico para mantener tu sesión iniciada. Además, en las páginas de inicio, planes y registro de CheapQR usamos el Pixel de Meta para medir nuestros anuncios en Facebook e Instagram: le avisa a Meta cuando alguien visita esas páginas o crea una cuenta. No se usa en tu panel, en el editor ni en las páginas de los negocios que abren los QR. Puedes bloquearlo con las opciones de privacidad de tu navegador o en la configuración de anuncios de tu cuenta de Meta.":
      "We store a technical item in your browser to keep you logged in. In addition, on CheapQR's home, plans and sign-up pages we use the Meta Pixel to measure our ads on Facebook and Instagram: it tells Meta when someone visits those pages or creates an account. It is not used in your dashboard, the editor or the business pages that QR codes open. You can block it with your browser's privacy settings or in the ad settings of your Meta account.",
    /* Planes, prueba gratis y Plus */
    "¿Olvidaste tu contraseña?": "Forgot your password?",
    "Recupera tu contraseña": "Reset your password",
    "Crea una contraseña nueva": "Create a new password",
    "Escribe tu correo y te enviaremos un enlace para crear una contraseña nueva.": "Enter your email and we'll send you a link to create a new password.",
    "Escribe tu contraseña nueva. Después entrarás directo a tus QR.": "Enter your new password. You'll go straight to your QR codes afterwards.",
    "Contraseña nueva": "New password",
    "Enviarme el enlace": "Send me the link",
    "Guardar contraseña": "Save password",
    "← Volver a entrar": "← Back to sign in",
    "Si existe una cuenta con": "If there's an account for",
    ", te llegará un correo con el enlace en unos minutos. Revisa también la carpeta de spam.": ", you'll get an email with the link in a few minutes. Check your spam folder too.",
    "Ese enlace ya venció o ya se usó. Pide uno nuevo en «¿Olvidaste tu contraseña?».": "That link has expired or was already used. Request a new one with “Forgot your password?”.",
    "La contraseña nueva debe ser distinta de la anterior.": "Your new password must be different from the old one.",
    "Facturas, tarjeta o cancelar": "Invoices, card or cancel",
    "El importe exacto lo calcula Stripe al momento, según los días que te quedan.": "Stripe calculates the exact amount when charging, based on the days you have left.",
    "Ir a pagar con tarjeta": "Pay by card",
    "Confirmar y cobrar a mi tarjeta": "Confirm and charge my card",
    "No se hizo ningún cobro.": "No charge was made.",
    "¡Pago recibido! Activando tu plan…": "Payment received! Activating your plan…",
    "¡Listo! Tu plan está activo.": "Done! Your plan is active.",
    "Tu pago se está procesando. Recarga la página en un minuto.": "Your payment is processing. Reload the page in a minute.",
    "⚠️ MODO PRUEBA — paga con la tarjeta 4242 4242 4242 4242; no se cobra nada": "⚠️ TEST MODE — pay with card 4242 4242 4242 4242; nothing is charged",
    "MODO PRUEBA": "TEST MODE",
    "— usa la tarjeta 4242 4242 4242 4242, cualquier fecha futura y cualquier CVC. No se cobra nada.": "— use card 4242 4242 4242 4242, any future date and any CVC. Nothing is charged.",
    "Ya tienes un plan activo. Cámbialo desde esta misma página.": "You already have an active plan. Change it from this page.",
    "No tienes QR extra para quitar.": "You don't have extra QR codes to remove.",
    "Tu tarjeta fue rechazada. Actualízala en «Facturas, tarjeta o cancelar» e inténtalo de nuevo.": "Your card was declined. Update it in “Invoices, card or cancel” and try again.",
    "No pudimos completar el pago. No se cobró nada; inténtalo en un momento.": "We couldn't complete the payment. Nothing was charged; please try again in a moment.",
    "Planes — CheapQR": "Plans — CheapQR",
    "Planes": "Plans",
    "Planes de CheapQR: Normal y Plus, mensual, cada 3 meses o anual. Prueba gratis de 3 días.": "CheapQR plans: Normal and Plus, monthly, every 3 months or yearly. Free 3-day trial.",
    "Elige tu plan": "Choose your plan",
    "Paga mes a mes o ahorra pagando por adelantado. Cambia de plan o cancela cuando quieras.": "Pay month to month or save by paying ahead. Switch plans or cancel anytime.",
    "🎁 Prueba gratis de 3 días, sin tarjeta": "🎁 Free 3-day trial, no card needed",
    "Mensual": "Monthly",
    "Cada 3 meses": "Every 3 months",
    "Anual": "Yearly",
    "Forma de pago": "Billing period",
    "Para un negocio con un local.": "For a business with one location.",
    "1 QR incluido": "1 QR code included",
    "3 QR incluidos": "3 QR codes included",
    "Página completa de tu negocio": "A complete page for your business",
    "Hasta 12 fotos de tus trabajos": "Up to 12 photos of your work",
    "Hasta 30 fotos de tus trabajos": "Up to 30 photos of your work",
    "Llamada directa, WhatsApp, redes, mapa y horario": "One-tap calling, WhatsApp, social media, map and hours",
    "Escaneos totales y de los últimos 7 días": "Total scans and scans from the last 7 days",
    "MÁS COMPLETO": "MOST COMPLETE",
    "Para varias sucursales o una imagen más profesional.": "For several locations or a more professional look.",
    "Todo lo del plan Normal": "Everything in the Normal plan",
    "Video en tu página (YouTube, TikTok o Vimeo)": "A video on your page (YouTube, TikTok or Vimeo)",
    "Sin el texto «Página creada con CheapQR»": "No “Page created with CheapQR” text",
    "Escaneos por día de los últimos 30 días": "Scans per day for the last 30 days",
    "Elegir Normal": "Choose Normal",
    "Elegir Plus": "Choose Plus",
    "Tu plan actual": "Your current plan",
    "Renovar": "Renew",
    "Cambiar a Plus": "Switch to Plus",
    "Cambiar a Normal": "Switch to Normal",
    "¿Cómo funciona la prueba gratis?": "How does the free trial work?",
    "Creas tu cuenta, armas la página de tu QR y pulsas «Probar gratis 3 días». Tu QR funciona al escanearlo durante 3 días. Si no eliges un plan, se pausa hasta que pagues; no se borra nada.": "Create your account, build your QR page and tap “Try free for 3 days”. Your QR code works when scanned for 3 days. If you don't choose a plan, it pauses until you pay; nothing is deleted.",
    "¿Qué pasa si agrego un QR a mitad de mi plan?": "What if I add a QR code in the middle of my plan?",
    "Solo pagas lo que falta hasta tu próxima renovación. Por ejemplo, en el plan Normal anual un QR extra cuesta $3.50 al mes: si lo agregas cuando faltan 6 meses, pagas $21. En la siguiente renovación todo va en una sola factura.": "You only pay for the time left until your next renewal. For example, on the yearly Normal plan an extra QR code costs $3.50 a month: if you add it with 6 months left, you pay $21. At your next renewal everything goes on one bill.",
    "¿Y si cambio de plan?": "What if I switch plans?",
    "Te descontamos lo que no usaste del plan anterior y tu nuevo plan empieza ese mismo día.": "We credit what you didn't use from your previous plan, and your new plan starts that same day.",
    "¿Qué pasa si no renuevo?": "What happens if I don't renew?",
    "Tus QR se pausan: quien los escanee verá que la página no está disponible. Tu información se guarda, y al renovar vuelven a funcionar los mismos QR impresos.": "Your QR codes pause: anyone who scans them will see the page isn't available. Your information is kept, and when you renew the same printed QR codes work again.",
    "Confirmar plan": "Confirm plan",
    "¡Listo! Tu plan está activo": "Done! Your plan is active",
    "Ir a mis QR": "Go to my QR codes",
    "Añadir un QR extra": "Add an extra QR code",
    "/mes": "/mo",
    "/3 meses": "/3 mo",
    "/año": "/yr",
    "Tu plan:": "Your plan:",
    "Prueba gratis": "Free trial",
    "Terminada": "Ended",
    "Vencido": "Expired",
    "Tu prueba gratis terminó. Elige un plan para que tu QR vuelva a funcionar.": "Your free trial has ended. Choose a plan to get your QR code working again.",
    "Aún no tienes plan": "You don't have a plan yet",
    "Empieza con la prueba gratis de 3 días: abre tu QR y pulsa «Probar gratis 3 días».": "Start with the free 3-day trial: open your QR code and tap “Try free for 3 days”.",
    "QR encendidos": "QR codes on",
    "de": "of",
    "QR extra:": "Extra QR codes:",
    "+ Añadir QR extra": "+ Add extra QR code",
    "Quitar uno": "Remove one",
    "Descuento por lo que no usaste": "Credit for unused time",
    "Total hoy": "Total today",
    "QR extra": "Extra QR code",
    "Lo que queda de tu periodo": "Remaining in your period",
    "Ya tienes un lugar más para encender otro QR.": "You now have room to turn on one more QR code.",
    "QR extra quitado.": "Extra QR code removed.",
    "o elige un plan": "or choose a plan",
    "Hasta 12 fotos (30 con el plan Plus). Puedes ponerle un título a cada una y cambiar el orden.": "Up to 12 photos (30 with the Plus plan). You can give each one a title and change the order.",
    "Video": "Video",
    "(plan Plus)": "(Plus plan)",
    "Pega el enlace de un video de YouTube, TikTok o Vimeo. Se muestra en tu página con el plan Plus.": "Paste a link to a YouTube, TikTok or Vimeo video. It shows on your page with the Plus plan.",
    "Prueba gratis de 3 días": "Free 3-day trial",
    "Tu QR funcionará al escanearlo durante 3 días. Puedes descargarlo e imprimirlo ya. Después, elige un plan para que siga funcionando; si no, se pausa (no se borra nada).": "Your QR code will work when scanned for 3 days. You can download and print it now. After that, choose a plan to keep it working; otherwise it pauses (nothing is deleted).",
    "Empezar mi prueba gratis": "Start my free trial",
    "¡Tu QR ya funciona!": "Your QR code is live!",
    "Elegir un plan": "Choose a plan",
    "Apagar este QR": "Turn off this QR code",
    "Pausado": "Paused",
    "Apagado": "Off",
    "Ver planes": "See plans",
    "Tu prueba gratis terminó. Quien escanee tu QR verá que la página no está disponible. Elige un plan y vuelve a funcionar el mismo QR impreso.": "Your free trial has ended. Anyone who scans your QR code will see the page isn't available. Choose a plan and the same printed QR code works again.",
    "Tu plan venció. Quien escanee tu QR verá que la página no está disponible. Elige un plan y vuelve a funcionar el mismo QR impreso.": "Your plan has expired. Anyone who scans your QR code will see the page isn't available. Choose a plan and the same printed QR code works again.",
    "Ahora solo tú puedes ver tu página. Pruébala gratis 3 días: tu QR funcionará al escanearlo y podrás descargarlo.": "Right now only you can see your page. Try it free for 3 days: your QR code will work when scanned and you can download it.",
    "Probar gratis 3 días": "Try free for 3 days",
    "Tienes lugar en tu plan para encender este QR.": "You have room in your plan to turn on this QR code.",
    "Encender este QR": "Turn on this QR code",
    "Ya usas todos los QR de tu plan. Añade un QR extra o apaga otro para encender este.": "You're using all the QR codes in your plan. Add an extra one or turn another off to turn this one on.",
    "Tu prueba gratis incluye 1 QR. Elige un plan para encender más.": "Your free trial includes 1 QR code. Choose a plan to turn on more.",
    "Elige un plan para que tu QR funcione al escanearlo.": "Choose a plan so your QR code works when scanned.",
    "Primero enciende tu QR (prueba gratis o plan) para descargarlo.": "Turn on your QR code first (free trial or plan) to download it.",
    "Ya usaste tu prueba gratis. Elige un plan para seguir.": "You've already used your free trial. Choose a plan to continue.",
    "Ya usas todos los QR de tu plan. Añade un QR extra o apaga otro.": "You're using all the QR codes in your plan. Add an extra one or turn another off.",
    "Primero elige un plan.": "Choose a plan first.",
    "Llegaste al máximo de fotos de tu plan.": "You've reached your plan's photo limit.",
    "Ese plan no existe.": "That plan doesn't exist.",
    "Gestionar plan": "Manage plan",
    "🎁 Prueba gratis de 3 días: arma tu página y pulsa «Probar gratis 3 días» en el editor.": "🎁 Free 3-day trial: build your page and tap “Try free for 3 days” in the editor.",
    "Ábrelo en el editor para probarlo gratis 3 días o encenderlo con tu plan.": "Open it in the editor to try it free for 3 days or turn it on with your plan.",
    "Escaneos por día": "Scans per day",
    "Ábrelo en el editor para probarlo gratis 3 días.": "Open it in the editor to try it free for 3 days.",
    "Ábrelo en el editor para encenderlo con tu plan.": "Open it in the editor to turn it on with your plan.",
    "Elige un plan para encenderlo.": "Choose a plan to turn it on.",
    "Continuar": "Continue",
    "Planes simples, sin sorpresas": "Simple plans, no surprises",
    "Empieza con 3 días gratis. Paga mes a mes o ahorra pagando por adelantado.": "Start with 3 free days. Pay month to month or save by paying ahead.",
    "Desde $5 al mes": "From $5 a month",
    "Cancela cuando quieras": "Cancel anytime",
    "Pruébalo y descárgalo": "Try it and download it",
    "Tu QR funciona gratis 3 días. Descárgalo en alta calidad, imprímelo y luego elige tu plan.": "Your QR code works free for 3 days. Download it in high quality, print it, then choose your plan.",
    "Una galería de fotos (hasta 30 con Plus) para mostrar lo que haces: cortes, platos, proyectos, productos.": "A photo gallery (up to 30 with Plus) to show what you do: haircuts, dishes, projects, products.",
    "o": "or",
    "$60 al año": "$60 a year",
    "$150 al año": "$150 a year",
    "Hasta 30 fotos y un video": "Up to 30 photos and a video",
    "QR con tus colores y tu logo, en PNG y SVG": "QR code with your colors and logo, in PNG and SVG",
    "¿Necesitas más QR? Añádelos cuando quieras desde $3 al mes cada uno.": "Need more QR codes? Add them anytime from $3 a month each.",
    "Ver todos los detalles": "See all the details",
    "Cancelaciones y reembolsos": "Cancellations and refunds",
    "¿Cuánto cuesta?": "How much does it cost?",
    "El plan Normal cuesta $9 al mes, $20 cada 3 meses o $60 al año. El plan Plus, $19 al mes, $45 cada 3 meses o $150 al año. Puedes editar tu página todas las veces que quieras sin coste extra.": "The Normal plan costs $9 a month, $20 every 3 months or $60 a year. The Plus plan costs $19 a month, $45 every 3 months or $150 a year. You can edit your page as often as you like at no extra cost.",
    "Creas tu cuenta, armas tu página y pulsas «Probar gratis 3 días». Tu QR funciona al escanearlo durante 3 días, sin tarjeta. Después eliges un plan; si no, el QR se pausa y no se borra nada.": "Create your account, build your page and tap “Try free for 3 days”. Your QR code works when scanned for 3 days, no card needed. Then choose a plan; otherwise the QR code pauses and nothing is deleted.",
    "¿Puedo cancelar?": "Can I cancel?",
    "Sí, cuando quieras. Tu QR sigue funcionando hasta el final del periodo que ya pagaste.": "Yes, anytime. Your QR code keeps working until the end of the period you already paid for.",
    "Sí, por ejemplo uno para cada sucursal. El plan Plus incluye 3 y puedes añadir más cuando quieras: solo pagas lo que queda de tu periodo.": "Yes, for example one for each location. The Plus plan includes 3 and you can add more anytime: you only pay for what's left of your period.",
    "2. Planes y pago": "2. Plans and payment",
    "Crear una cuenta y preparar la página es gratis. Cada cuenta puede usar una prueba gratis de 3 días para un QR, sin tarjeta. Después, el servicio funciona con una suscripción que se renueva automáticamente:": "Creating an account and preparing your page is free. Each account can use one free 3-day trial for one QR code, no card needed. After that, the service runs on a subscription that renews automatically:",
    "Normal (1 QR incluido): $9 USD al mes, $20 USD cada 3 meses o $60 USD al año.": "Normal (1 QR code included): $9 USD a month, $20 USD every 3 months or $60 USD a year.",
    "Plus (3 QR incluidos): $19 USD al mes, $45 USD cada 3 meses o $150 USD al año.": "Plus (3 QR codes included): $19 USD a month, $45 USD every 3 months or $150 USD a year.",
    "QR extra: Normal, $7 al mes, $15 cada 3 meses o $42 al año; Plus, $5 al mes, $12 cada 3 meses o $36 al año.": "Extra QR codes: Normal, $7 a month, $15 every 3 months or $42 a year; Plus, $5 a month, $12 every 3 months or $36 a year.",
    "Si añades un QR extra o cambias de plan a mitad de un periodo, solo pagas la parte proporcional que queda hasta tu próxima renovación, y descontamos lo que no usaste del plan anterior. El pago lo procesa una plataforma de pagos externa; nunca guardamos los datos de tu tarjeta.": "If you add an extra QR code or switch plans in the middle of a period, you only pay the prorated part left until your next renewal, and we credit what you didn't use from your previous plan. Payment is processed by an external payment platform; we never store your card details.",
    "Si la prueba termina o la suscripción no se renueva, tus QR se pausan: quien los escanee verá que la página no está disponible. Tu información se conserva y vuelven a funcionar al renovar.": "If the trial ends or the subscription isn't renewed, your QR codes pause: anyone who scans them will see the page isn't available. Your information is kept and they work again when you renew.",
    "3. Cancelación y reembolsos": "3. Cancellation and refunds",
    "Puedes cancelar cuando quieras; tu plan sigue activo hasta el final del periodo que ya pagaste y no se vuelve a cobrar. Si tienes un problema con tu QR, escríbenos en los 14 días siguientes a un pago y lo resolveremos o te devolveremos ese pago.": "You can cancel anytime; your plan stays active until the end of the period you already paid for and you won't be charged again. If you have a problem with your QR code, write to us within 14 days of a payment and we'll fix it or refund that payment."
  };

  /* Textos con partes que cambian (precio, nombre, número…). */
  var PATRONES = [
    [/^Si no vuelves a pagar, sus datos se borrarán el (.+)$/, "If you don't pay again, its data will be deleted on $1"],
    [/^Se cancelará el pago mensual de «(.*)» y se borrará todo\. El QR impreso dejará de funcionar y no se puede deshacer\.$/,
      "The monthly payment for “$1” will be canceled and everything will be deleted. The printed QR code will stop working and this can't be undone."],
    [/^Equivale a (\$[\d.]+)\/mes$/, "Same as $1/mo"],
    [/^Ahorras (\$[\d.]+) \((\d+)%\)$/, "You save $1 ($2%)"],
    [/^Ahorras (\d+)%$/, "Save $1%"],
    [/^QR extra: (\$[\d.]+)\/mes$/, "Extra QR code: $1/mo"],
    [/^o (\$\d+) cada 3 meses$/, "or $1 every 3 months"],
    [/^Se renueva el (.+)$/, "Renews on $1"],
    [/^Cancelado: funciona hasta el (.+)$/, "Canceled: works until $1"],
    [/^Prueba gratis: termina el (.+)$/, "Free trial: ends $1"],
    [/^Tu plan venció el (.+)\. Renueva para que tus QR vuelvan a funcionar\.$/, "Your plan expired on $1. Renew to get your QR codes working again."],
    [/^Agregar uno ahora cuesta (\$[\d.]+) \(lo que queda de tu periodo\)\.$/, "Adding one now costs $1 (what's left of your period)."],
    [/^QR extra × (\d+)$/, "Extra QR codes × $1"],
    [/^Activo hasta el (.+)\.$/, "Active until $1."],
    [/^Solo caben (\d+) fotos\. Se subirán las primeras (\d+)\.$/, "Only $1 photos fit. The first $2 will be uploaded."],
    [/^«(.*)» está activo\. Si lo eliminas, el QR impreso dejará de funcionar y no se puede deshacer\.$/,
      "“$1” is active. If you delete it, the printed QR code will stop working and this can't be undone."],
    [/^Termina tu página y actívala por (.+) para descargar el QR\.$/, "Finish your page and activate it for $1 to download the QR code."],
    [/^Activar por (.+)$/, "Activate for $1"],
    [/^QR de «(.*)»$/, "QR code for “$1”"],
    [/^Solo caben 12 fotos\. Se subirán las primeras (\d+)\.$/, "Only 12 photos fit. The first $1 will be uploaded."],
    [/^«(.*)» pesa más de 5 MB y no se subió\.$/, "“$1” is larger than 5 MB and wasn't uploaded."],
    [/^«(.*)» está activo\. Si lo eliminas, el QR impreso dejará de funcionar y no se puede deshacer\. El pago no se reembolsa\.$/,
      "“$1” is active. If you delete it, the printed QR code will stop working and this can't be undone. The payment is not refunded."],
    [/^Se borrará «(.*)» y sus fotos\. No se puede deshacer\.$/, "“$1” and its photos will be deleted. This can't be undone."],
    [/^Título de la foto (\d+)$/, "Photo $1 title"],
    [/^(.+) — CheapQR$/, null] // títulos con el nombre del negocio: se dejan igual
  ];

  function traducir(t) {
    if (Object.prototype.hasOwnProperty.call(EN, t)) return EN[t];
    for (var i = 0; i < PATRONES.length; i++) {
      var p = PATRONES[i];
      if (p[0].test(t)) return p[1] === null ? null : t.replace(p[0], p[1]);
    }
    return null;
  }

  /* ---------------- Aplicar a la página ---------------- */
  var ATRIBUTOS = ["placeholder", "title", "aria-label", "alt"];
  var SALTAR = /^(SCRIPT|STYLE|TEXTAREA|CODE)$/;

  function enSalto(el) { return el && el.closest && el.closest("[data-no-tr], .lang-sw"); }

  function nodoTexto(n) {
    var v = n.nodeValue, t = v.replace(/\s+/g, " ").trim();
    if (!t || (n.parentNode && SALTAR.test(n.parentNode.nodeName)) || enSalto(n.parentNode)) return;
    if (n.parentNode && n.parentNode.nodeName === "TITLE") t = v.trim();
    var r = traducir(t);
    if (r !== null && r !== t) n.nodeValue = v.match(/^\s*/)[0] + r + v.match(/\s*$/)[0];
  }
  function atributos(el) {
    if (enSalto(el)) return;
    for (var i = 0; i < ATRIBUTOS.length; i++) {
      var a = ATRIBUTOS[i], v = el.getAttribute(a);
      if (v) { var r = traducir(v.trim()); if (r !== null && r !== v) el.setAttribute(a, r); }
    }
    if (el.nodeName === "META" && el.getAttribute("name") === "description") {
      var d = traducir(el.getAttribute("content") || ""); if (d) el.setAttribute("content", d);
    }
  }
  function arbol(raiz) {
    if (raiz.nodeType === 3) return nodoTexto(raiz);
    if (raiz.nodeType !== 1) return;
    atributos(raiz);
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) nodoTexto(n); else atributos(n); }
  }

  /* ---------------- Botón ES / EN ---------------- */
  function cambiar(l) {
    try { localStorage.setItem(CLAVE, l); } catch (e) {}
    location.reload();
  }
  function ponerBoton() {
    var cab = document.querySelector("header.top .wrap");
    if (!cab || cab.querySelector(".lang-sw")) return;
    var d = document.createElement("div");
    d.className = "lang-sw"; d.setAttribute("role", "group"); d.setAttribute("aria-label", LANG === "en" ? "Language" : "Idioma");
    d.innerHTML = '<button type="button" data-l="en" aria-pressed="' + (LANG === "en") + '">EN</button>' +
                  '<button type="button" data-l="es" aria-pressed="' + (LANG === "es") + '">ES</button>';
    d.addEventListener("click", function (e) { var b = e.target.closest("[data-l]"); if (b && b.dataset.l !== LANG) cambiar(b.dataset.l); });
    var nav = cab.querySelector("nav");
    if (nav) nav.insertBefore(d, nav.firstChild); else cab.appendChild(d);
  }

  function iniciar() {
    ponerBoton();
    if (LANG !== "en") return;
    arbol(document.documentElement);
    new MutationObserver(function (lista) {
      lista.forEach(function (m) {
        if (m.type === "characterData") nodoTexto(m.target);
        else if (m.type === "attributes") atributos(m.target);
        else m.addedNodes.forEach(arbol);
      });
    }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
