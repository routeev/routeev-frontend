import { describe, expect, it } from "vitest";
import type { Station, StationConnector } from "../api/graph";
import { sirveParaAuto } from "./compatibilidad";
import { matchesStationFilter } from "./stationFilter";

const c = (tipo: string, potencia_kw: number, con_cable = true): StationConnector => ({
  tipo,
  potencia_kw,
  con_cable,
  cantidad: 1,
});
const est = (...conectores: StationConnector[]) =>
  ({
    operador: "UTE Mueve",
    conectores,
    potencia_kw: Math.max(0, ...conectores.map((x) => x.potencia_kw)),
  }) as Station;

describe("sirveParaAuto", () => {
  it("cada auto con su conector de carga rápida", () => {
    const ccs = est(c("CCS2", 60));
    const gbt = est(c("GB/T", 30));
    expect(sirveParaAuto(ccs, { conector: "ccs2" })).toBe(true);
    expect(sirveParaAuto(gbt, { conector: "ccs2" })).toBe(false);
    expect(sirveParaAuto(ccs, { conector: "gbt" })).toBe(false);
    expect(sirveParaAuto(gbt, { conector: "gbt" })).toBe(true);
    expect(sirveParaAuto(ccs, { conector: "gbt_con_adaptador" })).toBe(true);
  });

  it("un poste sin cable solo sirve a quien lleva el suyo", () => {
    const poste = est(c("Tipo 2", 22, false));
    expect(sirveParaAuto(poste, { conector: "gbt", cable_tipo2: true })).toBe(true);
    expect(sirveParaAuto(poste, { conector: "ccs2", cable_tipo2: false })).toBe(false);
    expect(sirveParaAuto(est(c("Tipo 2", 22)), { cable_tipo2: false })).toBe(true);
  });

  it("sin datos de conectores no se descarta", () => {
    expect(sirveParaAuto(est(), { conector: "gbt" })).toBe(true);
  });

  it("«Rápidas» es rápida para ese auto, no la potencia de la placa", () => {
    const mixta = est(c("CCS2", 60), c("GB/T", 30));
    expect(matchesStationFilter(mixta, "fast")).toBe(true);
    expect(matchesStationFilter(mixta, "fast", { conector: "ccs2" })).toBe(true);
    expect(matchesStationFilter(mixta, "fast", { conector: "gbt" })).toBe(false);
  });
});
