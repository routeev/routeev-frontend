import { describe, expect, it } from "vitest";
import { corriente, describirConector, formaConector } from "./conectores";

describe("corriente", () => {
  it("decide por el tipo, como tarifas.es_dc del backend", () => {
    expect(corriente("CCS2", 60)).toBe("DC");
    expect(corriente("GB/T", 30)).toBe("DC");
    expect(corriente("CHAdeMO", 50)).toBe("DC");
    expect(corriente("Tipo 2", 22)).toBe("AC");
    // El tipo manda sobre la potencia: un Tipo 2 mal cargado a 30 kW sigue siendo AC.
    expect(corriente("Tipo 2", 30)).toBe("AC");
  });

  it("con un tipo desconocido usa la potencia, y si no alcanza no dice nada", () => {
    expect(corriente("Raro", 120)).toBe("DC");
    expect(corriente("Raro", 11)).toBeNull();
    expect(corriente(null, null)).toBeNull();
  });
});

describe("formaConector", () => {
  it("reconoce las formas en que llega cada tipo", () => {
    expect(formaConector("CCS2")).toBe("ccs2");
    expect(formaConector("Tipo 2")).toBe("tipo2");
    expect(formaConector("Type 2")).toBe("tipo2");
    expect(formaConector("GB/T")).toBe("gbt");
    expect(formaConector("CHAdeMO")).toBe("chademo");
    expect(formaConector("Schuko")).toBeNull();
    expect(formaConector(null)).toBeNull();
  });
});

describe("describirConector", () => {
  it("arma tipo · AC/DC · potencia, salteando lo que falta", () => {
    expect(describirConector("CCS2", 60)).toBe("CCS2 · DC · 60 kW");
    expect(describirConector("Tipo 2", 22)).toBe("Tipo 2 · AC · 22 kW");
    expect(describirConector("CCS2", null)).toBe("CCS2 · DC");
    expect(describirConector("Raro", null)).toBe("Raro");
  });
});
