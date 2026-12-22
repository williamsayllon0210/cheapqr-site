/* CheapQR — editor de un QR: página del negocio + diseño + activación */
(function () {
  "use strict";
  var V = window.VQR, esc = V.esc;
  var $ = function (id) { return document.getElementById(id); };
  var ID = new URLSearchParams(location.search).get("id") || "";
  var qr = null, cuenta = null;
  var tGuardar = null, guardando = null, pendiente = false, tVista = null;
  var logoCache = {}, F = null; // F: formulario de Festivos y Fiestas

  var PALETA = ["#5b3df5", "#0f766e", "#2563eb", "#db2777", "#dc2626", "#ea580c", "#ca8a04", "#16a34a", "#111827", "#7c3aed"];
  var REDES = [
    ["instagram", "Instagram", "#d62976", "IG", "@minegocio"], ["facebook", "Facebook", "#1877f2", "f", "facebook.com/minegocio"],
    ["tiktok", "TikTok", "#111111", "♪", "@minegocio"], ["youtube", "YouTube", "#ff0000", "▶", "@minegocio"],
    ["x", "X (Twitter)", "#111111", "X", "@minegocio"], ["linkedin", "LinkedIn", "#0a66c2", "in", "linkedin.com/company/…"],
    ["pinterest", "Pinterest", "#e60023", "P", "@minegocio"], ["telegram", "Telegram", "#229ed9", "✈", "@minegocio"]
  ];

  /* ---------------- Utilidades de formulario ---------------- */
  function leerK(obj, k) { return k.split(".").reduce(function (o, p) { return o ? o[p] : ""; }, obj) || ""; }
  function ponerK(obj, k, v) { var ps = k.split("."), o = obj; for (var i = 0; i < ps.length - 1; i++) o = o[ps[i]]; o[ps[ps.length - 1]] = v; }

  function recoger() {
    var p = JSON.parse(JSON.stringify(qr.pagina));
    if (p.tipo) return p; // Festivos y Fiestas: el formulario ya escribió los cambios
    document.querySelectorAll("[data-k]").forEach(function (el) { ponerK(p, el.dataset.k, el.value); });
    p.enlaces = [];
    document.querySelectorAll("#enlaces .enl-fila").forEach(function (f) {
      var t = f.querySelector("[data-e=texto]").value.trim(), u = f.querySelector("[data-e=url]").value.trim();
      if (t || u) p.enlaces.push({ texto: t, url: u });
    });
    return p;
  }

  /* ---------------- Guardado automático ---------------- */
  function marca(txt, ok) { var g = $("guardado"); g.textContent = txt; g.classList.toggle("ok", !!ok); }
  function programar() {
    pendiente = true; marca("Cambios sin guardar…");
    clearTimeout(tGuardar); tGuardar = setTimeout(guardar, 900);
  }
  function guardar() {
    clearTimeout(tGuardar);
    if (guardando) { return guardando.then(function () { if (pendiente) return guardar(); }); }
    if (!pendiente) return Promise.resolve();
    pendiente = false;
    var datos = { id: ID, pagina: recoger(), diseno: qr.diseno };
    marca("Guardando…");
    guardando = V.api("qr_guardar", datos).then(function (r) {
      // Conservamos lo escrito en pantalla; tomamos del servidor imágenes y estado.
      qr.pagina.galeria = r.qr.pagina.galeria; qr.pagina.logo = r.qr.pagina.logo; qr.pagina.portada = r.qr.pagina.portada;
      if (!qr.pagina.tipo) qr.pagina.nombre = r.qr.pagina.nombre;
      qr.pagina.color = r.qr.pagina.color; qr.diseno = r.qr.diseno;
      qr.estado = r.qr.estado; qr.escaneos = r.qr.escaneos;
      titulo(); marca("✓ Guardado", true); refrescarVista();
    }).catch(function (e) {
      pendiente = true; marca("No se pudo guardar"); V.aviso(e.message, "bad");
    }).finally(function () { guardando = null; });
    return guardando;
  }
  window.addEventListener("beforeunload", function (e) { if (pendiente || guardando) { guardar(); e.preventDefault(); e.returnValue = ""; } });

  function refrescarVista() {
    clearTimeout(tVista);
    tVista = setTimeout(function () {
      var f = $("vista");
      try { var y = f.contentWindow.scrollY; f.onload = function () { try { f.contentWindow.scrollTo(0, y); } catch (e) {} }; } catch (e) {}
      f.src = "q/?id=" + encodeURIComponent(ID) + "&preview=1" + (qr.pagina.tipo ? "&abierto=1" : "") + "&t=" + Date.now();
    }, 400);
  }

  /* ---------------- Pintar ---------------- */
  function titulo() {
    $("titulo").textContent = qr.pagina.nombre || "Nuevo QR";
    document.title = (qr.pagina.nombre || "Nuevo QR") + " — CheapQR";
  }

  function pintarColores() {
    var c = $("colores"), act = qr.pagina.color;
    c.innerHTML = PALETA.map(function (h) {
      return '<button type="button" style="background:' + h + '" data-color="' + h + '" aria-label="Color ' + h + '" aria-pressed="' + (h === act) + '"></button>';
    }).join("") + '<input type="color" id="color-libre" value="' + esc(act) + '" title="Otro color" aria-label="Elegir otro color">';
  }

  function pintarRedes() {
    $("redes").innerHTML = REDES.map(function (r) {
      return '<div class="campo"><label class="f" for="r-' + r[0] + '">' + r[1] + '</label><div class="red-inp"><span class="ic" style="background:' + r[2] + '">' + r[3] +
        '</span><input class="inp" id="r-' + r[0] + '" data-k="redes.' + r[0] + '" placeholder="' + esc(r[4]) + '"></div></div>';
    }).join("");
  }

  function pintarZona(tipo) {
    var z = document.querySelector('.zona[data-tipo="' + tipo + '"]'), f = qr.pagina[tipo];
    z.querySelectorAll("img,.quitar").forEach(function (n) { n.remove(); });
    z.querySelector(".ph").style.visibility = f ? "hidden" : "visible";
    if (f) {
      z.insertAdjacentHTML("beforeend", '<img src="' + V.img(ID, f) + '" alt=""><button type="button" class="quitar" data-quitar="' + esc(f) + '">Quitar</button>');
    }
  }

  function pintarGaleria() {
    var g = qr.pagina.galeria;
    $("galeria").innerHTML = g.map(function (it, i) {
      return '<div class="gal-it"><div class="im" style="background-image:url(\'' + V.img(ID, it.img) + '\')"></div>' +
        '<input data-gtit="' + i + '" value="' + esc(it.titulo) + '" maxlength="100" placeholder="Título (opcional)" aria-label="Título de la foto ' + (i + 1) + '">' +
        '<div class="acc"><span><button type="button" data-mover="' + i + '" data-dir="-1" aria-label="Mover antes"' + (i === 0 ? " disabled" : "") + '>←</button>' +
        '<button type="button" data-mover="' + i + '" data-dir="1" aria-label="Mover después"' + (i === g.length - 1 ? " disabled" : "") + '>→</button></span>' +
        '<button type="button" class="x" data-quitar="' + esc(it.img) + '">Quitar</button></div></div>';
    }).join("");
    $("zona-gal").classList.toggle("hidden", g.length >= maxFotos());
  }

  function filaEnlace(t, u) {
    var d = document.createElement("div");
    d.className = "enl-fila";
    d.innerHTML = '<input class="inp" data-e="texto" maxlength="60" placeholder="Texto del botón (ej.: Ver menú)" value="' + esc(t) + '">' +
      '<input class="inp" data-e="url" placeholder="https://…" value="' + esc(u) + '">' +
      '<button type="button" class="btn btn-g btn-sm" data-quitar-enl aria-label="Quitar botón">Quitar</button>';
    $("enlaces").appendChild(d);
    return d;
  }

  function maxFotos() { return (!qr.pagina.tipo && cuenta && cuenta.fotos) || 12; }
  /** ¿Funciona este QR al escanearlo ahora mismo? */
  function vivo() { return qr.estado === "activo" && V.pagado(qr, cuenta); }
  function fechaHora(iso) {
    return new Date(iso).toLocaleString(window.CheapQR && window.CheapQR.lang === "en" ? "en-US" : "es", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  }

  /** Tarjeta de estado de Festivos y Fiestas: cada QR se paga aparte, sin prueba ni planes. */
  function estadoEspecial() {
    var g = qr.pago || {}, pagado = V.pagado(qr), precio = V.usd(V.PRECIO_ESPECIAL), borra = V.fechaBorrado(qr);
    function cab(t, ok) { return '<div class="fila-e"><strong>Estado</strong><span class="tag tag-' + (ok ? "ok" : "warn") + '">' + t + "</span></div>"; }
    var renueva = '<p class="ayuda" style="margin-top:-6px"><b>' + (g.cancela ? "Cancelado: funciona hasta el " : "Se renueva el ") + V.fecha(g.hasta) + "</b></p>";
    var gestion = '<div style="display:flex;gap:6px;margin-top:6px"><button class="btn btn-g btn-sm" style="flex:1" type="button" id="esp-facturas">Facturas y tarjeta</button>' +
      (g.cancela ? "" : '<button class="btn btn-g btn-sm" style="flex:1" type="button" id="esp-cancelar">Cancelar pago</button>') + "</div>";
    if (vivo()) return cab("● Activo", 1) + "<p>Tu QR funciona. Los cambios que hagas se ven al momento.</p>" + envio() + renueva + numeros() +
      '<button class="btn btn-g btn-sm btn-block" style="margin-top:6px" type="button" id="apagar">Apagar este QR</button>' + gestion;
    if (pagado) return cab("Apagado") + "<p>Este QR está pagado. Enciéndelo cuando quieras.</p>" + renueva +
      '<button class="btn btn-p btn-lg btn-block" type="button" id="encender">Encender este QR</button>' + gestion;
    var aviso = borra ? '<p class="ayuda"><b>Si no vuelves a pagar, sus datos se borrarán el ' + borra + "</b></p>" : "";
    if (g.sub) return cab("Pausado") + "<p>No pudimos cobrar la renovación. Actualiza tu tarjeta y el mismo QR volverá a funcionar.</p>" + aviso +
      '<button class="btn btn-p btn-lg btn-block" type="button" id="esp-facturas">Actualizar mi tarjeta</button>';
    return cab(borra ? "Pausado" : "Borrador") +
      "<p>" + (borra ? "El pago de este QR terminó. Vuelve a pagar y funcionará el mismo QR impreso." : "Ahora solo tú puedes ver tu página. Al pagar, tu QR se enciende y puedes descargarlo y enviarlo.") + "</p>" + aviso +
      '<button class="btn btn-p btn-lg btn-block" type="button" id="esp-pagar">Pagar ' + precio + " y activar</button>" +
      '<p class="ayuda" style="margin-top:10px">' + precio + " al mes por este QR. Se renueva cada mes y puedes cancelar cuando quieras. A los 3 meses del último pago se borran sus datos.</p>";
  }
  /** Texto que acompaña al enlace, en el idioma de la presentación. */
  function textoEnvio() {
    var p = qr.pagina, en = p.idioma === "en", n = p.tipo === "fiesta" && p.nombre ? p.nombre.trim() : "";
    var t = p.tipo !== "fiesta" ? (en ? "I have a surprise for you 🎁 Tap to open it:" : "Tengo una sorpresa para ti 🎁 Toca para abrirla:") :
      n ? (en ? "You're invited 🎉 " + n + ". Tap to open your invitation:" : "Tienes una invitación 🎉 " + n + ". Toca para abrirla:") :
      (en ? "You're invited 🎉 Tap to open your invitation:" : "Tienes una invitación 🎉 Toca para abrirla:");
    return t + " " + urlEnvio();
  }
  /** Enlace para mensajes: abre lo mismo que el QR, pero WhatsApp y otros lo muestran como la imagen de un QR (carpeta v/). */
  function urlEnvio() {
    var p = qr.pagina;
    return qr.url.replace("/q/?id=", "/v/" + (p.tipo === "fiesta" ? p.evento : p.escena) + "-" + (p.idioma === "en" ? "en" : "es") + ".html?id=");
  }
  function descargarTarjeta(b) {
    var p = qr.pagina, en = p.idioma === "en", enlace = navigator.clipboard ? navigator.clipboard.writeText(urlEnvio()).then(function () { return true; }, function () { return false; }) : Promise.resolve(false);
    b.disabled = true;
    opcionesQR().then(function (op) {
      return V.tarjetaQR(qr.url, op, { titulo: p.tipo === "fiesta" ? (en ? "You have an invitation" : "Tienes una invitación") : (en ? "You have a surprise" : "Tienes una sorpresa"),
        nombre: (p.nombre || "").trim(), pie: en ? "Scan me with your phone camera" : "Escanéame con la cámara del celular", enlace: qr.url.replace(/^https?:\/\//, "") });
    }).then(function (im) {
      V.descargar(im, nombreArchivo("png").replace(/\.png$/, "-link.png"));
      return enlace;
    }).then(function (ok) { V.aviso(ok ? "Imagen descargada y link copiado. Envíalos juntos en el mensaje." : "Imagen descargada. Copia también el link y envíalos juntos.", "ok"); })
      .catch(function (e) { V.aviso(e.message, "bad"); }).then(function () { b.disabled = false; });
  }
  /** Enviar sin escanear: quien recibe el enlace lo toca y se abre lo mismo que con el QR. */
  function envio() {
    var otra = navigator.share || navigator.maxTouchPoints > 0;
    return '<div class="envio"><b>Envíalo por mensaje</b><p class="ayuda">Llega como la imagen de un QR. La tocan y se abre, sin escanear.</p>' +
      '<a class="btn btn-wa btn-block" data-enviar="wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(textoEnvio()) + '">Enviar por WhatsApp</a>' +
      '<div class="envio-2">' + (otra ? '<button class="btn btn-s btn-sm" type="button" data-enviar="otra">Mensaje u otra app</button>' : "") +
      '<button class="btn btn-s btn-sm" type="button" data-enviar="copiar">Copiar enlace</button></div>' +
      '<div class="envio-2"><button class="btn btn-s btn-sm" type="button" data-enviar="imagen">Descargar imagen con link</button>' +
      '<button class="btn btn-s btn-sm envio-i" type="button" data-enviar="info" aria-expanded="false" aria-label="Cómo funciona la imagen con link">!</button></div>' +
      '<div class="envio-info hidden"><p><b>La imagen que se toca:</b> usa «Enviar por WhatsApp» o pega el link en un mensaje. Aparece la imagen de un QR y, al tocarla, se abre tu página.</p>' +
      "<p><b>La imagen descargada:</b> se puede imprimir y escanear. Una foto sola no se puede tocar, por eso copiamos también el link: pégalo en el mismo mensaje.</p></div></div>";
  }
  function copiarEnlace(u) {
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { V.aviso("Enlace copiado.", "ok"); })
      .catch(function () { V.aviso(u); });
  }
  function enviar(e) {
    var b = e.target.closest("[data-enviar]");
    if (!b) return;
    // El nombre o el idioma pueden haber cambiado desde que se dibujó el botón.
    if (b.dataset.enviar === "wa") b.href = "https://wa.me/?text=" + encodeURIComponent(textoEnvio());
    else if (b.dataset.enviar === "copiar") copiarEnlace(urlEnvio());
    else if (b.dataset.enviar === "imagen") descargarTarjeta(b);
    else if (b.dataset.enviar === "info") b.setAttribute("aria-expanded", b.closest(".envio").querySelector(".envio-info").classList.toggle("hidden") ? "false" : "true");
    else if (navigator.share) navigator.share({ text: textoEnvio() }).catch(function () {});
    else location.href = "sms:?&body=" + encodeURIComponent(textoEnvio());
  }
  function numeros() {
    return '<div class="stats" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:#faf9fd;border-radius:12px;padding:10px;text-align:center;margin-bottom:12px">' +
      [[qr.escaneos.total, "escaneos"], [qr.escaneos.ultimos7, "7 días"], [qr.escaneos.hoy, "hoy"]].map(function (x) {
        return "<div><b>" + x[0] + '</b><br><span style="font-size:12px;color:var(--mu)">' + x[1] + "</span></div>";
      }).join("") + "</div>";
  }

  function pintarEstado() {
    var e = $("estado"), c = cuenta || {}, libres = (c.capacidad || 0) - (c.usados || 0), h;
    if (qr.pagina.tipo) { e.innerHTML = estadoEspecial(); return; }
    if (vivo()) {
      h = '<div class="fila-e"><strong>Estado</strong><span class="tag tag-ok">● Activo</span></div>' +
        '<p>Tu QR funciona. Los cambios que hagas se ven al momento.</p>' +
        (c.estado === "prueba" ? '<p class="ayuda" style="margin-top:-6px"><b>Prueba gratis: termina el ' + fechaHora(c.prueba_hasta) + "</b></p>" : "") +
        numeros() +
        '<button class="btn btn-s btn-sm btn-block" type="button" id="copiar">Copiar enlace de mi página</button>' +
        (c.estado === "prueba" ? '<a class="btn btn-p btn-sm btn-block" style="margin-top:8px" href="planes.html">Elegir un plan</a>' : "") +
        '<button class="btn btn-g btn-sm btn-block" style="margin-top:6px" type="button" id="apagar">Apagar este QR</button>';
    } else if (qr.estado === "activo") {
      h = '<div class="fila-e"><strong>Estado</strong><span class="tag tag-warn">Pausado</span></div>' +
        "<p>" + (c.estado === "prueba_vencida" ? "Tu prueba gratis terminó." : "Tu plan venció.") + " Quien escanee tu QR verá que la página no está disponible. Elige un plan y vuelve a funcionar el mismo QR impreso.</p>" +
        '<a class="btn btn-p btn-lg btn-block" href="planes.html">Ver planes</a>';
    } else if (c.estado === "nueva") {
      h = '<div class="fila-e"><strong>Estado</strong><span class="tag tag-warn">Borrador</span></div>' +
        "<p>Ahora solo tú puedes ver tu página. Pruébala gratis 3 días: tu QR funcionará al escanearlo y podrás descargarlo.</p>" +
        '<button class="btn btn-p btn-lg btn-block" type="button" id="probar">Probar gratis 3 días</button>' +
        '<a class="btn btn-g btn-sm btn-block" style="margin-top:6px" href="planes.html">o elige un plan</a>';
    } else if (libres > 0) {
      h = '<div class="fila-e"><strong>Estado</strong><span class="tag tag-warn">Apagado</span></div>' +
        "<p>Tienes lugar en tu plan para encender este QR.</p>" +
        '<button class="btn btn-p btn-lg btn-block" type="button" id="encender">Encender este QR</button>' +
        '<p class="ayuda" style="text-align:center;margin-top:8px"><span>QR encendidos</span> <b>' + c.usados + "</b> <span>de</span> <b>" + c.capacidad + "</b></p>";
    } else {
      h = '<div class="fila-e"><strong>Estado</strong><span class="tag tag-warn">Apagado</span></div>' +
        "<p>" + (c.capacidad > 0 ? "Ya usas todos los QR de tu plan. Añade un QR extra o apaga otro para encender este." :
          c.estado === "prueba" ? "Tu prueba gratis incluye 1 QR. Elige un plan para encender más." : "Elige un plan para que tu QR funcione al escanearlo.") + "</p>" +
        '<a class="btn btn-p btn-lg btn-block" href="planes.html">Ver planes</a>';
    }
    e.innerHTML = h;
  }

  function pintarDiseno() {
    var d = qr.diseno;
    $("d-color").value = d.color; $("d-fondo").value = d.fondo;
    document.querySelectorAll("#estilos button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.e === d.estilo ? "true" : "false"); });
    document.querySelectorAll("#centros button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.c === (d.centro || "") ? "true" : "false"); });
    $("d-logo").checked = !!d.logo && !!qr.pagina.logo;
    $("d-logo").disabled = !qr.pagina.logo;
    $("d-logo").parentNode.title = qr.pagina.logo ? "" : "Primero sube tu logo en «Tu negocio»";
    $("aviso-contraste").classList.toggle("hidden", contraste(d.color, d.fondo) >= 3);
    dibujarQR();
  }

  function lum(hex) {
    var c = [1, 3, 5].map(function (i) { var v = parseInt(hex.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contraste(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

  function logoDataURL() {
    var f = qr.pagina.logo;
    if (!qr.diseno.logo || !f) return Promise.resolve(null);
    if (logoCache[f]) return Promise.resolve(logoCache[f]);
    return V.aDataURL(V.img(ID, f)).then(function (d) { logoCache[f] = d; return d; }).catch(function () { return null; });
  }
  function opcionesQR() {
    return logoDataURL().then(function (logo) {
      return { color: qr.diseno.color, fondo: qr.diseno.fondo, estilo: qr.diseno.estilo, logo: logo, centro: qr.pagina.tipo ? qr.diseno.centro : "" };
    });
  }
  function dibujarQR() {
    opcionesQR().then(function (op) {
      $("qr-vista").innerHTML = V.qrSVG(qr_url(), op);
      $("qr-vista").classList.toggle("bloq", !vivo());
    });
  }
  function qr_url() { return qr.url; }

  /** Solo los dibujos de la ocasión elegida. Si el que tenía no va con ella, pasa al primero de la nueva. */
  function pintarCentros() {
    var l = V.DIBUJOS_DE[qr.pagina.tipo === "fiesta" ? qr.pagina.evento : qr.pagina.escena] || [];
    if (qr.diseno.centro && l.indexOf(qr.diseno.centro) < 0) qr.diseno.centro = l[0] || "";
    $("centros").innerHTML = '<button type="button" data-c="">Ninguno</button>' + l.map(function (k) {
      return '<button type="button" data-c="' + k + '" title="' + V.DIBUJOS[k][0] + '" aria-label="' + V.DIBUJOS[k][0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + V.dibujo(k) + "</svg></button>";
    }).join("");
  }

  /** Festivos y Fiestas usan su propio formulario; el resto del editor es el mismo. */
  function pintarEspecial() {
    document.querySelectorAll("[data-especial]").forEach(function (x) { x.classList.remove("hidden"); });
    document.querySelectorAll("[data-negocio]").forEach(function (x) { x.classList.add("hidden"); });
    pintarCentros();
    $("esp-caja").classList.remove("hidden"); $("esp-fotos").classList.remove("hidden");
    if (qr.pagina.tipo === "fiesta") { $("ir-invitados").href = "invitados.html?id=" + encodeURIComponent(ID); $("ir-invitados").classList.remove("hidden"); }
    F = window.Formulario($("especial"), qr.pagina, { editor: true, ocasion: function () { pintarCentros(); pintarDiseno(); }, cambio: function () { titulo(); programar(); } });
  }

  function pintarTodo() {
    if (qr.pagina.tipo) pintarEspecial();
    titulo();
    document.querySelectorAll("[data-k]").forEach(function (el) { el.value = leerK(qr.pagina, el.dataset.k); });
    pintarColores(); pintarZona("logo"); pintarZona("portada"); pintarGaleria();
    $("enlaces").innerHTML = ""; qr.pagina.enlaces.forEach(function (e) { filaEnlace(e.texto, e.url); });
    pintarEstado(); pintarDiseno();
    $("ver-pagina").href = "q/?id=" + encodeURIComponent(ID);
    refrescarVista();
  }

  /* ---------------- Fotos ---------------- */
  function subirArchivos(tipo, archivos) {
    var lista = [].slice.call(archivos || []).filter(function (f) { return /^image\//.test(f.type); });
    if (!lista.length) { V.aviso("Elige una imagen (JPG, PNG o WEBP).", "bad"); return; }
    if (tipo !== "galeria") lista = lista.slice(0, 1);
    else if (qr.pagina.galeria.length + lista.length > maxFotos()) {
      V.aviso("Solo caben " + maxFotos() + " fotos. Se subirán las primeras " + Math.max(0, maxFotos() - qr.pagina.galeria.length) + ".", "bad");
      lista = lista.slice(0, Math.max(0, maxFotos() - qr.pagina.galeria.length));
    }
    var z = document.querySelector('.zona[data-tipo="' + tipo + '"]');
    z.classList.add("subiendo");
    var cadena = guardar();
    lista.forEach(function (f) {
      cadena = cadena.then(function () {
        if (f.size > 5 * 1024 * 1024) { V.aviso("«" + f.name + "» pesa más de 5 MB y no se subió.", "bad"); return; }
        return V.subir(ID, tipo, f).then(function (r) {
          qr.pagina.logo = r.qr.pagina.logo; qr.pagina.portada = r.qr.pagina.portada; qr.pagina.galeria = r.qr.pagina.galeria;
        }).catch(function (e) { V.aviso(e.message, "bad"); });
      });
    });
    cadena.finally(function () {
      z.classList.remove("subiendo");
      pintarZona("logo"); pintarZona("portada"); pintarGaleria(); pintarDiseno(); refrescarVista();
      marca("✓ Guardado", true);
    });
  }

  function quitarImagen(img) {
    guardar().then(function () { return V.api("borrar_img", { id: ID, img: img }); }).then(function (r) {
      qr.pagina.logo = r.qr.pagina.logo; qr.pagina.portada = r.qr.pagina.portada; qr.pagina.galeria = r.qr.pagina.galeria; qr.diseno = r.qr.diseno;
      pintarZona("logo"); pintarZona("portada"); pintarGaleria(); pintarDiseno(); refrescarVista();
    }).catch(function (e) { V.aviso(e.message, "bad"); });
  }

  /* ---------------- Descargas y pago ---------------- */
  function nombreArchivo(ext) {
    var n = (qr.pagina.nombre || "mi-qr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
    return "qr-" + (n || "negocio") + "." + ext;
  }
  function descargar(tipo) {
    if (!vivo()) {
      V.aviso(!qr.pagina.tipo ? "Primero enciende tu QR (prueba gratis o plan) para descargarlo." :
        V.pagado(qr) ? "Primero enciende tu QR para descargarlo." : "Primero paga tu QR para descargarlo y enviarlo.", "bad");
      $("estado").scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    opcionesQR().then(function (op) {
      if (tipo === "svg") V.descargar(new Blob([V.qrSVG(qr.url, op)], { type: "image/svg+xml" }), nombreArchivo("svg"));
      else return V.qrPNG(qr.url, op, 1500).then(function (b) { V.descargar(b, nombreArchivo("png")); });
    }).catch(function (e) { V.aviso(e.message, "bad"); });
  }
  function nombreListo() {
    if (F) {
      if (qr.pagina.nombre.trim()) return true;
      V.aviso("Antes de activarlo, escribe el nombre.", "bad"); F.enfocar("nombre"); return false;
    }
    if ($("f-nombre").value.trim()) return true;
    V.aviso("Antes de activarlo, escribe el nombre de tu negocio.", "bad");
    $("f-nombre").focus(); $("f-nombre").scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  }
  function abrirPrueba() {
    if (!nombreListo()) return;
    $("mp-form").classList.remove("hidden"); $("mp-hecho").classList.add("hidden");
    V.abrir("m-pago");
  }
  /** Ejecuta una acción del plan (prueba, encender, apagar) y repinta. */
  function accionPlan(nombre, btn, alTerminar) {
    if (btn) { btn.disabled = true; }
    return guardar().then(function () { return V.api(nombre, { id: ID }); }).then(function (c) {
      cuenta = c;
      return V.api("qr_get", { id: ID });
    }).then(function (r) {
      qr.estado = r.qr.estado; qr.escaneos = r.qr.escaneos;
      pintarEstado(); dibujarQR(); refrescarVista();
      if (alTerminar) alTerminar();
    }).catch(function (e) { V.aviso(e.message, "bad"); })
      .finally(function () { if (btn) btn.disabled = false; });
  }
  /** Lleva a la página segura de Stripe (pagar, tarjeta o cancelar) y vuelve a este editor. */
  function irAStripe(accion, datos, btn) {
    var texto = btn.textContent;
    btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Procesando…';
    guardar().then(function () {
      if (pendiente) throw new Error("No se pudo guardar");
      return V.api(accion, Object.assign({ id: ID }, datos));
    }).then(function (r) { location.href = r.url; })
      .catch(function (e) { V.aviso(e.message, "bad"); btn.disabled = false; btn.textContent = texto; });
  }
  function volverDeStripe(estado) {
    if (!estado || !qr.pagina.tipo) return;
    history.replaceState(null, "", location.pathname + "?id=" + encodeURIComponent(ID));
    if (estado === "cancelado") { V.aviso("No se hizo ningún cobro.", "ok"); return; }
    if (estado === "ok") V.aviso("¡Pago recibido! Encendiendo tu QR…", "ok");
    var intentos = 0;
    (function mirar() {
      V.api("revisar").catch(function () {}).then(function () { return V.api("qr_get", { id: ID }); }).then(function (r) {
        qr.estado = r.qr.estado; qr.pago = r.qr.pago; qr.escaneos = r.qr.escaneos;
        pintarEstado(); dibujarQR(); refrescarVista();
        if (estado !== "ok") return;
        if (vivo()) { $("mp-form").classList.add("hidden"); $("mp-envio").innerHTML = qr.pagina.tipo ? envio() : ""; $("mp-hecho").classList.remove("hidden"); V.abrir("m-pago"); return; }
        if (++intentos < 6) setTimeout(mirar, 2500);
        else V.aviso("Tu pago se está procesando. Recarga la página en un minuto.", "ok");
      }).catch(function (e) { V.aviso(e.message, "bad"); });
    })();
  }
  function pagar(btn) {
    btn.innerHTML = '<span class="spin"></span> Procesando…';
    accionPlan("prueba", btn, function () { $("mp-form").classList.add("hidden"); $("mp-hecho").classList.remove("hidden"); })
      .finally(function () { btn.textContent = "Empezar mi prueba gratis"; });
  }

  /* ---------------- Eventos ---------------- */
  function eventos() {
    var form = $("form");
    form.addEventListener("input", function (e) {
      var t = e.target;
      if (t.closest("#especial")) return;
      if (t.dataset.gtit != null) { qr.pagina.galeria[+t.dataset.gtit].titulo = t.value; }
      if (t.id === "color-libre") { qr.pagina.color = t.value; ponerColor(t.value, false); }
      if (t.dataset.k === "nombre") { qr.pagina.nombre = t.value; titulo(); }
      if (t.type !== "file") programar();
    });
    function ponerColor(h, repintar) {
      qr.pagina.color = h;
      document.querySelectorAll("#colores [data-color]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.color === h ? "true" : "false"); });
      if (repintar) $("color-libre").value = h;
    }
    form.addEventListener("click", function (e) {
      var c = e.target.closest("[data-color]");
      if (c) { ponerColor(c.dataset.color, true); programar(); return; }
      var q = e.target.closest("[data-quitar]");
      if (q) { e.preventDefault(); e.stopPropagation(); quitarImagen(q.dataset.quitar); return; }
      var m = e.target.closest("[data-mover]");
      if (m) {
        var i = +m.dataset.mover, j = i + +m.dataset.dir, g = qr.pagina.galeria;
        if (j < 0 || j >= g.length) return;
        var tmp = g[i]; g[i] = g[j]; g[j] = tmp;
        pintarGaleria(); programar(); return;
      }
      if (e.target.closest("[data-quitar-enl]")) { e.target.closest(".enl-fila").remove(); programar(); }
    });
    $("add-enlace").addEventListener("click", function () {
      if (document.querySelectorAll("#enlaces .enl-fila").length >= 8) { V.aviso("Puedes poner hasta 8 botones.", "bad"); return; }
      filaEnlace("", "").querySelector("input").focus();
    });
    // Zonas de fotos: clic, cambio y arrastrar
    document.querySelectorAll(".zona").forEach(function (z) {
      var inp = z.querySelector("input[type=file]");
      inp.addEventListener("change", function () { subirArchivos(z.dataset.tipo, inp.files); inp.value = ""; });
      ["dragenter", "dragover"].forEach(function (ev) { z.addEventListener(ev, function (e) { e.preventDefault(); z.classList.add("sobre"); }); });
      ["dragleave", "drop"].forEach(function (ev) { z.addEventListener(ev, function (e) { e.preventDefault(); z.classList.remove("sobre"); }); });
      z.addEventListener("drop", function (e) { subirArchivos(z.dataset.tipo, e.dataTransfer.files); });
    });
    // Diseño del QR
    $("d-color").addEventListener("input", function () { qr.diseno.color = this.value; pintarDiseno(); programar(); });
    $("d-fondo").addEventListener("input", function () { qr.diseno.fondo = this.value; pintarDiseno(); programar(); });
    $("estilos").addEventListener("click", function (e) { var b = e.target.closest("[data-e]"); if (!b) return; qr.diseno.estilo = b.dataset.e; pintarDiseno(); programar(); });
    $("centros").addEventListener("click", function (e) { var b = e.target.closest("[data-c]"); if (!b) return; qr.diseno.centro = b.dataset.c; pintarDiseno(); programar(); });
    $("d-logo").addEventListener("change", function () { qr.diseno.logo = this.checked; pintarDiseno(); programar(); });
    $("dl-png").addEventListener("click", function () { descargar("png"); });
    $("dl-svg").addEventListener("click", function () { descargar("svg"); });
    $("recargar").addEventListener("click", function () { guardar().then(refrescarVista); });
    $("estado").addEventListener("click", function (e) {
      if (e.target.id === "probar") abrirPrueba();
      if (e.target.id === "esp-pagar" && nombreListo()) irAStripe("pagar_especial", {}, e.target);
      if (e.target.id === "esp-facturas") irAStripe("portal", {}, e.target);
      if (e.target.id === "esp-cancelar") irAStripe("portal", { cancelar: true }, e.target);
      if (e.target.id === "encender" && nombreListo()) accionPlan("activar", e.target);
      if (e.target.id === "apagar") accionPlan("desactivar", e.target);
      if (e.target.id === "copiar") {
        copiarEnlace(qr.url);
      }
    });
    $("mp-ok").addEventListener("click", function () { pagar(this); });
    document.addEventListener("click", enviar);
    $("mp-dl").addEventListener("click", function () { descargar("png"); });
    document.querySelector("[data-salir]").addEventListener("click", function () { guardar(); }, true);
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!/^[a-z0-9]{4,16}$/.test(ID)) { location.replace("panel.html"); return; }
    pintarRedes();
    V.exigirSesion().then(function (yo) { cuenta = yo.cuenta; return V.api("qr_get", { id: ID }); }).then(function (r) {
      qr = r.qr;
      var sinIdioma = !qr.pagina.idioma;
      if (sinIdioma) qr.pagina.idioma = (window.CheapQR && window.CheapQR.lang) || "en";
      pintarTodo(); eventos();
      volverDeStripe(new URLSearchParams(location.search).get("pago"));
      if (sinIdioma) programar();
    }).catch(function (e) {
      if (e.status === 404) { V.aviso(e.message, "bad"); setTimeout(function () { location.replace("panel.html"); }, 1500); }
      else if (e.message !== "sin sesión" && e.status !== 401) V.aviso(e.message, "bad");
    });
  });
})();
