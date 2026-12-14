import type { Theme } from "../theme/theme";

/**
 * Colores de las líneas de ruta, en un solo lugar para los dos mapas
 * (RouteLayers con Leaflet y NavigationMap con MapLibre).
 *
 * Ninguna de las dos librerías puede leer var() en runtime (y Leaflet con
 * preferCanvas, menos todavía), así que los valores se duplican acá. TIENEN
 * que ser los mismos que --route y --route-alt de src/styles/tokens.css en
 * cada tema: si se cambia uno, se cambia el otro.
 *
 * - route: la ruta elegida. En oscuro es el verde de marca. En claro es el
 *   verde más oscuro (#0f9d72), porque el menta sobre el basemap `positron`
 *   (casi blanco) prácticamente no se ve.
 * - routeAlt: la alternativa, en gris. El naranja queda reservado para avisos
 *   («En uso», margen bajo); antes la alternativa también era naranja y se
 *   confundía. El trazo punteado la sigue diferenciando aunque se vea en gris.
 *   Llega a 3:1 contra los dos basemaps.
 */
export const MAP_ROUTE_COLORS: Record<Theme, { route: string; routeAlt: string }> = {
  dark: { route: "#34e3a8", routeAlt: "#5f6b7a" },
  light: { route: "#0f9d72", routeAlt: "#7d8894" },
};
