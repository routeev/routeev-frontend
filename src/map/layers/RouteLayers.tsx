import L from "leaflet";
import { useEffect, useMemo, useState } from "react";
import { Marker, Polyline, Popup, useMap, useMapEvents } from "react-leaflet";
import { useTranslation } from "../../i18n/LanguageProvider";
import { formatUyu } from "../../shared/format";
import { radarIcon, tollIcon } from "../markerIcons";
import { useMapStore } from "../mapStore";
import { ENCUADRE } from "../mapConstants";
import { radaresEnRuta } from "../radares";
import { Cartel, CARTEL } from "./Cartel";
import cartel from "./StationPopup.module.css";
import { useActiveTheme } from "../../theme/useActiveTheme";
import { MAP_ROUTE_COLORS } from "../mapColors";

/** Desde acá los números de la velocidad máxima ya no se pisan entre sí. */
const ZOOM_CON_MAXIMA = 12;

export function RouteLayers() {
  const { t, lang } = useTranslation();
  const rl = t.map.layers.routeLayers;
  const pt = t.map.panel.trip;
  const map = useMap();
  const [deLejos, setDeLejos] = useState(() => map.getZoom() < ZOOM_CON_MAXIMA);
  // moveend y no zoomend: si un reencuadre corta la animación de otro, Leaflet
  // cambia el zoom sin avisar con zoomend.
  useMapEvents({ moveend: () => setDeLejos(map.getZoom() < ZOOM_CON_MAXIMA) });
  const result = useMapStore((s) => s.lastResult);
  const colores = MAP_ROUTE_COLORS[useActiveTheme()];

  useEffect(() => {
    if (result?.astar.found) {
      // El cartel que estuviera abierto taparía el recorrido.
      map.closePopup();
      const layer = L.polyline(result.astar.route_coords);
      map.fitBounds(layer.getBounds(), ENCUADRE);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  // Si A* no encontró ruta se cae a Dijkstra para mostrar los peajes de esa
  // alternativa, pero ese puede no existir (calculo sin comparación): ahí se
  // usa igual A*, que trae el "no se encontró ruta" a mostrar.
  const primary = result
    ? result.astar.found
      ? result.astar
      : (result.dijkstra ?? result.astar)
    : null;
  const radares = useMemo(() => (primary ? radaresEnRuta(primary) : []), [primary]);

  if (!result || !primary) return null;
  const peajes = primary.breakdown.peajes_puntos ?? [];

  return (
    <>
      {result.dijkstra?.found && (
        <Polyline
          positions={result.dijkstra.route_coords}
          pathOptions={{
            color: colores.routeAlt,
            weight: 5,
            opacity: 0.85,
            dashArray: "2 10",
            lineCap: "round",
          }}
        />
      )}
      {result.astar.found && (
        <Polyline
          positions={result.astar.route_coords}
          pathOptions={{ color: colores.route, weight: 4, opacity: 0.95, lineCap: "round" }}
        />
      )}
      {peajes.map((p, i) => (
        <Marker key={i} position={[p.lat, p.lon]} icon={tollIcon()} zIndexOffset={400}>
          <Popup {...CARTEL}>
            <Cartel titulo={p.nombre || rl.toll}>
              <p>{p.monto_uyu ? rl.tollAmount(formatUyu(p.monto_uyu)) : rl.tollUnknownAmount}</p>
            </Cartel>
          </Popup>
        </Marker>
      ))}
      {radares.map((r, i) => (
        <Marker
          key={i}
          position={[r.lat, r.lon]}
          icon={radarIcon(r.maxspeed_kmh, deLejos)}
          title={r.nombre}
          zIndexOffset={400}
        >
          <Popup {...CARTEL}>
            <Cartel titulo={r.nombre}>
              <p>{rl.radar}</p>
              <p className={cartel.dato}>
                {r.maxspeed_kmh != null ? pt.radarMax(r.maxspeed_kmh) : pt.radarNoMax}
              </p>
              <p>
                {pt.radarKm(Math.round(r.km).toLocaleString(lang === "es" ? "es-UY" : "en-US"))}
              </p>
            </Cartel>
          </Popup>
        </Marker>
      ))}
    </>
  );
}
