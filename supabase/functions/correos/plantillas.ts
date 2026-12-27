// CheapQR — textos de los correos automáticos, en español e inglés.
export type Tipo = "bienvenida" | "enciende" | "prueba_fin" | "prueba_vencio" | "recupera" | "gracias" | "empezada" | "sin_empezar" | "novedad" | "cobro_pronto";
export type Idioma = "es" | "en";
type Texto = { asunto: string; previo: string; titulo: string; parrafos: string[]; pasos?: string[]; boton: string; ruta: string; pie?: string;
  fotos?: { cid: string; ruta: string; alt: string }[]; secciones?: { titulo: string; texto: string; boton: string; ruta: string; color: string }[] };

export const SITIO = "https://cheapqr.online/";
export const SOPORTE = "customservice@cheapqr.online";
/** Estos llevan enlace de baja y dirección postal, y no salen a quien se dio de baja. */
export const PROMO: Tipo[] = ["enciende", "prueba_fin", "prueba_vencio", "recupera", "empezada", "sin_empezar", "novedad"];
export const TIPOS: Tipo[] = ["bienvenida", ...PROMO, "gracias"];

const T: Record<Idioma, Record<Tipo, Texto>> = {
  es: {
    bienvenida: {
      asunto: "Bienvenido a CheapQR: crea tu primer QR",
      previo: "Tu cuenta está lista. Tu QR se hace en unos minutos.",
      titulo: "Tu cuenta está lista",
      parrafos: ["Gracias por registrarte. Con CheapQR, tus clientes escanean un código y ven todo tu negocio: fotos, redes, horario, mapa y un botón para enviarte un mensaje.", "Para empezar:"],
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
      boton: "Ver los planes", ruta: "planes.html", pie: "Este es el último recordatorio sobre tu prueba.",
    },
    gracias: {
      asunto: "Gracias por tu pago: tu plan está activo",
      previo: "Ya puedes imprimir y pegar tu QR.",
      titulo: "Gracias por confiar en CheapQR",
      parrafos: ["Recibimos tu pago y tu plan ya está activo. El recibo te llega en otro correo.", "Ahora toca ponerlo donde tus clientes lo vean: tu troca, tus tarjetas o tu mostrador. Tenemos videos cortos que te enseñan cómo instalarlo."],
      boton: "Ver los tutoriales", ruta: "tutoriales.html", pie: "Puedes cambiar tu página cuando quieras sin volver a imprimir el QR.",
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
      parrafos: ["Creaste tu cuenta en CheapQR, pero todavía no haces tu QR. Con un solo código, tus clientes ven tus trabajos, tu horario y un botón para enviarte un mensaje.", "Para empezar:"],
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
      pie: "Son aparte de los planes para negocios: $9 al mes por cada QR, sin prueba gratis, y cancelas cuando quieras. Lo armas gratis y pagas solo cuando quieras encenderlo.",
      fotos: [{"cid": "qr-regalo-es", "ruta": "festivos.html", "alt": "Regalo de Navidad que se abre al escanear"}, {"cid": "qr-santa-es", "ruta": "festivos.html", "alt": "Carta de Santa"}, {"cid": "qr-invitacion-es", "ruta": "fiestas.html", "alt": "Invitación de boda"}],
      secciones: [{"titulo": "Festivos", "texto": "Al escanearlo se abre un regalo con tu mensaje, tus fotos y música. Hay para Navidad, carta de Santa, Año Nuevo, San Valentín, Día de la Madre y Día del Padre. También puedes usar uno para agradecer a tus clientes esta temporada.", "boton": "Ver los QR festivos", "ruta": "festivos.html", "color": "#b3202c"}, {"titulo": "Fiestas", "texto": "Una invitación completa en un código para bodas, bautizos y cumpleaños. Tus invitados ven la fecha y el lugar, y te confirman si van.", "boton": "Ver las invitaciones", "ruta": "fiestas.html", "color": "#0f7a68"}],
    },
  },
  en: {
    bienvenida: {
      asunto: "Welcome to CheapQR: create your first QR",
      previo: "Your account is ready. Your QR takes a few minutes.",
      titulo: "Your account is ready",
      parrafos: ["Thanks for signing up. With CheapQR, customers scan one code and see your whole business: photos, social media, hours, map and a button to text you.", "To get started:"],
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
      boton: "See the plans", ruta: "planes.html", pie: "This is the last reminder about your trial.",
    },
    gracias: {
      asunto: "Thanks for your payment: your plan is active",
      previo: "You can print and place your QR now.",
      titulo: "Thank you for choosing CheapQR",
      parrafos: ["We got your payment and your plan is active. Your receipt comes in a separate email.", "Now put it where customers will see it: your truck, your business cards or your counter. We have short videos that show you how to install it."],
      boton: "Watch the tutorials", ruta: "tutoriales.html", pie: "You can change your page anytime without reprinting the QR.",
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
      parrafos: ["You created your CheapQR account but haven't made your QR yet. With one code, customers see your work, your hours and a button to text you.", "To get started:"],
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
      pie: "These are separate from the business plans: $9 a month for each QR code, with no free trial, and you can cancel anytime. You can build one for free and pay only when you want to turn it on.",
      fotos: [{"cid": "qr-regalo", "ruta": "festivos.html", "alt": "Christmas gift that opens when scanned"}, {"cid": "qr-santa", "ruta": "festivos.html", "alt": "Letter from Santa"}, {"cid": "qr-invitacion", "ruta": "fiestas.html", "alt": "Wedding invitation"}],
      secciones: [{"titulo": "Holidays", "texto": "They scan it and a gift opens with your message, your photos and music. There are scenes for Christmas, a letter from Santa, New Year, Valentine's Day, Mother's Day and Father's Day. You can also use one to thank your customers this season.", "boton": "See the holiday QR codes", "ruta": "festivos.html", "color": "#b3202c"}, {"titulo": "Parties", "texto": "A full invitation in one code for weddings, baptisms and birthdays. Your guests see the date and the place, get directions and tell you if they're coming.", "boton": "See the invitations", "ruta": "fiestas.html", "color": "#0f7a68"}],
    },
  },
};

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

/** El nombre lo escribe cualquiera al registrarse: solo se usa si de verdad parece un nombre. */
export function nombreSeguro(n?: string | null): string {
  const s = (n ?? "").trim().replace(/\s+/g, " ");
  return s.length <= 30 && s.split(" ").length <= 4 && /^\p{L}[\p{L}\p{M} '’-]*$/u.test(s) ? s : "";
}

export function armar(tipo: Tipo, idioma: Idioma, d: { nombre?: string | null; baja?: string; direccion?: string | null }) {
  const t = T[idioma][tipo], es = idioma === "es", promo = PROMO.includes(tipo);
  const n = nombreSeguro(d.nombre), saludo = (es ? "Hola" : "Hi") + (n ? " " + n : "") + ",";
  const url = SITIO + t.ruta;
  const P = (x: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.55;color:#3c3a4a">${esc(x)}</p>`;
  const cuerpoSecciones = (x: Texto) =>
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 22px"><tr>${(x.fotos ?? []).map((g) => `<td width="33%"><a href="${SITIO + g.ruta}"><img src="cid:${g.cid}" width="160" alt="${esc(g.alt)}" style="display:block;width:100%;height:auto;border:0"></a></td>`).join("")}</tr></table>` +
    x.secciones!.map((z) => `<p style="margin:0 0 6px;font-size:18px;font-weight:700;color:#16142a">${esc(z.titulo)}</p>
<p style="margin:0 0 14px;font-size:16px;line-height:1.55;color:#3c3a4a">${esc(z.texto)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 8px"><tr><td style="background:${z.color};border-radius:10px"><a href="${SITIO + z.ruta}" style="display:inline-block;padding:14px 24px;font-size:16px;font-weight:700;color:#ffffff;text-decoration:none">${esc(z.boton)}</a></td></tr></table>
<p style="margin:0 0 24px;font-size:14px"><a href="${SITIO + z.ruta}" style="color:${z.color}">${(SITIO + z.ruta).replace("https://", "")}</a></p>`).join("\n");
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
${P(saludo)}${t.parrafos.map(P).join("")}${t.pasos ? `<ol style="margin:0 0 20px;padding-left:22px;font-size:16px;line-height:1.7;color:#3c3a4a">${t.pasos.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
${t.secciones ? cuerpoSecciones(t) : `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 22px"><tr><td style="background:#5b3df5;border-radius:10px"><a href="${url}" style="display:inline-block;padding:14px 24px;font-size:16px;font-weight:700;color:#ffffff;text-decoration:none">${esc(t.boton)}</a></td></tr></table>`}
${t.pie ? `<p style="margin:0;font-size:14px;line-height:1.5;color:#625f73">${esc(t.pie)}</p>` : ""}
</td></tr></table>
<p style="max-width:540px;margin:18px auto 0;font-size:12px;line-height:1.6;color:#6b6880">${motivo}<br>CheapQR · <a href="mailto:${SOPORTE}" style="color:#6b6880">${SOPORTE}</a>${promo && d.direccion ? `<br>${esc(d.direccion)}` : ""}${promo && d.baja ? `<br><a href="${esc(d.baja)}" style="color:#6b6880">${bajaTxt}</a>` : ""}</p>
</td></tr></table></body></html>`;
  const texto = [t.titulo, "", saludo, "", ...t.parrafos.flatMap((x) => [x, ""]), ...(t.pasos ?? []).map((x, i) => `${i + 1}. ${x}`), ...(t.pasos ? [""] : []),
    ...(t.secciones ? t.secciones.flatMap((z) => [z.titulo, z.texto, `${z.boton}: ${SITIO + z.ruta}`, ""]) : [`${t.boton}: ${url}`, ""]), ...(t.pie ? [t.pie, ""] : []), "--", motivo, `CheapQR · ${SOPORTE}`,
    ...(promo && d.direccion ? [d.direccion] : []), ...(promo && d.baja ? [`${bajaTxt}: ${d.baja}`] : [])].join("\n");
  return { asunto: t.asunto, html, texto, fotos: (t.fotos ?? []).map((g) => g.cid) };
}
