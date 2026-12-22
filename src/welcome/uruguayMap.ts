/**
 * Contorno simplificado de Uruguay para el dibujo del showroom
 * (uruguayPoints.ts). No es cartografía: una treintena de puntos.
 * Para el mapa de verdad está /app.
 */

type LatLon = readonly [lat: number, lon: number];

export const URUGUAY_OUTLINE: readonly LatLon[] = [
  [-30.19, -57.61],
  [-30.3, -57.05],
  [-30.4, -56.47],
  [-30.75, -55.85],
  [-30.9, -55.55],
  [-31.08, -55.25],
  [-31.3, -55.0],
  [-31.65, -54.55],
  [-31.87, -54.16],
  [-32.25, -53.75],
  [-32.58, -53.38],
  [-33.1, -53.3],
  [-33.5, -53.5],
  [-33.72, -53.4],
  [-34.05, -53.58],
  [-34.4, -53.78],
  [-34.66, -54.16],
  [-34.92, -54.95],
  [-34.82, -55.35],
  [-34.8, -55.8],
  [-34.92, -56.15],
  [-34.85, -56.4],
  [-34.72, -56.8],
  [-34.45, -57.2],
  [-34.47, -57.85],
  [-34.2, -58.25],
  [-33.88, -58.42],
  [-33.12, -58.3],
  [-32.32, -58.08],
  [-31.39, -57.96],
  [-30.8, -57.85],
];

/** Ancho del mundo en Web Mercator a zoom 7: 2^7 teselas de 256px. */
const WORLD_PX = 32768;
const TILE_PX = 256;

/**
 * Web Mercator a zoom 7, en pixeles relativos a la esquina de la tesela
 * (tileX, tileY): la misma proyección que usan las teselas del mapa real,
 * así el dibujo tiene las proporciones del país y no un contorno aplastado.
 */
function project([lat, lon]: LatLon, tileX: number, tileY: number): [x: number, y: number] {
  const rad = (lat * Math.PI) / 180;
  const x = ((lon + 180) / 360) * WORLD_PX - tileX * TILE_PX;
  const y =
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * WORLD_PX - tileY * TILE_PX;
  return [x, y];
}

/** Lista de puntos proyectados en el formato del atributo `points` de SVG. */
export function toSvgPoints(line: readonly LatLon[], tileX: number, tileY: number): string {
  return line
    .map((p) => project(p, tileX, tileY))
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
}
