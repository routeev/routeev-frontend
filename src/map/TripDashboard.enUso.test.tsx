import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Station } from "../api/graph";
import type { ParadaV2 } from "../api/route";
import { toCompareRoutesResult } from "../api/route";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { useMapStore } from "./mapStore";
import { TripDashboard } from "./TripDashboard";
import type { LiveTripUi } from "./useLiveTrip";

vi.mock("./useStationStatus", () => ({
  useStationStatus: () => ({ datos: null, estadoDe: () => null }),
}));

const ESTACION: Station = {
  node_id: "s1",
  nombre: "Estación de prueba",
  lat: -34.5,
  lon: -56.2,
  potencia_kw: 60,
  direccion: "Ruta 5 km 40",
  tipo_conector: "CCS2",
  operador: "UTE",
  nota: "",
};

const PARADA: ParadaV2 = {
  node_id: "s1",
  nombre: "Estación de prueba",
  direccion: "Ruta 5 km 40",
  departamento: null,
  ciudad: null,
  operador: "UTE",
  potencia_kw: 60,
  conectores: [],
  lat: -34.5,
  lon: -56.2,
  added_kwh: 10,
  time_min: 60,
};

function mostrar(paradas: ParadaV2[], stations = [ESTACION]) {
  const result = toCompareRoutesResult(
    {
      plan_id: "x",
      paradas,
      astar: {
        found: true,
        algorithm: "astar",
        cost_total: 1,
        route_coords: [
          [-34.9, -56.19],
          [-33.4, -56.5],
        ],
        nodes_expanded: 1,
        execution_time_ms: 1,
        breakdown: {
          energia_kwh: 30,
          tiempo_min: 120,
          trafico_min: 0,
          recarga_min: 60,
          peaje: 0,
          peaje_uyu: 0,
          costo_uyu_energia: 200,
          costo_uyu_total: 200,
        },
      },
      dijkstra: null,
    },
    "A",
    "B"
  );
  useMapStore.setState({ lastResult: result, stations });
  render(
    <LanguageProvider>
      <TripDashboard
        liveTrip={{ ui: { active: false } as LiveTripUi, start: () => {}, cancel: () => {} }}
      />
    </LanguageProvider>
  );
}

afterEach(() => useMapStore.setState({ lastResult: null, stations: [] }));

describe("La parada dice con qué carga este auto", () => {
  it("muestra el conector y la potencia en uso, no los de la estación", () => {
    mostrar([{ ...PARADA, conector_en_uso: "Tipo 2", potencia_en_uso_kw: 7 }]);
    expect(screen.getByText("Ruta 5 km 40. 7 kW, Tipo 2")).toBeInTheDocument();
    expect(screen.queryByText(/60 kW|CCS2/)).toBeNull();
  });

  it("la misma estación dos veces: cada parada con lo suyo", () => {
    mostrar([
      { ...PARADA, conector_en_uso: "GB/T", potencia_en_uso_kw: 60 },
      { ...PARADA, conector_en_uso: "Tipo 2", potencia_en_uso_kw: 7.4 },
    ]);
    const filas = screen.getAllByText(/^Ruta 5 km 40\. /).map((el) => el.textContent);
    expect(filas).toEqual(["Ruta 5 km 40. 60 kW, GB/T", "Ruta 5 km 40. 7,4 kW, Tipo 2"]);
  });

  it("sin los campos (viaje viejo) deja los datos de la estación", () => {
    mostrar([PARADA]);
    expect(screen.getByText("Ruta 5 km 40. 60 kW, CCS2")).toBeInTheDocument();
  });

  it("con el conector en null muestra solo la potencia, sin prestarle el de la estación", () => {
    mostrar([{ ...PARADA, conector_en_uso: null, potencia_en_uso_kw: 50 }]);
    expect(screen.getByText("Ruta 5 km 40. 50 kW")).toBeInTheDocument();
  });

  it("si la estación no informa potencia no se muestra la máxima del auto", () => {
    mostrar(
      [{ ...PARADA, potencia_kw: null, conector_en_uso: "CCS2", potencia_en_uso_kw: 150 }],
      []
    );
    expect(screen.getByText("CCS2")).toBeInTheDocument();
    expect(screen.queryByText(/150/)).toBeNull();
  });
});
