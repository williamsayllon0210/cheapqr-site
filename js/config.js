/* CheapQR — configuración. Estos dos datos de Supabase son PÚBLICOS por diseño
 * (la seguridad la ponen las reglas de la base de datos, no esta clave). */
window.CHEAPQR_CONFIG = {
  supabaseUrl: "https://xehofllfzrzjzanbpjss.supabase.co",
  supabaseKey: "sb_publishable_MceZ9Z519MBkRnYjqIQCow_J39Ke9d6",
  dominio: "https://cheapqr.online/", // dirección oficial: la que llevan los QR impresos
  precio: 9,
  moneda: "USD",
  // Cobros: "demo" = simulados sin Stripe · "prueba" = Stripe en modo de prueba (tarjeta 4242…)
  //         "real" = cobros de verdad. Debe coincidir con la clave puesta en Supabase.
  cobros: "prueba",
  modoDemo: false
};
