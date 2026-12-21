/**
 * Qué conector es y si carga en alterna (AC) o continua (DC).
 *
 * La regla es la del backend (app/tarifas.py, es_dc): el tipo manda, y la
 * potencia decide solo cuando el tipo no se reconoce. Así la ficha y el
 * cálculo de tarifas no dicen cosas distintas. Una diferencia a propósito:
 * con un tipo desconocido y poca potencia el backend asume AC; acá no se
 * dice nada, porque mostrarlo sería inventar.
 *
 * Ojo con GB/T: existe en AC y en DC, pero el backend (OCPI y EVE) junta los
 * dos como "GB/T". Todos los GB/T que hay en Uruguay son de 30 kW o más, así
 * que se toma como DC, igual que en tarifas.
 */

export type Corriente = "AC" | "DC";

export type FormaConector = "ccs2" | "tipo2" | "gbt" | "chademo";

const DC = ["CCS", "CHADEMO", "GB/T", "GBT"];
const AC = ["TIPO 2", "TYPE 2", "SCHUKO", "MENNEKES"];
/** En la red uruguaya no hay alterna por encima de 43 kW. */
const POTENCIA_MINIMA_DC_KW = 50;

export function corriente(tipo: string | null | undefined, potenciaKw?: number | null): Corriente | null {
  const t = (tipo ?? "").toUpperCase();
  if (DC.some((d) => t.includes(d))) return "DC";
  if (AC.some((a) => t.includes(a))) return "AC";
  if (potenciaKw != null && potenciaKw >= POTENCIA_MINIMA_DC_KW) return "DC";
  return null;
}

/** El dibujo que le toca a un tipo; null si no tenemos uno (se dibuja el genérico o nada). */
export function formaConector(tipo: string | null | undefined): FormaConector | null {
  const t = (tipo ?? "").toUpperCase().replace(/[\s_-]/g, "");
  if (t === "CCS2" || t === "CCS" || t === "CCSCOMBO2") return "ccs2";
  if (t === "TIPO2" || t === "TYPE2" || t === "MENNEKES") return "tipo2";
  if (t === "GB/T" || t === "GBT") return "gbt";
  if (t === "CHADEMO") return "chademo";
  return null;
}

/** «CCS2 · DC · 60 kW»: lo que se lee debajo del número de pico. */
export function describirConector(tipo: string | null | undefined, potenciaKw?: number | null): string {
  return [tipo || "—", corriente(tipo, potenciaKw), potenciaKw != null ? `${potenciaKw} kW` : null]
    .filter(Boolean)
    .join(" · ");
}
