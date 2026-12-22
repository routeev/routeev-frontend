/**
 * El viaje de ejemplo de la bienvenida (PhoneMockup):
 * BYD Dolphin de 60,5 kWh (byd-dolphin-60-4-kwh), de Montevideo (Av. 18 de Julio) a Rivera, sin cargador en el
 * destino.
 *
 * Calculado con el motor real (POST /api/showroom/simulate, el mismo del
 * simulador del showroom) el 17/12/2026. Las cifras dependen de las
 * tarifas y de la red de cargadores de ese día: si cambian mucho, volver a
 * calcular y actualizar acá. El costo es el total del viaje: la energía de
 * la salida, las recargas y los peajes. La batería al llegar y el
 * costo van redondeados al entero más cercano, igual que en la home (TripStory
 * y t.landing.trip): si cambian acá, cambiarlos también ahí.
 */

export const EJEMPLO = {
  /** Batería al llegar, en %. */
  llegada: 19,
  /** Total del viaje en pesos. */
  costo: 1546,
  paradas: [{ ciudad: "Paso de los Toros", lat: -32.793311, lon: -56.520291 }],
};
