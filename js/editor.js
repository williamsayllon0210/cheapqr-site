/* CheapQR — editor de un QR: página del negocio + diseño + activación */
(function () {
  "use strict";
  var V = window.VQR, esc = V.esc;
  var $ = function (id) { return document.getElementById(id); };
  var QS = new URLSearchParams(location.search), ID = QS.get("id") || "";
  var INV = false; // sin cuenta: el QR se arma en este dispositivo (js/invitado.js)
  var NUEVO = !ID && QS.has("nuevo"), CLASE = /^(link|menu|festivo|fiesta|cobro)$/.test(QS.get("nuevo")) ? QS.get("nuevo") : "negocio";
  var AQUI = "editor.html?nuevo=" + CLASE;
  if (NUEVO) try { if (QS.get("plan") === "plus") localStorage.setItem("cheapqr-plan", "plus"); else if (QS.get("plan")) localStorage.removeItem("cheapqr-plan"); } catch (e) {}
  var qr = null, cuenta = null;
  var tGuardar = null, guardando = null, pendiente = false, tVista = null;
  var logoCache = {}, conexion = null, F = null; // F: formulario de Festivos y Fiestas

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
    if (p.contacto) p.contacto.mensajes = $("f-sms").checked;
    p.enlaces = [];
    document.querySelectorAll("#enlaces .enl-fila").forEach(function (f) {
      var t = f.querySelector("[data-e=texto]").value.trim(), u = f.querySelector("[data-e=url]").value.trim();
      if (t || u) p.enlaces.push({ texto: t, url: u });
    });
    p.menu = [].map.call(document.querySelectorAll("#menu .men-sec"), function (s) {
      return { titulo: s.querySelector("[data-m=titulo]").value.trim(), cosas: [].map.call(s.querySelectorAll(".men-it"), function (f) {
        function v(k) { return f.querySelector("[data-m=" + k + "]").value.trim(); } return { que: v("que"), det: v("det"), precio: v("precio"), foto: f.dataset.foto || "", agotado: f.querySelector("[data-m=agotado]").checked }; }) };
    });
    if (esMenu()) { p.pedidos = $("p-pedidos").checked; p.propina = $("p-propina").checked; p.impuesto = $("p-impuesto").value; p.mesas = $("p-mesas").value; }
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
      titulo(); marca(INV ? "✓ Guardado en este dispositivo" : "✓ Guardado", true); refrescarVista();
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
      f.src = INV ? "q/?id=invitado&local=1&preview=1" + (qr.pagina.tipo ? "&abierto=1" : "") + "&t=" + Date.now() : "q/?id=" + encodeURIComponent(ID) + "&preview=1" + (qr.pagina.tipo ? "&abierto=1" : "") + "&t=" + Date.now();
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

  /** Menú o lista de precios: cada sección lleva su título y sus filas. */
  function filaMenu(caja, x) {
    var d = document.createElement("div"); d.className = "men-it";
    d.innerHTML = '<input class="inp" data-m="que" maxlength="80" placeholder="Ej.: Lavado completo" aria-label="Plato o servicio" value="' + esc(x.que || "") + '">' +
      '<input class="inp" data-m="det" maxlength="200" placeholder="Descripción (opcional)" aria-label="Descripción" value="' + esc(x.det || "") + '">' +
      '<input class="inp" data-m="precio" maxlength="24" placeholder="$25" aria-label="Precio" value="' + esc(x.precio || "") + '">' +
      '<button type="button" class="btn btn-g btn-sm" data-quitar-it>Quitar</button>' +
      '<div class="men-x"><label class="fo"><input type="file" accept="image/*" data-foto-it><span></span></label><button type="button" class="btn btn-g btn-sm hidden" data-sin-foto>Quitar foto</button><label><input type="checkbox" data-m="agotado"' + (x.agotado ? " checked" : "") + '> Agotado</label></div><p class="men-nop hidden">Para pedirlo, escribe un precio exacto, como $12.</p>';
    d.dataset.foto = x.foto || ""; verFoto(d); verPrecio(d);
    caja.appendChild(d); return d;
  }
  function rutaFoto(n) { var g = n && qr.pagina.galeria.filter(function (y) { return y.img.split("/").pop() === n; })[0]; return g ? g.img : ""; }
  function verFoto(d) {
    var r = rutaFoto(d.dataset.foto), s = d.querySelector(".fo span"), v = d.querySelector(".fo img"); if (v) v.remove();
    if (r) { var i = document.createElement("img"); i.src = V.img(ID, r); i.alt = ""; d.querySelector(".fo").insertBefore(i, s); }
    s.textContent = r ? "Cambiar foto" : "+ Foto"; d.querySelector("[data-sin-foto]").classList.toggle("hidden", !r);
  }
  function verPrecio(d) { var q = d.querySelector("[data-m=que]").value.trim(); d.querySelector(".men-nop").classList.toggle("hidden", !q || !!V.precioExacto(d.querySelector("[data-m=precio]").value)); }
  /** Las fotos de los platos viven en la galería; si un plato se va, su foto también. */
  function soltarFotos(filas) { [].reduce.call(filas, function (c, d) { var r = rutaFoto(d.dataset.foto); d.dataset.foto = ""; return r ? c.then(function () { return V.api("borrar_img", { id: ID, img: r }); }).then(function (x) { qr.pagina.galeria = x.qr.pagina.galeria; }) : c; }, guardar()).then(function () { refrescarVista(); }).catch(function (e) { V.aviso(e.message, "bad"); }); }
  function fotoPlato(d, f) {
    if (!f) return; if (!/^image\//.test(f.type)) { V.aviso("Elige una imagen (JPG, PNG o WEBP).", "bad"); return; }
    if (f.size > 5 * 1024 * 1024) { V.aviso("«" + f.name + "» pesa más de 5 MB y no se subió.", "bad"); return; }
    var vieja = rutaFoto(d.dataset.foto), s = d.querySelector(".fo span"); s.textContent = "Subiendo…";
    guardar().then(function () { return vieja ? V.api("borrar_img", { id: ID, img: vieja }) : null; }).then(function () { return V.subir(ID, "galeria", f); }).then(function (r) {
      qr.pagina.galeria = r.qr.pagina.galeria; d.dataset.foto = qr.pagina.galeria[qr.pagina.galeria.length - 1].img.split("/").pop(); verFoto(d); programar();
    }).catch(function (e) { verFoto(d); V.aviso(e.message, "bad"); });
  }
  function seccionMenu(s) {
    var d = document.createElement("div"); d.className = "men-sec";
    d.innerHTML = '<div class="men-cab"><input class="inp" data-m="titulo" maxlength="60" placeholder="Sección (ej.: Bebidas)" aria-label="Nombre de la sección" value="' + esc(s.titulo || "") + '"><button type="button" class="btn btn-g btn-sm" data-quitar-sec>Quitar sección</button></div><div class="men-l"></div><button type="button" class="btn btn-s btn-sm" data-add-it>+ Añadir producto o servicio</button>';
    var l = d.querySelector(".men-l"); (s.cosas && s.cosas.length ? s.cosas : [{}]).forEach(function (x) { filaMenu(l, x); });
    $("menu").appendChild(d); return d;
  }

  function maxFotos() { return V.maxFotos(qr.pagina, cuenta); }
  /** ¿Funciona este QR al escanearlo ahora mismo? */
  function vivo() { return qr.estado === "activo" && V.pagado(qr, cuenta); }
  function fechaHora(iso) {
    return new Date(iso).toLocaleString(window.CheapQR && window.CheapQR.lang === "en" ? "en-US" : "es", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  }

  /** Plan lleno: añadir un QR extra desde aquí, sin pasar por la página de planes. */
  function botonExtra() {
    var c = cuenta || {}, puede = c.estado === "activa" && c.tarjeta && V.PLANES[c.plan];
    if (V.enPrueba(c)) return botonLuego();
    if (!puede) return '<a class="btn btn-p btn-lg btn-block" href="planes.html">Ver planes</a>';
    return '<button class="btn btn-p btn-lg btn-block" type="button" id="extra"><span>Añadir QR extra</span> <span>· ' + V.usd(V.PLANES[c.plan].extra[c.periodo]) + "<span>" + { mes: "/mes", trimestre: "/3 meses", anual: "/año" }[c.periodo] + "</span></span></button>" +
      '<a class="btn btn-g btn-block" style="margin-top:6px" href="planes.html">Ver planes</a>';
  }
  /** En los 3 días gratis no se encienden otros QR: el botón explica cuándo se puede. */
  function botonLuego() { return '<button class="btn btn-s btn-lg btn-block" type="button" id="luego">¿Cuándo puedo encenderlo?</button>'; }
  /** QR de Cobrar sin la cuenta conectada: el extra se paga ya y el QR se enciende solo al conectarla. */
  function faltaConectar() { return qr.pagina.tipo === "cobro" && !!conexion && !conexion.lista && !conexion.error; }
  function abrirExtra() {
    if (!nombreListo()) return;
    if (qr.pagina.tipo === "cobro" && !conexion) { mirarConexion().then(abrirExtra); return; }
    // Lo mismo que revisa el servidor al encender: nadie paga por un QR que luego no se puede encender.
    if (qr.pagina.tipo === "cobro" && qr.pagina.modo === "fijo" && !(qr.pagina.precios || []).length) { V.aviso("Añade al menos un precio, o deja que tu cliente escriba el monto.", "bad"); return; }
    var c = cuenta, falta = faltaConectar();
    if (V.enPrueba(c)) { V.avisoPrueba(c); return; }
    $("mx-que").textContent = falta ? "Se añade a tu plan. Este QR se enciende solo en cuanto conectes tu cuenta para cobrar." : "Se añade a tu plan y este QR se enciende al momento.";
    $("mx-hoy").textContent = c.extras_libres > 0 ? "$0" : "≈ " + V.usd(c.extra_ahora);
    $("mx-cada").textContent = c.se_cancela ? "Precio del QR extra" : { mes: "Después, cada mes", trimestre: "Después, cada 3 meses", anual: "Después, cada año" }[c.periodo];
    $("mx-precio").textContent = (c.se_cancela ? "" : "+") + V.usd(V.PLANES[c.plan].extra[c.periodo]);
    $("mx-nota").textContent = c.extras_libres > 0 ? "Este lugar ya lo pagaste en este periodo: hoy no pagas nada." : "Hoy pagas solo los días que quedan de tu periodo. Se cobra a la tarjeta de tu plan.";
    $("mx-ok").textContent = c.extras_libres > 0 ? (falta ? "Añadir QR extra" : "Añadir y encender") : falta ? "Pagar QR extra" : "Pagar y encender";
    V.abrir("m-extra");
  }
  function anadirExtra() {
    var btn = $("mx-ok"), texto = btn.textContent, falta = faltaConectar(), lleno = function (c) { cuenta = c; return c.usados >= c.capacidad; };
    btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Procesando…';
    guardar().then(function () {
      if (pendiente) throw new Error("No se pudo guardar");
      return V.api("cuenta");
    }).then(function (c) {
      // Si ya hay lugar (lo pagó antes o apagó otro), no se cobra otra vez.
      if (!lleno(c)) return;
      return V.api("extra_mas").then(function () { return V.api("cuenta"); }).then(function (n) {
        if (lleno(n)) return V.api("revisar").then(function () { return V.api("cuenta"); }).then(lleno);
      });
    }).then(function () {
      if (!falta) return encenderYa();
      try { localStorage.setItem("cheapqr-encender", ID); } catch (e) {}
      pintarEstado(); V.cerrar("m-extra"); V.aviso("Tu QR extra ya está en tu plan. Conecta tu cuenta para cobrar y se enciende solo.", "ok");
      $("conexion").scrollIntoView({ behavior: "smooth", block: "center" });
    }).catch(function (e) { V.cerrar("m-extra"); pintarEstado(); V.aviso(e.message, "bad"); })
      .finally(function () { btn.disabled = false; btn.textContent = texto; });
  }
  function encenderYa() {
    return V.api("activar", { id: ID }).then(function (c) {
      cuenta = c; return V.api("qr_get", { id: ID });
    }).then(function (r) {
      qr.estado = r.qr.estado; qr.escaneos = r.qr.escaneos;
      pintarEstado(); dibujarQR(); refrescarVista(); V.cerrar("m-extra");
      if (vivo()) exito();
    });
  }
  /** Ya pagó el extra y acaba de conectar su cuenta: se enciende sin tocar nada más. */
  function encenderPendiente() {
    var id = null; try { id = localStorage.getItem("cheapqr-encender"); } catch (e) {}
    if (id !== ID || !conexion || !conexion.lista) return;
    try { localStorage.removeItem("cheapqr-encender"); } catch (e) {}
    if (vivo() || !V.enPlan(qr, cuenta) || cuenta.usados >= cuenta.capacidad) return;
    encenderYa().catch(function (e) { V.aviso(e.message, "bad"); });
  }
  /** Ventana final: ya funciona, con las descargas y Compartir. */
  function exito() { $("mp-form").classList.add("hidden"); $("mp-envio").innerHTML = envio(); $("mp-hecho").classList.remove("hidden"); V.abrir("m-pago"); }

  var otroMenu = false, menuGratis = true;
  function precioAhora() { var k = V.propio(qr.pagina); return k === "menu" && otroMenu ? V.MENU_EXTRA : V.PRECIO_PROPIO[k]; }
  /** Tarjeta de estado de Cobrar, Festivos y Fiestas: usan un lugar del plan como cualquier QR. */
  function estadoEspecial() {
    var g = qr.pago || {}, pagado = V.pagado(qr, cuenta), borra = V.fechaBorrado(qr);
    function cab(t, ok) { return '<div class="fila-e"><strong>Estado</strong><span class="tag tag-' + (ok ? "ok" : "warn") + '">' + t + "</span></div>"; }
    var renueva = '<p class="ayuda" style="margin-top:-6px"><b>' + (g.cancela ? "Cancelado: funciona hasta el " : V.menuEnPrueba(qr) ? "Prueba gratis. Se cobran $19 el " : "Se renueva el ") + V.fecha(g.hasta) + "</b></p>";
    var gestion = '<div style="display:flex;gap:6px;margin-top:6px"><button class="btn btn-g btn-sm" style="flex:1" type="button" id="esp-facturas">Facturas y tarjeta</button>' +
      (g.cancela ? "" : '<button class="btn btn-g btn-sm" style="flex:1" type="button" id="esp-cancelar">Cancelar pago</button>') + "</div>";
    var k = V.propio(qr.pagina);
    if (k) {
      var boda = k === "boda", hasta = '<p class="ayuda" style="margin-top:-6px"><b>' + (boda ? "Pagado. Funciona hasta el " + V.fecha(g.hasta) : "") + "</b></p>";
      if (vivo()) return cab("● Activo", 1) + "<p>Tu QR funciona. Los cambios que hagas se ven al momento.</p>" + (boda ? hasta : renueva) + numeros() + '<button class="btn btn-g btn-sm btn-block" style="margin-top:6px" type="button" id="apagar">Apagar este QR</button>' + (boda ? "" : gestion);
      if (pagado) return cab("Apagado") + "<p>Este QR está pagado. Enciéndelo cuando quieras.</p>" + (boda ? hasta : renueva) + '<button class="btn btn-p btn-lg btn-block" type="button" id="encender">Encender este QR</button>' + (boda ? "" : gestion);
      var borrado = borra ? '<p class="ayuda"><b>Si no vuelves a pagar, sus datos se borrarán el ' + borra + "</b></p>" : "";
      if (g.sub) return cab("Pausado") + "<p>" + (g.ultimo ? "No pudimos cobrar la renovación. Actualiza tu tarjeta y el mismo QR volverá a funcionar." : "Terminó tu prueba gratis y no pudimos cobrar tu tarjeta. Actualízala y el mismo QR volverá a funcionar.") + "</p>" + borrado + '<button class="btn btn-p btn-lg btn-block" type="button" id="esp-facturas">Actualizar mi tarjeta</button>';
      if (k === "menu" && !otroMenu && menuGratis) return cab("Borrador") + "<p>Ahora solo tú puedes ver tu página. Pruébala gratis 3 días: tu QR funcionará al escanearlo y podrás descargarlo.</p>" +
        '<div class="mp-cobro" style="margin-bottom:12px"><div><span>Hoy pagas</span><b>$0</b></div><div><span>Después de 3 días</span><b>' + V.usd(precioAhora()) + "<small>/mes</small></b></div></div>" +
        '<button class="btn btn-p btn-lg btn-block" type="button" id="pagar-propio">Probar gratis 3 días</button>' +
        '<p class="ayuda" style="text-align:center;margin-top:8px">Añades tu tarjeta y tu QR se enciende. Si no cancelas en 3 días, se cobra solo.</p>';
      return cab(borra ? "Pausado" : "Borrador") + "<p>Ahora solo tú puedes ver tu página. Al pagar, tu QR se enciende y puedes descargarlo y enviarlo.</p>" + borrado +
        '<div class="mp-cobro" style="margin-bottom:12px"><div><span>' + (boda ? "QR de Boda" : otroMenu ? "QR extra de Menú" : "QR de Menú") + "</span><b>" + V.usd(precioAhora()) + (boda ? "" : "<small>/mes</small>") + "</b></div></div>" +
        '<button class="btn btn-p btn-lg btn-block" type="button" id="pagar-propio">Pagar y encender</button>' +
        '<p class="ayuda" style="text-align:center;margin-top:8px">' + (boda ? "Un solo pago. Funciona durante 1 año." : otroMenu ? "Precio de QR extra, porque ya tienes un Menú. Se cobra hoy y cada mes." : "Se cobra hoy y cada mes. Cancelas cuando quieras.") + "</p>";
    }
    var sinConectar = !INV && qr.pagina.tipo === "cobro" && !(conexion && conexion.lista);
    // Tiene plan: ocupa uno de sus lugares.
    if (V.enPlan(qr, cuenta)) {
      var lugares = '<p class="ayuda" style="text-align:center;margin-top:8px"><span>QR encendidos</span> <b>' + cuenta.usados + "</b> <span>de</span> <b>" + cuenta.capacidad + "</b></p>";
      if (vivo()) return cab("● Activo", 1) + "<p>Tu QR funciona. Los cambios que hagas se ven al momento.</p>" + '<p class="ayuda" style="margin-top:-6px"><b>Incluido en tu plan</b></p>' + numeros() +
        '<button class="btn btn-g btn-sm btn-block" style="margin-top:6px" type="button" id="apagar">Apagar este QR</button>';
      if (V.enPrueba(cuenta) && (V.sinPrueba(qr.pagina) || cuenta.usados >= cuenta.capacidad)) return cab("Apagado") + "<p>Podrás encenderlo después de tu primer cobro.</p>" + botonLuego() + lugares;
      if (cuenta.usados < cuenta.capacidad) return cab("Apagado") + "<p>Este QR va incluido en tu plan. Enciéndelo cuando quieras.</p>" +
        '<button class="btn btn-p btn-lg btn-block" type="button" id="encender"' + (sinConectar ? " disabled" : "") + ">Encender este QR</button>" + (sinConectar ? '<p class="ayuda"><b>Primero conecta tu cuenta para cobrar.</b></p>' : "") + lugares;
      return cab("Apagado") + "<p>Ya usas todos los QR de tu plan. Añade un QR extra o apaga otro para encender este.</p>" + botonExtra() + lugares;
    }
    if (vivo()) return cab("● Activo", 1) + "<p>Tu QR funciona. Los cambios que hagas se ven al momento.</p>" + renueva + numeros() +
      '<button class="btn btn-g btn-sm btn-block" style="margin-top:6px" type="button" id="apagar">Apagar este QR</button>' + gestion;
    if (pagado) return cab("Apagado") + "<p>Este QR está pagado. Enciéndelo cuando quieras.</p>" + renueva +
      '<button class="btn btn-p btn-lg btn-block" type="button" id="encender">Encender este QR</button>' + gestion;
    var aviso = borra ? '<p class="ayuda"><b>Si no vuelves a pagar, sus datos se borrarán el ' + borra + "</b></p>" : "";
    if (g.sub) return cab("Pausado") + "<p>No pudimos cobrar la renovación. Actualiza tu tarjeta y el mismo QR volverá a funcionar.</p>" + aviso +
      '<button class="btn btn-p btn-lg btn-block" type="button" id="esp-facturas">Actualizar mi tarjeta</button>';
    // La primera vez: Festivos y Fiestas se pagan hoy; Cobrar tiene sus 3 días gratis como cualquier otro QR.
    if (cuenta && cuenta.estado === "nueva" && V.sinPrueba(qr.pagina)) return cab("Borrador") +
      "<p>Ahora solo tú puedes ver tu página. Al pagar, tu QR se enciende y puedes descargarlo y enviarlo.</p>" +
      '<button class="btn btn-p btn-lg btn-block" type="button" id="probar">Pagar y encender</button>' +
      '<p class="ayuda" style="text-align:center;margin-top:8px">Plan Normal: $9 al mes. Se cobra hoy y cancelas cuando quieras.</p>';
    if (cuenta && cuenta.estado === "nueva") return cab("Borrador") +
      "<p>Ahora solo tú puedes ver tu página. Pruébala gratis 3 días: tu QR funcionará al escanearlo y podrás descargarlo.</p>" +
      '<button class="btn btn-p btn-lg btn-block" type="button" id="probar"' + (sinConectar ? " disabled" : "") + ">Probar gratis 3 días</button>" +
      (sinConectar ? '<p class="ayuda"><b>Primero conecta tu cuenta para cobrar.</b></p>' : "") +
      '<p class="ayuda" style="text-align:center;margin-top:8px">Hoy pagas $0. Tienes 3 días para cancelar.</p>';
    return cab(borra ? "Pausado" : "Apagado") + "<p>Elige un plan para que tu QR funcione al escanearlo.</p>" + aviso + botonExtra();
  }
  /** Se envía solo el enlace, sin texto: la tarjeta ya dice qué es y así no se repite. */
  function datosEnvio() { var p = qr.pagina; return window.ENVIO[V.propio(p) === "menu" ? "menu" : p.tipo === "fiesta" ? p.evento : p.escena][p.idioma === "en" ? "en" : "es"]; }
  /** Enlace para mensajes: abre lo mismo que el QR, se entiende al leerlo y llega como la imagen de un QR con su botón. */
  function urlEnvio() { if (V.propio(qr.pagina) !== "menu" && (!qr.pagina.tipo || qr.pagina.tipo === "cobro")) return qr.url; return qr.url.replace("/q/?id=", "/" + datosEnvio()[0] + "/?"); }
  /** Compartir sin escanear: quien recibe el enlace lo toca y se abre lo mismo que con el QR. */
  function envio() {
    return '<button class="btn btn-p btn-block" type="button" data-enviar><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="5.500" r="2.500"/><circle cx="18" cy="18.500" r="2.500"/><path d="M8.300 10.800l7.400-4M8.300 13.200l7.400 4"/></svg> Compartir</button>';
  }
  function pintarEnvio() { $("compartir").innerHTML = envio(); }
  function copiarEnlace(u, dicho) {
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { V.aviso(dicho, "ok"); })
      .catch(function () { V.aviso(u); });
  }
  /** Abre el menú de compartir del propio equipo (cada quien elige su app). Si no lo tiene, copia el link. */
  function enviar(e) {
    if (!e.target.closest("[data-enviar]")) return;
    if (INV) { pedirCuenta(); return; }
    if (!vivo()) { avisarPago(); return; }
    var u = urlEnvio(), copiar = function () { copiarEnlace(u, "Link copiado. Pégalo en el chat que quieras."); };
    if (!navigator.share) return copiar();
    navigator.share({ url: u }).catch(function (x) { if (x.name !== "AbortError") copiar(); });
  }
  function numeros() {
    return '<div class="stats" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:#faf9fd;border-radius:12px;padding:10px;text-align:center;margin-bottom:12px">' +
      [[qr.escaneos.total, "escaneos"], [qr.escaneos.ultimos7, "7 días"], [qr.escaneos.hoy, "hoy"]].map(function (x) {
        return "<div><b>" + x[0] + '</b><br><span style="font-size:12px;color:var(--mu)">' + x[1] + "</span></div>";
      }).join("") + "</div>";
  }

  function pintarEstado() {
    pintarEnvio();
    var e = $("estado"), c = cuenta || {}, libres = (c.capacidad || 0) - (c.usados || 0), h;
    if (qr.pagina.tipo || V.propio(qr.pagina)) { e.innerHTML = estadoEspecial(); return; }
    if (vivo()) {
      h = '<div class="fila-e"><strong>Estado</strong><span class="tag tag-ok">● Activo</span></div>' +
        '<p>Tu QR funciona. Los cambios que hagas se ven al momento.</p>' +
        (c.estado === "prueba" ? '<p class="ayuda" style="margin-top:-6px"><b>Prueba gratis: termina el ' + fechaHora(c.prueba_hasta) + "</b></p>" : "") +
        (V.enPrueba(c) ? '<p class="ayuda" style="margin-top:-6px">' + V.textoPrueba(c) + "</p>" : "") +
        numeros() +
        '<button class="btn btn-s btn-sm btn-block" type="button" id="copiar">' + (esLink() ? "Copiar enlace de mi QR" : "Copiar enlace de mi página") + "</button>" +
        (c.estado === "prueba" ? '<a class="btn btn-p btn-sm btn-block" style="margin-top:8px" href="planes.html">Elegir un plan</a>' : "") +
        (V.enPrueba(c) ? '<button class="btn btn-g btn-sm btn-block" style="margin-top:6px" type="button" id="esp-facturas">Facturas, tarjeta o cancelar</button>' : "") +
        '<button class="btn btn-g btn-sm btn-block" style="margin-top:6px" type="button" id="apagar">Apagar este QR</button>';
    } else if (qr.estado === "activo") {
      h = '<div class="fila-e"><strong>Estado</strong><span class="tag tag-warn">Pausado</span></div>' +
        "<p>" + (c.estado === "prueba_vencida" ? "Tu prueba gratis terminó." : "Tu plan venció.") + " Quien escanee tu QR verá que la página no está disponible. Elige un plan y vuelve a funcionar el mismo QR impreso.</p>" +
        '<a class="btn btn-p btn-lg btn-block" href="planes.html">Ver planes</a>';
    } else if (c.estado === "nueva") {
      h = '<div class="fila-e"><strong>Estado</strong><span class="tag tag-warn">Borrador</span></div>' +
        "<p>Ahora solo tú puedes ver tu página. Pruébala gratis 3 días: tu QR funcionará al escanearlo y podrás descargarlo.</p>" +
        '<button class="btn btn-p btn-lg btn-block" type="button" id="probar">Probar gratis 3 días</button>' +
        '<p class="ayuda" style="text-align:center;margin-top:8px">Hoy pagas $0. Tienes 3 días para cancelar.</p>';
    } else if (libres > 0) {
      h = '<div class="fila-e"><strong>Estado</strong><span class="tag tag-warn">Apagado</span></div>' +
        "<p>Tienes lugar en tu plan para encender este QR.</p>" +
        '<button class="btn btn-p btn-lg btn-block" type="button" id="encender">Encender este QR</button>' +
        '<p class="ayuda" style="text-align:center;margin-top:8px"><span>QR encendidos</span> <b>' + c.usados + "</b> <span>de</span> <b>" + c.capacidad + "</b></p>";
    } else {
      h = '<div class="fila-e"><strong>Estado</strong><span class="tag tag-warn">Apagado</span></div>' +
        "<p>" + (V.enPrueba(c) ? "Podrás encenderlo después de tu primer cobro." : c.capacidad > 0 ? "Ya usas todos los QR de tu plan. Añade un QR extra o apaga otro para encender este." :
          c.estado === "prueba" ? "Tu prueba gratis incluye 1 QR. Elige un plan para encender más." : "Elige un plan para que tu QR funcione al escanearlo.") + "</p>" + botonExtra() +
        (c.capacidad > 0 ? '<p class="ayuda" style="text-align:center;margin-top:8px"><span>QR encendidos</span> <b>' + c.usados + "</b> <span>de</span> <b>" + c.capacidad + "</b></p>" : "");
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
    if (qr.pagina.tipo === "cobro") { document.querySelector(".centro").classList.add("hidden"); return; }
    var l = V.DIBUJOS_DE[qr.pagina.tipo === "fiesta" ? qr.pagina.evento : qr.pagina.escena] || [];
    if (qr.diseno.centro && l.indexOf(qr.diseno.centro) < 0) qr.diseno.centro = l[0] || "";
    $("centros").innerHTML = '<button type="button" data-c="">Ninguno</button>' + l.map(function (k) {
      return '<button type="button" data-c="' + k + '" title="' + V.DIBUJOS[k][0] + '" aria-label="' + V.DIBUJOS[k][0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + V.dibujo(k) + "</svg></button>";
    }).join("");
  }

  /** Festivos y Fiestas usan su propio formulario; el resto del editor es el mismo. */
  /** Paso previo del QR para cobrar: la cuenta de Stripe propia del negocio. */
  function pintarConexion() {
    var c = conexion, h, x = $("conexion"); if (!usaCobro()) return;
    x.classList.remove("hidden");
    function cab(t, ok) { return '<div class="fila-e"><strong>Tu cuenta para cobrar</strong>' + (t ? '<span class="tag tag-' + (ok ? "ok" : "warn") + '">' + t + "</span>" : "") + "</div>"; }
    if (!c) h = cab("") + '<p><span class="spin"></span></p>';
    else if (c.error) h = cab("") + "<p>No pudimos revisar tu cuenta.</p>" + '<button class="btn btn-s btn-sm btn-block" type="button" id="cx-otra">Reintentar</button>';
    else if (c.lista) h = cab("Lista", 1) + "<p>Lo que te paguen llega a tu cuenta de Stripe, y de ahí a tu banco.</p>" + '<a class="btn btn-s btn-sm btn-block" href="https://dashboard.stripe.com/" target="_blank" rel="noopener">Abrir mi Stripe</a>';
    else if (c.detalles) h = cab("En revisión") + "<p>Stripe está revisando tus datos o necesita alguno más. Ábrelo para ver si te falta algo.</p>" +
      '<button class="btn btn-p btn-block" type="button" id="cx-ir">Continuar en Stripe</button><button class="btn btn-g btn-sm btn-block" style="margin-top:6px" type="button" id="cx-otra">Revisar otra vez</button>';
    else {
      var nom; try { nom = new Intl.DisplayNames([V.lang === "en" ? "en" : "es"], { type: "region" }); } catch (e) { nom = { of: function (k) { return k; } }; }
      h = cab(c.conectada ? "Sin terminar" : "") + "<p>El dinero va directo a ti. Stripe te pide tus datos y tu banco una sola vez; CheapQR no los ve.</p>" +
        '<div class="campo"><label class="f" for="cx-pais">País de tu negocio</label><select class="inp" id="cx-pais"><option value="">Elige tu país</option>' + ["US", "MX", "ES", "CA", "GB", "BR", "PT", "FR", "IT", "DE"].map(function (k) {
          return '<option value="' + k + '"' + (k === c.pais ? " selected" : "") + " data-no-tr>" + esc(nom.of(k)) + "</option>"; }).join("") + "</select></div>" +
        '<button class="btn btn-p btn-lg btn-block" type="button" id="cx-ir">' + (c.conectada ? "Continuar en Stripe" : "Conectar mi cuenta para cobrar") + "</button>" +
        '<p class="ayuda" style="margin-top:10px">Stripe cobra su propia comisión por cada pago. CheapQR no cobra ninguna.</p>';
    }
    x.innerHTML = h;
  }
  function mirarConexion() {
    if (INV) return Promise.resolve(); // se conecta después de crear la cuenta
    conexion = null; pintarConexion();
    return V.api("cobro_estado").catch(function () { return { error: true }; }).then(function (r) { conexion = r; pintarConexion(); pintarEstado(); encenderPendiente(); });
  }

  function pintarCobro() {
    $("caja-fotos").classList.add("hidden"); $("caja-logo").classList.remove("hidden");
    $("ir-cobros").href = "cobros.html?id=" + encodeURIComponent(ID); $("ir-cobros").classList.toggle("hidden", INV);
    window.Cobro.formulario($("especial"), qr.pagina, function () { titulo(); programar(); });
    $("especial").querySelector(".grupo legend").after(document.querySelector(".fotos-cab")); // logo y portada, arriba del todo
    F = { enfocar: function () { $("cb-nombre").focus(); } };
    mirarConexion();
  }
  function pintarEspecial() {
    document.querySelectorAll("[data-especial]").forEach(function (x) { x.classList.remove("hidden"); });
    document.querySelectorAll("[data-negocio]").forEach(function (x) { x.classList.add("hidden"); });
    pintarCentros();
    $("esp-caja").classList.remove("hidden");
    if (qr.pagina.tipo === "cobro") return pintarCobro();
    $("esp-fotos").classList.remove("hidden");
    if (qr.pagina.tipo === "fiesta") { $("ir-invitados").href = "invitados.html?id=" + encodeURIComponent(ID); $("ir-invitados").classList.toggle("hidden", INV); $("ir-album").href = "album.html?id=" + encodeURIComponent(ID); $("ir-album").classList.toggle("hidden", INV); }
    if (qr.pagina.tipo === "festivo") $("esp-cine").classList.remove("hidden");
    F = window.Formulario($("especial"), qr.pagina, { editor: true, lectura: function (caja) {
      if (INV) return vozInvitado(caja);
      return window.Voz.lectura(caja, { id: ID, pagina: qr.pagina, guardar: guardar, listo: function () { marca("✓ Guardado", true); refrescarVista(); } });
    }, ocasion: function () { pintarCentros(); pintarDiseno(); pintarEstado(); }, cambio: function () { titulo(); programar(); } });
  }

  /** Sin cuenta no se puede crear el audio: se oyen las muestras y se prepara al entrar. */
  function vozInvitado(caja) {
    function pinta() { caja.textContent = ""; if (!qr.pagina.lector) return; var x = document.createElement("p"); x.className = "ayuda"; x.textContent = qr.pagina.lector === "propia" ? "Podrás grabarte o subir tu audio al crear tu cuenta gratis." : "La voz se prepara al crear tu cuenta. Arriba puedes escuchar cómo suena cada una."; caja.appendChild(x); }
    pinta(); return pinta;
  }

  /** Link QR: solo nombre, enlace y logo; lo demás de la página de negocio no hace falta. */
  function esLink() { return qr.pagina.clase === "link"; }
  function revisarDestino() {
    var v = $("f-destino").value.trim(), bien = !!V.destino(v);
    $("destino-mal").classList.toggle("hidden", bien || !v);
    return bien;
  }
  function pintarLink() {
    var caja = $("link-caja"), n = $("f-nombre").closest(".campo"), logo = document.createElement("div"), l = document.createElement("span");
    $("form").querySelectorAll("[data-negocio]").forEach(function (x) { x.classList.add("hidden"); });
    $("caja-fotos").classList.add("hidden"); caja.classList.remove("hidden");
    n.querySelector("label").textContent = "Nombre para reconocerlo *"; $("f-nombre").placeholder = "Ej.: Reseñas de Google";
    caja.appendChild(n);
    logo.className = "campo"; l.className = "f-t"; l.textContent = "Logo"; logo.appendChild(l); logo.appendChild($("zona-logo")); caja.appendChild(logo);
    $("f-destino").addEventListener("change", revisarDestino);
  }

  /** QR de Menú: la carta de un restaurante. Usa el editor de negocio, con los platos arriba y los pedidos con pago. */
  function esMenu() { return qr.pagina.clase === "menu"; }
  function usaCobro() { return qr.pagina.tipo === "cobro" || (esMenu() && qr.pagina.pedidos === true); }
  function pintarPedidos() {
    var si = qr.pagina.pedidos === true; $("p-pedidos").checked = si; $("p-mas").classList.toggle("hidden", !si); $("menu").classList.toggle("pide", si);
    $("conexion").classList.toggle("hidden", !si || INV); $("ir-pedidos").href = "cobros.html?id=" + encodeURIComponent(ID); $("ir-pedidos").classList.toggle("hidden", !si || INV);
  }
  function pintarMenu() {
    var b = $("form").querySelectorAll("section[data-negocio]"), m = $("caja-menu");
    b[0].querySelector("h2").lastChild.textContent = "Tu restaurante"; $("f-nombre").closest(".campo").querySelector("label").textContent = "Nombre del restaurante *"; $("f-nombre").placeholder = "Ej.: La Parrilla de Rosa"; $("f-eslogan").placeholder = "Ej.: Cocina mexicana de la casa";
    $("f-desc").closest(".campo").classList.add("hidden"); $("caja-enc").classList.add("hidden"); $("caja-fotos").classList.add("hidden"); $("enlaces").closest("section").classList.add("hidden"); $("f-menu").closest(".campo").classList.add("hidden");
    ["f-wa", "f-mail", "f-web", "f-hor", "f-res"].forEach(function (k) { $(k).closest(".campo").classList.add("hidden"); }); $("f-sms").closest("label").classList.add("hidden");
    m.querySelector("h2").innerHTML = '<span class="n">2</span>Tu menú'; m.querySelector(".d").textContent = "Tus platos con precio y foto. Los cambias cuando quieras y el QR impreso sigue siendo el mismo."; $("menu").classList.add("carta");
    b[0].after(m); m.after($("caja-pedidos")); $("caja-pedidos").classList.remove("hidden"); $("caja-pedidos").querySelector(".n").textContent = "3"; b[1].querySelector(".n").textContent = "4"; b[2].querySelector(".n").textContent = "5"; b[2].querySelectorAll("p").forEach(function (x) { x.classList.add("hidden"); });
    $("p-propina").checked = qr.pagina.propina !== false; $("p-impuesto").value = qr.pagina.impuesto || ""; $("p-mesas").value = qr.pagina.mesas || "";
    if (qr.pagina.pedidos && !INV && !conexion) mirarConexion();
    pintarPedidos();
  }
  /** Una hoja con el QR de cada mesa: el enlace lleva su número y el pedido llega con él. */
  function imprimirMesas() {
    var n = parseInt($("p-mesas").value, 10); if (!(n > 0 && n <= 100)) { V.aviso("Escribe cuántas mesas tienes, hasta 100.", "bad"); $("p-mesas").focus(); return; }
    if (INV) { pedirCuenta(); return; } if (!vivo()) { avisarPago(); return; }
    var w = window.open("", "_blank"); if (!w) { V.aviso("Tu navegador bloqueó la ventana para imprimir.", "bad"); return; }
    opcionesQR().then(function (op) {
      var en = qr.pagina.idioma === "en", h = ""; for (var i = 1; i <= n; i++) h += "<div><b>" + esc(qr.pagina.nombre) + "</b>" + V.qrSVG(qr.url + "&mesa=" + i, op) + "<strong>" + (en ? "Table " : "Mesa ") + i + "</strong><span>" + (en ? "Scan to order and pay" : "Escanea para pedir y pagar") + "</span></div>";
      w.document.write('<!doctype html><meta charset="utf-8"><title>' + esc(qr.pagina.nombre) + '</title><style>body{font-family:system-ui,sans-serif;margin:0;display:grid;grid-template-columns:repeat(2,1fr)}div{border:1px dashed #bbb;padding:22px;text-align:center;break-inside:avoid}svg{display:block;width:210px;height:210px;margin:8px auto}b{font-size:20px}strong{display:block;font-size:34px}span{font-size:17px}</style>' + h); w.document.close(); setTimeout(function () { w.focus(); w.print(); }, 400);
    });
  }

  /** Sin foto de portada, el encabezado lleva un color: el de la página u otro. */
  function pintarEncabezado() {
    var act = qr.pagina.encabezado || qr.pagina.color, lista = PALETA.indexOf(act) < 0 ? PALETA.concat(act) : PALETA;
    $("caja-enc").classList.toggle("hidden", !!qr.pagina.portada);
    $("enc-colores").innerHTML = lista.map(function (h) {
      return '<button type="button" style="background:' + esc(h) + '" data-enc="' + esc(h) + '" aria-label="Color ' + esc(h) + '" aria-pressed="' + (h === act) + '"></button>';
    }).join("") + '<input type="color" id="enc-libre" value="' + esc(act) + '" title="Otro color" aria-label="Elegir otro color">';
  }

  function pintarTodo() {
    if (qr.pagina.tipo) pintarEspecial();
    else if (esLink()) pintarLink();
    else if (esMenu()) pintarMenu();
    titulo();
    document.querySelectorAll("[data-k]").forEach(function (el) { el.value = leerK(qr.pagina, el.dataset.k); });
    $("f-sms").checked = !!(qr.pagina.contacto && qr.pagina.contacto.mensajes);
    pintarColores(); pintarZona("logo"); pintarZona("portada"); pintarGaleria(); pintarEncabezado(); if (esMenu()) $("caja-enc").classList.add("hidden");
    $("enlaces").innerHTML = ""; qr.pagina.enlaces.forEach(function (e) { filaEnlace(e.texto, e.url); });
    $("menu").innerHTML = ""; (qr.pagina.menu || []).forEach(seccionMenu);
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
      pintarZona("logo"); pintarZona("portada"); pintarEncabezado(); pintarGaleria(); pintarDiseno(); refrescarVista();
      marca(INV ? "✓ Guardado en este dispositivo" : "✓ Guardado", true);
    });
  }

  function quitarImagen(img) {
    guardar().then(function () { return V.api("borrar_img", { id: ID, img: img }); }).then(function (r) {
      qr.pagina.logo = r.qr.pagina.logo; qr.pagina.portada = r.qr.pagina.portada; qr.pagina.galeria = r.qr.pagina.galeria; qr.diseno = r.qr.diseno;
      pintarZona("logo"); pintarZona("portada"); pintarEncabezado(); pintarGaleria(); pintarDiseno(); refrescarVista();
    }).catch(function (e) { V.aviso(e.message, "bad"); });
  }

  /* ---------------- Descargas y pago ---------------- */
  function nombreArchivo(ext) {
    var n = (qr.pagina.nombre || "mi-qr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
    return "qr-" + (n || "negocio") + "." + ext;
  }
  function avisarPago() {
    V.aviso(V.pagado(qr, cuenta) || V.sinPrueba(qr.pagina) ? "Primero enciende tu QR para descargarlo y compartirlo." : "Primero enciende tu QR (prueba gratis o plan) para descargarlo y compartirlo.", "bad");
    $("estado").scrollIntoView({ behavior: "smooth", block: "center" });
  }
  /** Sin cuenta se puede armar todo; para encenderlo y descargarlo hace falta crearla. */
  function pedirCuenta() {
    if (!nombreListo()) return;
    guardar().then(function () {
      if (!pendiente) location.href = "entrar.html?modo=registro&volver=" + encodeURIComponent(AQUI);
    });
  }
  function descargar(tipo) {
    if (INV) { pedirCuenta(); return; }
    if (!vivo()) {
      avisarPago();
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
    if (esLink() && !revisarDestino()) {
      V.aviso("Antes de activarlo, pega el enlace que se va a abrir.", "bad");
      $("f-destino").focus(); $("f-destino").scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    if ($("f-nombre").value.trim()) return true;
    V.aviso(esLink() ? "Antes de activarlo, escribe el nombre." : "Antes de activarlo, escribe el nombre de tu negocio.", "bad");
    $("f-nombre").focus(); $("f-nombre").scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  }
  function abrirPrueba() {
    if (INV) { pedirCuenta(); return; }
    if (!nombreListo()) return;
    $("mp-form").classList.remove("hidden"); $("mp-hecho").classList.add("hidden");
    $("mp-periodo").value = "mes"; // siempre se empieza viendo el pago mensual
    // Si venía del botón del Business Plan, ya sale elegido.
    var quiere = ""; try { quiere = localStorage.getItem("cheapqr-plan"); } catch (e) {}
    if (quiere === "plus") document.querySelectorAll("#mp-planes [data-plan]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.plan === "plus" ? "true" : "false"); });
    pintarPrueba();
    V.abrir("m-pago");
  }
  /** Antes de vincular la tarjeta: qué plan, cuánto se cobra y qué día. */
  function pintarPrueba() {
    var plan = document.querySelector("#mp-planes [aria-pressed=true]").dataset.plan, per = $("mp-periodo").value, f = new Date(), hoy = V.sinPrueba(qr.pagina);
    if (hoy) f.setMonth(f.getMonth() + V.MESES[per]); else f.setDate(f.getDate() + V.DIAS_PRUEBA);
    $("mp-t").textContent = hoy ? "Enciende tu QR" : "Prueba gratis de 3 días";
    $("mp-hoy").textContent = hoy ? V.usd(V.PLANES[plan].base[per]) : "$0";
    $("mp-luego").textContent = hoy ? "Se renueva el" : "Se cobra el";
    $("mp-gratis").classList.toggle("hidden", hoy);
    $("mp-ok").textContent = hoy ? "Pagar y encender" : "Vincular tarjeta y empezar";
    document.querySelectorAll("#mp-planes [data-plan]").forEach(function (b) { b.querySelector("b").textContent = V.usd(V.PLANES[b.dataset.plan].base[per]); });
    $("mp-fecha").textContent = V.fecha(f.toISOString()); $("mp-monto").textContent = V.usd(V.PLANES[plan].base[per]);
    $("mp-cada").textContent = { mes: "Después se cobra cada mes.", trimestre: "Después se cobra cada 3 meses.", anual: "Después se cobra cada año." }[per];
    return { plan: plan, periodo: per };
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
    if (!estado) return;
    history.replaceState(null, "", location.pathname + "?id=" + encodeURIComponent(ID));
    if (estado === "cancelado") { V.aviso("No se hizo ningún cobro.", "ok"); return; }
    if (estado === "prueba") V.aviso("¡Listo! Encendiendo tu QR…", "ok");
    if (estado === "ok") V.aviso("¡Pago recibido! Encendiendo tu QR…", "ok");
    var intentos = 0;
    (function mirar() {
      V.api("revisar").catch(function () {}).then(function () { return Promise.all([V.api("qr_get", { id: ID }), V.api("cuenta")]); }).then(function (x) {
        cuenta = x[1];
        // Suscripción lista pero el QR sigue apagado: se enciende desde aquí.
        if ((estado !== "prueba" && estado !== "ok") || x[0].qr.estado === "activo" || V.propio(qr.pagina) || cuenta.capacidad <= cuenta.usados) return x[0];
        return V.api("activar", { id: ID }).then(function (c) { cuenta = c; return V.api("qr_get", { id: ID }); });
      }).then(function (r) {
        qr.estado = r.qr.estado; qr.pago = r.qr.pago; qr.escaneos = r.qr.escaneos;
        pintarEstado(); dibujarQR(); refrescarVista();
        if (estado !== "ok" && estado !== "prueba") return;
        if (vivo()) { exito(); return; }
        if (++intentos < 6) setTimeout(mirar, 2500);
        else V.aviso("Tu pago se está procesando. Recarga la página en un minuto.", "ok");
      }).catch(function (e) { V.aviso(e.message, "bad"); });
    })();
  }

  /* ---------------- Eventos ---------------- */
  function eventos() {
    var form = $("form");
    form.addEventListener("input", function (e) {
      var t = e.target;
      if (t.closest("#especial")) return;
      if (t.dataset.gtit != null) { qr.pagina.galeria[+t.dataset.gtit].titulo = t.value; }
      if (t.id === "enc-libre") { qr.pagina.encabezado = t.value; document.querySelectorAll("[data-enc]").forEach(function (b) { b.setAttribute("aria-pressed", "false"); }); }
      if (t.id === "color-libre") { qr.pagina.color = t.value; ponerColor(t.value, false); }
      if (t.dataset.k === "nombre") { qr.pagina.nombre = t.value; titulo(); }
      if (t.type !== "file") programar();
    });
    function ponerColor(h, repintar) {
      qr.pagina.color = h;
      document.querySelectorAll("#colores [data-color]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.color === h ? "true" : "false"); });
      if (repintar) $("color-libre").value = h;
      if (!qr.pagina.encabezado) pintarEncabezado();
    }
    form.addEventListener("click", function (e) {
      var c = e.target.closest("[data-color]");
      if (c) { ponerColor(c.dataset.color, true); programar(); return; }
      var q = e.target.closest("[data-quitar]");
      if (q) { e.preventDefault(); e.stopPropagation(); quitarImagen(q.dataset.quitar); return; }
      var ec = e.target.closest("[data-enc]");
      if (ec) { qr.pagina.encabezado = ec.dataset.enc; pintarEncabezado(); programar(); return; }
      var m = e.target.closest("[data-mover]");
      if (m) {
        var i = +m.dataset.mover, j = i + +m.dataset.dir, g = qr.pagina.galeria;
        if (j < 0 || j >= g.length) return;
        var tmp = g[i]; g[i] = g[j]; g[j] = tmp;
        pintarGaleria(); programar(); return;
      }
      if (e.target.closest("[data-add-it]")) {
        if (document.querySelectorAll("#menu .men-it").length >= 120) { V.aviso("Puedes poner hasta 120 productos o servicios.", "bad"); return; }
        filaMenu(e.target.closest(".men-sec").querySelector(".men-l"), {}).querySelector("input").focus(); return;
      }
      var fu = e.target.closest("[data-quitar-it]") ? e.target.closest(".men-it") : e.target.closest("[data-quitar-sec]") ? e.target.closest(".men-sec") : null;
      if (fu) { var ps = fu.matches(".men-it") ? [fu] : [].slice.call(fu.querySelectorAll(".men-it")); fu.remove(); programar(); if (esMenu()) soltarFotos(ps); return; }
      if (e.target.closest("[data-sin-foto]")) { var pl = e.target.closest(".men-it"); soltarFotos([pl]); verFoto(pl); programar(); return; }
      if (e.target.closest("[data-quitar-enl]")) { e.target.closest(".enl-fila").remove(); programar(); }
    });
    $("add-enlace").addEventListener("click", function () {
      if (document.querySelectorAll("#enlaces .enl-fila").length >= 8) { V.aviso("Puedes poner hasta 8 botones.", "bad"); return; }
      filaEnlace("", "").querySelector("input").focus();
    });
    $("add-sec").addEventListener("click", function () {
      if (document.querySelectorAll("#menu .men-sec").length >= 12) { V.aviso("Puedes poner hasta 12 secciones.", "bad"); return; }
      seccionMenu({}).querySelector("input").focus();
    });
    form.addEventListener("change", function (e) { if (e.target.matches("[data-foto-it]")) { fotoPlato(e.target.closest(".men-it"), e.target.files[0]); e.target.value = ""; } });
    form.addEventListener("input", function (e) { var f = e.target.closest(".men-it"); if (f) verPrecio(f); });
    $("p-pedidos").addEventListener("change", function () { qr.pagina.pedidos = this.checked; pintarPedidos(); programar(); if (this.checked) { if (!INV && !(conexion && conexion.lista)) mirarConexion().then(function () { if (conexion && !conexion.lista) $("conexion").scrollIntoView({ behavior: "smooth", block: "center" }); }); } });
    $("p-imprimir").addEventListener("click", imprimirMesas);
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
      if (e.target.id === "pagar-propio") { if (INV) pedirCuenta(); else if (nombreListo()) irAStripe("pagar_propio", { espera: precioAhora(), prueba: V.propio(qr.pagina) === "menu" && !otroMenu && menuGratis }, e.target); }
      if (e.target.closest("#extra")) abrirExtra();
      if (e.target.id === "luego") V.avisoPrueba(cuenta);
      if (e.target.id === "esp-facturas") irAStripe("portal", {}, e.target);
      if (e.target.id === "esp-cancelar") irAStripe("portal", { cancelar: true }, e.target);
      if (e.target.id === "encender" && nombreListo()) accionPlan("activar", e.target);
      if (e.target.id === "apagar" && V.enPrueba(cuenta) && !V.propio(qr.pagina)) V.avisoPrueba(cuenta);
      else if (e.target.id === "apagar") accionPlan("desactivar", e.target);
      if (e.target.id === "copiar") {
        copiarEnlace(qr.url, "Enlace copiado.");
      }
    });
    $("conexion").addEventListener("click", function (e) {
      if (e.target.id === "cx-otra") mirarConexion();
      if (e.target.id !== "cx-ir") return;
      var s = $("cx-pais"); if (s && !s.value) { V.aviso("Elige el país de tu negocio.", "bad"); s.focus(); return; }
      irAStripe("conectar", { pais: s ? s.value : conexion.pais }, e.target);
    });
    $("mx-ok").addEventListener("click", anadirExtra);
    $("mp-ok").addEventListener("click", function () { irAStripe(V.sinPrueba(qr.pagina) ? "pagar" : "probar", pintarPrueba(), this); });
    $("mp-periodo").addEventListener("change", pintarPrueba);
    $("mp-planes").addEventListener("click", function (e) {
      var b = e.target.closest("[data-plan]"); if (!b) return;
      this.querySelectorAll("[data-plan]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); pintarPrueba();
    });
    window.addEventListener("pageshow", function (e) { if (e.persisted) location.reload(); });
    document.addEventListener("click", enviar);
    document.querySelectorAll("#mp-hecho [data-dl]").forEach(function (b) { b.addEventListener("click", function () { descargar(b.dataset.dl); }); });
    if (!INV) document.querySelector("[data-salir]").addEventListener("click", function () { guardar(); }, true);
  }

  /** Crear mi QR desde la portada: sin cuenta se arma aquí mismo; con cuenta, lo armado pasa a ella. */
  function empezarNuevo() {
    V.api("yo").then(function (yo) {
      if (yo.sesion) {
        titulo0("Guardando tu QR en tu cuenta…");
        return V.Invitado.pasarACuenta(CLASE).then(function (id) {
          location.replace(id ? "editor.html?id=" + encodeURIComponent(id) + "&listo=1" : "panel.html");
        }).catch(function (e) {
          try { sessionStorage.setItem("cheapqr-fallo", "1"); } catch (x) {}
          titulo0("No se pudo guardar");
          $("estado").innerHTML = '<div class="fila-e"><strong>Tu trabajo sigue guardado en este dispositivo.</strong></div><p>' + esc(e.message) + '</p><button class="btn btn-p btn-block" type="button" onclick="location.reload()">Reintentar</button>';
          $("estado").scrollIntoView({ block: "center" });
        });
      }
      return V.Invitado.empezar(CLASE).then(function () {
        INV = true; ID = "invitado"; cuenta = { estado: "nueva", fotos: 12, capacidad: 0, usados: 0 };
        document.querySelectorAll('header [href="panel.html"]').forEach(function (a) { a.textContent = "Entrar"; a.href = "entrar.html?volver=" + encodeURIComponent(AQUI); });
        document.querySelector("[data-salir]").classList.add("hidden"); $("ver-pagina").classList.add("hidden");
        return V.api("qr_get");
      }).then(function (r) {
        qr = r.qr; if (!qr.pagina.idioma) qr.pagina.idioma = V.lang || "en";
        // La vista previa lee la página del borrador: se guarda ya con su idioma.
        return V.api("qr_guardar", { pagina: qr.pagina });
      }).then(function () { pintarTodo(); eventos(); }, function () {
        location.replace("entrar.html?modo=registro"); // navegador que no deja guardar nada: primero la cuenta, como antes
      });
    }).catch(function (e) { titulo0("No se pudo cargar"); V.aviso(e.message, "bad"); });
  }
  function titulo0(t) { $("titulo").textContent = t; }

  document.addEventListener("DOMContentLoaded", function () {
    if (NUEVO) { pintarRedes(); empezarNuevo(); return; }
    if (!/^[a-z0-9]{4,16}$/.test(ID)) { location.replace("panel.html"); return; }
    pintarRedes();
    V.exigirSesion().then(function (yo) { cuenta = yo.cuenta; return V.api("qr_get", { id: ID }); }).then(function (r) {
      qr = r.qr;
      var sinIdioma = !qr.pagina.idioma;
      if (sinIdioma) qr.pagina.idioma = (window.CheapQR && window.CheapQR.lang) || "en";
      pintarTodo(); eventos();
      if (V.propio(qr.pagina) === "menu" && !V.pagado(qr, cuenta)) V.api("precio_menu", { id: ID }).then(function (x) { otroMenu = x.monto === V.MENU_EXTRA; menuGratis = !!x.prueba; pintarEstado(); }).catch(function () {});
      volverDeStripe(new URLSearchParams(location.search).get("pago"));
      if (/[?&]cobro=/.test(location.search)) history.replaceState(null, "", location.pathname + "?id=" + encodeURIComponent(ID));
      if (sinIdioma) programar();
      if (QS.has("listo")) { // acaba de crear su cuenta para descargarlo: se le ofrece encenderlo
        history.replaceState(null, "", location.pathname + "?id=" + encodeURIComponent(ID));
        if (qr.pagina.tipo || V.propio(qr.pagina)) { V.aviso(qr.pagina.tipo === "cobro" ? "Tu QR ya está en tu cuenta. Ahora conecta tu cuenta para cobrar." : V.pagado(qr, cuenta) ? "Tu QR ya está en tu cuenta. Enciéndelo para descargarlo." : "Tu QR ya está en tu cuenta. Paga para encenderlo.", "ok"); $(qr.pagina.tipo === "cobro" ? "conexion" : "estado").scrollIntoView({ block: "center" }); }
        else if (cuenta.estado === "nueva") { if (qr.pagina.nombre) abrirPrueba(); }
        else { V.aviso("Tu QR ya está en tu cuenta. Enciéndelo para descargarlo.", "ok"); $("estado").scrollIntoView({ block: "center" }); }
      }
    }).catch(function (e) {
      if (e.status === 404) { V.aviso(e.message, "bad"); setTimeout(function () { location.replace("panel.html"); }, 1500); }
      else if (e.message !== "sin sesión" && e.status !== 401) V.aviso(e.message, "bad");
    });
  });
})();
