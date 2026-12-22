export type ArrivalTone = "ok" | "low" | "crit";

/**
 * Cómo se lee la batería al llegar, igual en el mapa y en el showroom: con
 * margen desde 15 %, margen bajo de 10 a 14 %, crítico por debajo de 10 %, que
 * es el margen de seguridad con el que la API planifica si no se pide otro.
 * Fijo a propósito, y no el que haya pedido cada viaje: así significa siempre
 * lo mismo. Se decide sobre el número redondeado, que es el que se muestra.
 */
export function arrivalTone(pct: number): ArrivalTone {
  const shown = Math.round(pct);
  return shown >= 15 ? "ok" : shown >= 10 ? "low" : "crit";
}
