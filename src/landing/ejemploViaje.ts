/**
 * El viaje de ejemplo de la landing y de la bienvenida, en un solo lugar:
 * BYD Dolphin, de Montevideo (Av. 18 de Julio) a Rivera, sin cargador en el
 * destino.
 *
 * Calculado con el motor real (POST /api/showroom/simulate, el mismo del
 * simulador del showroom) el 13/12/2026. Las cifras dependen de las
 * tarifas y de la red de cargadores de ese día: si cambian mucho, volver a
 * calcular y actualizar acá. El costo es el total del viaje: la energía de
 * la salida, las recargas y los peajes.
 *
 * Lo leen HeroMap, BatteryDemo, HowItWorks y PhoneMockup, para que las
 * cuatro cuenten el mismo viaje.
 */

export type CargaSalida = 100 | 80 | 60;

export interface ParadaEjemplo {
  ciudad: string;
  minutos: number;
  /** Dónde cae en la ruta, de 0 (origen) a 1 (destino), medido sobre el recorrido. */
  at: number;
  lat: number;
  lon: number;
}

export interface EscenarioEjemplo {
  /** Batería al llegar, en %. */
  llegada: number;
  horas: number;
  minutos: number;
  /** Total del viaje en pesos, redondeado hacia abajo. */
  costo: number;
  paradas: ParadaEjemplo[];
}

export const DISTANCIA_KM = 507;

const DURAZNO: Omit<ParadaEjemplo, "minutos"> = {
  ciudad: "Durazno",
  at: 0.37,
  lat: -33.387899,
  lon: -56.52299,
};
const TACUAREMBO: Omit<ParadaEjemplo, "minutos"> = {
  ciudad: "Tacuarembó",
  at: 0.78,
  lat: -31.7262242,
  lon: -55.9718609,
};

export const ESCENARIOS: Record<CargaSalida, EscenarioEjemplo> = {
  100: {
    llegada: 17,
    horas: 7,
    minutos: 7,
    costo: 1719,
    paradas: [
      { ...DURAZNO, minutos: 28 },
      { ...TACUAREMBO, minutos: 22 },
    ],
  },
  80: {
    llegada: 17,
    horas: 7,
    minutos: 17,
    costo: 1838,
    paradas: [
      { ciudad: "Sarandí Grande", minutos: 15, at: 0.28, lat: -33.73404, lon: -56.321848 },
      { ...DURAZNO, minutos: 22 },
      { ...TACUAREMBO, minutos: 22 },
    ],
  },
  60: {
    llegada: 17,
    horas: 7,
    minutos: 27,
    costo: 1951,
    paradas: [
      { ciudad: "Montevideo", minutos: 15, at: 0.01, lat: -34.8812111, lon: -56.2011599 },
      { ...DURAZNO, minutos: 32 },
      { ...TACUAREMBO, minutos: 22 },
    ],
  },
};

/** El que se muestra fijo (hero, pasos, bienvenida): salir con 100 %. */
export const EJEMPLO = ESCENARIOS[100];
