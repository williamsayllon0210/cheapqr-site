// CheapQR — textos de los correos automáticos, en español e inglés.
export type Tipo = "bienvenida" | "enciende" | "prueba_fin" | "prueba_vencio" | "recupera" | "gracias" | "empezada" | "sin_empezar" | "novedad" | "cobro_pronto" | "cobro_menu"
  | "gracias_normal" | "gracias_plus" | "gracias_cobro" | "gracias_festivo" | "gracias_fiesta" | "siete_planes" | "siete_business" | "resenas";
export type Idioma = "es" | "en";
type Texto = { asunto: string; previo: string; titulo: string; parrafos: string[]; pasos?: string[]; incluye?: string[]; gratis?: string;
  tarjetas?: { nombre: string; precio: string; otros: string; incluye: string[]; boton: string; ruta: string; fuerte?: boolean }[]; boton: string; ruta: string; pie?: string;
  fotos?: { cid: string; ruta: string; alt: string }[]; secciones?: { titulo: string; texto: string; boton: string; ruta: string; color: string }[] };

export const SITIO = "https://cheapqr.online/";
export const SOPORTE = "customservice@cheapqr.online";
/** Estos llevan enlace de baja y dirección postal, y no salen a quien se dio de baja. */
export const PROMO: Tipo[] = ["enciende", "prueba_fin", "prueba_vencio", "recupera", "empezada", "sin_empezar", "novedad", "siete_planes", "siete_business", "resenas"];
export const TIPOS: Tipo[] = ["bienvenida", ...PROMO, "cobro_pronto", "cobro_menu", "gracias_normal", "gracias_plus", "gracias_cobro", "gracias_festivo", "gracias_fiesta"];

/** Lo que el cliente tiene contratado, leído de la base de datos al momento de enviar (correos_datos). */
export type Plan = { gratis?: boolean; plan?: "normal" | "plus"; periodo: "mes" | "trimestre" | "anual"; extras: number; total: number; prueba: boolean; hasta: string };
const NOMBRE = { normal: { es: "plan Normal", en: "Normal plan" }, plus: { es: "Business Plan", en: "Business Plan" } };
const CADA = { mes: { es: "al mes", en: "a month" }, trimestre: { es: "cada 3 meses", en: "every 3 months" }, anual: { es: "al año", en: "a year" } };
/** Frase con el precio y la fecha reales. Sin datos no se inventa nada. */
function cuenta(tipo: Tipo, i: Idioma, p?: Plan | null): string {
  if (!p?.plan || (tipo !== "cobro_pronto" && tipo !== "gracias_" + p.plan)) return "";
  const es = i === "es", precio = "$" + (p.total % 1 ? p.total.toFixed(2) : p.total) + " " + CADA[p.periodo][i];
  const dia = new Date(p.hasta).toLocaleDateString(es ? "es-US" : "en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Los_Angeles" });
  const mas = p.extras ? (es ? `, con ${p.extras} QR extra` : `, with ${p.extras} extra QR code${p.extras > 1 ? "s" : ""}`) : "";
  if (tipo === "cobro_pronto") return es ? `Tu plan: ${NOMBRE[p.plan].es}${mas}, ${precio}.` : `Your plan: ${NOMBRE[p.plan].en}${mas}, ${precio}.`;
  if (p.prueba) return es ? `Hoy pagaste $0. Tu prueba gratis termina el ${dia}; si no cancelas antes, ese día se cobra tu plan: ${precio}${mas}.`
    : `You paid $0 today. Your free trial ends on ${dia}. If you don't cancel before then, your plan will be charged that day: ${precio}${mas}.`;
  return es ? `Tu plan cuesta ${precio}${mas}. Se renueva solo el ${dia} y puedes cancelar cuando quieras.`
    : `Your plan is ${precio}${mas}. It renews automatically on ${dia} and you can cancel anytime.`;
}

const T: Record<Idioma, Record<Tipo, Texto>> = {
  es: {
    bienvenida: {
      asunto: "Bienvenido a CheapQR: crea tu primer QR",
      previo: "Tu cuenta está lista. Tu QR se hace en unos minutos.",
      titulo: "Tu cuenta está lista",
      parrafos: ["Gracias por registrarte. Con CheapQR, tus clientes escanean un código y ven todo tu negocio: fotos, redes, horario, mapa y un botón para llamarte.", "Para empezar:"],
      pasos: ["Crea la página de tu negocio.", "Pon tu logo y tus colores en el QR.", "Enciéndelo: vinculas tu tarjeta, hoy pagas $0 y tienes 3 días para cancelar."],
      boton: "Crear mi QR", ruta: "panel.html",
      pie: "Los 3 días empiezan cuando enciendes tu QR, no antes. Si tú no creaste esta cuenta, responde a este correo y la borramos.",
    },
    enciende: {
      asunto: "Tu prueba gratis todavía no empieza",
      previo: "Los 3 días empiezan cuando enciendes tu QR.",
      titulo: "Tus 3 días gratis te esperan",
      parrafos: ["Creaste tu cuenta, pero todavía no enciendes tu QR. La prueba no ha empezado, así que no has perdido ningún día.", "Pon el nombre de tu negocio, tu teléfono y una foto. Con eso ya puedes encenderlo, y lo demás lo agregas después."],
      boton: "Encender mi QR", ruta: "panel.html", pie: "Al encenderlo vinculas tu tarjeta. Si cancelas antes de 3 días, no se te cobra nada.",
    },
    prueba_fin: {
      asunto: "Tu prueba gratis termina en menos de 24 horas",
      previo: "Elige un plan para que tu QR siga funcionando.",
      titulo: "Tu prueba está por terminar",
      parrafos: ["En menos de 24 horas termina tu prueba y tu QR se apaga. Quien lo escanee ya no verá tu página.", "Para que siga encendido, elige un plan. Empiezan en $9 al mes, y el anual cuesta $60."],
      boton: "Elegir mi plan", ruta: "planes.html", pie: "No tenemos tu tarjeta, así que no se te cobrará nada si no eliges un plan.",
    },
    cobro_pronto: {
      asunto: "Tu prueba termina mañana y se cobrará tu plan",
      previo: "Si quieres seguir, no tienes que hacer nada.",
      titulo: "Tu prueba de 3 días termina mañana",
      parrafos: ["En menos de 24 horas termina tu prueba y se cobrará el plan que elegiste a la tarjeta que vinculaste. Si quieres seguir, no tienes que hacer nada: tu QR sigue encendido.", "Si no quieres seguir, cancela antes y no se te cobra nada. El monto, la fecha y el botón para cancelar están en tu cuenta."],
      boton: "Ver o cancelar mi plan", ruta: "planes.html", pie: "¿Necesitas ayuda? Responde a este correo.",
    },
    cobro_menu: {
      asunto: "Tu prueba del Menú termina mañana y se cobrarán $19",
      previo: "Si quieres seguir, no tienes que hacer nada.",
      titulo: "Tu prueba de 3 días termina mañana",
      parrafos: ["En menos de 24 horas termina la prueba de tu QR de Menú y se cobrarán $19 a la tarjeta que vinculaste. Después se renueva cada mes. Si quieres seguir, no tienes que hacer nada: tu QR sigue encendido.", "Si no quieres seguir, abre tu Menú, pulsa «Cancelar pago» antes de esa hora y no se te cobra nada."],
      boton: "Abrir mis QR", ruta: "panel.html", pie: "¿Necesitas ayuda? Responde a este correo.",
    },
    prueba_vencio: {
      asunto: "Tu QR está apagado",
      previo: "Tu página sigue guardada. Actívala cuando quieras.",
      titulo: "Tu prueba terminó y tu QR se apagó",
      parrafos: ["Tu página, tus fotos y tu diseño siguen guardados. Al elegir un plan, el mismo código vuelve a funcionar y no tienes que imprimir nada otra vez.", "Los planes empiezan en $9 al mes."],
      boton: "Volver a encender mi QR", ruta: "planes.html", pie: "¿Algo no te funcionó? Responde a este correo y te ayudamos.",
    },
    recupera: {
      asunto: "¿Seguimos con tu QR?",
      previo: "Tu página sigue guardada tal como la dejaste.",
      titulo: "Tu página sigue guardada",
      parrafos: ["Hace unos días terminó tu prueba. Si quieres que tus clientes vuelvan a ver tu negocio al escanear, tu QR está listo para encenderse.", "Si no era lo que buscabas, cuéntanos por qué respondiendo a este correo. Leemos todas las respuestas."],
      boton: "Ver los planes", ruta: "planes.html",
    },
    gracias: {
      asunto: "Gracias por tu pago: tu plan está activo",
      previo: "Ya puedes imprimir y pegar tu QR.",
      titulo: "Gracias por confiar en CheapQR",
      parrafos: ["Recibimos tu pago y tu plan ya está activo. El recibo te llega en otro correo.", "Ahora toca ponerlo donde tus clientes lo vean: tu troca, tus tarjetas o tu mostrador. Tenemos videos cortos que te enseñan cómo instalarlo."],
      boton: "Ver los tutoriales", ruta: "tutoriales.html", pie: "Puedes cambiar tu página cuando quieras sin volver a imprimir el QR.",
    },
    gracias_normal: {
      asunto: "Gracias por elegir el plan Normal",
      previo: "Tu plan está activo. Esto es lo que incluye.",
      titulo: "Gracias por elegir el plan Normal",
      parrafos: ["Tu plan ya está activo. Esto es lo que incluye:"],
      incluye: ["1 QR, el que tú elijas","Hasta 12 fotos de tus trabajos","Llamada, WhatsApp, mensajes, redes, mapa y horario","QR con tus colores y tu logo","Descargar tu QR en PNG o SVG, o compartirlo como enlace","Escaneos totales y de los últimos 7 días"],
      boton: "Ver los tutoriales",
      ruta: "tutoriales.html",
      pie: "En los tutoriales te enseñamos a poner tu QR en tu troca, tu local o tus tarjetas. Puedes cambiar tu página cuando quieras sin volver a imprimirlo.",
    },
    gracias_plus: {
      asunto: "Gracias por elegir el Business Plan",
      previo: "Tu plan está activo. Esto es lo que incluye.",
      titulo: "Gracias por elegir el Business Plan",
      parrafos: ["Tu plan ya está activo. Esto es lo que incluye:"],
      incluye: ["3 QR: Negocio, Cobrar y Reseñas de Google, sin pagar aparte","Descargar tu QR en PNG o SVG, o compartirlo como enlace","Hasta 30 fotos de tus trabajos","Tu página sin el texto «Página creada con CheapQR»","Escaneos por día de los últimos 30 días","Todo lo del plan Normal"],
      boton: "Crear mis QR",
      ruta: "panel.html",
      pie: "Para usar el QR de Cobrar, primero conecta tu cuenta de Stripe desde ese QR: ahí te llega el dinero de tus clientes. También puedes usar los QR de tu plan para Festivos y Fiestas.",
    },
    gracias_cobro: {
      asunto: "Gracias por tu QR para cobrar",
      previo: "Ya puedes recibir pagos y propinas.",
      titulo: "Tu QR para cobrar está listo",
      parrafos: ["Gracias por tu compra. Recibimos tu pago y tu QR ya funciona. Con él puedes:"],
      incluye: ["Recibir pagos con tarjeta y propinas desde el celular de tu cliente","Dejar que tu cliente escriba el monto o poner precios fijos","Mostrar tu logo y tu foto de portada","Descargar tu QR en PNG o SVG, o compartirlo como enlace","Ver y descargar la lista de pagos recibidos"],
      boton: "Ver mi QR",
      ruta: "panel.html",
      pie: "El dinero va directo a tu cuenta de Stripe. CheapQR no cobra comisión por venta; Stripe descuenta la suya. Este QR cuesta $9 al mes, se renueva solo y puedes cancelar cuando quieras.",
    },
    gracias_festivo: {
      asunto: "Gracias por tu QR festivo",
      previo: "Tu mensaje ya se abre al escanear.",
      titulo: "Tu QR festivo está listo",
      parrafos: ["Gracias por tu compra. Recibimos tu pago y tu QR ya funciona. Con él puedes:"],
      incluye: ["Mostrar tu mensaje con música y animación","Añadir hasta 5 fotos","Hacer que una voz lea tu carta","Descargar tu QR en PNG o SVG, o compartirlo como enlace","Ver cuántas veces se escaneó"],
      boton: "Ver mi QR",
      ruta: "panel.html",
      pie: "Este QR cuesta $9 al mes, se renueva solo y puedes cancelar cuando quieras. Si dejas de pagar, se apaga, y a los 3 meses del último pago se borran sus datos.",
    },
    gracias_fiesta: {
      asunto: "Gracias por tu QR de fiesta",
      previo: "Tu invitación ya se abre al escanear.",
      titulo: "Tu invitación está lista",
      parrafos: ["Gracias por tu compra. Recibimos tu pago y tu QR ya funciona. Con él puedes:"],
      incluye: ["Mostrar la fecha, el lugar y cómo llegar","Poner música, fotos y el programa","Recibir confirmaciones y ver tu lista de invitados","Añadir el enlace de tu mesa de regalos","Descargar tu QR en PNG o SVG, o compartirlo como enlace"],
      boton: "Ver mi invitación",
      ruta: "panel.html",
      pie: "Este QR cuesta $9 al mes, se renueva solo y puedes cancelar cuando quieras. Si dejas de pagar, se apaga, y a los 3 meses del último pago se borran sus datos.",
    },
    empezada: {
      asunto: "Tu QR está casi listo: solo falta encenderlo",
      previo: "Tu página quedó guardada. Los 3 días gratis todavía no empiezan.",
      titulo: "Tu página ya está empezada",
      parrafos: ["Empezaste la página de tu negocio en CheapQR y la guardamos tal como la dejaste. Solo falta terminarla y encender tu QR.", "Con el nombre de tu negocio, tu teléfono y una foto ya puedes encenderlo. Lo demás lo agregas después, sin volver a imprimir el código.", "Tienes 3 días gratis y empiezan cuando lo enciendes, así que no has perdido ninguno."],
      boton: "Terminar mi QR",
      ruta: "panel.html",
      pie: "Al encenderlo vinculas tu tarjeta; si cancelas antes de 3 días, no se te cobra nada. ¿Te atoraste en algo? Responde a este correo y te ayudamos.",
    },
    sin_empezar: {
      asunto: "Tus 3 días gratis en CheapQR todavía no empiezan",
      previo: "Empiezan cuando enciendes tu QR.",
      titulo: "Tus 3 días gratis te esperan",
      parrafos: ["Creaste tu cuenta en CheapQR, pero todavía no haces tu QR. Con un solo código, tus clientes ven tus trabajos, tu horario y un botón para llamarte.", "Para empezar:"],
      pasos: ["Pon el nombre de tu negocio, tu teléfono y una foto.", "Agrega tu logo al QR.", "Enciéndelo. Ahí empiezan tus 3 días gratis."],
      boton: "Crear mi QR",
      ruta: "panel.html",
      pie: "Al encenderlo vinculas tu tarjeta; si cancelas antes de 3 días, no se te cobra nada. ¿Tienes una duda? Responde a este correo y te ayudamos. Prefer English? Just reply to this email.",
    },
    novedad: {
      asunto: "Nuevo en CheapQR: un QR que se abre como regalo",
      previo: "Conoce los QR para festivos y fiestas.",
      titulo: "Conoce nuestros QR nuevos",
      parrafos: ["Gracias por elegir CheapQR. Acabamos de agregar dos tipos de QR y queríamos mostrártelos."],
      boton: "Ver los QR festivos",
      ruta: "festivos.html",
      pie: "Si tienes un plan, usas uno de tus QR. Si aún no tienes, el plan Normal cuesta $9 al mes, se paga el día que enciendes tu QR y cancelas cuando quieras. Lo armas gratis y eliges tu plan solo cuando quieras encenderlo.",
      fotos: [{"cid": "qr-regalo-es", "ruta": "festivos.html", "alt": "Regalo de Navidad que se abre al escanear"}, {"cid": "qr-santa-es", "ruta": "festivos.html", "alt": "Carta de Santa"}, {"cid": "qr-invitacion-es", "ruta": "fiestas.html", "alt": "Invitación de boda"}],
      secciones: [{"titulo": "Festivos", "texto": "Al escanearlo se abre un regalo con tu mensaje, tus fotos y música. Hay para Navidad, carta de Santa, Año Nuevo, San Valentín, Día de la Madre y Día del Padre. También puedes usar uno para agradecer a tus clientes esta temporada.", "boton": "Ver los QR festivos", "ruta": "festivos.html", "color": "#b3202c"}, {"titulo": "Fiestas", "texto": "Una invitación completa en un código para bodas, bautizos y cumpleaños. Tus invitados ven la fecha y el lugar, y te confirman si van.", "boton": "Ver las invitaciones", "ruta": "fiestas.html", "color": "#0f7a68"}],
    },
    siete_planes: {
      asunto: "¿Qué plan de CheapQR te conviene?",
      previo: "1 QR por $9 al mes o 3 QR por $19 al mes.",
      titulo: "Elige el plan para tu negocio",
      parrafos: ["Hace una semana creaste tu cuenta en CheapQR. Estos son los dos planes y lo que incluye cada uno:"],
      tarjetas: [{"nombre":"Normal","precio":"$9 al mes","otros":"o $20 cada 3 meses, o $60 al año","incluye":["1 QR, el que tú elijas","Hasta 12 fotos de tus trabajos","Llamada, WhatsApp, mensajes, redes, mapa y horario","QR con tus colores y tu logo"],"boton":"Elegir Normal","ruta":"planes.html?periodo=mes&elegir=normal"},{"nombre":"Business Plan","precio":"$19 al mes","otros":"o $45 cada 3 meses, o $150 al año","incluye":["3 QR: Negocio, Cobrar y Reseñas de Google","Pagos y propinas con tarjeta, directo a tu cuenta de Stripe","Hasta 30 fotos de tus trabajos","Tu página sin el texto «Página creada con CheapQR»","Escaneos por día de los últimos 30 días","Todo lo del plan Normal"],"boton":"Elegir Business Plan","ruta":"planes.html?periodo=mes&elegir=plus","fuerte":true}],
      gratis: "Todavía tienes tus 3 días gratis: hoy pagas $0 y, si cancelas antes de que terminen, no se te cobra nada.",
      boton: "Ver los planes",
      ruta: "planes.html",
      pie: "¿Tienes una duda? Responde a este correo y te ayudamos.",
    },
    siete_business: {
      asunto: "3 QR para tu negocio por $19 al mes",
      previo: "Tu página, tus cobros y tus reseñas en el Business Plan.",
      titulo: "Conoce el Business Plan",
      parrafos: ["Gracias por ser cliente de CheapQR. Con el Business Plan tienes tres QR para tu negocio: uno abre tu página, otro recibe pagos y propinas, y otro lleva a tus reseñas de Google."],
      tarjetas: [{"nombre":"Business Plan","precio":"$19 al mes","otros":"o $45 cada 3 meses, o $150 al año","incluye":["3 QR: Negocio, Cobrar y Reseñas de Google","Pagos y propinas con tarjeta, directo a tu cuenta de Stripe","Hasta 30 fotos de tus trabajos","Tu página sin el texto «Página creada con CheapQR»","Escaneos por día de los últimos 30 días","Todo lo del plan Normal"],"boton":"Elegir Business Plan","ruta":"planes.html?periodo=mes&elegir=plus","fuerte":true}],
      boton: "Elegir Business Plan",
      ruta: "planes.html?periodo=mes&elegir=plus",
      pie: "Si tienes el plan Normal, te descontamos lo que no usaste y el Business Plan empieza ese mismo día. También puedes usar los QR de tu plan para Festivos y Fiestas.",
    },
    resenas: {
      asunto: "Añade tus reseñas de Google a tu página",
      previo: "Pega tu enlace y tus clientes podrán dejarte una reseña con un toque.",
      titulo: "Tu página ya puede pedir reseñas de Google",
      parrafos: ["Ahora tu página puede tener un botón para que tus clientes te dejen una reseña en Google. Va incluido en tu plan, y tu QR impreso sigue siendo el mismo."],
      fotos: [{"cid":"resenas-es","ruta":"","alt":"Página de ejemplo con el botón «Déjanos una reseña en Google»"}],
      pasos: ["En Google, busca tu negocio con tu cuenta, toca «Pedir reseñas» y copia el enlace.","Toca el botón «Ir a Mis QR». Si te lo pide, entra a tu cuenta.","Toca «Editar» en tu QR y, en la parte «Contacto», pega el enlace en «Enlace para reseñas de Google». Se guarda solo."],
      boton: "Ir a Mis QR",
      ruta: "panel.html",
      pie: "¿Necesitas ayuda? Responde a este correo y te ayudamos.",
    },
  },
  en: {
    bienvenida: {
      asunto: "Welcome to CheapQR: create your first QR",
      previo: "Your account is ready. Your QR takes a few minutes.",
      titulo: "Your account is ready",
      parrafos: ["Thanks for signing up. With CheapQR, customers scan one code and see your whole business: photos, social media, hours, map and a button to call you.", "To get started:"],
      pasos: ["Create your business page.", "Add your logo and colors to the QR.", "Turn it on: add your card, pay $0 today and you have 3 days to cancel."],
      boton: "Create my QR", ruta: "panel.html",
      pie: "Your 3 days start when you turn on your QR, not before. If you didn't create this account, reply to this email and we'll delete it.",
    },
    enciende: {
      asunto: "Your free trial hasn't started yet",
      previo: "Your 3 days start when you turn on your QR.",
      titulo: "Your 3 free days are waiting",
      parrafos: ["You created your account but haven't turned on your QR yet. The trial hasn't started, so you haven't lost any days.", "Add your business name, your phone and one photo. That's enough to turn it on, and you can add the rest later."],
      boton: "Turn on my QR", ruta: "panel.html", pie: "You add your card when you turn it on. If you cancel within 3 days, you won't be charged.",
    },
    prueba_fin: {
      asunto: "Your free trial ends in less than 24 hours",
      previo: "Choose a plan to keep your QR working.",
      titulo: "Your trial is almost over",
      parrafos: ["Your trial ends in less than 24 hours and your QR will turn off. Anyone who scans it won't see your page.", "To keep it on, choose a plan. They start at $9 a month, and the yearly plan is $60."],
      boton: "Choose my plan", ruta: "planes.html", pie: "We don't have your card, so you won't be charged unless you choose a plan.",
    },
    cobro_pronto: {
      asunto: "Your trial ends tomorrow and your plan will be charged",
      previo: "If you want to continue, there's nothing to do.",
      titulo: "Your 3-day trial ends tomorrow",
      parrafos: ["Your trial ends in less than 24 hours, and the plan you chose will be charged to the card you added. If you want to continue, there's nothing to do: your QR code stays on.", "If you don't want to continue, cancel before then and you won't be charged. The amount, the date and the cancel button are in your account."],
      boton: "See or cancel my plan", ruta: "planes.html", pie: "Need help? Just reply to this email.",
    },
    cobro_menu: {
      asunto: "Your Menu trial ends tomorrow and $19 will be charged",
      previo: "If you want to continue, there's nothing to do.",
      titulo: "Your 3-day trial ends tomorrow",
      parrafos: ["The trial of your Menu QR code ends in less than 24 hours, and $19 will be charged to the card you added. After that, it renews every month. If you want to continue, there's nothing to do: your QR code stays on.", "If you don't want to continue, open your Menu and tap “Cancel payment” before then, and you won't be charged."],
      boton: "Open my QR codes", ruta: "panel.html", pie: "Need help? Just reply to this email.",
    },
    prueba_vencio: {
      asunto: "Your QR is off",
      previo: "Your page is saved. Turn it back on anytime.",
      titulo: "Your trial ended and your QR turned off",
      parrafos: ["Your page, photos and design are still saved. When you choose a plan, the same code works again, so you don't have to reprint anything.", "Plans start at $9 a month."],
      boton: "Turn my QR back on", ruta: "planes.html", pie: "Did something not work for you? Reply to this email and we'll help.",
    },
    recupera: {
      asunto: "Do you still want your QR?",
      previo: "Your page is saved just as you left it.",
      titulo: "Your page is still saved",
      parrafos: ["Your trial ended a few days ago. If you want customers to see your business again when they scan, your QR is ready to turn on.", "If it wasn't what you were looking for, reply and tell us why. We read every answer."],
      boton: "See the plans", ruta: "planes.html",
    },
    gracias: {
      asunto: "Thanks for your payment: your plan is active",
      previo: "You can print and place your QR now.",
      titulo: "Thank you for choosing CheapQR",
      parrafos: ["We got your payment and your plan is active. Your receipt comes in a separate email.", "Now put it where customers will see it: your truck, your business cards or your counter. We have short videos that show you how to install it."],
      boton: "Watch the tutorials", ruta: "tutoriales.html", pie: "You can change your page anytime without reprinting the QR.",
    },
    gracias_normal: {
      asunto: "Thanks for choosing the Normal plan",
      previo: "Your plan is active. Here's what it includes.",
      titulo: "Thanks for choosing the Normal plan",
      parrafos: ["Your plan is active. Here's what it includes:"],
      incluye: ["1 QR code of your choice","Up to 12 photos of your work","Calls, WhatsApp, texts, social media, map and hours","A QR code with your colors and logo","Download your QR code as PNG or SVG, or share it as a link","Total scans and scans from the last 7 days"],
      boton: "Watch the tutorials",
      ruta: "tutoriales.html",
      pie: "The tutorials show you how to put your QR code on your truck, your shop or your business cards. You can change your page anytime without reprinting it.",
    },
    gracias_plus: {
      asunto: "Thanks for choosing the Business Plan",
      previo: "Your plan is active. Here's what it includes.",
      titulo: "Thanks for choosing the Business Plan",
      parrafos: ["Your plan is active. Here's what it includes:"],
      incluye: ["3 QR codes: Business, Get paid and Google reviews, at no extra charge","Download your QR code as PNG or SVG, or share it as a link","Up to 30 photos of your work","Your page without the “Page created with CheapQR” text","Scans per day for the last 30 days","Everything in the Normal plan"],
      boton: "Create my QR codes",
      ruta: "panel.html",
      pie: "To use the Get paid QR code, first connect your Stripe account from that QR code: that's where your customers' money goes. You can also use the QR codes in your plan for Holidays and Parties.",
    },
    gracias_cobro: {
      asunto: "Thanks for getting your payment QR code",
      previo: "You can now receive payments and tips.",
      titulo: "Your payment QR code is ready",
      parrafos: ["Thank you for your purchase. We got your payment and your QR code is working. With it you can:"],
      incluye: ["Receive card payments and tips from your customer's phone","Let customers type the amount or set fixed prices","Show your logo and cover photo","Download your QR code as PNG or SVG, or share it as a link","See and download the list of payments received"],
      boton: "See my QR code",
      ruta: "panel.html",
      pie: "The money goes straight to your Stripe account. CheapQR takes no commission on sales; Stripe deducts its own fee. This QR code is $9 a month, renews automatically and you can cancel anytime.",
    },
    gracias_festivo: {
      asunto: "Thanks for getting your holiday QR code",
      previo: "Your message now opens when scanned.",
      titulo: "Your holiday QR code is ready",
      parrafos: ["Thank you for your purchase. We got your payment and your QR code is working. With it you can:"],
      incluye: ["Show your message with music and animation","Add up to 5 photos","Have a voice read your letter","Download your QR code as PNG or SVG, or share it as a link","See how many times it was scanned"],
      boton: "See my QR code",
      ruta: "panel.html",
      pie: "This QR code is $9 a month, renews automatically and you can cancel anytime. If you stop paying, it turns off, and its data is deleted 3 months after the last payment.",
    },
    gracias_fiesta: {
      asunto: "Thanks for getting your party QR code",
      previo: "Your invitation now opens when scanned.",
      titulo: "Your invitation is ready",
      parrafos: ["Thank you for your purchase. We got your payment and your QR code is working. With it you can:"],
      incluye: ["Show the date, the place and directions","Add music, photos and the schedule","Get RSVPs and see your guest list","Add the link to your gift registry","Download your QR code as PNG or SVG, or share it as a link"],
      boton: "See my invitation",
      ruta: "panel.html",
      pie: "This QR code is $9 a month, renews automatically and you can cancel anytime. If you stop paying, it turns off, and its data is deleted 3 months after the last payment.",
    },
    empezada: {
      asunto: "Your QR is almost ready: just turn it on",
      previo: "Your page is saved. Your 3 free days haven't started yet.",
      titulo: "Your page is already started",
      parrafos: ["You started your business page on CheapQR and we saved it just as you left it. All that's left is to finish it and turn on your QR.", "Your business name, your phone and one photo are enough to turn it on. You can add the rest later without reprinting the code.", "You get 3 free days, and they start when you turn it on, so you haven't lost any."],
      boton: "Finish my QR",
      ruta: "panel.html",
      pie: "You add your card when you turn it on; cancel within 3 days and you won't be charged. Stuck on something? Reply to this email and we'll help.",
    },
    sin_empezar: {
      asunto: "Your 3 free days on CheapQR haven't started yet",
      previo: "They start when you turn on your QR.",
      titulo: "Your 3 free days are waiting",
      parrafos: ["You created your CheapQR account but haven't made your QR yet. With one code, customers see your work, your hours and a button to call you.", "To get started:"],
      pasos: ["Add your business name, your phone and one photo.", "Add your logo to the QR.", "Turn it on. That's when your 3 free days start."],
      boton: "Create my QR",
      ruta: "panel.html",
      pie: "You add your card when you turn it on; cancel within 3 days and you won't be charged. Have a question? Reply to this email and we'll help.",
    },
    novedad: {
      asunto: "New at CheapQR: a QR that opens like a gift",
      previo: "Meet the holiday and party QR codes.",
      titulo: "Meet our new QR codes",
      parrafos: ["Thank you for choosing CheapQR. We just added two new kinds of QR codes, and we wanted to show them to you."],
      boton: "See the holiday QR codes",
      ruta: "festivos.html",
      pie: "If you have a plan, it uses one of your QR codes. If you don't have one yet, the Normal plan costs $9 a month, you pay the day you turn on your QR code and you can cancel anytime. You can build one for free and choose your plan only when you want to turn it on.",
      fotos: [{"cid": "qr-regalo", "ruta": "festivos.html", "alt": "Christmas gift that opens when scanned"}, {"cid": "qr-santa", "ruta": "festivos.html", "alt": "Letter from Santa"}, {"cid": "qr-invitacion", "ruta": "fiestas.html", "alt": "Wedding invitation"}],
      secciones: [{"titulo": "Holidays", "texto": "They scan it and a gift opens with your message, your photos and music. There are scenes for Christmas, a letter from Santa, New Year, Valentine's Day, Mother's Day and Father's Day. You can also use one to thank your customers this season.", "boton": "See the holiday QR codes", "ruta": "festivos.html", "color": "#b3202c"}, {"titulo": "Parties", "texto": "A full invitation in one code for weddings, baptisms and birthdays. Your guests see the date and the place, get directions and tell you if they're coming.", "boton": "See the invitations", "ruta": "fiestas.html", "color": "#0f7a68"}],
    },
    siete_planes: {
      asunto: "Which CheapQR plan is right for you?",
      previo: "1 QR code for $9 a month or 3 for $19 a month.",
      titulo: "Choose the plan for your business",
      parrafos: ["You created your CheapQR account a week ago. These are the two plans and what each one includes:"],
      tarjetas: [{"nombre":"Normal","precio":"$9 a month","otros":"or $20 every 3 months, or $60 a year","incluye":["1 QR code of your choice","Up to 12 photos of your work","Calls, WhatsApp, texts, social media, map and hours","A QR code with your colors and logo"],"boton":"Choose Normal","ruta":"planes.html?periodo=mes&elegir=normal"},{"nombre":"Business Plan","precio":"$19 a month","otros":"or $45 every 3 months, or $150 a year","incluye":["3 QR codes: Business, Get paid and Google reviews","Card payments and tips, straight to your Stripe account","Up to 30 photos of your work","Your page without the “Page created with CheapQR” text","Scans per day for the last 30 days","Everything in the Normal plan"],"boton":"Choose Business Plan","ruta":"planes.html?periodo=mes&elegir=plus","fuerte":true}],
      gratis: "You still have your 3 free days: you pay $0 today, and if you cancel before they end, you won't be charged.",
      boton: "See the plans",
      ruta: "planes.html",
      pie: "Have a question? Reply to this email and we'll help.",
    },
    siete_business: {
      asunto: "3 QR codes for your business for $19 a month",
      previo: "Your page, your payments and your reviews in the Business Plan.",
      titulo: "Meet the Business Plan",
      parrafos: ["Thank you for being a CheapQR customer. The Business Plan gives you three QR codes for your business: one opens your page, one takes payments and tips, and one leads to your Google reviews."],
      tarjetas: [{"nombre":"Business Plan","precio":"$19 a month","otros":"or $45 every 3 months, or $150 a year","incluye":["3 QR codes: Business, Get paid and Google reviews","Card payments and tips, straight to your Stripe account","Up to 30 photos of your work","Your page without the “Page created with CheapQR” text","Scans per day for the last 30 days","Everything in the Normal plan"],"boton":"Choose Business Plan","ruta":"planes.html?periodo=mes&elegir=plus","fuerte":true}],
      boton: "Choose Business Plan",
      ruta: "planes.html?periodo=mes&elegir=plus",
      pie: "If you have the Normal plan, we credit what you haven't used and the Business Plan starts that same day. You can also use the QR codes in your plan for Holidays and Parties.",
    },
    resenas: {
      asunto: "Add your Google reviews to your page",
      previo: "Paste your link and customers can leave you a review with one tap.",
      titulo: "Your page can now ask for Google reviews",
      parrafos: ["Your page can now have a button for customers to leave you a Google review. It's included in your plan, and your printed QR code stays the same."],
      fotos: [{"cid":"resenas-en","ruta":"","alt":"Example page with the “Leave us a review on Google” button"}],
      pasos: ["On Google, search for your business while signed in to your account, tap “Ask for reviews” and copy the link.","Tap the “Go to My QR codes” button. Log in to your account if asked.","Tap “Edit” on your QR code and, under “Contact”, paste the link in “Google reviews link”. It saves automatically."],
      boton: "Go to My QR codes",
      ruta: "panel.html",
      pie: "Need help? Reply to this email and we'll help.",
    },
  },
};

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

/** El nombre lo escribe cualquiera al registrarse: solo se usa si de verdad parece un nombre. */
export function nombreSeguro(n?: string | null): string {
  const s = (n ?? "").trim().replace(/\s+/g, " ");
  return s.length <= 30 && s.split(" ").length <= 4 && /^\p{L}[\p{L}\p{M} '’-]*$/u.test(s) ? s : "";
}

export function armar(tipo: Tipo, idioma: Idioma, d: { nombre?: string | null; baja?: string; direccion?: string | null; plan?: Plan | null }) {
  const t = T[idioma][tipo], es = idioma === "es", promo = PROMO.includes(tipo);
  const n = nombreSeguro(d.nombre), saludo = (es ? "Hola" : "Hi") + (n ? " " + n : "") + ",";
  const url = SITIO + t.ruta, precio = cuenta(tipo, idioma, d.plan) || (d.plan?.gratis && t.gratis) || "";
  const P = (x: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.55;color:#3c3a4a">${esc(x)}</p>`;
  const captura = !t.secciones && t.fotos ? t.fotos.map((g) => `<p style="margin:0 0 6px;font-size:14px;color:#625f73">${es ? "Así se verá en tu página (ejemplo):" : "This is how it will look on your page (example):"}</p><img src="cid:${g.cid}" width="280" alt="${esc(g.alt)}" style="display:block;width:280px;max-width:100%;height:auto;border:1px solid #dcd9ea;border-radius:12px;margin:0 0 22px">`).join("") : "";
  const cuerpoSecciones = (x: Texto) =>
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 22px"><tr>${(x.fotos ?? []).map((g) => `<td width="33%"><a href="${SITIO + g.ruta}"><img src="cid:${g.cid}" width="160" alt="${esc(g.alt)}" style="display:block;width:100%;height:auto;border:0"></a></td>`).join("")}</tr></table>` +
    x.secciones!.map((z) => `<p style="margin:0 0 6px;font-size:18px;font-weight:700;color:#16142a">${esc(z.titulo)}</p>
<p style="margin:0 0 14px;font-size:16px;line-height:1.55;color:#3c3a4a">${esc(z.texto)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 8px"><tr><td style="background:${z.color};border-radius:10px"><a href="${SITIO + z.ruta}" style="display:inline-block;padding:14px 24px;font-size:16px;font-weight:700;color:#ffffff;text-decoration:none">${esc(z.boton)}</a></td></tr></table>
<p style="margin:0 0 24px;font-size:14px"><a href="${SITIO + z.ruta}" style="color:${z.color}">${(SITIO + z.ruta).replace("https://", "")}</a></p>`).join("\n");
  const cuerpoTarjetas = (x: Texto) => x.tarjetas!.map((z) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;border:${z.fuerte ? "2px solid #5b3df5" : "1px solid #dcd9ea"};border-radius:12px"><tr><td style="padding:20px 20px 22px">
<p style="margin:0 0 2px;font-size:18px;font-weight:700;color:#16142a">${esc(z.nombre)}</p>
<p style="margin:0;font-size:26px;font-weight:700;color:#16142a">${esc(z.precio)}</p>
<p style="margin:2px 0 12px;font-size:14px;color:#625f73">${esc(z.otros)}</p>
<ul style="margin:0 0 18px;padding-left:20px;font-size:15px;line-height:1.65;color:#3c3a4a">${z.incluye.map((y) => `<li>${esc(y)}</li>`).join("")}</ul>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:${z.fuerte ? "#5b3df5" : "#16142a"};border-radius:10px"><a href="${esc(SITIO + z.ruta)}" style="display:inline-block;padding:13px 22px;font-size:16px;font-weight:700;color:#ffffff;text-decoration:none">${esc(z.boton)}</a></td></tr></table>
</td></tr></table>`).join("\n");
  const bajaTxt = es ? "Dejar de recibir estos correos" : "Unsubscribe from these emails";
  const motivo = es ? "Recibes este correo porque creaste una cuenta en CheapQR." : "You're getting this email because you created a CheapQR account.";
  const html = `<!DOCTYPE html>
<html lang="${idioma}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t.asunto)}</title></head>
<body style="margin:0;padding:0;background:#f4f3fa;font-family:-apple-system,'Segoe UI',Roboto,Arial,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">${esc(t.previo)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f3fa"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;background:#ffffff;border-radius:14px">
<tr><td style="padding:26px 28px 0"><img src="${SITIO}img/logo.png" width="36" height="36" alt="" style="vertical-align:middle;border-radius:8px"><span style="font-size:19px;font-weight:700;color:#16142a;vertical-align:middle;padding-left:10px">CheapQR</span></td></tr>
<tr><td style="padding:24px 28px 30px">
<h1 style="margin:0 0 18px;font-size:25px;line-height:1.25;color:#16142a">${esc(t.titulo)}</h1>
${P(saludo)}${t.parrafos.map(P).join("")}${captura}${t.pasos ? `<ol style="margin:0 0 20px;padding-left:22px;font-size:16px;line-height:1.7;color:#3c3a4a">${t.pasos.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}${t.incluye ? `<ul style="margin:0 0 20px;padding-left:22px;font-size:16px;line-height:1.7;color:#3c3a4a">${t.incluye.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${precio ? P(precio) : ""}
${t.tarjetas ? cuerpoTarjetas(t) : t.secciones ? cuerpoSecciones(t) : `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 22px"><tr><td style="background:#5b3df5;border-radius:10px"><a href="${url}" style="display:inline-block;padding:14px 24px;font-size:16px;font-weight:700;color:#ffffff;text-decoration:none">${esc(t.boton)}</a></td></tr></table>`}
${t.pie ? `<p style="margin:0;font-size:14px;line-height:1.5;color:#625f73">${esc(t.pie)}</p>` : ""}
</td></tr></table>
<p style="max-width:540px;margin:18px auto 0;font-size:12px;line-height:1.6;color:#6b6880">${motivo}<br>CheapQR · <a href="mailto:${SOPORTE}" style="color:#6b6880">${SOPORTE}</a>${promo && d.direccion ? `<br>${esc(d.direccion)}` : ""}${promo && d.baja ? `<br><a href="${esc(d.baja)}" style="color:#6b6880">${bajaTxt}</a>` : ""}</p>
</td></tr></table></body></html>`;
  const texto = [t.titulo, "", saludo, "", ...t.parrafos.flatMap((x) => [x, ""]), ...(t.pasos ?? []).map((x, i) => `${i + 1}. ${x}`), ...(t.pasos ? [""] : []),
    ...(t.incluye ?? []).map((x) => `- ${x}`), ...(t.incluye ? [""] : []), ...(precio ? [precio, ""] : []),
    ...(t.tarjetas ? t.tarjetas.flatMap((z) => [`${z.nombre}: ${z.precio} (${z.otros})`, ...z.incluye.map((y) => `- ${y}`), `${z.boton}: ${SITIO + z.ruta}`, ""]) : t.secciones ? t.secciones.flatMap((z) => [z.titulo, z.texto, `${z.boton}: ${SITIO + z.ruta}`, ""]) : [`${t.boton}: ${url}`, ""]), ...(t.pie ? [t.pie, ""] : []), "--", motivo, `CheapQR · ${SOPORTE}`,
    ...(promo && d.direccion ? [d.direccion] : []), ...(promo && d.baja ? [`${bajaTxt}: ${d.baja}`] : [])].join("\n");
  return { asunto: t.asunto, html, texto, fotos: (t.fotos ?? []).map((g) => g.cid) };
}
