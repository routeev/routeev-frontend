// Zoom usado al centrar el mapa en la ubicacion real del usuario (auto-locate
// al abrir /app en MapCanvas, y al volver del detalle de una estacion en
// StationDetailPanel/StationsLayer). Vive en su propio archivo -- no
// exportado desde MapCanvas.tsx -- porque StationsLayer ya es importado POR
// MapCanvas.tsx; importar de vuelta desde ahi crearia un ciclo.
export const AUTO_LOCATE_ZOOM = 15;

/**
 * Aire alrededor del recorrido al encuadrarlo. Abajo va más porque en el
 * celular la hoja del panel pisa 20 px del mapa.
 */
export const ENCUADRE: { paddingTopLeft: [number, number]; paddingBottomRight: [number, number] } =
  {
    paddingTopLeft: [40, 40],
    paddingBottomRight: [40, 60],
  };
