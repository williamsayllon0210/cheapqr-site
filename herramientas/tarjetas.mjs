// Crea v/<ocasión>-<idioma>.html: copias de q/index.html con la tarjeta (imagen y título) que muestran WhatsApp y otros mensajes.
// Volver a ejecutar SIEMPRE que cambie q/index.html:  node herramientas/tarjetas.mjs
import { readFileSync, writeFileSync } from "node:fs";
export const T = {
  regalo: ["Tienes un regalo 🎁", "You have a gift 🎁"], noel: ["Tienes una carta de Papá Noel 🎅", "You have a letter from Santa 🎅"],
  nuevo: ["Tienes una sorpresa de Año Nuevo 🎆", "You have a New Year surprise 🎆"], amor: ["Tienes una carta de amor ❤️", "You have a love letter ❤️"],
  madre: ["Una sorpresa por el Día de la Madre 💐", "A Mother's Day surprise 💐"], padre: ["Una sorpresa por el Día del Padre 🏆", "A Father's Day surprise 🏆"],
  boda: ["Tienes una invitación de boda 💍", "You have a wedding invitation 💍"], bautizo: ["Tienes una invitación de bautizo 🕊️", "You have a christening invitation 🕊️"],
  cumple: ["Tienes una invitación de cumpleaños 🎂", "You have a birthday invitation 🎂"] };
const base = readFileSync("q/index.html", "utf8"), quita = /<meta property="og:title"[^>]*>\r?\n/;
if (!quita.test(base)) throw new Error("q/index.html ya no tiene og:title");
for (const k in T) ["es", "en"].forEach((l, i) => {
  const t = T[k][i], d = i ? "This is a CheapQR code sent as a link. Tap to open it." : "Es un código QR de CheapQR enviado como link. Toca para abrirlo.", u = `https://cheapqr.online/img/v/${k}-${l}.jpg`;
  writeFileSync(`v/${k}-${l}.html`, base.replace(quita, `<meta property="og:title" content="${t}">\n<meta property="og:description" content="${d}">\n<meta property="og:type" content="website">\n` +
    `<meta property="og:image" content="${u}">\n<meta property="og:image:type" content="image/jpeg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n`).replace("<title>CheapQR</title>", `<title>${t}</title>`));
});
