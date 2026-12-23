import type { Station } from "../api/graph";
import type { ConectorAuto, Vehicle } from "../api/vehicles";
import { formaConector } from "./conectores";

/**
 * Si un auto puede cargar en una estación. Es la regla del planificador
 * (app/conectores.py en la API): si la lista dijera otra cosa, mostraría como
 * útil una estación que el viaje nunca va a elegir, o al revés.
 */
export type AutoQueCarga = Pick<Vehicle, "conector" | "cable_tipo2">;

const CONTINUA: Record<ConectorAuto, readonly string[]> = {
  ccs2: ["ccs2"],
  gbt: ["gbt"],
  gbt_con_adaptador: ["gbt", "ccs2"],
};

/** kW de carga rápida que la estación le da a este auto; null si no tiene un conector que le sirva. */
export function kwRapidaParaAuto(s: Station, auto: AutoQueCarga): number | null {
  const sirven = CONTINUA[auto.conector ?? "ccs2"];
  const kws = (s.conectores ?? [])
    .filter((c) => c.con_cable !== false && sirven.includes(formaConector(c.tipo) ?? ""))
    .map((c) => c.potencia_kw);
  return kws.length ? Math.max(...kws) : null;
}

export function sirveParaAuto(s: Station, auto: AutoQueCarga): boolean {
  const reconocidos = (s.conectores ?? []).filter((c) => formaConector(c.tipo) != null);
  // Sin datos de conectores no se descarta: no saber no es "no sirve".
  if (reconocidos.length === 0) return true;
  if (kwRapidaParaAuto(s, auto) != null) return true;
  // La alterna le sirve a cualquiera; el poste sin cable, solo a quien lleva el suyo.
  return reconocidos.some(
    (c) =>
      formaConector(c.tipo) === "tipo2" && (c.con_cable !== false || auto.cable_tipo2 !== false)
  );
}
