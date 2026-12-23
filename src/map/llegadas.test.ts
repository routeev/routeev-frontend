import { describe, expect, it } from "vitest";
import type { RouteResult } from "../api/route";
import { horaDeLlegada, llegadasAParadas } from "./llegadas";

// Una recta de sur a norte en 5 puntos parejos: cada tramo es un cuarto del viaje.
const RECTA: [number, number][] = [0, 1, 2, 3, 4].map((i) => [-34 + i, -56]);
const parada = (i: number, added_kwh: number, time_min: number) => ({
  node_id: String(i),
  station_name: "x",
  added_kwh,
  time_min,
  lat: RECTA[i]![0],
  lon: RECTA[i]![1],
});
const ruta = (recharges: unknown[], coords = RECTA) =>
  ({
    found: true,
    route_coords: coords,
    recharges,
    breakdown: { energia_kwh: 80, tiempo_min: 240, trafico_min: 0 },
  }) as unknown as RouteResult;

describe("llegadasAParadas", () => {
  it("descuenta lo gastado, suma lo cargado y cuenta el rato de carga", () => {
    const r = llegadasAParadas(ruta([parada(2, 30, 40), parada(3, 10, 15)]), 50, 50)!;
    // Mitad del viaje: 40 kWh de 50. Quedan 10. Con 30 más, a los tres cuartos quedan 20.
    expect(r.map((x) => Math.round(x.batteryPct))).toEqual([20, 40]);
    expect(r.map((x) => Math.round(x.minutos))).toEqual([120, 220]);
  });

  it("si vuelve por donde vino, la segunda parada es la de la vuelta", () => {
    const idaYVuelta = [...RECTA, ...[...RECTA].reverse().slice(1)];
    const r = llegadasAParadas(ruta([parada(3, 20, 0), parada(1, 0, 0)], idaYVuelta), 50, 60)!;
    expect(r.map((x) => Math.round(x.minutos))).toEqual([90, 210]);
  });

  it("no inventa: sin ubicación, o con una batería imposible, no hay dato", () => {
    expect(llegadasAParadas(ruta([{ ...parada(2, 30, 40), lat: undefined }]), 50, 50)).toBeNull();
    expect(llegadasAParadas(ruta([parada(2, 30, 40)]), 30, 50)).toBeNull();
  });
});

it("la hora va redondeada a 5 minutos", () => {
  expect(horaDeLlegada(new Date(2026, 0, 1, 13, 1), 121, "es-UY")).toBe("15:00");
});
