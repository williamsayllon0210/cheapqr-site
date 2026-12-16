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

  /**
   * Devuelve el QR como texto SVG.
   * op: { color, fondo, estilo: 'cuadrado'|'redondo'|'puntos', logo: dataURL|null }
   */
  V.qrSVG = function (texto, op) {
    op = op || {};
    var conLogo = !!op.logo, m = matriz(texto, conLogo), n = m.length, borde = 3, T = n + borde * 2;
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
        '<image href="' + op.logo + '" x="' + a + '" y="' + a + '" width="' + t + '" height="' + t + '" preserveAspectRatio="xMidYMid slice" clip-path="url(#vqrc)"/>' +
        '<clipPath id="vqrc"><rect x="' + a + '" y="' + a + '" width="' + t + '" height="' + t + '" rx="1"/></clipPath>';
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
