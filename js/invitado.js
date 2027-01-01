/* CheapQR — armar cualquier QR sin cuenta. Hay un borrador por clase (negocio, link, festivo, fiesta, cobro).
 * El borrador (textos, diseño y fotos) vive en este dispositivo y pasa a la cuenta cuando la persona la crea. */
(function () {
  "use strict";
  var V = window.VQR, MARCA = "cheapqr-nuevo", DIAS = 30;
  var CARPETA = "00000000-0000-0000-0000-000000000000/invitado/";
  var CLASES = ["negocio", "menu", "link", "festivo", "fiesta", "cobro"];
  var bd = null, fotos = {}, docs = {}, doc = null, clase = "negocio";
  function claseDe(p) { return p.tipo || (p.clase === "link" || p.clase === "menu" ? p.clase : "negocio"); }

  function pedir(r) { return new Promise(function (si, no) { r.onsuccess = function () { si(r.result); }; r.onerror = function () { no(r.error); }; }); }
  function abrir() {
    if (bd) return Promise.resolve(bd);
    return Promise.resolve().then(function () {
      var r = indexedDB.open("cheapqr", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("nuevo"); };
      return pedir(r);
    }).then(function (x) { bd = x; return x; });
  }
  /** Escribe varias claves de una vez; con valor null se borran. */
  function escribir(cambios) {
    return abrir().then(function (b) {
      return new Promise(function (si, no) {
        var t = b.transaction("nuevo", "readwrite"), s = t.objectStore("nuevo");
        Object.keys(cambios).forEach(function (k) { if (cambios[k] === null) s.delete(k); else s.put(cambios[k], k); });
        t.oncomplete = function () { si(); }; t.onerror = t.onabort = function () { no(t.error); };
      });
    }).catch(function () { throw new Error("No se pudo guardar en este dispositivo. Puede que falte espacio."); });
  }
  function leer() {
    return abrir().then(function (b) {
      var s = b.transaction("nuevo").objectStore("nuevo");
      return Promise.all([pedir(s.getAllKeys()), pedir(s.getAll())]);
    }).then(function (x) {
      docs = {}; fotos = {};
      x[0].forEach(function (k, i) {
        var v = x[1][i];
        if (k.indexOf("qr:") !== 0) fotos[k] = { blob: v, url: URL.createObjectURL(v) };
        else if (Date.now() - v.t < DIAS * 864e5) docs[k.slice(3)] = v;
      });
      // Se tira lo vencido y las fotos que ya no usa ningún borrador.
      var usadas = {}, c = {};
      Object.keys(docs).forEach(function (k) { fotosDe(docs[k].pagina).forEach(function (f) { usadas[f] = 1; }); });
      x[0].forEach(function (k) { if (k.indexOf("qr:") === 0 ? !docs[k.slice(3)] : !usadas[k]) { c[k] = null; delete fotos[k]; } });
      return Object.keys(c).length ? escribir(c).catch(function () {}) : null;
    });
  }
  function fotosDe(p) { return [p.logo, p.portada].concat((p.galeria || []).map(function (g) { return g.img; })).filter(Boolean); }
  function marcar(k) { try { if (k) localStorage.setItem(MARCA, k); else localStorage.removeItem(MARCA); } catch (e) {} }
  /** Quita un borrador que ya está en la cuenta, con sus fotos. */
  function borrar(k) {
    var c = {}; c["qr:" + k] = null; fotosDe(docs[k].pagina).forEach(function (f) { c[f] = null; });
    return escribir(c).then(function () { delete docs[k]; });
  }
  function guardarDoc(extra) {
    doc.t = Date.now();
    var c = extra || {}; c["qr:" + clase] = docs[clase] = { t: doc.t, id: doc.id || "", pagina: doc.pagina, diseno: doc.diseno };
    return escribir(c).then(function () { marcar(clase); });
  }
  function copia(x) { return JSON.parse(JSON.stringify(x)); }
  function publico() {
    // Mientras no hay cuenta, el QR de muestra lleva a la portada: todavía no existe una página que abrir.
    return { qr: { id: "invitado", estado: "borrador", creado: new Date().toISOString(), pagado: false, url: V.base(), pago: null,
      pagina: copia(doc.pagina), diseno: copia(doc.diseno), escaneos: { total: 0, hoy: 0, ultimos7: 0, serie: [] } } };
  }
  function nombre(ext) {
    var a = new Uint8Array(10); crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("") + "." + ext;
  }

  var ACC = {
    qr_get: function () { return Promise.resolve(publico()); },
    qr_guardar: function (d) {
      if (d.pagina) doc.pagina = V.limpiarPagina(d.pagina);
      if (d.diseno) doc.diseno = V.limpiarDiseno(d.diseno);
      return guardarDoc().then(publico);
    },
    subir: function (d) {
      var ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" })[d.archivo.type], p = doc.pagina, c = {}, r;
      if (!ext) throw new Error("Ese archivo no es una imagen válida. Usa JPG, PNG o WEBP.");
      if (d.tipo === "galeria" && p.galeria.length >= (p.tipo ? V.FOTOS_ESPECIAL : 12)) throw new Error("Llegaste al máximo de fotos de tu plan.");
      r = CARPETA + nombre(ext);
      return d.archivo.arrayBuffer().then(function (b) { // copia propia: el archivo original puede moverse o borrarse
        c[r] = new Blob([b], { type: d.archivo.type }); fotos[r] = { blob: c[r], url: URL.createObjectURL(c[r]) };
        if (d.tipo === "galeria") p.galeria.push({ img: r, titulo: "" });
        else { if (p[d.tipo]) c[p[d.tipo]] = null; p[d.tipo] = r; }
        return guardarDoc(c);
      }).then(publico);
    },
    borrar_img: function (d) {
      var p = doc.pagina, c = {}; c[d.img] = null;
      ["logo", "portada"].forEach(function (k) { if (p[k] === d.img) p[k] = ""; });
      p.galeria = p.galeria.filter(function (g) { return g.img !== d.img; });
      if (!p.logo) doc.diseno.logo = false;
      return guardarDoc(c).then(publico);
    }
  };

  var I = V.Invitado = {
    /** Prepara el editor para trabajar sin cuenta. Falla si el navegador no deja guardar nada. */
    empezar: function (k) {
      clase = CLASES.indexOf(k) >= 0 ? k : "negocio";
      return leer().then(function () {
        var d = docs[clase] || { pagina: BASE[clase] || {} };
        doc = { id: d.id, pagina: V.limpiarPagina(d.pagina), diseno: V.limpiarDiseno(d.diseno) };
      }).then(function () {
        V.img = I.img;
        V.api = function (accion, datos) {
          return Promise.resolve().then(function () {
            if (!ACC[accion]) throw new Error("Crea tu cuenta para continuar.");
            return ACC[accion](datos || {});
          });
        };
      });
    },
    /** Las portadas de Festivos, Fiestas, Cobrar y Link dejan aquí lo que se armó en ellas y abren el editor.
     *  Si ya había uno igual empezado, se conserva lo que solo se pone en el editor (fotos, logo, diseño). */
    llevar: function (p) {
      clase = claseDe(p);
      return leer().then(function () {
        var d = docs[clase] || {}, junta = copia(d.pagina || BASE[clase] || {});
        // Misma ocasión que ya tenía empezada: se respeta la canción que eligió.
        if (d.pagina && junta.escena === p.escena && junta.evento === p.evento) p = Object.assign({}, p, { musica: "" });
        Object.keys(p).forEach(function (k) { var v = p[k]; if (v !== undefined && v !== "" && !(Array.isArray(v) && !v.length)) junta[k] = v; });
        doc = { id: d.id, pagina: V.limpiarPagina(junta), diseno: V.limpiarDiseno(d.diseno) };
        return guardarDoc();
      }).catch(function () { V.guardarBorrador(p); return "sin"; }).then(function (r) {
        location.href = r === "sin" ? "entrar.html?modo=registro" : "editor.html?nuevo=" + clase;
      });
    },
    /* La vista previa (q/) toma de aquí la página y las fotos. */
    img: function (a, b) { var f = fotos[b === undefined ? a : b]; return f ? f.url : ""; },
    datos: function () { return { estado: "borrador", plus: false, pagina: copia(doc.pagina) }; },

    /** Ya con cuenta: crea un QR por cada borrador. Devuelve el id del que se estaba armando, o "" si no había.
     *  Si algo falla, el borrador se conserva y al reintentar se sigue con el mismo QR. */
    pasarACuenta: function (k) {
      var id = "";
      return leer().then(function () {
        return Object.keys(docs).reduce(function (antes, c) {
          return antes.then(function () { clase = c; doc = docs[c]; return vacio(c) ? borrar(c).then(function () { return ""; }) : pasar(true); }).then(function (x) { if (c === k) id = x; });
        }, Promise.resolve());
      }).then(function () { marcar(""); try { sessionStorage.removeItem("cheapqr-fallo"); } catch (e) {} return id; });
    }
  };
  /** Abrió el editor pero no puso nada: no merece un QR en su cuenta. */
  function vacio(c) {
    function sin(p) { p = V.limpiarPagina(p); p.idioma = ""; return JSON.stringify(p); }
    return !doc.id && sin(doc.pagina) === sin(BASE[c] || {}) && JSON.stringify(V.limpiarDiseno(doc.diseno)) === JSON.stringify(V.limpiarDiseno({}));
  }
  var BASE = { link: { clase: "link" }, menu: { clase: "menu", color: "#b4232f" }, festivo: { tipo: "festivo", escena: "regalo", musica: "jingle" }, fiesta: { tipo: "fiesta", evento: "boda", musica: "novia", confirmar: true, album: true },
    cobro: { tipo: "cobro", modo: "libre", propina: true, color: "#1f4e9e" } };
  function pasar(otraVez) {
    var uid, id;
    return V.sb.auth.getSession().then(function (r) {
      uid = r.data.session.user.id;
      return doc.id || V.api("qr_crear").then(function (x) { doc.id = x.id; return guardarDoc().then(function () { return x.id; }); });
    }).then(function (x) {
      id = x;
      // Si el QR empezado era de otra cuenta, se crea uno nuevo en esta.
      return V.api("qr_get", { id: id });
    }).then(function () {
      var usadas = fotosDe(doc.pagina).filter(function (f) { return fotos[f]; });
      return Promise.all(usadas.map(function (f) {
        return V.sb.storage.from("fotos").upload(uid + "/" + id + "/" + f.split("/")[2], fotos[f].blob, { contentType: fotos[f].blob.type, cacheControl: "31536000", upsert: false })
          .then(function (r) { if (r.error && !/exists|duplicate/i.test(r.error.message || "")) throw new Error(V.humano(r.error)); });
      }));
    }).then(function () {
      var p = copia(doc.pagina), mover = function (f) { return f && fotos[f] ? uid + "/" + id + "/" + f.split("/")[2] : ""; };
      p.logo = mover(p.logo); p.portada = mover(p.portada);
      p.galeria = p.galeria.map(function (g) { return { img: mover(g.img), titulo: g.titulo }; });
      return V.api("qr_guardar", { id: id, pagina: p, diseno: doc.diseno });
    }).then(function () { return borrar(clase); }).then(function () { return id; }).catch(function (e) {
      if (e.status === 404 && otraVez) { doc.id = ""; return pasar(false); }
      throw e;
    });
  }
})();
