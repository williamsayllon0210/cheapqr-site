// Crea las carpetas ver-…/ y see-…/ de js/envio.js: copias de q/index.html con la tarjeta que muestran WhatsApp y otros mensajes.
// Volver a ejecutar SIEMPRE que cambie q/index.html:  node herramientas/tarjetas.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const window = {}; new Function("window", readFileSync("js/envio.js", "utf8"))(window);
const base = readFileSync("q/index.html", "utf8"), quita = /<meta property="og:title"[^>]*>\r?\n/;
if (!quita.test(base)) throw new Error("q/index.html ya no tiene og:title");
for (const k in window.ENVIO) for (const l of ["es", "en"]) {
  const [dir, boton, titulo, emoji] = window.ENVIO[k][l], t = `${titulo} ${emoji}`;
  const d = l === "en" ? `${boton} · A CheapQR code` : `${boton} · Código QR de CheapQR`, u = `https://cheapqr.online/img/v/${k}-${l}.jpg`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/index.html`, base.replace(quita, () => `<meta property="og:title" content="${t}">\n<meta property="og:description" content="${d}">\n<meta property="og:type" content="website">\n` +
    `<meta property="og:image" content="${u}">\n<meta property="og:image:type" content="image/jpeg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n`).replace("<title>CheapQR</title>", () => `<title>${t}</title>`));
}
