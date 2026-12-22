/**
 * Vuelve a generar src/landing/stationsMap.ts, los puntos del mapa de redes de
 * la home, con los datos del backend. Uso:
 *
 *   node scripts/estaciones-landing.mjs ../routeev-api-clean/data
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2];
if (!dir) throw new Error("Falta la carpeta data/ del backend.");

const read = (file) => {
  const data = JSON.parse(readFileSync(join(dir, file), "utf8"));
  return Array.isArray(data) ? data : (data.stations ?? data.estaciones);
};

// El mismo criterio del backend (estacion_vigente en app/graph.py): las que UTE
// dejó de publicar hace tres semanas o más no se ofrecen.
const stations = [
  ...read("charging_stations.json").filter((s) => (s.refresh_sin_ver ?? 0) < 3),
  ...read("charging_stations_privadas.json"),
];

// Mercator, ajustado a la frontera dibujada en img/uruguay.webp (1000 x 760).
const degrees = (rad) => (rad * 180) / Math.PI;
const mercator = (lat) => degrees(Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)));
const SCALE = 119.46;
const x = (lon) => Math.round(SCALE * (lon + 56) + 493.25);
const y = (lat) => Math.round(387.44 - SCALE * (mercator(lat) - mercator(-33)));

const OTHERS = "Privado";
const groups = Map.groupBy(stations, (s) => s.operador);
const names = [...groups.keys()]
  .filter((name) => name !== OTHERS)
  .sort((a, b) => groups.get(b).length - groups.get(a).length);

const row = (name, label) => {
  const own = groups.get(name) ?? [];
  const dots = [...new Set(own.map((s) => `${x(s.lon)} ${y(s.lat)}`))].join(" ");
  return `  {\n    name: ${label},\n    count: ${own.length},\n    dots: "${dots}",\n  },`;
};

const today = new Date().toLocaleDateString("es-UY", { timeZone: "America/Montevideo" });
writeFileSync(
  "src/landing/stationsMap.ts",
  `/**
 * Las estaciones de Uruguay por red, contadas en los datos del backend el
 * ${today}. Lo genera scripts/estaciones-landing.mjs: no editar a mano.
 */
export interface StationNetwork {
  /** null = privados sin red. */
  name: string | null;
  count: number;
  /** "x y x y…" en las coordenadas de img/uruguay.webp (1000 x 760). */
  dots: string;
}

export const STATION_NETWORKS: readonly StationNetwork[] = [
${[...names.map((n) => row(n, JSON.stringify(n))), row(OTHERS, "null")].join("\n")}
];
`
);
console.log(stations.length, "estaciones");
