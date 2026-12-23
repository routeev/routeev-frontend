import type { Station } from "../api/graph";
import { kwRapidaParaAuto, sirveParaAuto, type AutoQueCarga } from "./compatibilidad";
import { esPrivada } from "./esPrivada";

export type StationFilter = "all" | "fast" | "ute" | "priv";

/** "Rápidas": desde acá una parada de carga deja de ser de media hora larga. */
export const FAST_KW = 50;

/**
 * Un solo criterio para la lista de la pestaña "Estaciones" y para los
 * marcadores del mapa: si cada uno lo repitiera por su lado, el filtro "Solo
 * UTE" podía dejar la lista de una forma y el mapa de otra.
 *
 * Con `auto`, además tiene que servirle a ese auto, y "rápida" pasa a ser
 * rápida para él: un CCS2 de 60 kW no lo es para un GB/T sin adaptador.
 */
export function matchesStationFilter(
  s: Station,
  filter: StationFilter,
  auto: AutoQueCarga | null = null
): boolean {
  if (auto && !sirveParaAuto(s, auto)) return false;
  if (filter === "fast") {
    const kw = auto && s.conectores?.length ? (kwRapidaParaAuto(s, auto) ?? 0) : s.potencia_kw;
    return kw >= FAST_KW;
  }
  if (filter === "ute") return !esPrivada(s.operador);
  if (filter === "priv") return esPrivada(s.operador);
  return true;
}
