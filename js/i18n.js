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
    "CheapQR — Tu negocio entero en un código QR": "CheapQR — Your whole business in one QR code",
    "Crea un código QR que abre la página de tu negocio: fotos de tus trabajos, redes sociales, WhatsApp, horario y ubicación. Lo editas cuando quieras. Pago único de $9.":
      "Create a QR code that opens your business page: photos of your work, social media, WhatsApp, hours and location. Edit it anytime. One-time payment of $9.",
    "Fotos, redes sociales, contacto y ubicación en un solo QR que puedes editar siempre. Pago único de $9.":
      "Photos, social media, contact info and location in one QR code you can always edit. One-time payment of $9.",
    "Cómo funciona": "How it works", "Precio": "Pricing", "Crear mi QR": "Create my QR",
    "✨ Un QR, toda tu información": "✨ One QR code, all your info",
    "Tu negocio entero en": "Your whole business in", "un código QR": "one QR code",
    "Quien lo escanee verá una página con tus fotos, tus trabajos, tu WhatsApp, tus redes sociales y cómo llegar. Y tú la cambias cuando quieras, sin imprimir un QR nuevo.":
      "Anyone who scans it sees a page with your photos, your work, your WhatsApp, your social media and directions. And you can change it anytime, without printing a new QR code.",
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
    "Sube tu logo y fotos de tus trabajos, añade tus redes, WhatsApp, horario y dirección. Ves cómo queda al momento.":
      "Upload your logo and photos of your work, add your social media, WhatsApp, hours and address. See how it looks instantly.",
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
    "Redes sociales, WhatsApp, mapa y horario": "Social media, WhatsApp, map and hours",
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
    "Solo para darte el servicio: mostrar tu página, dejarte editarla y llevar el registro de tus pagos. No vendemos tus datos ni los usamos para publicidad.":
      "Only to provide the service: showing your page, letting you edit it and keeping a record of your payments. We don't sell your data or use it for advertising.",
    "Cuánto tiempo": "How long",
    "Mientras tengas la cuenta. Si eliminas un QR, se borran su página y sus fotos. Para borrar tu cuenta completa, escríbenos.":
      "As long as you have an account. If you delete a QR code, its page and photos are deleted. To delete your whole account, write to us.",
    "Tus derechos": "Your rights",
    "Puedes pedir ver, corregir o borrar tus datos escribiendo a": "You can ask to see, correct or delete your data by writing to",
    "Cookies": "Cookies",
    "Guardamos en tu navegador un único dato técnico para mantener tu sesión iniciada. No usamos cookies de publicidad ni de seguimiento.":
      "We store a single technical item in your browser to keep you logged in. We don't use advertising or tracking cookies."
  };

  /* Textos con partes que cambian (precio, nombre, número…). */
  var PATRONES = [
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
