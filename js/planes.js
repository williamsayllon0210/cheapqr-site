/* CheapQR — página de planes: elegir / cambiar plan, QR extra, pago demo */
(function () {
  "use strict";
  var V = window.VQR, P = V.PLANES, M = V.MESES, usd = V.usd;
  var $ = function (id) { return document.getElementById(id); };
  var elegido = new URLSearchParams(location.search).get("elegir"); // desde un correo: ya viene con su plan
  if (!P[elegido]) elegido = "";
  var periodo = "anual", cuenta = null, soloFestivos = false, sesion = false, accion = null;
  var STRIPE = V.COBROS !== "demo";
  var SUF = { mes: "/mes", trimestre: "/3 meses", anual: "/año" };

  function ahorro(plan, per) {
    var lleno = P[plan].base.mes * M[per], real = P[plan].base[per];
    return { lleno: lleno, real: real, dinero: lleno - real, pct: Math.round((1 - real / lleno) * 100) };
  }

  function pintarPrecios() {
    document.querySelectorAll("#periodos [data-p]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.p === periodo); });
    ["trimestre", "anual"].forEach(function (per) {
      document.querySelector('[data-ah="' + per + '"]').textContent = "-" + ahorro("normal", per).pct + "%";
    });
    ["normal", "plus"].forEach(function (plan) {
      var c = document.querySelector('.plan[data-plan="' + plan + '"]'), a = ahorro(plan, periodo);
      c.querySelector("[data-precio]").innerHTML = usd(a.real) + "<small>" + SUF[periodo] + "</small>";
      c.querySelector("[data-eq]").innerHTML = periodo === "mes" ? "" :
        "<s>" + usd(a.lleno) + "</s> <span>Equivale a " + usd(a.real / M[periodo]) + "/mes</span>";
      var ah = c.querySelector("[data-ahorro]");
      ah.classList.toggle("hidden", periodo === "mes");
      ah.textContent = "Ahorras " + usd(a.dinero) + " (" + a.pct + "%)";
      c.querySelector("[data-extra-txt]").textContent = "QR extra: " + usd(P[plan].extra[periodo] / M[periodo]) + "/mes";
      var b = c.querySelector("[data-elegir]"), actual = cuenta && cuenta.estado === "activa" && (!STRIPE || cuenta.tarjeta) && cuenta.plan === plan && cuenta.periodo === periodo;
      b.disabled = !!actual;
      b.textContent = actual ? "Tu plan actual" :
        cuenta && cuenta.estado === "vencida" && cuenta.plan === plan && cuenta.periodo === periodo ? "Renovar" :
        cuenta && cuenta.estado === "activa" && (!STRIPE || cuenta.tarjeta) ? (plan === "plus" ? "Cambiar a Business Plan" : "Cambiar a Normal") :
        (plan === "plus" ? "Elegir Business Plan" : "Elegir Normal");
    });
  }

  function pintarCuenta() {
    var s = $("mi-cuenta");
    if (!cuenta) { s.classList.add("hidden"); return; }
    s.classList.remove("hidden");
    var c = cuenta, h = "";
    var prueba = V.enPrueba(c);
    if (c.estado === "activa") {
      h += '<div class="fila"><h2><span>Tu plan:</span> <strong>' + V.NOMBRE_PLAN[c.plan] + "</strong> · <span>" + V.NOMBRE_PERIODO[c.periodo] + "</span></h2>" +
        '<span class="tag tag-ok">● Activo</span></div><div class="dato">' +
        (prueba ? V.textoPrueba(c) : (c.se_cancela ? "Cancelado: funciona hasta el " : "Se renueva el ") + V.fecha(c.vigente_hasta)) + "</div>";
    } else if (c.estado === "prueba") {
      h += '<div class="fila"><h2>Prueba gratis</h2><span class="tag tag-ok">● Activo</span></div><div class="dato">Prueba gratis: termina el ' +
        new Date(c.prueba_hasta).toLocaleString(window.CheapQR.lang === "en" ? "en-US" : "es", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) + "</div>";
    } else if (c.estado === "prueba_vencida") {
      h += '<div class="fila"><h2>Prueba gratis</h2><span class="tag tag-warn">Terminada</span></div><div class="dato">Tu prueba gratis terminó. Elige un plan para que tu QR vuelva a funcionar.</div>';
    } else if (c.estado === "vencida") {
      h += '<div class="fila"><h2><span>Tu plan:</span> <strong>' + V.NOMBRE_PLAN[c.plan] + '</strong></h2><span class="tag tag-warn">Vencido</span></div><div class="dato">Tu plan venció el ' + V.fecha(c.vigente_hasta) + ". Renueva para que tus QR vuelvan a funcionar.</div>";
    } else {
      h += '<div class="fila"><h2>Aún no tienes plan</h2></div><div class="dato">' + (soloFestivos ? "Estos QR no tienen prueba gratis: se pagan el día que los enciendes." : "Empieza con la prueba gratis de 3 días: abre tu QR y pulsa «Probar gratis 3 días».") + "</div>";
    }
    if (c.capacidad > 0) {
      h += '<div><div class="fila dato" style="margin-bottom:6px"><span>QR encendidos</span><span><b>' + c.usados + "</b> <span>de</span> <b>" + c.capacidad + "</b></span></div>" +
        '<div class="barra-uso"><i style="width:' + Math.min(100, Math.round(100 * c.usados / c.capacidad)) + '%"></i></div></div>';
    }
    if (c.estado === "activa") {
      h += '<div class="extras"><span class="dato">QR extra:</span> <b>' + c.extras + "</b>" +
        '<button class="btn btn-s btn-sm" type="button" id="b-extra">+ Añadir QR extra</button>' +
        (c.extras ? '<button class="btn btn-g btn-sm" type="button" id="b-quitar">Quitar uno</button>' : "") + "</div>" +
        (prueba ? '<div class="dato">Podrás añadir QR extra después de tu primer cobro.</div>' : c.extras_libres > 0 ? '<div class="dato"><span>Tienes un lugar extra ya pagado. Añadirlo hoy cuesta $0, hasta el</span> ' + V.fecha(c.libres_hasta) + ".</div>" : '<div class="dato">Agregar uno ahora cuesta ' + usd(c.extra_ahora) + " (lo que queda de tu periodo).</div>");
    }
    if (STRIPE && c.tarjeta) {
      h += '<div><button class="btn btn-s btn-sm" type="button" id="b-portal">Facturas, tarjeta o cancelar</button></div>';
    }
    s.innerHTML = h;
  }

  function fila(et, val, clase) { return '<div' + (clase ? ' class="' + clase + '"' : "") + "><span>" + et + "</span><span>" + val + "</span></div>"; }

  function abrirPlan(plan) {
    if (!sesion) { location.href = "entrar.html?" + (elegido ? "" : "modo=registro&") + "volver=" + encodeURIComponent(elegido ? "planes.html?periodo=" + periodo + "&elegir=" + plan : "planes.html"); return; }
    var c = cuenta || { extras: 0 }, base = P[plan].base[periodo], ex = c.extras || 0, exTot = ex * P[plan].extra[periodo];
    var cambio = STRIPE ? !!c.tarjeta : c.estado === "activa";
    var credito = cambio ? Math.round(c.total_periodo * c.restante * 100) / 100 : 0;
    var total = Math.max(0, base + exTot - credito), enP = V.enPrueba(c), nueva = STRIPE && c.estado === "nueva" && !soloFestivos;
    if (enP) credito = 0;
    var h = fila("<strong>" + V.NOMBRE_PLAN[plan] + "</strong> · <span>" + V.NOMBRE_PERIODO[periodo] + "</span>", usd(base));
    if (ex) h += fila("<span>QR extra × " + ex + "</span>", usd(exTot));
    if (credito) h += fila("<span>Descuento por lo que no usaste</span>", "−" + usd(credito), "menos");
    if (nueva || enP) h += fila("<span>Total hoy</span>", "$0", "tot") + primerCobro(base + exTot, nueva ? new Date(Date.now() + V.DIAS_PRUEBA * 864e5).toISOString() : c.vigente_hasta);
    else h += fila("<span>Total hoy</span>", (STRIPE && credito ? "≈ " : "") + usd(total), "tot");
    if (STRIPE && credito) h += '<p class="dato" style="margin:4px 0 0">El importe exacto lo calcula Stripe al momento, según los días que te quedan.</p>';
    $("mp-resumen").innerHTML = h;
    $("mp-t").textContent = "Confirmar plan";
    accion = { tipo: STRIPE ? (cambio ? "cambiar" : nueva ? "probar" : "pagar") : "plan", plan: plan, periodo: periodo };
    $("mp-ok").textContent = textoBoton();
    mostrarForm();
  }
  /** Menú y Boda se pagan desde su editor, con el QR ya armado: abre el que tenga sin pagar o crea uno nuevo. */
  function abrirPropio(k, btn) {
    if (!sesion) { location.href = "editor.html?nuevo=" + (k === "menu" ? "menu" : "fiesta"); return; }
    btn.disabled = true;
    V.api("qr_lista").then(function (r) {
      var q = r.qrs.filter(function (x) { return V.propio(x.pagina) === k && !V.pagado(x, cuenta); })[0], id = V.lang === "en" ? "en" : "es";
      return q ? q.id : V.crearEspecial(k === "menu" ? { clase: "menu", idioma: id, color: "#b4232f" } : { tipo: "fiesta", idioma: id, evento: "boda", musica: "novia", confirmar: true, album: true });
    }).then(function (id) { location.href = "editor.html?id=" + encodeURIComponent(id); }).catch(function (e) { V.aviso(e.message, "bad"); btn.disabled = false; });
  }
  function primerCobro(monto, iso) {
    return fila("<span>Se cobra el</span> <span>" + V.fecha(iso) + "</span>", usd(monto)) +
      '<p class="dato" style="margin:4px 0 0"><strong>Tienes 3 días para cancelar.</strong> <span>Si cancelas antes de esa fecha, no se te cobra nada.</span></p>';
  }
  function abrirExtra() {
    if (V.enPrueba(cuenta)) return V.avisoPrueba(cuenta);
    var h = fila("<span>QR extra</span>", usd(P[cuenta.plan].extra[cuenta.periodo] / M[cuenta.periodo]) + "<span>/mes</span>");
    h += fila("<span>Lo que queda de tu periodo</span>", Math.round(cuenta.restante * 100) + "%");
    h += cuenta.extras_libres > 0 ? fila("<span>Total hoy</span>", "$0", "tot") + '<p class="dato" style="margin:4px 0 0">Este lugar ya lo pagaste en este periodo: hoy no pagas nada.</p>' :
      fila("<span>Total hoy</span>", (STRIPE ? "≈ " : "") + usd(cuenta.extra_ahora), "tot");
    $("mp-resumen").innerHTML = h;
    $("mp-t").textContent = "Añadir un QR extra";
    accion = { tipo: "extra" };
    $("mp-ok").textContent = textoBoton();
    mostrarForm();
  }
  function mostrarForm() { $("mp-form").classList.remove("hidden"); $("mp-hecho").classList.add("hidden"); V.abrir("m-pago"); }

  function textoBoton() {
    if (!STRIPE) return "Simular pago";
    if (accion && accion.tipo === "probar") return "Vincular tarjeta y empezar";
    if (V.enPrueba(cuenta) || (accion && accion.tipo === "extra" && cuenta.extras_libres > 0)) return "Confirmar";
    return accion && accion.tipo === "pagar" ? "Ir a pagar con tarjeta" : "Confirmar y cobrar a mi tarjeta";
  }

  function recargar() {
    return V.api("cuenta").then(function (r) { cuenta = r; pintarCuenta(); pintarPrecios(); return r; });
  }

  function pagar(btn) {
    btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Procesando…';
    var p;
    if (!STRIPE) p = accion.tipo === "plan" ? V.api("suscribir", { plan: accion.plan, periodo: accion.periodo }) : V.api("extra");
    else if (accion.tipo === "pagar" || accion.tipo === "probar") {
      // Página de pago segura de Stripe: la tarjeta nunca pasa por CheapQR.
      p = V.api(accion.tipo, { plan: accion.plan, periodo: accion.periodo }).then(function (r) { location.href = r.url; return new Promise(function () {}); });
    } else if (accion.tipo === "cambiar") p = V.api("cambiar", { plan: accion.plan, periodo: accion.periodo }).then(recargar);
    else p = V.api("extra_mas").then(recargar);
    p.then(function (r) {
      cuenta = r;
      $("mp-hecho-txt").textContent = accion.tipo === "extra" ? "Ya tienes un lugar más para encender otro QR." : "Activo hasta el " + V.fecha(r.vigente_hasta) + ".";
      $("mp-form").classList.add("hidden"); $("mp-hecho").classList.remove("hidden");
      pintarCuenta(); pintarPrecios();
    }).catch(function (e) { V.aviso(e.message, "bad"); })
      .finally(function () { btn.disabled = false; btn.textContent = textoBoton(); });
  }

  /** Al volver de la página de pago de Stripe. */
  function volverDePago(estado) {
    history.replaceState(null, "", location.pathname);
    if (estado === "cancelado") { V.aviso("No se hizo ningún cobro.", "ok"); return; }
    V.aviso(estado === "prueba" ? "¡Listo! Activando tu plan…" : "¡Pago recibido! Activando tu plan…", "ok");
    var intentos = 0;
    (function mirar() {
      V.api("revisar").catch(function () {}).then(recargar).then(function (r) {
        if (r.tarjeta) return V.aviso("¡Listo! Tu plan está activo.", "ok");
        if (++intentos < 6) setTimeout(mirar, 2500);
        else V.aviso("Tu pago se está procesando. Recarga la página en un minuto.", "ok");
      });
    })();
  }

  document.addEventListener("DOMContentLoaded", function () {
    var pedido = new URLSearchParams(location.search).get("periodo");
    if (M[pedido]) periodo = pedido;
    pintarPrecios();
    if (elegido) document.querySelector('.plan[data-plan="' + elegido + '"]').scrollIntoView({ block: "center" });
    V.api("yo").then(function (yo) {
      sesion = yo.sesion;
      if (!sesion) { $("nav-panel").textContent = "Entrar"; $("nav-panel").href = "entrar.html"; return; }
      cuenta = yo.cuenta;
      // Si todos sus QR son de Festivos o Fiestas no hay prueba gratis: paga hoy.
      if (cuenta.estado === "nueva") return V.api("qr_lista").then(function (r) { soloFestivos = r.qrs.length > 0 && r.qrs.every(function (q) { return V.sinPrueba(q.pagina); }); });
    }).then(function () {
      if (!sesion) return;
      if (cuenta.periodo && !pedido) periodo = cuenta.periodo;
      pintarCuenta(); pintarPrecios();
      var pago = new URLSearchParams(location.search).get("pago");
      if (pago) volverDePago(pago);
      else if (elegido) {
        history.replaceState(null, "", location.pathname); // al recargar no se vuelve a abrir
        if (!document.querySelector('[data-elegir="' + elegido + '"]').disabled) abrirPlan(elegido);
      }
    }).catch(function () {});
    if (STRIPE) {
      document.querySelectorAll("#m-pago .tarjeta-falsa").forEach(function (x) { x.remove(); });
      var av = document.querySelector("#m-pago .demo-aviso");
      if (av) {
        if (V.COBROS === "real") av.remove();
        else av.innerHTML = "⚠️ <strong>MODO PRUEBA</strong> — usa la tarjeta 4242 4242 4242 4242, cualquier fecha futura y cualquier CVC. No se cobra nada.";
      }
    }
    $("periodos").addEventListener("click", function (e) { var b = e.target.closest("[data-p]"); if (b) { periodo = b.dataset.p; pintarPrecios(); } });
    document.addEventListener("click", function (e) {
      var k = e.target.closest("[data-propio]");
      if (k) return abrirPropio(k.dataset.propio, k);
      var b = e.target.closest("[data-elegir]");
      if (b) return abrirPlan(b.dataset.elegir);
      if (e.target.id === "b-extra") return abrirExtra();
      if (e.target.id === "b-quitar") {
        e.target.disabled = true;
        (STRIPE ? V.api("extra_menos").then(recargar) : V.api("quitar_extra").then(function (r) { cuenta = r; pintarCuenta(); pintarPrecios(); }))
          .then(function () { V.aviso("QR extra quitado.", "ok"); })
          .catch(function (x) { V.aviso(x.message, "bad"); e.target.disabled = false; });
      }
      if (e.target.id === "b-portal") {
        e.target.disabled = true;
        V.api("portal").then(function (r) { location.href = r.url; })
          .catch(function (x) { V.aviso(x.message, "bad"); e.target.disabled = false; });
      }
    });
    $("mp-ok").addEventListener("click", function () { pagar(this); });
  });
})();
