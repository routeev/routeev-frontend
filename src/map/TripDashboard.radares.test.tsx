import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CompareRoutesResult, RadarPunto } from "../api/route";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { useMapStore } from "./mapStore";
import { radaresEnRuta } from "./radares";
import { TripDashboard } from "./TripDashboard";
import type { LiveTripUi } from "./useLiveTrip";

vi.mock("./useStationStatus", () => ({
  useStationStatus: () => ({ datos: null, estadoDe: () => null }),
}));

// Un recorrido recto hacia el este por el paralelo 34 S: 1 grado son ~92 km.
const COORDS: [number, number][] = [
  [-34, -56],
  [-34, -55],
  [-34, -54],
];
const LEJOS: RadarPunto = { lat: -34, lon: -54.5, maxspeed_kmh: null, nombre: "Ruta 9" };
const CERCA: RadarPunto = { lat: -34, lon: -55.5, maxspeed_kmh: 90, nombre: "Ruta 8" };

function resultado(radares?: RadarPunto[]): CompareRoutesResult {
  return {
    origin: { name: "A" },
    destination: { name: "B" },
    astar: {
      found: true,
      route_coords: COORDS,
      route: [],
      node_coords: [],
      breakdown: {
        energia_kwh: 10,
        tiempo_min: 120,
        trafico_min: 0,
        recarga_min: 0,
        peaje: 0,
        peaje_uyu: 0,
        costo_uyu_energia: 100,
        costo_uyu_total: 100,
        radares_puntos: radares,
      },
      recharges: [],
    },
    dijkstra: null,
  };
}

function renderCon(radares?: RadarPunto[]) {
  useMapStore.setState({ lastResult: resultado(radares) });
  return render(
    <LanguageProvider>
      <TripDashboard
        liveTrip={{ ui: { active: false } as LiveTripUi, start: () => {}, cancel: () => {} }}
      />
    </LanguageProvider>
  );
}

afterEach(() => useMapStore.setState({ lastResult: null, leafletMap: null }));

describe("radaresEnRuta", () => {
  it("los ordena como se cruzan, con los km por el recorrido", () => {
    const r = radaresEnRuta(resultado([LEJOS, CERCA]).astar);
    expect(r.map((x) => x.nombre)).toEqual(["Ruta 8", "Ruta 9"]);
    expect(r[0]!.km).toBeGreaterThan(44);
    expect(r[0]!.km).toBeLessThan(48);
    expect(r[1]!.km).toBeGreaterThan(r[0]!.km * 2.5);
  });

  it("sin el dato (una API vieja) no hay ninguno", () => {
    expect(radaresEnRuta(resultado(undefined).astar)).toEqual([]);
  });
});

describe("Datos del viaje -- radares en el camino", () => {
  it("lista cada radar con su máxima, y dice cuando no la sabemos", () => {
    renderCon([LEJOS, CERCA]);
    expect(screen.getByText("Radares en el camino (2)")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Ruta 8.*Máxima 90 km\/h/, hidden: true })
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: /Ruta 9.*Sin dato de la velocidad máxima/, hidden: true })
    ).toBeTruthy();
  });

  it("tocar uno lleva el mapa hasta ahí", () => {
    const setView = vi.fn();
    useMapStore.setState({
      leafletMap: { setView, getZoom: () => 8, eachLayer: () => {} } as never,
    });
    renderCon([CERCA]);
    fireEvent.click(screen.getByRole("button", { name: /Ruta 8/, hidden: true }));
    expect(setView).toHaveBeenCalledWith([-34, -55.5], 14);
  });

  it("sin radares no aparece la sección", () => {
    renderCon([]);
    expect(screen.queryByText(/Radares en el camino/)).toBeNull();
  });
});
