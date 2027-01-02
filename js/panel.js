/* CheapQR — panel con la lista de QR del cliente */
(function () {
  "use strict";
  var V = window.VQR, esc = V.esc, aBorrar = null, espera = "", lista = [];

  var cuenta = null;
  function fechaHora(iso) {
    return new Date(iso).toLocaleString(window.CheapQR && window.CheapQR.lang === "en" ? "en-US" : "es", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  }

  function banner() {
    var b = document.getElementById("cuenta-banner"), c = cuenta;
    if (!c) return;
    var h = "", tipo = "ok";
    // Festivos y Fiestas no tienen prueba gratis: no se le ofrece a quien solo tiene esos.
    if (c.estado === "nueva" && lista.length && lista.every(function (q) { return V.sinPrueba(q.pagina); })) { b.innerHTML = ""; return; }
    if (c.estado === "activa") {
      h = V.enPrueba(c) ? "<p><strong>" + V.NOMBRE_PLAN[c.plan] + "</strong> · " + V.textoPrueba(c) + "</p>" : "<p><strong>" + V.NOMBRE_PLAN[c.plan] + "</strong> · <span>" + V.NOMBRE_PERIODO[c.periodo] + "</span> · <span>" + (c.se_cancela ? "Cancelado: funciona hasta el " : "Se renueva el ") + V.fecha(c.vigente_hasta) + "</span></p>";
      h += '<p><span>QR encendidos</span> <b>' + c.usados + "</b> <span>de</span> <b>" + c.capacidad + '</b> · <a href="planes.html">Gestionar plan</a>' + (c.tarjeta && !c.se_cancela ? ' · <button class="enl" type="button" data-cancelar-plan>Cancelar plan</button>' : "") + "</p>";
    } else if (c.estado === "prueba") {
      h = "<p><strong>Prueba gratis: termina el " + fechaHora(c.prueba_hasta) + '</strong></p><a class="btn btn-p btn-sm" href="planes.html">Elegir un plan</a>';
    } else if (c.estado === "prueba_vencida") {
      tipo = "warn"; h = '<p>Tu prueba gratis terminó. Elige un plan para que tu QR vuelva a funcionar.</p><a class="btn btn-p btn-sm" href="planes.html">Ver planes</a>';
    } else if (c.estado === "vencida") {
      tipo = "warn"; h = "<p>Tu plan venció el " + V.fecha(c.vigente_hasta) + '. Renueva para que tus QR vuelvan a funcionar.</p><a class="btn btn-p btn-sm" href="planes.html">Renovar</a>';
    } else {
      h = '<p>🎁 Prueba gratis de 3 días: arma tu página y pulsa «Probar gratis 3 días» en el editor.</p><a class="btn btn-s btn-sm" href="planes.html">Ver planes</a>';
    }
    b.innerHTML = '<div class="banner card ' + tipo + '">' + h + "</div>";
  }

  function grafico(serie) {
    var max = Math.max.apply(null, serie.map(function (d) { return d.n; }).concat([1]));
    return '<div><div class="grafico" role="img" aria-label="Escaneos por día">' + serie.map(function (d) {
      return '<i title="' + d.dia + ": " + d.n + '" style="height:' + Math.max(4, Math.round(100 * d.n / max)) + '%"></i>';
    }).join("") + '</div><div class="grafico-pie"><span>' + V.fecha(serie[0].dia + "T12:00:00") + "</span><span>" + V.fecha(serie[serie.length - 1].dia + "T12:00:00") + "</span></div></div>";
  }

  function tarjeta(q) {
    var p = q.pagina, encendido = q.estado === "activo", vivo = encendido && V.pagado(q, cuenta), propio = V.propio(p), borra = (p.tipo || propio) && !V.pagado(q, cuenta) ? V.fechaBorrado(q) : "";
    var plus = cuenta && cuenta.estado === "activa" && cuenta.plan === "plus";
    var nombre = p.nombre || "QR sin nombre";
    // Con plan: apagar uno deja su lugar libre para encender otro, sin tocar el pago.
    var conPlan = !propio && !!cuenta && cuenta.estado === "activa" && V.pagado(q, cuenta), cabe = propio ? !vivo && V.pagado(q, cuenta) : conPlan && !vivo && cuenta.usados < cuenta.capacidad,
      // En los 3 días gratis solo funcionan los que activó; Festivos y Fiestas, desde el primer cobro.
      luego = conPlan && !vivo && V.enPrueba(cuenta) && (!cabe || V.sinPrueba(p));
    return '<article class="item card" data-id="' + esc(q.id) + '">' +
      '<div class="arr"><div class="qr' + (vivo ? "" : " borr") + '" data-qr="' + esc(q.id) + '"></div><div style="min-width:0">' +
      (p.tipo ? '<p class="clase">' + (p.tipo === "cobro" ? "Cobrar" : propio === "boda" ? "Boda" : p.tipo === "fiesta" ? "Fiesta" : "Festivo") + "</p>" : p.clase === "link" ? '<p class="clase">Reseñas</p>' : p.clase === "menu" ? '<p class="clase">Menú</p>' : "") + '<h3 data-no-tr>' + esc(nombre) + "</h3>" +
      (vivo ? '<span class="tag tag-ok">● Activo</span>' : encendido || borra ? '<span class="tag tag-warn">Pausado</span>' : '<span class="tag tag-warn">Apagado</span>') +
      '<div class="url">' + esc(q.url.replace(/^https?:\/\//, "")) + "</div></div></div>" +
      (vivo || q.escaneos.total ? '<div class="stats"><div><b>' + q.escaneos.total + '</b><span>escaneos</span></div><div><b>' + q.escaneos.ultimos7 + '</b><span>últimos 7 días</span></div><div><b>' + q.escaneos.hoy + "</b><span>hoy</span></div></div>" +
        (plus ? grafico(q.escaneos.serie) : "")
              : '<p style="margin:0;color:var(--mu);font-size:14px">' + (propio ? (cabe ? "Este QR está pagado. Enciéndelo cuando quieras." : propio === "boda" ? "Un solo pago de $39. Ábrelo en el editor para encenderlo." : "$19 al mes. Ábrelo en el editor para encenderlo.") : cuenta && cuenta.estado === "nueva" && V.sinPrueba(p) ? "Ábrelo en el editor para encenderlo." : cuenta && cuenta.estado === "nueva" ? "Ábrelo en el editor para probarlo gratis 3 días." :
                  luego ? "Podrás encenderlo después de tu primer cobro." : cabe ? "Tienes lugar en tu plan para encender este QR." : conPlan && cuenta.extras_libres > 0 ? "Tienes un lugar extra ya pagado. Pulsa «Continuar» para encender este QR: hoy pagas $0." : conPlan ? "Ya usas todos los QR de tu plan. Añade un QR extra o apaga otro para encender este." : "Elige un plan para encenderlo.") + "</p>") +
      (borra ? '<p style="margin:0;font-size:14px"><b>Si no vuelves a pagar, sus datos se borrarán el ' + borra + "</b></p>" : "") +
      '<div class="bt">' +
      (p.clase === "menu" && p.pedidos ? '<a class="btn btn-p btn-pm" href="cobros.html?id=' + encodeURIComponent(q.id) + '">Abrir órdenes</a>' : "") +
      '<a class="btn btn-' + (p.clase === "menu" && p.pedidos ? "s" : "p") + ' btn-sm" href="editor.html?id=' + encodeURIComponent(q.id) + '">' + (vivo ? "Editar" : "Continuar") + "</a>" +
      '<a class="btn btn-s btn-sm" href="q/?id=' + encodeURIComponent(q.id) + '" target="_blank" rel="noopener">' + (vivo ? "Ver página" : "Vista previa") + "</a>" +
      (p.tipo === "fiesta" ? '<a class="btn btn-s btn-sm" href="invitados.html?id=' + encodeURIComponent(q.id) + '"><span>Invitados</span> <b data-inv="' + esc(q.id) + '"></b></a>' : "") +
      (p.tipo === "fiesta" && p.album ? '<a class="btn btn-s btn-sm" href="album.html?id=' + encodeURIComponent(q.id) + '">Ver fotos</a>' : "") +
      (p.tipo === "cobro" ? '<a class="btn btn-s btn-sm" href="cobros.html?id=' + encodeURIComponent(q.id) + '">Ver pagos</a>' : "") +
      (vivo ? '<button class="btn btn-s btn-sm" type="button" data-apagar="' + esc(q.id) + '">Apagar QR</button>' :
        (cabe || luego) && p.nombre ? '<button class="btn btn-s btn-sm" type="button" data-encender="' + esc(q.id) + '">Encender QR</button>' : "") +
      '<button class="btn btn-g btn-sm" type="button" data-borrar="' + esc(q.id) + '" data-nombre="' + esc(nombre) + '" data-activo="' + (vivo ? 1 : 0) + '" data-propio="' + propio + '" data-cobra="' + (q.pago && q.pago.sub ? 1 : 0) + '">Eliminar</button></div>' +
      "</article>";
  }

  function cargar() {
    return V.api("qr_lista").then(function (r) {
      var c = document.getElementById("contenido");
      lista = r.qrs;
      banner();
      if (!r.qrs.length) {
        c.innerHTML = '<div class="vacio card"><div class="ic"><svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3zM14 18h3v3h-3zM18 14h3v3h-3z"/></svg></div>' +
          "<h2>Crea tu primer QR</h2><p>Arma la página de tu negocio con fotos, redes y contacto. Es gratis hasta que decidas activarla.</p>" +
          '<button class="btn btn-p btn-lg" type="button" data-crear>Crear mi primer QR</button></div>';
        return;
      }
      c.innerHTML = '<div class="lista">' + r.qrs.map(function (q) { return tarjeta(q); }).join("") + "</div>";
      var fiestas = r.qrs.filter(function (q) { return q.pagina.tipo === "fiesta"; }).map(function (q) { return q.id; });
      if (fiestas.length) V.api("invitados_total", { ids: fiestas }).then(function (t) {
        c.querySelectorAll("[data-inv]").forEach(function (b) { b.textContent = t[b.dataset.inv]; });
      }).catch(function () {});
      r.qrs.forEach(function (q) {
        var el = c.querySelector('[data-qr="' + q.id + '"]');
        V.safe(function () { el.innerHTML = V.qrSVG(q.url, { color: q.diseno.color, fondo: q.diseno.fondo, estilo: q.diseno.estilo, centro: q.pagina.tipo ? q.diseno.centro : "" }); });
      });
    }).catch(function (e) {
      if (e.status !== 401) document.getElementById("contenido").innerHTML = '<div class="vacio card"><p>' + esc(e.message) + '</p><button class="btn btn-s" onclick="location.reload()">Reintentar</button></div>';
    });
  }

  function pagos(yo) {
    if (!yo.pagos || !yo.pagos.length) return;
    var t = document.querySelector("#pagos tbody");
    t.innerHTML = yo.pagos.slice().reverse().map(function (p) {
      return "<tr><td>" + V.fecha(p.fecha) + "</td><td>" + esc(V.textoPago(p.concepto)) + "</td><td>" + V.dinero(p.monto, p.moneda) + (p.modo === "demo" ? ' <span class="tag tag-warn">demo</span>' : "") + "</td><td>" + esc(p.ref) + "</td></tr>";
    }).join("");
    document.getElementById("pagos").classList.remove("hidden");
  }

  function crear(btn) {
    btn.disabled = true;
    var t = btn.dataset.nuevo, id = (window.CheapQR && window.CheapQR.lang) || "en";
    (t === "festivo" ? V.crearEspecial({ tipo: t, idioma: id, escena: "regalo", musica: "jingle" }) :
      t === "boda" ? V.crearEspecial({ tipo: "fiesta", idioma: id, evento: "boda", musica: "novia", confirmar: true, album: true }) :
      t === "fiesta" ? V.crearEspecial({ tipo: t, idioma: id, evento: "cumple", musica: "cumple", confirmar: true }) :
      t === "cobro" ? V.crearEspecial({ tipo: t, idioma: id, moneda: "USD", modo: "libre", propina: true, color: "#1f4e9e" }) :
      t === "menu" ? V.crearEspecial({ clase: t, idioma: id, color: "#b4232f" }) :
      t === "link" ? V.crearEspecial({ clase: t, idioma: id }) :
      V.api("qr_crear").then(function (r) { return r.id; })).then(function (r) { location.href = "editor.html?id=" + encodeURIComponent(r); })
      .catch(function (e) { V.aviso(e.message, "bad"); btn.disabled = false; });
  }

  /** Qué pasa con su cobro si elimina este QR. La misma regla está en supabase/functions/pagos (quitar_qr). */
  function alEliminar(id) {
    var c = cuenta, q = lista.filter(function (x) { return x.id === id; })[0], quedan = lista.filter(function (x) { return !V.propio(x.pagina); }).length - 1;
    if (!q || V.propio(q.pagina) || !c || c.estado !== "activa" || !c.tarjeta || (q.pago && q.pago.sub)) return { efecto: "", html: "" };
    var efecto = c.extras > 0 && (q.estado === "activo" || quedan < c.capacidad) ? "extra" : "nada";
    if (c.se_cancela) return { efecto: efecto, html: "<span>Tu plan ya está cancelado: no se te cobrará nada más.</span>" };
    var dia = "<b>" + V.fecha(c.vigente_hasta) + "</b>", total = c.total_periodo, queda = total - V.PLANES[c.plan].extra[c.periodo];
    return { efecto: efecto, html:
      efecto === "extra" ? "<span>También se quita ese QR extra de tu plan. Tu próximo pago, el</span> " + dia + ", <span>será de</span> <b>" + V.usd(queda) + "</b> <span>en vez de</span> <b>" + V.usd(total) + "</b>." +
        (V.enPrueba(c) ? "" : " <span>Hasta ese día conservas el lugar: puedes encender otro QR en él sin pagar hoy.</span>") :
      "<span>Tu plan sigue activo y tu pago no cambia. Próximo pago:</span> <b>" + V.usd(total) + "</b>, " + dia + "." +
        (q.estado === "activo" ? " <span>Podrás encender otro QR en su lugar.</span>" : "") + (quedan === 0 ? " <span>Si ya no quieres usar ninguno, pulsa «Cancelar plan».</span>" : "") };
  }

  /** ¿Dejó un QR armado sin cuenta? Devuelve su clase. (al confirmar el correo se llega aquí) */
  function armadoSinCuenta() { try { return !sessionStorage.getItem("cheapqr-fallo") && localStorage.getItem("cheapqr-nuevo") || ""; } catch (e) { return ""; } }

  document.addEventListener("DOMContentLoaded", function () {
    V.exigirSesion().then(function (yo) {
      if (armadoSinCuenta()) { location.replace("editor.html?nuevo=" + encodeURIComponent(armadoSinCuenta())); return; }
      cuenta = yo.cuenta; banner(); pagos(yo);
      // Lo que armó en Festivos o Fiestas antes de tener cuenta se crea ahora.
      var b = V.sacarBorrador();
      if (!b) return cargar();
      return V.crearEspecial(b).then(function (id) { location.href = "editor.html?id=" + encodeURIComponent(id); })
        .catch(function (e) { V.guardarBorrador(b); V.aviso(e.message, "bad"); return cargar(); });
    }).catch(function () {});
    document.getElementById("crear").addEventListener("click", function () { V.abrir("m-tipo"); });
    document.addEventListener("click", function (e) {
      var c = e.target.closest("[data-crear]");
      if (c) return V.abrir("m-tipo");
      var n = e.target.closest("[data-nuevo]");
      if (n) return crear(n);
      if (e.target.closest("[data-cancelar-plan]")) {
        V.cerrar("m-ultimo");
        document.getElementById("mc-fecha").textContent = V.fecha(cuenta.vigente_hasta);
        return V.abrir("m-cancelar");
      }
      var a = e.target.closest("[data-apagar],[data-encender]");
      if (a) {
        V.cerrar("m-ultimo");
        var on = !!a.dataset.encender, este = lista.filter(function (x) { return x.id === (a.dataset.encender || a.dataset.apagar); })[0];
        if (!V.propio(este.pagina) && V.enPrueba(cuenta) && (!on || cuenta.usados >= cuenta.capacidad || V.sinPrueba(este.pagina))) return V.avisoPrueba(cuenta);
        a.disabled = true;
        return V.api(on ? "activar" : "desactivar", { id: a.dataset.encender || a.dataset.apagar }).then(function (c) {
          cuenta = c;
          V.aviso(on ? "¡Listo! Tu QR está encendido." : "QR apagado. Ya puedes encender otro en su lugar.", "ok");
          return cargar();
        }).catch(function (x) { V.aviso(x.message, "bad"); a.disabled = false; });
      }
      var b = e.target.closest("[data-borrar]");
      if (!b) return;
      // El último QR encendido de un plan no se elimina: se apaga para usar otro, o se cancela el plan.
      if (!b.dataset.propio && b.dataset.activo === "1" && b.dataset.cobra !== "1" && cuenta.estado === "activa" && cuenta.tarjeta && !cuenta.se_cancela && cuenta.usados <= 1) {
        document.getElementById("mu-nombre").textContent = b.dataset.nombre;
        document.getElementById("mu-apagar").dataset.apagar = b.dataset.borrar;
        return V.abrir("m-ultimo");
      }
      // Borrar uno encendido para usar otro es lo mismo que cambiarlo: también espera al primer cobro.
      if (!b.dataset.propio && b.dataset.activo === "1" && V.enPrueba(cuenta) && !cuenta.se_cancela) return V.avisoPrueba(cuenta);
      aBorrar = b.dataset.borrar;
      document.getElementById("mb-txt").textContent = b.dataset.cobra === "1"
        ? "Se cancelará el pago mensual de «" + b.dataset.nombre + "» y se borrará todo. El QR impreso dejará de funcionar y no se puede deshacer."
        : b.dataset.activo === "1"
        ? "«" + b.dataset.nombre + "» está activo. Si lo eliminas, el QR impreso dejará de funcionar y no se puede deshacer."
        : "Se borrará «" + b.dataset.nombre + "» y sus fotos. No se puede deshacer.";
      var x = alEliminar(aBorrar), cob = document.getElementById("mb-cobro");
      espera = x.efecto; cob.innerHTML = x.html; cob.classList.toggle("hidden", !x.html);
      V.abrir("m-borrar");
    });
    document.getElementById("mc-ok").addEventListener("click", function () {
      var btn = this; btn.disabled = true;
      V.api("cancelar_plan").then(function () { return V.api("cuenta"); }).then(function (c) {
        cuenta = c; V.cerrar("m-cancelar"); V.aviso("Plan cancelado. No se te cobrará más.", "ok"); return cargar();
      }).catch(function (e) { V.aviso(e.message, "bad"); }).finally(function () { btn.disabled = false; });
    });
    document.getElementById("mb-ok").addEventListener("click", function () {
      var btn = this; btn.disabled = true;
      V.api("qr_borrar", { id: aBorrar, espera: espera, plan: V.COBROS !== "demo" && !!cuenta && cuenta.estado !== "nueva" }).then(function () {
        V.cerrar("m-borrar"); V.aviso("QR eliminado.", "ok");
        return V.api("cuenta").then(function (c) { cuenta = c; banner(); return cargar(); });
      }).catch(function (e) { V.aviso(e.message, "bad"); }).finally(function () { btn.disabled = false; });
    });
  });
})();
