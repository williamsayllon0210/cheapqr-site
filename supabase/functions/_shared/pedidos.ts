// CheapQR — pedidos del QR de Menú. Las cuentas se hacen siempre aquí con lo que guardó el restaurante,
// nunca con los precios que envía el celular. Importes en céntimos, igual que en js/menu.js.
// deno-lint-ignore-file no-explicit-any
export type Linea = { que: string; c: number; n: number };
export type Pedido = { lineas: Linea[]; subtotal: number; impuesto: number; detalle: string };
const entero = (v: unknown) => Number.isSafeInteger(v) && (v as number) >= 0 ? v as number : -1;
const limpio = (v: unknown, n: number) => (typeof v === "string" ? v : "").replace(/[\u0000-\u001F\u007F]+/g, " ").trim().slice(0, n);

/** Devuelve el pedido con sus importes, o null si algo cambió o no cuadra con el menú guardado. */
export function calcular(pagina: any, pedido: unknown): Pedido | null {
  if (!Array.isArray(pedido) || !pedido.length || pedido.length > 30) return null;
  const lineas: Linea[] = [], vistos = new Set<string>();
  for (const x of pedido) {
    const s = entero(x?.s), i = entero(x?.i), n = entero(x?.n), k = s + "-" + i;
    const g = s < 0 || i < 0 ? null : pagina?.menu?.[s]?.cosas?.[i];
    if (!g || n < 1 || n > 20 || vistos.has(k) || g.agotado === true) return null;
    const c = entero(g.c);
    if (c < 1 || c !== x.c || limpio(g.que, 80) !== limpio(x.que, 80)) return null;
    vistos.add(k); lineas.push({ que: limpio(g.que, 80), c, n });
  }
  const subtotal = lineas.reduce((t, l) => t + l.c * l.n, 0);
  const tasa = Number(pagina.impuesto);
  const impuesto = tasa > 0 && tasa <= 25 ? Math.round(subtotal * tasa / 100) : 0;
  return { lineas, subtotal, impuesto, detalle: lineas.map((l) => `${l.n}× ${l.que}`).join("\n") };
}
/** Stripe admite 500 letras por dato: el detalle se reparte en trozos. */
export const partir = (t: string): Record<string, string> => Object.fromEntries((t.match(/[\s\S]{1,480}/gu) ?? []).slice(0, 8).map((x, i) => ["pedido" + i, x]));
export const unir = (m: Record<string, string>) => Array.from({ length: 8 }, (_, i) => m["pedido" + i] ?? "").join("");
