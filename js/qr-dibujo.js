/* CheapQR — dibuja el código QR con colores, estilo y logo. Usa lib/qrcode.js (MIT). */
(function () {
  "use strict";
  var V = window.VQR = window.VQR || {};

  function matriz(texto, conLogo) {
    var q = qrcode(0, conLogo ? "H" : "Q");   // H aguanta tapar el centro con un logo
    q.addData(texto, "Byte");
    q.make();
    var n = q.getModuleCount(), m = [];
    for (var r = 0; r < n; r++) { m[r] = []; for (var c = 0; c < n; c++) m[r][c] = q.isDark(r, c); }
    return m;
  }
  function esOjo(r, c, n) { return (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7); }
  // Patrones de alineación (versiones 2-10): se dibujan siempre macizos para que los lectores los encuentren.
  var ALIN = { 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50] };
  function esAlineacion(r, c, n) {
    var pos = ALIN[(n - 17) / 4];
    if (!pos) return false;
    for (var i = 0; i < pos.length; i++) for (var j = 0; j < pos.length; j++) {
      var cr = pos[i], cc = pos[j];
      if (esOjo(cr, cc, n)) continue;
      if (Math.abs(r - cr) <= 2 && Math.abs(c - cc) <= 2) return true;
    }
    return false;
  }
  function zonaLogo(r, c, n) {
    var t = Math.ceil(n * 0.22), a = Math.floor((n - t) / 2);
    return r >= a - 1 && r <= a + t && c >= a - 1 && c <= a + t;
  }
  function rr(x, y, w, h, rad) { // ruta de rectángulo redondeado (SVG)
    rad = Math.min(rad, w / 2, h / 2);
    return "M" + (x + rad) + "," + y + "h" + (w - 2 * rad) + "a" + rad + "," + rad + " 0 0 1 " + rad + "," + rad +
      "v" + (h - 2 * rad) + "a" + rad + "," + rad + " 0 0 1 -" + rad + "," + rad + "h-" + (w - 2 * rad) +
      "a" + rad + "," + rad + " 0 0 1 -" + rad + ",-" + rad + "v-" + (h - 2 * rad) + "a" + rad + "," + rad + " 0 0 1 " + rad + ",-" + rad + "z";
  }

  /* Dibujos para el centro del QR (Festivos y Fiestas). Hechos para CheapQR, en una caja de 24×24. */
  V.DIBUJOS = {
    arbol: ["Árbol de Navidad", '<path d="M10.4 19h3.2v4h-3.2z" fill="#7a4a24"/><path d="M12 2.5l5 6h-2.4l4 5h-2.8l4.7 6H3.5l4.7-6H5.4l4-5H7z" fill="#1f8a4c"/><path d="M12 .4l.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2L9.100 2.500l2-.3z" fill="#f5b81f"/><g fill="#e03b3b"><circle cx="10.300" cy="10.500" r="1"/><circle cx="14" cy="12.800" r="1"/><circle cx="8.600" cy="16.800" r="1"/><circle cx="13" cy="17.300" r="1"/></g>'],
    santa: ["Cara de Santa", '<path d="M4 11.500C4 5 8 2 13 2c4 0 7 2.500 8 8.500l-1.500.5-2-3 1 4z" fill="#d42a2f"/><circle cx="21" cy="11.300" r="1.900" fill="#fff" stroke="#c9ced6" stroke-width=".5"/><path d="M4.500 13h15c.8 6.500-3 10-7.500 10s-8.300-3.500-7.500-10z" fill="#fff" stroke="#c9ced6" stroke-width=".5"/><path d="M6.800 12h10.400v2.500c0 2.400-2.300 3.300-5.200 3.300s-5.200-.9-5.200-3.300z" fill="#f6c9a4"/><path d="M12 16.200c-1.400-1.100-3.900-.6-5 1.300 1.900.9 3.900.8 5 0 1.100.8 3.100.9 5 0-1.100-1.900-3.600-2.400-5-1.300z" fill="#fff" stroke="#c9ced6" stroke-width=".4"/><circle cx="9.500" cy="13.700" r=".85" fill="#2b2b33"/><circle cx="14.500" cy="13.700" r=".85" fill="#2b2b33"/><circle cx="12" cy="15.300" r="1.150" fill="#e2675a"/><rect x="3" y="9.600" width="17" height="3.200" rx="1.600" fill="#fff" stroke="#c9ced6" stroke-width=".5"/>'],
    copo: ["Copo de nieve", '<g stroke="#2f7fc4" stroke-width="1.7" stroke-linecap="round" fill="none"><path d="M12 12V2M12 5.2L9.4 3M12 5.2L14.6 3M12 8.6L9.8 6.8M12 8.6L14.2 6.8" transform="rotate(0 12 12)"/><path d="M12 12V2M12 5.2L9.4 3M12 5.2L14.6 3M12 8.6L9.8 6.8M12 8.6L14.2 6.8" transform="rotate(60 12 12)"/><path d="M12 12V2M12 5.2L9.4 3M12 5.2L14.6 3M12 8.6L9.8 6.8M12 8.6L14.2 6.8" transform="rotate(120 12 12)"/><path d="M12 12V2M12 5.2L9.4 3M12 5.2L14.6 3M12 8.6L9.8 6.8M12 8.6L14.2 6.8" transform="rotate(180 12 12)"/><path d="M12 12V2M12 5.2L9.4 3M12 5.2L14.6 3M12 8.6L9.8 6.8M12 8.6L14.2 6.8" transform="rotate(240 12 12)"/><path d="M12 12V2M12 5.2L9.4 3M12 5.2L14.6 3M12 8.6L9.8 6.8M12 8.6L14.2 6.8" transform="rotate(300 12 12)"/></g>'],
    regalo: ["Regalo", '<path d="M12 7C9 7 5.500 6.500 5.500 3.900 5.500 1 10.500.8 12 7zm0 0c3 0 6.500-.5 6.500-3.100C18.500 1 13.500.8 12 7z" fill="none" stroke="#e0a21b" stroke-width="1.800"/><path d="M3.500 12h17v10h-17z" fill="#c62f3a"/><path d="M2 7h20v5H2z" fill="#e0424e"/><path d="M10.300 7h3.400v15h-3.400z" fill="#f5c542"/>'],
    campana: ["Campana", '<circle cx="12" cy="20.500" r="2.200" fill="#b9780f"/><path d="M12 2.500c4.500 0 6.500 3.500 6.500 8 0 4 1 5.500 3 7.500v1.500h-19V18c2-2 3-3.500 3-7.500 0-4.500 2-8 6.500-8z" fill="#f2b51d"/><circle cx="12" cy="2.300" r="1.500" fill="#d42a2f"/>'],
    estrella: ["Estrella", '<polygon points="12.00,1.80 14.76,9.00 22.46,9.40 16.47,14.25 18.47,21.70 12.00,17.50 5.53,21.70 7.53,14.25 1.54,9.40 9.24,9.00" fill="#f2b51d"/>'],
    corazon: ["Corazón", '<path d="M12 22C1 14 1 9 1.500 7.300 2.300 3.900 5.200 2.500 7.500 2.500c2.300 0 3.800 1.500 4.500 3 .7-1.500 2.200-3 4.500-3 2.300 0 5.200 1.400 6 4.800C23 9 23 14 12 22z" fill="#d9304f"/>'],
    flor: ["Flor", '<ellipse cx="12" cy="6" rx="3.4" ry="4.4" fill="#e0578f" transform="rotate(0 12 12)"/><ellipse cx="12" cy="6" rx="3.4" ry="4.4" fill="#e0578f" transform="rotate(60 12 12)"/><ellipse cx="12" cy="6" rx="3.4" ry="4.4" fill="#e0578f" transform="rotate(120 12 12)"/><ellipse cx="12" cy="6" rx="3.4" ry="4.4" fill="#e0578f" transform="rotate(180 12 12)"/><ellipse cx="12" cy="6" rx="3.4" ry="4.4" fill="#e0578f" transform="rotate(240 12 12)"/><ellipse cx="12" cy="6" rx="3.4" ry="4.4" fill="#e0578f" transform="rotate(300 12 12)"/><circle cx="12" cy="12" r="3.2" fill="#f5c542"/>'],
    anillos: ["Anillos", '<g fill="none" stroke="#d99a16" stroke-width="2.300"><circle cx="8.300" cy="14.500" r="6"/><circle cx="15.700" cy="14.500" r="6"/></g><path d="M5.300 3.200h6l1.700 2-4.700 4.300-4.700-4.300z" fill="#5db4e6"/>'],
    pastel: ["Pastel", '<path d="M11 6h2v5h-2z" fill="#4a90d9"/><path d="M12 .8c1.800 2 1.800 4.400 0 4.400s-1.800-2.400 0-4.400z" fill="#f29a1f"/><path d="M3 11.500C3 10.500 4 10 5 10h14c1 0 2 .5 2 1.500V22H3z" fill="#f08cb0"/><path d="M3 11.500C3 10.500 4 10 5 10h14c1 0 2 .5 2 1.500V14c-1.500 2-3 2-4.500 0-1.500 2-3 2-4.500 0-1.500 2-3 2-4.500 0C6 16 4.500 16 3 14z" fill="#fff" stroke="#f08cb0" stroke-width=".6"/><path d="M1.500 21.500h21V23h-21z" fill="#8a5a35"/>'],
    globo: ["Globo", '<path d="M12 17.500c1 2.500-2 3 0 6" fill="none" stroke="#555" stroke-width="1"/><path d="M12 1c4.500 0 7.300 3.300 7.300 7.500 0 4.500-3.800 8.500-7.300 8.500s-7.300-4-7.300-8.500C4.700 4.300 7.500 1 12 1z" fill="#7a4be0"/><path d="M10.500 18.500l1.500-2 1.500 2z" fill="#7a4be0"/><ellipse cx="9.300" cy="6" rx="1.400" ry="2.300" fill="#fff" opacity=".55" transform="rotate(25 9.300 6)"/>'],
    gota: ["Gota de agua", '<path d="M12 1.500s7.500 8.300 7.500 13.700a7.500 7.500 0 0 1-15 0C4.500 9.800 12 1.500 12 1.500z" fill="#3f9fd8"/><path d="M8 14.500c0 2.500 1.500 4 3.500 4.400" fill="none" stroke="#fff" stroke-width="1.500" stroke-linecap="round" opacity=".8"/>'],
    copas: ["Copas de brindis", '<g transform="rotate(14 7 12)"><path d="M3.800 3h6.400l-.5 8c-.2 2-1.300 3-2.700 3s-2.500-1-2.700-3z" fill="#fff3c9" stroke="#c98a12" stroke-width="1.100"/><path d="M4.200 7h5.600l-.3 4c-.2 1.800-1.200 2.600-2.500 2.600s-2.300-.8-2.500-2.600z" fill="#f2b51d"/><path d="M7 14v6.500M4.300 21h5.400" stroke="#c98a12" stroke-width="1.500" stroke-linecap="round"/></g><g transform="rotate(-14 17 12)"><path d="M13.800 3h6.400l-.5 8c-.2 2-1.300 3-2.700 3s-2.500-1-2.700-3z" fill="#fff3c9" stroke="#c98a12" stroke-width="1.100"/><path d="M14.200 7h5.600l-.3 4c-.2 1.800-1.200 2.600-2.500 2.600s-2.300-.8-2.500-2.600z" fill="#f2b51d"/><path d="M17 14v6.500M14.300 21h5.400" stroke="#c98a12" stroke-width="1.500" stroke-linecap="round"/></g>'],
    fuegos: ["Fuegos artificiales", '<g stroke="#d9304f" stroke-width="1.8" stroke-linecap="round"><path d="M9 6.4V1.4000000000000004" transform="rotate(0 9 9)"/><path d="M9 6.4V1.4000000000000004" transform="rotate(45 9 9)"/><path d="M9 6.4V1.4000000000000004" transform="rotate(90 9 9)"/><path d="M9 6.4V1.4000000000000004" transform="rotate(135 9 9)"/><path d="M9 6.4V1.4000000000000004" transform="rotate(180 9 9)"/><path d="M9 6.4V1.4000000000000004" transform="rotate(225 9 9)"/><path d="M9 6.4V1.4000000000000004" transform="rotate(270 9 9)"/><path d="M9 6.4V1.4000000000000004" transform="rotate(315 9 9)"/></g><g stroke="#2f7fc4" stroke-width="1.6" stroke-linecap="round"><path d="M17.5 14.7V11.3" transform="rotate(0 17.5 16.5)"/><path d="M17.5 14.7V11.3" transform="rotate(45 17.5 16.5)"/><path d="M17.5 14.7V11.3" transform="rotate(90 17.5 16.5)"/><path d="M17.5 14.7V11.3" transform="rotate(135 17.5 16.5)"/><path d="M17.5 14.7V11.3" transform="rotate(180 17.5 16.5)"/><path d="M17.5 14.7V11.3" transform="rotate(225 17.5 16.5)"/><path d="M17.5 14.7V11.3" transform="rotate(270 17.5 16.5)"/><path d="M17.5 14.7V11.3" transform="rotate(315 17.5 16.5)"/></g><circle cx="9" cy="9" r="1.300" fill="#f2b51d"/><circle cx="17.500" cy="16.500" r="1" fill="#f2b51d"/><circle cx="5" cy="20" r="1.200" fill="#7a4be0"/><circle cx="20" cy="5" r="1.200" fill="#1f8a4c"/>'],
    reloj: ["Reloj de medianoche", '<circle cx="12" cy="12" r="10" fill="#fff" stroke="#c98a12" stroke-width="2.200"/><g stroke="#2b2b33" stroke-width="1.300" stroke-linecap="round"><path d="M12 4.600v1M12 18.400v1M4.600 12h1M18.400 12h1"/></g><path d="M12 12.500V6M12 12.500L10 7.800" stroke="#5b3df5" stroke-width="1.900" stroke-linecap="round"/><circle cx="12" cy="12.500" r="1.400" fill="#5b3df5"/>'],
    corbata: ["Corbata", '<path d="M8.500 1.500h7l-1.600 5h-3.800z" fill="#234a8c"/><path d="M10.100 7h3.800l3 11-4.900 5-4.900-5z" fill="#2f62b8"/><path d="M9 11l5.300-2.600.6 2.200-6.700 3.400zM7.600 16.200l8.300-4.100.6 2.300-8.200 4.300z" fill="#f2b51d"/>'],
    trofeo: ["Trofeo", '<path d="M6 4H2.500c0 4.500 1.500 7 5 7.500M18 4h3.500c0 4.500-1.500 7-5 7.500" fill="none" stroke="#d99a16" stroke-width="1.800"/><path d="M5.500 2h13v6c0 4.500-2.800 7-6.500 7s-6.500-2.500-6.500-7z" fill="#f2b51d"/><path d="M10.800 14.500h2.400V19h-2.400z" fill="#d99a16"/><path d="M7 19h10v3.500H7z" fill="#7a4a24"/>'],
    paloma: ["Paloma", '<path d="M1.500 9l3.200-1.200C5.300 5.300 9 5 10.300 7.500L12 10c1-4 4-7.500 9-8.500-.2 2-.8 3.500-1.800 4.800 1.300-.1 2.300-.4 3.300-1-.5 6-3.500 10-8 11.700L17 21.500l-4.500-.7L10 18c-3.500-.8-5.500-3.500-5.500-7.500z" fill="#8cc3ea" stroke="#3b82b8" stroke-width=".9" stroke-linejoin="round"/><circle cx="7" cy="8.300" r=".8" fill="#2b2b33"/>'],
    cruz: ["Cruz", '<path d="M9.800 1.500h4.400v6h6v4.400h-6v10.600H9.800V11.900h-6V7.500h6z" fill="#e0a21b" stroke="#b9780f" stroke-width=".7" stroke-linejoin="round"/>']
  };
  /* Qué dibujos salen en cada ocasión. */
  var NAVIDAD = ["arbol", "santa", "copo", "regalo", "campana", "estrella"];
  V.DIBUJOS_DE = { regalo: NAVIDAD, noel: NAVIDAD, nuevo: ["copas", "fuegos", "reloj", "estrella"], amor: ["corazon", "flor", "anillos", "regalo"],
    madre: ["flor", "corazon", "regalo", "estrella"], padre: ["corbata", "trofeo", "corazon", "regalo"],
    boda: ["anillos", "corazon", "copas", "flor", "campana", "paloma"], bautizo: ["paloma", "gota", "cruz", "estrella", "flor"], cumple: ["pastel", "globo", "regalo", "estrella", "fuegos"] };
  V.dibujo = function (k) { return Object.prototype.hasOwnProperty.call(V.DIBUJOS, k) ? V.DIBUJOS[k][1] : ""; };

  /**
   * Devuelve el QR como texto SVG.
   * op: { color, fondo, estilo: 'cuadrado'|'redondo'|'puntos', logo: dataURL|null, centro: clave de V.DIBUJOS }
   */
  V.qrSVG = function (texto, op) {
    op = op || {};
    var dib = op.logo ? "" : V.dibujo(op.centro), conLogo = !!op.logo || !!dib, m = matriz(texto, conLogo), n = m.length, borde = 3, T = n + borde * 2;
    var col = op.color || "#111111", fon = op.fondo || "#ffffff", est = op.estilo || "redondo";
    var d = "";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      if (!m[r][c] || esOjo(r, c, n) || (conLogo && zonaLogo(r, c, n))) continue;
      var x = c + borde, y = r + borde;
      if (est !== "cuadrado" && (esAlineacion(r, c, n) || r === 6 || c === 6)) d += "M" + x + "," + y + "h1v1h-1z";
      else if (est === "puntos") d +="M" + (x + 0.06) + "," + (y + 0.5) + "a.44,.44 0 1,0 .88,0a.44,.44 0 1,0 -.88,0z";
      else if (est === "redondo") d += rr(x, y, 1, 1, 0.3);
      else d += "M" + x + "," + y + "h1v1h-1z";
    }
    var ojos = "", rad = est === "cuadrado" ? 0 : 1.6, rad2 = est === "cuadrado" ? 0 : 0.9;
    [[0, 0], [0, n - 7], [n - 7, 0]].forEach(function (p) {
      var x = p[1] + borde, y = p[0] + borde;
      ojos += '<path fill-rule="evenodd" d="' + (rad ? rr(x, y, 7, 7, rad) + rr(x + 1, y + 1, 5, 5, rad * 0.6) : "M" + x + "," + y + "h7v7h-7zM" + (x + 1) + "," + (y + 1) + "v5h5v-5z") + '"/>';
      ojos += '<path d="' + (rad2 ? rr(x + 2, y + 2, 3, 3, rad2) : "M" + (x + 2) + "," + (y + 2) + "h3v3h-3z") + '"/>';
    });
    var logo = "";
    if (conLogo) {
      var t = Math.ceil(n * 0.22), a = Math.floor((n - t) / 2) + borde;
      logo = '<rect x="' + (a - 0.6) + '" y="' + (a - 0.6) + '" width="' + (t + 1.2) + '" height="' + (t + 1.2) + '" rx="1.4" fill="' + fon + '"/>' +
        (dib ? '<svg x="' + a + '" y="' + a + '" width="' + t + '" height="' + t + '" viewBox="0 0 24 24">' + dib + "</svg>" : '<image href="' + op.logo + '" x="' + a + '" y="' + a + '" width="' + t + '" height="' + t + '" preserveAspectRatio="xMidYMid slice" clip-path="url(#vqrc)"/>' +
        '<clipPath id="vqrc"><rect x="' + a + '" y="' + a + '" width="' + t + '" height="' + t + '" rx="1"/></clipPath>');
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + T + " " + T + '" shape-rendering="geometricPrecision">' +
      '<rect width="' + T + '" height="' + T + '" fill="' + fon + '"/><g fill="' + col + '"><path d="' + d + '"/>' + ojos + "</g>" + logo + "</svg>";
  };

  /** Convierte el SVG en PNG (Blob) del tamaño indicado. */
  V.qrPNG = function (texto, op, tam) {
    tam = tam || 1200;
    var svg = V.qrSVG(texto, op);
    return new Promise(function (ok, mal) {
      var im = new Image();
      im.onload = function () {
        var cv = document.createElement("canvas"); cv.width = cv.height = tam;
        var cx = cv.getContext("2d"); cx.imageSmoothingEnabled = false;
        cx.drawImage(im, 0, 0, tam, tam);
        cv.toBlob(function (b) { b ? ok(b) : mal(new Error("No se pudo crear la imagen.")); }, "image/png");
      };
      im.onerror = function () { mal(new Error("No se pudo crear la imagen.")); };
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  };

  /** Hoja con el QR y un botón debajo. Es un PDF porque una foto no puede llevar un botón que funcione.
   * t: { boton, pie, enlace }. El QR y el botón abren "enlace"; impresa, se escanea. */
  V.hojaQR = function (texto, op, t) {
    var W = 1080, H = 1350, F = '"Segoe UI",system-ui,-apple-system,Roboto,sans-serif', bw;
    return V.qrPNG(texto, op, 760).then(function (b) { return createImageBitmap(b); }).then(function (im) {
      var cv = document.createElement("canvas"), x = cv.getContext("2d");
      cv.width = W; cv.height = H;
      function caja(a, b, w, h, r, c) { x.fillStyle = c; x.beginPath(); if (x.roundRect) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); x.fill(); }
      caja(0, 0, W, H, 0, "#efecff"); caja(40, 40, W - 80, H - 80, 48, "#ffffff"); caja(140, 90, 800, 800, 0, op.fondo || "#ffffff");
      x.drawImage(im, 160, 110, 760, 760);
      x.textAlign = "center"; x.font = "800 60px " + F;
      bw = Math.max(480, x.measureText(t.boton).width + 160);
      caja((W - bw) / 2, 935, bw, 140, 70, "#5b3df5");
      x.fillStyle = "#ffffff"; x.fillText(t.boton, W / 2, 1026);
      x.fillStyle = "#1b1a24"; x.font = "600 36px " + F; x.fillText(t.pie, W / 2, 1150);
      x.fillStyle = "#666377"; x.font = "800 30px " + F; x.fillText("CheapQR", W / 2, 1240);
      return new Promise(function (ok, mal) { cv.toBlob(function (b) { b ? ok(b) : mal(new Error("No se pudo crear la imagen.")); }, "image/jpeg", 0.95); });
    }).then(function (b) { return b.arrayBuffer(); }).then(function (jpg) {
      // PDF mínimo de una página: la imagen de fondo y dos zonas que se tocan (QR y botón).
      var k = 0.4, partes = [], largo = 0, pos = [], uri = encodeURI(t.enlace).replace(/[()\\]/g, "\\$&");
      function pon(p) { partes.push(p); largo += p.length === undefined ? p.byteLength : p.length; }
      function obj(n, c) { pos[n] = largo; pon(n + " 0 obj\n" + c + "\nendobj\n"); }
      function zona(a, b, w, h) { return "<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect [" + [a * k, (H - b - h) * k, (a + w) * k, (H - b) * k].map(function (v) { return v.toFixed(1); }).join(" ") + "] /A << /S /URI /URI (" + uri + ") >> >>"; }
      pon("%PDF-1.4\n");
      obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
      obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
      obj(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + W * k + " " + H * k + "] /Resources << /XObject << /I 5 0 R >> >> /Contents 4 0 R /Annots [6 0 R 7 0 R] >>");
      var c = "q " + W * k + " 0 0 " + H * k + " 0 0 cm /I Do Q";
      obj(4, "<< /Length " + c.length + " >>\nstream\n" + c + "\nendstream");
      pos[5] = largo;
      pon("5 0 obj\n<< /Type /XObject /Subtype /Image /Width " + W + " /Height " + H + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpg.byteLength + " >>\nstream\n");
      pon(jpg); pon("\nendstream\nendobj\n");
      obj(6, zona((W - bw) / 2, 935, bw, 140)); obj(7, zona(160, 110, 760, 760));
      var xref = largo;
      pon("xref\n0 8\n0000000000 65535 f \n" + [1, 2, 3, 4, 5, 6, 7].map(function (n) { return ("000000000" + pos[n]).slice(-10) + " 00000 n \n"; }).join("") +
        "trailer\n<< /Size 8 /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF\n");
      return new Blob(partes, { type: "application/pdf" });
    });
  };

  /** Lee una imagen del servidor como dataURL (para incrustar el logo en el QR descargado). */
  V.aDataURL = function (url) {
    return fetch(url, { credentials: "same-origin" }).then(function (r) { return r.blob(); }).then(function (b) {
      return new Promise(function (ok) { var fr = new FileReader(); fr.onload = function () { ok(fr.result); }; fr.readAsDataURL(b); });
    });
  };

  V.descargar = function (blob, nombre) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  };
})();
