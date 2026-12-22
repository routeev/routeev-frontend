import { describe, expect, it } from "vitest";
import type { TarifaRecarga } from "../api/showroom";
import { showroom as showroomEs } from "../i18n/dictionaries/es/showroom";
import { num } from "./num";
import { textoTarifa } from "./tarifaTexto";

const tt = showroomEs.tarifaTexto;

function tarifa(overrides: Partial<TarifaRecarga> = {}): TarifaRecarga {
  return {
    tarifa_conocida: true,
    operador_tarifa: "UTE",
    modalidad: "DC",
    tarifa_uyu_kwh: 12.4,
    cargo_base_uyu: 91,
    costo_energia_uyu: 310,
    costo_uyu: 401,
    ocupacion_uyu_min: 8.5,
    ocupacion_tolerancia_min: 10,
    estacionamiento_uyu_min: null,
    reserva_uyu: null,
    ...overrides,
  };
}

describe("textoTarifa", () => {
  // Los montos esperados se arman con el mismo formatter (num):
  // lo que se testea acá es la composición (qué rama, qué partes), no cómo ICU
  // imprime el es-UY.
  it("dice lo que el operador publica", () => {
    expect(textoTarifa(tarifa(), tt, num)).toEqual({
      precio: `$U ${num(12.4, 2)} el kWh + $U ${num(91, 0)} por conexión`,
      ocupacion: `Si te quedás enchufado sin cargar, pasados 10 min cobran $U ${num(8.5, 2)} por minuto.`,
    });
    expect(textoTarifa(tarifa({ ocupacion_uyu_min: null }), tt, num).ocupacion).toBeNull();
  });

  it("si no publica su tarifa lo avisa, sin inventar números", () => {
    expect(textoTarifa(tarifa({ tarifa_conocida: false }), tt, num)).toEqual({
      precio: "El operador no publica su tarifa",
      ocupacion: null,
    });
  });
});
