import type { RouteResult } from "../api/route";
import { buildRouteCumulative } from "./routeProjection";
import { haversineKm } from "../shared/geo";

export interface LlegadaAParada {
  batteryPct: number;
  /** Minutos desde la salida, contando las cargas anteriores. */
  minutos: number;
}

/**
 * Con cuánta batería y a cuántos minutos de la salida se llega a cada parada.
 *
 * La API da el total del viaje y lo que se carga en cada parada, no la batería
 * al llegar. Se reparte por km, que es como el motor cuenta la energía (un
 * consumo fijo por viaje). El tiempo también, así que es más aproximado: por
 * eso la hora se muestra redondeada.
 *
 * Null en cuanto algo no cierra (una parada sin ubicación, una batería
 * imposible): un número inventado acá es alguien que se queda en la ruta.
 */
export function llegadasAParadas(
  ruta: RouteResult,
  salidaKwh: number,
  capacidadKwh: number
): LlegadaAParada[] | null {
  const coords = ruta.route_coords;
  if (!ruta.found || coords.length < 2 || !(capacidadKwh > 0) || !(salidaKwh > 0)) return null;
  const cum = buildRouteCumulative(coords);
  const totalKm = cum[cum.length - 1]!;
  if (totalKm <= 0) return null;

  const bd = ruta.breakdown;
  const kwhPorKm = bd.energia_kwh / totalKm;
  const minPorKm = (bd.tiempo_min + bd.trafico_min) / totalKm;

  const llegadas: LlegadaAParada[] = [];
  let desde = 0;
  let cargadoKwh = 0;
  let cargandoMin = 0;
  for (const rc of ruta.recharges) {
    if (rc.lat == null || rc.lon == null) return null;
    // Siempre hacia adelante: en un viaje que vuelve por donde vino, el punto
    // más cercano de toda la ruta puede ser el de la otra pasada.
    let mejor = desde;
    let mejorKm = Infinity;
    for (let i = desde; i < coords.length; i++) {
      const d = haversineKm(coords[i]![0], coords[i]![1], rc.lat, rc.lon);
      if (d < mejorKm) {
        mejorKm = d;
        mejor = i;
      }
    }
    desde = mejor;
    const km = cum[mejor]!;
    const kwh = salidaKwh + cargadoKwh - kwhPorKm * km;
    if (kwh < 0 || kwh > capacidadKwh) return null;
    llegadas.push({
      batteryPct: (kwh / capacidadKwh) * 100,
      minutos: minPorKm * km + cargandoMin,
    });
    cargadoKwh += rc.added_kwh;
    cargandoMin += rc.time_min;
  }
  return llegadas;
}

/** "14:20", redondeada a 5 minutos: al minuto parecería una promesa. */
export function horaDeLlegada(salida: Date, minutos: number, locale: string): string {
  const paso = 5 * 60_000;
  const ms = Math.round((salida.getTime() + minutos * 60_000) / paso) * paso;
  return new Date(ms).toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
    // 24 h en los dos idiomas: «es-UY» daría «02:20 p. m.».
    hourCycle: "h23",
  });
}
