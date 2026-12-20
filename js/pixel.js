/* Pixel de Meta (dataset "CheapQR"). Solo se carga en las páginas informativas:
   inicio, planes y entrar. Nunca en el panel, el editor ni en las páginas de los negocios (q/). */
(function () {
  if (window.fbq) return;
  var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
  if (!window._fbq) window._fbq = n;
  n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
  var s = document.createElement("script");
  s.async = true; s.src = "https://connect.facebook.net/en_US/fbevents.js";
  var f = document.getElementsByTagName("script")[0];
  f.parentNode.insertBefore(s, f);
  window.fbq("init", "1482825977345391");
  window.fbq("track", "PageView");
})();
