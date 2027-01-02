/* Cómo se envía cada ocasión por mensaje: [carpeta del link, texto del botón, título, emoji].
 * Las carpetas y sus tarjetas las crea herramientas/tarjetas.mjs a partir de esta lista. */
window.ENVIO = {
  regalo: { es: ["ver-regalo", "Ver regalo", "Tienes un regalo", "🎁"], en: ["see-gift", "See gift", "You have a gift", "🎁"] },
  noel: { es: ["ver-carta-de-santa", "Ver carta", "Tienes una carta de Papá Noel", "🎅"], en: ["see-letter-from-santa", "See letter", "You have a letter from Santa", "🎅"] },
  nuevo: { es: ["ver-sorpresa", "Ver sorpresa", "Tienes una sorpresa de Año Nuevo", "🎆"], en: ["see-surprise", "See surprise", "You have a New Year surprise", "🎆"] },
  amor: { es: ["ver-carta-de-amor", "Ver carta", "Tienes una carta de amor", "❤️"], en: ["see-love-letter", "See letter", "You have a love letter", "❤️"] },
  madre: { es: ["ver-sorpresa-mama", "Ver sorpresa", "Una sorpresa por el Día de la Madre", "💐"], en: ["see-surprise-mom", "See surprise", "A Mother's Day surprise", "💐"] },
  padre: { es: ["ver-sorpresa-papa", "Ver sorpresa", "Una sorpresa por el Día del Padre", "🏆"], en: ["see-surprise-dad", "See surprise", "A Father's Day surprise", "🏆"] },
  boda: { es: ["ver-invitacion-boda", "Ver invitación", "Tienes una invitación de boda", "💍"], en: ["see-wedding-invitation", "See invitation", "You have a wedding invitation", "💍"] },
  bautizo: { es: ["ver-invitacion-bautizo", "Ver invitación", "Tienes una invitación de bautizo", "🕊️"], en: ["see-christening-invitation", "See invitation", "You have a christening invitation", "🕊️"] },
  cumple: { es: ["ver-invitacion-cumple", "Ver invitación", "Tienes una invitación de cumpleaños", "🎂"], en: ["see-birthday-invitation", "See invitation", "You have a birthday invitation", "🎂"] },
  menu: { es: ["ver-menu", "Ver menú", "Mira nuestro menú", "🍽️"], en: ["see-menu", "See menu", "Take a look at our menu", "🍽️"] }
};
