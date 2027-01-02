/* CheapQR — utilidades compartidas + conexión con Supabase (sin módulos: funciona en cualquier navegador) */
(function () {
  "use strict";
  var V = window.CheapQR = window.CheapQR || {};
  window.VQR = V; // alias usado por el resto de archivos
  var C = window.CHEAPQR_CONFIG;
  var sb = V.sb = window.supabase.createClient(C.supabaseUrl, C.supabaseKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  /* ---------------- Utilidades ---------------- */
  V.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  /** Dirección pública de una foto guardada (ruta "usuario/qr/archivo.jpg"). */
  V.img = function (_qr, ruta) {
    return ruta ? sb.storage.from("fotos").getPublicUrl(ruta).data.publicUrl : "";
  };
  /** Dirección pública de un mensaje de voz guardado. */
  V.voz = function (ruta) { return ruta ? sb.storage.from("voces").getPublicUrl(ruta).data.publicUrl : ""; };
  /** Dirección base del sitio. En la web publicada siempre es la oficial (cheapqr.online),
   *  aunque se entre por cheapqr.onrender.com; en pruebas locales, la del equipo. */
  V.base = function () {
    var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    return (!local && C.dominio) || (location.origin + location.pathname.replace(/[^/]*$/, ""));
  };
  V.urlQR = function (id) {
    var base = V.base();
    return base + "q/?id=" + id;
  };
  V.dinero = function (n, moneda) { return (moneda === "EUR" ? "" : "$") + n + (moneda === "EUR" ? " €" : " " + (moneda || "USD")); };
  V.fecha = function (iso) {
    try { return new Date(iso).toLocaleDateString(window.CheapQR && window.CheapQR.lang === "en" ? "en-US" : "es", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return iso; }
  };
  V.safe = function (fn) { try { fn(); } catch (e) { console.error(e); } };

  /* ---------------- Limpieza de datos (antes de guardar y antes de mostrar) ---------------- */
  function texto(v, max) { return (typeof v === "string" ? v : "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max); }
  function colorHex(v, def) { return /^#[0-9a-fA-F]{6}$/.test(v || "") ? v.toLowerCase() : def; }
  var urlSegura = V.urlSegura = function (v, max) {
    v = texto(v, max || 500);
    if (!v) return "";
    if (!/^https?:\/\//i.test(v)) v = "https://" + v.replace(/^\/+/, "");
    try { var u = new URL(v); return (u.protocol === "https:" || u.protocol === "http:") && u.hostname.indexOf(".") > 0 ? u.href : ""; } catch (e) { return ""; }
  };
  /** Enlace de un Link QR. No puede ser otro QR de aquí: se quedaría dando vueltas. */
  V.destino = function (v) { var u = urlSegura(v, 2000); return /^https?:\/\/(www\.)?cheapqr\.online\/q\//i.test(u) ? "" : u; };
  var BASES = { instagram: "https://instagram.com/", facebook: "https://facebook.com/", tiktok: "https://www.tiktok.com/@",
    youtube: "https://youtube.com/@", x: "https://x.com/", linkedin: "https://www.linkedin.com/in/",
    pinterest: "https://pinterest.com/", telegram: "https://t.me/" };
  V.REDES = Object.keys(BASES);
  function urlRed(red, v) {
    v = texto(v, 300);
    if (!v) return "";
    if (/^https?:\/\//i.test(v) || /\.[a-z]{2,}\//i.test(v)) return urlSegura(v);
    var u = v.replace(/^@/, "");
    return /^[A-Za-z0-9._\-]{1,80}$/.test(u) && BASES[red] ? BASES[red] + u : "";
  }
  /** Solo enlaces de video de YouTube, Vimeo o TikTok (se muestran incrustados en Business Plan). */
  function videoUrl(v) {
    var u = urlSegura(v);
    return /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be|vimeo\.com|tiktok\.com)\//i.test(u) ? u : "";
  }
  V.videoUrl = videoUrl;
  function telefono(v) { return texto(v, 30).replace(/[^0-9+()\-\s]/g, ""); }
  function ruta(v) { return typeof v === "string" && /^[0-9a-f-]{36}\/[a-z0-9]{4,16}\/[a-z0-9]{20}\.(jpg|png|webp|gif)$/.test(v) ? v : ""; }
  function rutaVoz(v) { return typeof v === "string" && /^[0-9a-f-]{36}\/[a-z0-9]{4,16}\/[a-z0-9]{20}\.mp3$/.test(v) ? v : ""; }
  V.limpiarPagina = function (p) {
    p = p || {};
    var c = p.contacto || {}, r = p.redes || {}, out = {
      nombre: texto(p.nombre, 80), eslogan: texto(p.eslogan, 140), descripcion: texto(p.descripcion, 2000),
      color: colorHex(p.color, "#5b3df5"), logo: ruta(p.logo), portada: ruta(p.portada),
      idioma: p.idioma === "en" || p.idioma === "es" ? p.idioma : "",
      contacto: {
        telefono: telefono(c.telefono), whatsapp: telefono(c.whatsapp), mensajes: c.mensajes === true,
        email: /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(texto(c.email, 120)) ? texto(c.email, 120) : "",
        direccion: texto(c.direccion, 200), horario: texto(c.horario, 300),
        mapa: urlSegura(c.mapa), web: urlSegura(c.web), resenas: urlSegura(c.resenas)
      },
      redes: {}, galeria: [], enlaces: [], video: videoUrl(p.video)
    };
    if (p.tipo === "festivo" || p.tipo === "fiesta") especial(out, p);
    if (p.tipo === "cobro") cobrar(out, p);
    // Link QR: al escanearlo se abre directamente este enlace. No lleva «tipo» porque usa el plan, como los de negocio.
    if (!out.tipo && p.clase === "link") { out.clase = "link"; out.destino = V.destino(p.destino); }
    // QR de Menú: la carta de un restaurante; con "pedidos", el cliente ordena y paga desde su celular.
    if (!out.tipo && p.clase === "menu") {
      out.clase = "menu"; out.menu = menu(p.menu, true); out.pedidos = p.pedidos === true; out.propina = p.propina !== false; out.moneda = ["USD", "MXN", "EUR", "BRL", "CAD", "GBP"].indexOf(p.moneda) >= 0 ? p.moneda : "USD";
      var tx = Math.round(parseFloat(String(p.impuesto || "0").replace(",", ".")) * 1000) / 1000; out.impuesto = tx > 0 && tx <= 25 ? tx : 0;
      var pcs = (Array.isArray(p.porcentajes) ? p.porcentajes : []).filter(function (n) { return n > 0 && n < 100 && n % 1 === 0; }).slice(0, 3); out.porcentajes = pcs.length === 3 ? pcs : [15, 18, 20];
      var ms = parseInt(p.mesas, 10); out.mesas = ms > 0 && ms <= 100 ? ms : 0;
    }
    // Color del encabezado de la página de negocio cuando no hay foto de portada. Vacío: el color de la página.
    if (!out.tipo && !out.clase) { out.encabezado = colorHex(p.encabezado, ""); out.menu = menu(p.menu); out.menuNombre = /^(menu|servicios|precios)$/.test(p.menuNombre || "") ? p.menuNombre : "menu"; }
    V.REDES.forEach(function (k) { out.redes[k] = urlRed(k, r[k]); });
    (Array.isArray(p.galeria) ? p.galeria : []).forEach(function (g) {
      if (g && ruta(g.img) && out.galeria.length < 30) out.galeria.push({ img: g.img, titulo: texto(g.titulo, 100) });
    });
    (Array.isArray(p.enlaces) ? p.enlaces : []).forEach(function (e) {
      if (!e) return;
      var u = urlSegura(e.url), t = texto(e.texto, 60);
      if (u && t && out.enlaces.length < 8) out.enlaces.push({ texto: t, url: u });
    });
    return out;
  };
  /** Menú o lista de precios de la página de negocio: secciones con lo que se ofrece. El precio es texto ("$12", "Desde $80"). */
  /** "$12", "12.50" → céntimos. "Desde $80" no es un precio exacto: se muestra, pero no se puede pedir. */
  V.precioExacto = function (t) { var m = /^\s*\$?\s*(\d{1,5})(?:[.,](\d{1,2}))?\s*$/.exec(String(t || "")); return m ? +m[1] * 100 + +((m[2] || "0") + "0").slice(0, 2) : 0; };
  function menu(l, carta) {
    var quedan = 120;
    return (Array.isArray(l) ? l : []).slice(0, 12).map(function (s) {
      var cosas = (Array.isArray(s && s.cosas) ? s.cosas : []).map(function (x) { return { que: texto(x && x.que, 80), det: texto(x && x.det, 200), precio: texto(x && x.precio, 24) }; }).map(function (x, i) {
        if (!carta) return x; var o = s.cosas[i] || {}; x.c = V.precioExacto(x.precio); x.agotado = o.agotado === true; x.foto = /^[a-z0-9]{20}\.(jpg|png|webp|gif)$/.test(o.foto || "") ? o.foto : ""; return x; }).filter(function (x) { return x.que; }).slice(0, quedan);
      quedan -= cosas.length; return { titulo: texto(s && s.titulo, 60), cosas: cosas };
    }).filter(function (s) { return s.titulo || s.cosas.length; });
  }
  /** Campos propios de los QR de Festivos y Fiestas (los de negocios no los llevan). */
  function especial(out, p) {
    function clave(v) { return /^[a-z]{1,12}$/.test(v || "") ? v : ""; }
    function hora(v) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(v || "") ? v : ""; }
    out.tipo = p.tipo; out.musica = clave(p.musica); out.mensaje = texto(p.mensaje, 1500); out.lector = clave(p.lector); out.voz = rutaVoz(p.voz); out.leida = /^[0-9a-f]{1,8}$/.test(p.leida || "") ? p.leida : "";
    if (p.tipo === "festivo") { out.escena = clave(p.escena) || "regalo"; out.caja = clave(p.caja); out.de = texto(p.de, 60); return; }
    var e = parseInt(p.edad, 10);
    out.evento = clave(p.evento) || "boda"; out.edad = e > 0 && e <= 120 ? String(e) : "";
    out.dia = /^\d{4}-\d\d-\d\d$/.test(p.dia || "") ? p.dia : ""; out.hora = hora(p.hora);
    out.lugar = texto(p.lugar, 100); out.regalos = urlSegura(p.regalos); out.confirmar = p.confirmar === true; out.album = p.album === true; out.estilo = out.evento === "boda" ? clave(p.estilo) : ""; out.vestimenta = texto(p.vestimenta, 100); out.hospedaje = urlSegura(p.hospedaje);
    out.programa = (Array.isArray(p.programa) ? p.programa : []).slice(0, 12).map(function (x) { return { hora: hora(x && x.hora), texto: texto(x && x.texto, 120) }; })
      .filter(function (x) { return x.texto; });
  }
  /** Campos propios de los QR para cobrar. Importes en céntimos. */
  function cobrar(out, p) {
    out.tipo = "cobro"; out.moneda = ["USD", "MXN", "EUR", "BRL", "CAD", "GBP"].indexOf(p.moneda) >= 0 ? p.moneda : "USD";
    out.modo = p.modo === "fijo" ? "fijo" : "libre"; out.propina = p.propina === true;
    var min = out.moneda === "MXN" ? 1000 : 100, pc = (Array.isArray(p.porcentajes) ? p.porcentajes : []).filter(function (n) { return n > 0 && n < 100 && n % 1 === 0; }).slice(0, 3);
    out.porcentajes = pc.length === 3 ? pc : [5, 8, 12];
    out.precios = (Array.isArray(p.precios) ? p.precios : []).map(function (x) { return { que: texto(x && x.que, 40), c: Math.round(x && x.c) || 0 }; })
      .filter(function (x) { return x.que && x.c >= min; }).slice(0, 10);
  }
  V.limpiarDiseno = function (d) {
    d = d || {};
    return { color: colorHex(d.color, "#111111"), fondo: colorHex(d.fondo, "#ffffff"),
      estilo: ["cuadrado", "redondo", "puntos"].indexOf(d.estilo) >= 0 ? d.estilo : "redondo", logo: !!d.logo,
      centro: /^[a-z]{1,12}$/.test(d.centro || "") ? d.centro : "" };
  };

  /* ---------------- Errores en lenguaje humano ---------------- */
  function humano(e) {
    if (e && e.dicho) return e.message; // ya está en lenguaje humano
    var m = (e && (e.message || e.error_description || e.msg)) || String(e || "");
    var mapa = [
      [/Invalid login credentials/i, "El correo o la contraseña no coinciden."],
      [/Email not confirmed/i, "Primero confirma tu correo: te enviamos un enlace al registrarte."],
      [/User already registered|already been registered/i, "Ya hay una cuenta con ese correo. Prueba a entrar."],
      [/Password should be at least/i, "La contraseña debe tener al menos 8 caracteres."],
      [/rate limit|too many/i, "Demasiados intentos. Espera unos minutos e inténtalo de nuevo."],
      [/invalid.*email|Unable to validate email/i, "Escribe un correo válido."],
      [/maximo/, "Has llegado al máximo de 50 QR por cuenta."],
      [/ya_activo/, "Este QR ya está activo. No hace falta pagar otra vez."],
      [/precio_cambio/, "El precio de este QR cambió. Recarga la página para ver el actual."],
      [/pago_propio/, "Este QR se paga aparte: los planes no lo incluyen."],
      [/falta_pago/, "Primero paga este QR para encenderlo."],
      [/tipo_fijo/, "Este QR no se puede cambiar de tipo. Crea uno nuevo."],
      [/pago_vivo/, "No pudimos cancelar el pago de este QR. Inténtalo de nuevo en un momento."],
      [/lista_cambio/, "Tus QR o tu plan cambiaron en otra ventana. Recarga la página e inténtalo de nuevo."],
      [/prueba_usada/, "Ya usaste tu prueba gratis. Elige un plan para seguir."],
      [/sin_prueba/, "Los QR de Festivos y Fiestas no tienen prueba gratis. Recarga la página para pagarlo hoy."],
      [/en_prueba/, "Durante tus 3 días gratis solo puedes usar los QR que activaste. Los cambios se hacen después de tu primer cobro."],
      [/sin_lugar/, "Ya usas todos los QR de tu plan. Añade un QR extra o apaga otro."],
      [/sin_plan/, "Primero elige un plan."],
      [/galeria_max/, "Llegaste al máximo de fotos de tu plan."],
      [/plan_invalido/, "Ese plan no existe."],
      [/ya_suscrito/, "Ya tienes un plan activo. Cámbialo desde esta misma página."],
      [/sin_extras/, "No tienes QR extra para quitar."],
      [/sin_conectar/, "Primero conecta tu cuenta para cobrar."],
      [/sin_precios/, "Añade al menos un precio, o deja que tu cliente escriba el monto."],
      [/falta_pais/, "Elige el país de tu negocio."],
      [/conectar_error/, "No pudimos abrir Stripe. Inténtalo de nuevo en un momento."],
      [/tarjeta/, "Tu tarjeta fue rechazada. Actualízala en «Facturas, tarjeta o cancelar» e inténtalo de nuevo."],
      [/lectura_max/, "Hoy ya preparaste la voz muchas veces. Inténtalo mañana."],
      [/lectura_pago/, "Ya probaste la voz varias veces. Paga este QR para seguir cambiándola."],
      [/lectura_error/, "No pudimos preparar la voz. Inténtalo de nuevo en un momento."],
      [/servidor_fotos/, "No pudimos eliminar todas las fotos. Recarga la página e inténtalo de nuevo."],
      [/servidor/, "No pudimos completar el pago. No se cobró nada; inténtalo en un momento."],
      [/enlace_vencido|otp_expired|expired/i, "Ese enlace ya venció o ya se usó. Pide uno nuevo en «¿Olvidaste tu contraseña?»."],
      [/same_password|should be different/i, "La contraseña nueva debe ser distinta de la anterior."],
      [/sin_nombre/, "Antes de activarlo, escribe el nombre."],
      [/no_encontrado/, "No encontramos ese QR en tu cuenta."],
      [/sesion|JWT|not authenticated/i, "Tu sesión ha caducado. Vuelve a entrar."],
      [/exceeded the maximum allowed size|Payload too large/i, "La foto pesa demasiado. Máximo 5 MB."],
      [/mime type|invalid_mime/i, "Ese archivo no es una imagen válida. Usa JPG, PNG o WEBP."],
      [/Failed to fetch|NetworkError|Load failed/i, "No hay conexión. Revisa tu internet e inténtalo de nuevo."]
    ];
    for (var i = 0; i < mapa.length; i++) if (mapa[i][0].test(m)) return mapa[i][1];
    console.error(e);
    return "Algo salió mal. Inténtalo de nuevo en un momento.";
  }
  V.humano = humano;
  function falla(e, status) { var x = new Error(humano(e)); x.dicho = true; x.codigo = typeof e === "string" ? e : ""; x.status = status; throw x; }
  function ok(res) { if (res.error) falla(res.error, res.status); return res.data; }

  /* ---------------- Forma de un QR para las pantallas ---------------- */
  function qrPublico(q, dias) {
    var porDia = {};
    (dias || []).forEach(function (d) { porDia[d.dia] = d.n; });
    var hoyMs = Date.now(), serie = [], u7 = 0, hoy = 0;
    for (var i = 29; i >= 0; i--) {
      var d = new Date(hoyMs - i * 864e5).toISOString().slice(0, 10), n = porDia[d] || 0;
      serie.push({ dia: d, n: n });
      if (i < 7) u7 += n;
      if (i === 0) hoy = n;
    }
    return { id: q.id, estado: q.estado, creado: q.creado, pagado: q.pagado, url: V.urlQR(q.id),
      pago: q.especial ? { hasta: q.esp_hasta, sub: !!q.esp_sub, cancela: q.esp_cancela, ultimo: q.esp_ultimo_pago } : null,
      pagina: V.limpiarPagina(q.pagina), diseno: V.limpiarDiseno(q.diseno),
      escaneos: { total: q.escaneos || 0, hoy: hoy, ultimos7: u7, serie: serie } };
  }
  /** ¿El pago de este QR está al día? */
  V.FOTOS_ESPECIAL = 5;   // Igual que en supabase/10-fotos-especial.sql
  /** Con un plan al día, Cobrar, Festivos y Fiestas usan un lugar del plan como cualquier otro QR. */
  /** Festivos y Fiestas no tienen prueba gratis: se pagan el mismo día que se encienden. */
  V.sinPrueba = function (p) { return p.tipo === "festivo" || p.tipo === "fiesta" || !!V.propio(p); };
  /** Menú y Bodas se pagan aparte y ningún plan los enciende. La misma regla está en supabase/27-precio-propio.sql y en _shared/comun.ts. */
  V.propio = function (p) { return !p.tipo && p.clase === "menu" ? "menu" : p.tipo === "fiesta" && (p.evento || "boda") === "boda" ? "boda" : ""; };
  V.PRECIO_PROPIO = { menu: 19, boda: 39 }; V.MENU_EXTRA = 7;
  V.maxFotos = function (p, cuenta) { return V.propio(p) === "menu" ? 30 : p.tipo ? V.FOTOS_ESPECIAL : (cuenta && cuenta.fotos) || 12; };
  V.enPlan = function (q, cuenta) { return !!q.pagina.tipo && !V.propio(q.pagina) && !!cuenta && !!cuenta.cobro_incluido && !(q.pago && q.pago.hasta && new Date(q.pago.hasta) > new Date()); };
  V.pagado = function (q, cuenta) {
    if (V.enPlan(q, cuenta)) return true;
    if (q.pagina.tipo || V.propio(q.pagina)) return !!(q.pago && q.pago.hasta && new Date(q.pago.hasta) > new Date());
    return !!cuenta && cuenta.capacidad > 0;
  };
  /** Los datos de un QR de Festivos o Fiestas se borran a los 3 meses del último pago. */
  V.fechaBorrado = function (q) {
    if (!q.pago || !q.pago.ultimo) return "";
    // Una boda se paga una vez y dura un año: sus 3 meses cuentan desde que termina.
    var u = new Date(V.propio(q.pagina) === "boda" && q.pago.hasta ? q.pago.hasta : q.pago.ultimo), dia = u.getDate(), d = new Date(u);
    d.setMonth(d.getMonth() + 3); if (d.getDate() !== dia) d.setDate(0);
    return V.fecha(d.toISOString());
  };
  function diasDe(ids) {
    if (!ids.length) return Promise.resolve([]);
    var desde = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
    return sb.from("escaneos_dia").select("qr,dia,n").in("qr", ids).gte("dia", desde).then(ok);
  }
  function usuario() {
    return sb.auth.getSession().then(function (r) {
      var s = r.data && r.data.session;
      if (!s) falla("sesion", 401);
      return s.user;
    });
  }
  function cargarQR(id) {
    return sb.from("qrs").select("*").eq("id", id).maybeSingle().then(ok).then(function (q) {
      if (!q) falla("no_encontrado", 404);
      return diasDe([id]).then(function (d) { return qrPublico(q, d); });
    });
  }
  function base() { return { ok: true, precio: C.precio, moneda: C.moneda, demo: C.modoDemo }; }
  function con(extra) { var b = base(); for (var k in extra) b[k] = extra[k]; return b; }
  function nombreArchivo(ext) {
    var a = new Uint8Array(10); crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("") + "." + ext;
  }

  /* ---------------- Acciones (mismos nombres que antes) ---------------- */
  var ACC = {
    registro: function (d) {
      if (!d.password || d.password.length < 8) falla("Password should be at least");
      return sb.auth.signUp({ email: d.email, password: d.password, options: { data: { nombre: d.nombre || "" ,idioma:window.CheapQR.lang},
        emailRedirectTo: V.base() + "panel.html" } })
        .then(ok).then(function (r) { return { ok: true, confirmar: !r.session }; });
    },
    login: function (d) { return sb.auth.signInWithPassword({ email: d.email, password: d.password }).then(ok).then(base); },
    /* Recuperar contraseña: correo con enlace → entrar.html?modo=nueva */
    olvido: function (d) {
      return sb.auth.resetPasswordForEmail(d.email, { redirectTo: V.base() + "entrar.html?modo=nueva" }).then(ok).then(base);
    },
    nueva_clave: function (d) {
      if (!d.password || d.password.length < 8) falla("Password should be at least");
      return sb.auth.getSession().then(function (r) {
        if (!(r.data && r.data.session)) falla("enlace_vencido");
        return sb.auth.updateUser({ password: d.password }).then(ok).then(base);
      });
    },
    logout: function () { return sb.auth.signOut().then(base); },
    yo: function () {
      return sb.auth.getSession().then(function (r) {
        var s = r.data && r.data.session;
        if (!s) return con({ sesion: false });
        return Promise.all([sb.from("pagos").select("*").order("fecha").then(ok), sb.rpc("mi_cuenta").then(ok)]).then(function (x) {
          return con({ sesion: true, email: s.user.email, nombre: (s.user.user_metadata || {}).nombre || "", creado: s.user.created_at, pagos: x[0], cuenta: x[1] });
        });
      });
    },
    qr_lista: function ()    {  return usuario().then(function () { return sb.from("qrs").select("*").order("creado", { ascending: false }).then(ok); })
        .then(function (qs) {
          return diasDe(qs.map(function (q) { return q.id; })).then(function (dias) {
            return con({ qrs: qs.map(function (q) { return qrPublico(q, dias.filter(function (x) { return x.qr === q.id; })); }) });
          });
        });
    },
    qr_crear: function () { return usuario().then(function () { return sb.rpc("crear_qr").then(ok); }).then(function (id) { return { ok: true, id: id }; }); },
    /* Festivos y Fiestas: se crea el QR y enseguida se le pone su contenido. */
    qr_crear_especial: function (d) {
      var id;
      return ACC.qr_crear().then(function (r) { id = r.id; return ACC.qr_guardar({ id: id, pagina: d.pagina }); }).then(function () { return { ok: true, id: id }; });
    },
    invitados: function (d) {
      return usuario().then(function () { return sb.from("asistentes").select("id,nombre,personas,asiste,editado").eq("qr", d.id).order("editado", { ascending: false }).limit(1000).then(ok); })
        .then(function (r) { return { ok: true, invitados: r }; });
    },
    /* Total de personas confirmadas por fiesta, para el panel. */
    invitados_total: function (d) {
      return usuario().then(function () { return Promise.all(d.ids.map(function (id) { return ACC.invitados({ id: id }); })); }).then(function (rs) {
        var t = {}; rs.forEach(function (r, i) { t[d.ids[i]] = r.invitados.reduce(function (s, a) { return s + (a.asiste ? a.personas : 0); }, 0); }); return t;
      });
    },
    invitado_borrar: function (d) { return usuario().then(function () { return sb.from("asistentes").delete().eq("id", d.id).then(ok); }).then(base); },
    /* Fotos que subieron los invitados: privadas, con enlaces que duran una hora. */
    album: function (d) {
      var c;
      return usuario().then(function (u) { c = u.id + "/" + d.id; return sb.storage.from("invitados").list(c, { limit: 1000, sortBy: { column: "created_at", order: "desc" } }).then(ok); }).then(function (l) {
        l = l.filter(function (f) { return f.id; }); var rutas = l.map(function (f) { return c + "/" + f.name; });
        if (!rutas.length) return { ok: true, fotos: [] };
        return sb.storage.from("invitados").createSignedUrls(rutas, 3600).then(ok).then(function (u) { return { ok: true, fotos: l.map(function (f, i) { return { ruta: rutas[i], creada: f.created_at, url: u[i].signedUrl }; }).filter(function (f) { return f.url; }) }; });
      });
    },
    album_borrar: function (d) { return usuario().then(function () { return sb.storage.from("invitados").remove(d.rutas).then(ok); }).then(function (r) { if (r.length < d.rutas.length) falla("servidor_fotos"); return base(); }); },
    qr_get: function (d) { return usuario().then(function () { return cargarQR(d.id); }).then(function (q) { return con({ qr: q }); }); },
    qr_guardar: function (d) {
      var cambios = { editado: new Date().toISOString() };
      if (d.pagina) cambios.pagina = V.limpiarPagina(d.pagina);
      if (d.diseno) cambios.diseno = V.limpiarDiseno(d.diseno);
      return usuario().then(function () { return sb.from("qrs").update(cambios).eq("id", d.id).select("id").then(ok); })
        .then(function (r) { if (!r.length) falla("no_encontrado", 404); return cargarQR(d.id); })
        .then(function (q) { return con({ qr: q }); });
    },
    qr_borrar: function (d) {
      var u;
      return usuario().then(function (x) { u = x; return cargarQR(d.id); }).then(function (q) {
        // Si se sigue cobrando, primero se cancela el cobro; si eso falla, no se borra nada.
        if (q.pago && q.pago.sub) return cobro("soltar_especial", { qr: d.id }).catch(function () { falla("pago_vivo"); });
        if (!d.plan) return null;
        return cobro("quitar_qr", { qr: d.id, espera: d.espera || "" }).catch(function (e) { falla(e.codigo === "lista_cambio" ? "lista_cambio" : "pago_vivo"); });
      }).then(function () {
        return Promise.all(["fotos", "voces", "invitados"].map(function (c) {
          return sb.storage.from(c).list(u.id + "/" + d.id, { limit: 1000 }).then(function (r) {
            var arch = (r.data || []).map(function (f) { return u.id + "/" + d.id + "/" + f.name; });
            return arch.length ? sb.storage.from(c).remove(arch) : null;
          });
        }));
      })
        .then(function () { return sb.from("qrs").delete().eq("id", d.id).then(ok); }).then(base);
    },
    subir: function (d) {
      var u, q, ruta, ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" })[d.archivo.type];
      if (!ext) falla("invalid_mime");
      if (d.archivo.size > 5 * 1024 * 1024) falla("Payload too large");
      return usuario().then(function (x) { u = x; return Promise.all([cargarQR(d.id), sb.rpc("mi_cuenta").then(ok)]); }).then(function (x) {
        q = x[0];
        if (d.tipo === "galeria" && q.pagina.galeria.length >= V.maxFotos(q.pagina, x[1])) falla("galeria_max");
        ruta = u.id + "/" + d.id + "/" + nombreArchivo(ext);
        return sb.storage.from("fotos").upload(ruta, d.archivo, { contentType: d.archivo.type, cacheControl: "31536000", upsert: false }).then(ok);
      }).then(function () {
        var p = q.pagina, viejo = "";
        if (d.tipo === "galeria") p.galeria.push({ img: ruta, titulo: "" });
        else { viejo = p[d.tipo]; p[d.tipo] = ruta; }
        return ACC.qr_guardar({ id: d.id, pagina: p }).then(function (r) {
          if (viejo) sb.storage.from("fotos").remove([viejo]);
          return r;
        });
      });
    },
    /** Guarda la lectura de la carta (d.archivo) y de qué texto y voz es (d.leida). */
    voz: function (d) {
      var u, q, ruta = "", vieja;
      if (d.archivo.size > 3 * 1024 * 1024) falla("Payload too large");
      return usuario().then(function (x) { u = x; return cargarQR(d.id); }).then(function (x) {
        q = x; if (!q.pagina.tipo) falla("no_encontrado", 404);
        ruta = u.id + "/" + d.id + "/" + nombreArchivo("mp3");
        return sb.storage.from("voces").upload(ruta, d.archivo, { contentType: "audio/mpeg", cacheControl: "31536000", upsert: false }).then(ok);
      }).then(function () {
        vieja = q.pagina.voz; q.pagina.voz = ruta; q.pagina.leida = d.leida;
        return ACC.qr_guardar({ id: d.id, pagina: q.pagina });
      }).then(function (r) { if (vieja) sb.storage.from("voces").remove([vieja]); return r; });
    },
    borrar_img: function (d) {
      return usuario().then(function () { return cargarQR(d.id); }).then(function (q) {
        var p = q.pagina, ds = q.diseno;
        ["logo", "portada"].forEach(function (k) { if (p[k] === d.img) p[k] = ""; });
        p.galeria = p.galeria.filter(function (g) { return g.img !== d.img; });
        if (!p.logo) ds.logo = false;
        return ACC.qr_guardar({ id: d.id, pagina: p, diseno: ds });
      }).then(function (r) { sb.storage.from("fotos").remove([d.img]); return r; });
    },
    /* ---- Planes ---- */
    cuenta: function () { return usuario().then(function () { return sb.rpc("mi_cuenta").then(ok); }); },
    activar: function (d) { return usuario().then(function () { return sb.rpc("activar_qr", { p_id: d.id }).then(ok); }); },
    desactivar: function (d) { return usuario().then(function () { return sb.rpc("desactivar_qr", { p_id: d.id }).then(ok); }); },
    /* Cobros con Stripe: los hace el servidor de cobros, nunca la página. */
    probar: function (d) { return cobro("probar", { qr: d.id || "", plan: d.plan, periodo: d.periodo }); },
    pagar_propio: function (d) { return cobro("pagar_propio", { qr: d.id, espera: d.espera }); },
    /* ¿Ya paga otro Menú que se renueva? Entonces este cuesta $7. El servidor lo vuelve a comprobar antes de cobrar. */
    tiene_menu: function (d) { return usuario().then(function () { return sb.from("qrs").select("id,pagina").neq("id", d.id).not("esp_sub", "is", null).eq("esp_cancela", false).gt("esp_hasta", new Date().toISOString()).then(ok); }).then(function (l) { return l.some(function (q) { return V.propio(q.pagina) === "menu"; }); }); },
    pagar: function (d) { return cobro("pagar", { qr: d.id || "", plan: d.plan, periodo: d.periodo }); },
    cambiar: function (d) { return cobro("cambiar", d); },
    extra_mas: function () { return cobro("extra", { cambio: 1 }); },
    extra_menos: function () { return cobro("extra", { cambio: -1 }); },
    cancelar_plan: function () { return cobro("cancelar_plan", {}); },
    portal: function (d) { return cobro("portal", d.id ? { qr: d.id, cancelar: !!d.cancelar } : {}); },
    /* QR para cobrar: la cuenta de Stripe del negocio y lo que le han pagado. */
    cobro_estado: function () { return cobro("estado", {}, "cobrar"); },
    conectar: function (d) { return cobro("conectar", { qr: d.id, pais: d.pais }, "cobrar"); },
    cobros: function (d) {
      return usuario().then(function () { return (d.pedidos ? sb.from("cobros").select("id,monto,propina,devuelto,moneda,concepto,nota,fecha,detalle,impuesto,listo").eq("qr", d.id).neq("detalle", "") : sb.from("cobros").select("id,monto,propina,devuelto,moneda,concepto,nota,fecha").eq("qr", d.id)).order("fecha", { ascending: false }).limit(1000).then(ok); })
        .then(function (r) { return { ok: true, cobros: r }; });
    },
    pedido_listo: function (d) { return usuario().then(function () { return sb.rpc("pedido_listo", { p_id: d.id, p_listo: d.listo }).then(ok); }); },
    /* Cierra un día: borra de CheapQR la mesa, los platos y las notas de sus pedidos ya entregados. */
    pedidos_cerrar: function (d) { return usuario().then(function () { return sb.rpc("pedidos_cerrar", { p_qr: d.id, p_desde: d.desde, p_hasta: d.hasta }).then(ok); }); },
    revisar: function () { return cobro("revisar", {}); },
    suscribir: function (d) {
      if (V.COBROS !== "demo") falla("plan_invalido");
      return usuario().then(function () { return sb.rpc("suscribir_demo", { p_plan: d.plan, p_periodo: d.periodo }).then(ok); });
    },
    extra: function () {
      if (V.COBROS !== "demo") falla("plan_invalido");
      return usuario().then(function () { return sb.rpc("extra_demo").then(ok); });
    },
    quitar_extra: function () { return usuario().then(function () { return sb.rpc("quitar_extra").then(ok); }); }
  };

  /** Llama al servidor de cobros (Supabase) con la sesión del cliente. */
  function cobro(accion, datos, funcion) {
    return usuario().then(function () {
      var cuerpo = Object.assign({ accion: accion, volver: V.base() + "planes.html", idioma: (window.CheapQR && window.CheapQR.lang) || "en" }, datos || {});
      return sb.functions.invoke(funcion || "pagos", { body: cuerpo });
    }).then(function (r) {
      if (!r.error) { if (r.data && r.data.error) falla(r.data.error); return r.data; }
      var resp = r.error.context;
      if (resp && typeof resp.json === "function") {
        return resp.json().catch(function () { return {}; }).then(function (j) { falla((j && j.error) || "servidor"); });
      }
      falla("servidor");
    });
  }

  /** Pide al servidor el audio (WAV) de la carta ya guardada de un QR. */
  V.leerCarta = function (id) {
    return usuario().then(function () { return sb.functions.invoke("leer-carta", { body: { qr: id } }); }).then(function (r) {
      if (!r.error) { if (r.data instanceof Blob) return r.data; falla("lectura_error"); }
      var resp = r.error.context;
      if (resp && typeof resp.json === "function") return resp.json().catch(function () { return {}; }).then(function (j) { falla((j && j.error) || "lectura_error"); });
      falla("lectura_error");
    });
  };

  /* Aviso de abajo según el modo de cobro. */
  V.COBROS = C.cobros || (C.modoDemo ? "demo" : "real");
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".demo-badge").forEach(function (b) {
      if (V.COBROS === "real") b.remove();
      else if (V.COBROS === "prueba") b.textContent = "⚠️ MODO PRUEBA — paga con la tarjeta 4242 4242 4242 4242; no se cobra nada";
    });
  });

  /* ---------------- Planes (solo para mostrar; el servidor decide los cobros) ---------------- */
  V.PLANES = {
    normal: { incluidos: 1, fotos: 12, base: { mes: 9, trimestre: 20, anual: 60 }, extra: { mes: 7, trimestre: 15, anual: 42 } },
    plus:   { incluidos: 3, fotos: 30, base: { mes: 19, trimestre: 45, anual: 150 }, extra: { mes: 5, trimestre: 12, anual: 36 } }
  };
  V.MESES = { mes: 1, trimestre: 3, anual: 12 };
  V.DIAS_PRUEBA = 3; // igual que en supabase/functions/pagos
  /** Suscrito con tarjeta y todavía dentro de los 3 días para cancelar sin pagar. */
  V.enPrueba = function (c) { return !!c && c.estado === "activa" && !!c.tarjeta && new Date(c.vigente_hasta) - new Date(c.vigente_desde) < 5 * 864e5; };
  /** En los 3 días gratis solo funcionan los QR que activó: este aviso sale al querer apagar, cambiar o añadir otros. */
  V.avisoPrueba = function (c) {
    var m = document.getElementById("m-prueba");
    if (!m) { m = document.createElement("div"); m.className = "modal"; m.id = "m-prueba"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-labelledby", "mpr-t"); document.body.appendChild(m); }
    m.innerHTML = '<div class="box"><h3 id="mpr-t">Estás en tus 3 días gratis</h3><p style="color:var(--mu)">Por ahora solo puedes usar los QR que activaste. Sí puedes editarlos todo lo que quieras.</p>' +
      (c.se_cancela ? "" : '<p style="margin-top:12px;padding:12px 14px;border-radius:12px;background:#faf9fd"><span>Después de tu primer cobro, el</span> <b>' + V.fechaHora(c.vigente_hasta) + "</b>, <span>podrás apagar, cambiar o añadir otros QR.</span></p>") +
      '<button class="btn btn-p btn-block" type="button" data-cerrar style="margin-top:18px">Entendido</button></div>';
    V.abrir("m-prueba");
  };
  V.fechaHora = function (iso) {
    return new Date(iso).toLocaleString(V.lang === "en" ? "en-US" : "es", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  };
  /** Qué se cobra y cuándo, durante los 3 días. */
  V.textoPrueba = function (c) {
    return c.se_cancela ? "<span>Cancelaste: no se te cobrará nada. Tu QR funciona hasta el</span> <b>" + V.fechaHora(c.vigente_hasta) + "</b>" :
      "<span>Prueba gratis. Primer cobro:</span> <b>" + V.usd(c.total_periodo) + " · " + V.fechaHora(c.vigente_hasta) + "</b>. <span>Cancela antes y no pagas nada.</span>";
  };
  V.NOMBRE_PLAN = { normal: "Normal", plus: "Business Plan" };
  V.NOMBRE_PERIODO = { mes: "Mensual", trimestre: "Cada 3 meses", anual: "Anual" };
  V.usd = function (n) { n = Math.round(n * 100) / 100; return "$" + (n % 1 ? n.toFixed(2) : n); };
  /** Texto legible de un pago del historial. */
  V.textoPago = function (c) {
    var en = window.CheapQR && window.CheapQR.lang === "en";
    var per = en ? { mes: "Monthly", trimestre: "Every 3 months", anual: "Yearly" } : V.NOMBRE_PERIODO;
    var x = String(c || "").split(":");
    if (x[0] === "plan") return (en || x[1] === "plus" ? "" : "Plan ") + V.NOMBRE_PLAN[x[1]] + (en && x[1] !== "plus" ? " plan" : "") + " · " + per[x[2]] +
      (+x[3] ? " · +" + x[3] + (en ? " extra QR" : " QR extra") : "") + (+x[4] ? (en ? " · credit " : " · descuento ") + V.usd(+x[4]) : "");
    if (x[1] === "boda" && x[0] === "especial") return en ? "Wedding QR code · One-time payment" : "QR de Boda · Pago único";
    if (x[0] === "especial") return (x[1] === "menu" ? (en ? "Menu QR code" : "QR de Menú") : x[1] === "cobro" ? (en ? "Payment QR code" : "QR para cobrar") : x[1] === "fiesta" ? (en ? "Party QR code" : "QR de Fiesta") : (en ? "Holiday QR code" : "QR de Festivo")) + " · " + per.mes;
    if (x[0] === "extra") return en ? "Extra QR (rest of the period)" : "QR extra (lo que queda del periodo)";
    if (x[0] === "cambio") return en ? "Plan change or extra QR (prorated)" : "Cambio de plan o QR extra (proporcional)";
    return c || "QR";
  };

  /** Igual que antes: V.api("accion", datos) → promesa con la respuesta o un Error con mensaje humano. */
  V.api = function (accion, datos) {
    var f = ACC[accion];
    if (!f) return Promise.reject(new Error("Acción desconocida."));
    return Promise.resolve().then(function () { return f(datos || {}); }).catch(function (e) {
      if (!(e instanceof Error) || !e.message) e = new Error(humano(e));
      if (e.status === 401 && !/entrar\.html|index\.html|\/$/.test(location.pathname)) {
        location.href = "entrar.html?volver=" + encodeURIComponent(location.pathname.split("/").pop() + location.search);
      }
      throw e;
    });
  };
  /* Festivos y Fiestas: lo que se arma sin cuenta espera aquí hasta que la persona entra. */
  var BORRADOR = "cheapqr-borrador";
  V.crearEspecial = function (p) { return V.api("qr_crear_especial", { pagina: p }).then(function (r) { return r.id; }); };
  V.guardarBorrador = function (p) { try { localStorage.setItem(BORRADOR, JSON.stringify({ t: Date.now(), p: p })); } catch (e) {} };
  V.sacarBorrador = function () {
    try {
      var b = JSON.parse(localStorage.getItem(BORRADOR)); localStorage.removeItem(BORRADOR);
      return b && Date.now() - b.t < 7 * 864e5 && b.p && (/^(festivo|fiesta|cobro)$/.test(b.p.tipo) || b.p.clase === "link" || b.p.clase === "menu") ? b.p : null;
    } catch (e) { return null; }
  };
  V.subir = function (id, tipo, archivo) { return V.api("subir", { id: id, tipo: tipo, archivo: archivo }); };

  /* ---------------- Avisos y ventanas ---------------- */
  V.aviso = function (msg, tipo) {
    var c = document.querySelector(".toasts");
    if (!c) { c = document.createElement("div"); c.className = "toasts"; c.setAttribute("aria-live", "polite"); document.body.appendChild(c); }
    var t = document.createElement("div");
    t.className = "toast" + (tipo ? " " + tipo : "");
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(function () { t.style.opacity = "0"; t.style.transition = "opacity .3s"; }, 3800);
    setTimeout(function () { t.remove(); }, 4200);
  };
  V.abrir = function (id) { var m = document.getElementById(id); if (m) { m.classList.add("on"); var f = m.querySelector("button, input"); if (f) setTimeout(function () { f.focus(); }, 30); } };
  V.cerrar = function (id) { var m = document.getElementById(id); if (m) m.classList.remove("on"); };
  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-cerrar]");
    if (c) { c.closest(".modal").classList.remove("on"); return; }
    if (e.target.classList && e.target.classList.contains("modal")) e.target.classList.remove("on");
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") document.querySelectorAll(".modal.on").forEach(function (m) { m.classList.remove("on"); });
  });

  V.barraCuenta = function (yo) {
    var el = document.querySelector("[data-usuario]");
    if (el) el.textContent = yo.nombre || yo.email;
    var s = document.querySelector("[data-salir]");
    if (s) s.addEventListener("click", function (e) {
      e.preventDefault();
      V.api("logout").finally(function () { location.href = "index.html"; });
    });
  };
  V.exigirSesion = function () {
    return V.api("yo").then(function (yo) {
      if (!yo.sesion) {
        location.href = "entrar.html?volver=" + encodeURIComponent(location.pathname.split("/").pop() + location.search);
        throw new Error("sin sesión");
      }
      V.barraCuenta(yo);
      return yo;
    });
  };
})();
