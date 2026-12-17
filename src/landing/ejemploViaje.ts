/**
 * El viaje de ejemplo de la landing y de la bienvenida, en un solo lugar:
 * BYD Dolphin de 60,5 kWh (byd-dolphin-60-4-kwh), de Montevideo (Av. 18 de Julio) a Rivera, sin cargador en el
 * destino.
 *
 * Calculado con el motor real (POST /api/showroom/simulate, el mismo del
 * simulador del showroom) el 17/12/2026. Las cifras dependen de las
 * tarifas y de la red de cargadores de ese día: si cambian mucho, volver a
 * calcular y actualizar acá. El costo es el total del viaje: la energía de
 * la salida, las recargas y los peajes. La batería al llegar y el
 * costo van redondeados hacia abajo.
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

const SARANDI_GRANDE: Omit<ParadaEjemplo, "minutos"> = {
  ciudad: "Sarandí Grande",
  at: 0.28,
  lat: -33.73404,
  lon: -56.321848,
};
const PASO_DE_LOS_TOROS: Omit<ParadaEjemplo, "minutos"> = {
  ciudad: "Paso de los Toros",
  at: 0.51,
  lat: -32.793311,
  lon: -56.520291,
};

export const ESCENARIOS: Record<CargaSalida, EscenarioEjemplo> = {
  100: {
    llegada: 18,
    horas: 6,
    minutos: 55,
    costo: 1545,
    paradas: [{ ...PASO_DE_LOS_TOROS, minutos: 40 }],
  },
  80: {
    llegada: 18,
    horas: 6,
    minutos: 59,
    costo: 1754,
    paradas: [
      { ...SARANDI_GRANDE, minutos: 22 },
      { ...PASO_DE_LOS_TOROS, minutos: 22 },
    ],
  },
  60: {
    llegada: 18,
    horas: 7,
    minutos: 7,
    costo: 1875,
    paradas: [
      { ...SARANDI_GRANDE, minutos: 30 },
      { ...PASO_DE_LOS_TOROS, minutos: 22 },
    ],
  },
};

/** El que se muestra fijo (hero, pasos, bienvenida): salir con 100 %. */
export const EJEMPLO = ESCENARIOS[100];
