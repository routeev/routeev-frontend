import L from "leaflet";
import { useEffect } from "react";
import { Marker, Polyline, Popup, useMap } from "react-leaflet";
import { useTranslation } from "../../i18n/LanguageProvider";
import { formatUyu } from "../../shared/format";
import { radarIcon, tollIcon } from "../markerIcons";
import { useMapStore } from "../mapStore";
import { useActiveTheme } from "../../theme/useActiveTheme";
import { MAP_ROUTE_COLORS } from "../mapColors";

export function RouteLayers() {
  const { t } = useTranslation();
  const rl = t.map.layers.routeLayers;
  const map = useMap();
  const result = useMapStore((s) => s.lastResult);
  const colores = MAP_ROUTE_COLORS[useActiveTheme()];

  useEffect(() => {
    if (result?.astar.found) {
      const layer = L.polyline(result.astar.route_coords);
      map.fitBounds(layer.getBounds(), { padding: [40, 40] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  if (!result) return null;

  // Si A* no encontró ruta se cae a Dijkstra para mostrar los peajes de esa
  // alternativa, pero ese puede no existir (calculo sin comparación): ahí se
  // usa igual A*, que trae el "no se encontró ruta" a mostrar.
  const primary = result.astar.found ? result.astar : (result.dijkstra ?? result.astar);
  const peajes = primary.breakdown.peajes_puntos ?? [];
  const radares = primary.breakdown.radares_puntos ?? [];

  return (
    <>
      {result.dijkstra?.found && (
        <Polyline
          positions={result.dijkstra.route_coords}
          pathOptions={{ color: colores.routeAlt, weight: 5, opacity: 0.85, dashArray: "2 10", lineCap: "round" }}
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
          <Popup>
            {p.nombre ? <strong>{p.nombre}</strong> : null}
            {p.nombre ? <br /> : null}
            {p.monto_uyu ? rl.tollAmount(formatUyu(p.monto_uyu)) : rl.tollUnknownAmount}
          </Popup>
        </Marker>
      ))}
      {radares.map((r, i) => (
        <Marker key={i} position={[r.lat, r.lon]} icon={radarIcon()} zIndexOffset={400}>
          <Popup>{r.maxspeed_kmh != null ? rl.radarWithSpeed(r.nombre, r.maxspeed_kmh) : rl.radarLabel(r.nombre)}</Popup>
        </Marker>
      ))}
    </>
  );
}
