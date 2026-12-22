import type L from "leaflet";
import type { RouteResult, RadarPunto } from "../api/route";
import { buildRouteCumulative, projectOntoRoute } from "./routeProjection";

export interface RadarEnRuta extends RadarPunto {
  /** Distancia desde la salida, siguiendo el recorrido y no en línea recta. */
  km: number;
}

/**
 * Los radares del recorrido, en el orden en que se cruzan y con a cuántos km de
 * la salida está cada uno. La API manda solo los que miran en el sentido en que
 * se viaja; sin `radares_puntos` (una API vieja, un viaje viejo del historial)
 * no hay ninguno.
 */
export function radaresEnRuta(
  ruta: Pick<RouteResult, "route_coords" | "breakdown">
): RadarEnRuta[] {
  const puntos = ruta.breakdown.radares_puntos ?? [];
  if (puntos.length === 0) return [];
  const coords = ruta.route_coords;
  const cum = buildRouteCumulative(coords);
  return puntos
    .map((r) => ({
      ...r,
      km: coords.length > 1 ? projectOntoRoute(coords, cum, r.lat, r.lon).traveledKm : 0,
    }))
    .sort((a, b) => a.km - b.km);
}

/** Lleva el mapa hasta un radar y abre su cartel. */
export function verEnElMapa(map: L.Map | null, punto: { lat: number; lon: number }) {
  if (!map) return;
  map.setView([punto.lat, punto.lon], Math.max(map.getZoom(), 14));
  map.eachLayer((capa) => {
    // Sin importar Leaflet acá: solo los marcadores tienen getLatLng.
    if (!("getLatLng" in capa)) return;
    const pos = (capa as L.Marker).getLatLng();
    if (pos.lat === punto.lat && pos.lng === punto.lon) capa.openPopup();
  });
}
