/* CheapQR — formulario de Festivos y Fiestas. Lo usan las portadas y el editor.
 * Formulario(contenedor, pagina, { editor: true|false, cambio: fn }) modifica "pagina" y avisa. */
(function () {
  "use strict";
  var P = window.Presenta, sec = 0;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  var IC = {
    regalo: "M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7S7 7 7 4.5 11 3 12 7zM12 7s5 0 5-2.5S13 3 12 7z", noel: "M3 6h18v12H3zM3 7l9 7 9-7",
    nuevo: "M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3", amor: "M12 20C2 13 4 5 8.5 5 11 5 12 8 12 8s1-3 3.5-3C20 5 22 13 12 20z",
    madre: "M12 12v9M12 17c-4 0-5-2-5-4M12 12a4 4 0 0 1-4-4c0-2 1-4 1-4l3 2 3-2s1 2 1 4a4 4 0 0 1-4 4z", padre: "M5 3h14v18H5zM9 3v18M12.5 8h3.5M12.5 12h3.5",
    boda: "M9 20a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM15 20a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM7 5l2-2 2 2-2 3z", bautizo: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z", cumple: "M4 21v-8h16v8zM4 17c3 2 5-2 8 0s5 2 8 0M12 13V8M12 4.5v1"
  };
  var NOM = { regalo: ["Regalo", "Cae nieve y se abre la caja"], noel: ["Carta de Papá Noel", "Llega en trineo con tu carta"], nuevo: ["Año Nuevo", "Cuenta atrás y fuegos artificiales"],
    amor: ["San Valentín", "Un sobre que se abre con tu carta"], madre: ["Día de la Madre", "Un ramo que florece"], padre: ["Día del Padre", "Un álbum de recuerdos"],
    boda: ["Boda"], bautizo: ["Bautizo"], cumple: ["Cumpleaños"] };

  window.Formulario = function (cont, p, o) {
    o = o || {};
    var id = "fm" + (++sec) + "-", raiz = el("div", "especial"), base = o.base || "";
    p.contacto = p.contacto || {}; p.programa = p.programa || [];
    function cambio() { if (o.cambio) o.cambio(p); }
    function grupo(t) { var f = el("fieldset", "grupo"); f.appendChild(el("legend", "", t)); raiz.appendChild(f); return f; }
    function leer(k) { return k.indexOf("contacto.") === 0 ? p.contacto[k.slice(9)] : p[k]; }
    function poner(k, v) { if (k.indexOf("contacto.") === 0) p.contacto[k.slice(9)] = v; else p[k] = v; }
    function campo(padre, k, t, a) {
      a = a || {}; var d = el("div", "campo"), l = el("label", "f", t), i = el(a.area ? "textarea" : "input", "inp");
      l.htmlFor = i.id = id + k.replace(".", "-"); if (a.nota) { l.appendChild(document.createTextNode(" ")); l.appendChild(el("small", "", a.nota)); }
      if (a.tipo) i.type = a.tipo; if (a.max) i.maxLength = a.max; if (a.ph) i.placeholder = a.ph; if (a.modo) i.inputMode = a.modo;
      if (a.tipo === "number") { i.min = 1; i.max = 120; }
      i.value = leer(k) || ""; i.dataset.campo = k;
      i.addEventListener("input", function () { poner(k, i.value); cambio(); });
      d.appendChild(l); d.appendChild(i); if (a.ayuda) d.appendChild(el("p", "ayuda", a.ayuda)); padre.appendChild(d); return d;
    }
    function opciones(padre, lista, actual, fn) {
      var d = el("div", "ops");
      lista.forEach(function (k) {
        var b = el("button", "op"); b.type = "button"; b.dataset.v = k; b.setAttribute("aria-pressed", k === actual);
        b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' + IC[k] + '"/></svg>';
        var s = el("span", "", NOM[k][0]); if (NOM[k][1]) s.appendChild(el("small", "", NOM[k][1])); b.appendChild(s); d.appendChild(b);
      });
      d.addEventListener("click", function (e) {
        var b = e.target.closest(".op"); if (!b) return;
        d.querySelectorAll(".op").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); fn(b.dataset.v);
      });
      padre.appendChild(d);
    }

    /* Música: solo la que va con la ocasión. Al elegir una, se escucha. */
    var gm;
    function musica(clave) {
      gm.querySelectorAll(".ops,.ayuda").forEach(function (x) { x.remove(); });
      var d = el("div", "ops mus"); P.MUS_DE[clave].concat("").forEach(function (k) {
        var b = el("button", "op"); b.type = "button"; b.dataset.v = k; b.setAttribute("aria-pressed", k === (p.musica || ""));
        b.appendChild(el("span", "tri")); b.appendChild(el("span", "", k ? P.MUSICAS[k] : "Sin música")); d.appendChild(b);
      });
      function marcas() { var s = P.sonando(); d.querySelectorAll(".op").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.v === (p.musica || "")); x.classList.toggle("suena", !!s && x.dataset.v === s); }); }
      d.addEventListener("click", function (e) {
        var b = e.target.closest(".op"); if (!b) return; var v = b.dataset.v, igual = v === (p.musica || "");
        p.musica = v; if (!igual) cambio();
        if (!v || (igual && P.sonando() === v)) P.parar(); else { var a = P.sonar(v, base, false); if (a) { a.onplaying = a.onended = a.onpause = marcas; } }
        marcas();
      });
      gm.appendChild(d); gm.appendChild(el("p", "ayuda", "Tócala para escucharla. Tócala otra vez para pararla."));
    }
    function ocasion(k) { if (p.musica && P.MUS_DE[k].indexOf(p.musica) < 0) p.musica = P.MUS_DE[k][0]; P.parar(); musica(k); }

    if (p.tipo === "festivo") {
      if (P.ESCENAS.indexOf(p.escena) < 0) p.escena = "regalo";
      opciones(grupo("Presentación"), P.ESCENAS, p.escena, function (v) { p.escena = v; ocasion(v); if (o.ocasion) o.ocasion(v); cambio(); });
      gm = grupo("Música"); musica(p.escena);
      var g = grupo("Tu mensaje"), f = el("div", "fila"); g.appendChild(f);
      campo(f, "nombre", "Para", { max: 80, ph: "Ej.: Mi familia" }); campo(f, "de", "De parte de", { max: 60, ph: "Ej.: Andrés" });
      campo(g, "mensaje", "Mensaje", { area: true, max: 1500, ph: "Escribe lo que quieres decirle…" });
    } else {
      if (P.EVENTOS.indexOf(p.evento) < 0) p.evento = "boda";
      var gd;
      opciones(grupo("Tipo de fiesta"), P.EVENTOS, p.evento, function (v) { p.evento = v; ocasion(v); if (o.ocasion) o.ocasion(v); datos(); cambio(); });
      gm = grupo("Música"); musica(p.evento);
      gd = grupo("Datos de la fiesta");
      var datos = function () {
        while (gd.children.length > 1) gd.lastChild.remove();
        if (p.evento === "cumple") { var n = el("div", "fila nom-edad"); gd.appendChild(n); campo(n, "nombre", "Nombre", { max: 80, ph: "Ej.: Diego" }); campo(n, "edad", "Edad que cumple", { tipo: "number", modo: "numeric", ph: "30" }); }
        else campo(gd, "nombre", p.evento === "boda" ? "Nombres de la pareja" : "Nombre del bebé", { max: 80, ph: p.evento === "boda" ? "Ej.: Lucía y Mateo" : "Ej.: Emma Sofía" });
        var h = el("div", "fila"); gd.appendChild(h); campo(h, "dia", "Fecha", { tipo: "date" }); campo(h, "hora", "Hora", { tipo: "time" });
        campo(gd, "lugar", "Nombre del lugar", { max: 100, ph: "Ej.: Jardín Los Olivos" });
        campo(gd, "contacto.direccion", "Dirección", { max: 200, ph: "123 Main St, Ciudad, CA", ayuda: "El botón «Cómo llegar» abre esta dirección en Google Maps." });
        if (o.editor) {
          campo(gd, "contacto.mapa", "Enlace de Google Maps", { nota: "(opcional)", ph: "https://maps.app.goo.gl/…" });
          campo(gd, "mensaje", "Mensaje para tus invitados", { nota: "(opcional)", area: true, max: 1500, ph: "Ej.: Nos encantará celebrar este día contigo." });
        }
      };
      datos();
      var gc = grupo("Confirmar asistencia"), lc = el("label", "chk2"), ck = el("input"); ck.type = "checkbox"; ck.checked = !!p.confirmar; ck.id = id + "confirmar";
      ck.addEventListener("change", function () { p.confirmar = ck.checked; cambio(); });
      lc.appendChild(ck); lc.appendChild(el("span", "", "Pedir a mis invitados que confirmen")); gc.appendChild(lc);
      gc.appendChild(el("p", "ayuda", "Cada invitado escribe su nombre y cuántas personas van. La lista te llega a tu cuenta, en «Invitados»."));
      if (o.editor) {
        var gp = grupo("Programa"), filas = el("div", "prog-ed"); gp.appendChild(filas);
        var guarda = function () { p.programa = Array.from(filas.children).map(function (r) { var x = r.querySelectorAll("input"); return { hora: x[0].value, texto: x[1].value }; }); cambio(); };
        var fila = function (x) {
          var r = el("div", "prog-fila"), a = el("input", "inp"), t = el("input", "inp"), q = el("button", "btn btn-g btn-sm", "Quitar"); a.type = "time"; a.value = x.hora || ""; a.setAttribute("aria-label", "Hora");
          t.maxLength = 120; t.value = x.texto || ""; t.placeholder = "Ej.: Ceremonia"; t.setAttribute("aria-label", "Qué pasa a esa hora"); q.type = "button";
          a.addEventListener("input", guarda); t.addEventListener("input", guarda); q.addEventListener("click", function () { r.remove(); guarda(); });
          r.appendChild(a); r.appendChild(t); r.appendChild(q); filas.appendChild(r); return t;
        };
        p.programa.forEach(fila);
        var mas = el("button", "btn btn-s btn-sm", "+ Añadir al programa"); mas.type = "button"; mas.addEventListener("click", function () { if (filas.children.length < 12) fila({}).focus(); }); gp.appendChild(mas);
        campo(grupo("Regalos"), "regalos", "Enlace a tu mesa de regalos", { nota: "(opcional)", ph: "https://…" });
      }
    }
    if (o.editor) {
      var gi = grupo("Idioma de la presentación"), se = el("select", "inp"); se.style.maxWidth = "260px"; se.setAttribute("aria-label", "Idioma de la presentación");
      [["en", "🇺🇸 English"], ["es", "🇪🇸 Español"]].forEach(function (x) { var op = el("option", "", x[1]); op.value = x[0]; se.appendChild(op); });
      se.value = p.idioma || "en"; se.addEventListener("change", function () { p.idioma = se.value; cambio(); }); gi.appendChild(se);
    }
    cont.textContent = ""; cont.appendChild(raiz);
    return { enfocar: function (k) { var x = raiz.querySelector('[data-campo="' + k + '"]'); if (x) { x.focus(); x.scrollIntoView({ behavior: "smooth", block: "center" }); } } };
  };
})();
