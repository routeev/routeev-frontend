import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type {
  CompareRoutesResult,
  CompareRoutesResultV2,
  ParadaV2,
  RouteBreakdown,
} from "../api/route";
import { toCompareRoutesResult } from "../api/route";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { useMapStore } from "./mapStore";
import { TripDashboard } from "./TripDashboard";
import type { LiveTripUi } from "./useLiveTrip";

// El estado en vivo usa React Query; estas pruebas no montan el provider y
// hoy la fuente no manda estado, así que va sin dato (ver StationStatusChip).
vi.mock("./useStationStatus", () => ({
  useStationStatus: () => ({ datos: null, estadoDe: () => null }),
}));

/**
 * Viajes por los corredores (Florianópolis, Buenos Aires): el costo sigue en pesos y
 * suma el equivalente en la moneda de allá, y una parada de afuera muestra de dónde
 * sale el dato. Un viaje de Uruguay no cambia en nada.
 */

const BASE: RouteBreakdown = {
  energia_kwh: 80,
  tiempo_min: 600,
  trafico_min: 0,
  recarga_min: 60,
  peaje: 0,
  peaje_uyu: 425,
  costo_uyu_energia: 600,
  costo_uyu_total: 1025,
};

const PARADA_BR = {
  node_id: "station_ocm-1",
  nombre: "Posto Pelotas",
  direccion: null,
  departamento: null,
  ciudad: null,
  operador: null,
  potencia_kw: 60,
  conectores: [],
  lat: -31.76,
  lon: -52.34,
  added_kwh: 30,
  time_min: 35,
  pais: "BR" as const,
  verificada: false,
  fuente: "Open Charge Map",
  fuente_url: "https://openchargemap.org/site/poi/details/1",
  atribucion: "© Open Charge Map contributors (CC BY 4.0)",
};

function plan(breakdown: RouteBreakdown, paradas: ParadaV2[] = [PARADA_BR]): CompareRoutesResult {
  const v2: CompareRoutesResultV2 = {
    plan_id: "x",
    paradas,
    astar: {
      found: true,
      algorithm: "astar",
      cost_total: 1,
      route_coords: [
        [-34.9, -56.19],
        [-27.6, -48.55],
      ],
      nodes_expanded: 1,
      execution_time_ms: 1,
      breakdown,
    },
    dijkstra: null,
  };
  return toCompareRoutesResult(v2, "Montevideo", "Florianópolis");
}

const LIVE_TRIP = { ui: { active: false } as LiveTripUi, start: () => {}, cancel: () => {} };

function renderDashboard(r: CompareRoutesResult) {
  useMapStore.setState({ lastResult: r });
  return render(
    <LanguageProvider>
      <TripDashboard liveTrip={LIVE_TRIP} />
    </LanguageProvider>
  );
}

afterEach(() => useMapStore.setState({ lastResult: null }));

describe("Datos del viaje -- viajes a Argentina o Brasil", () => {
  it("muestra el total en reales con la cotización y su fecha", () => {
    renderDashboard(
      plan({
        ...BASE,
        recargas_sin_tarifa: 1,
        costo_otra_moneda: {
          moneda: "BRL",
          monto: 142,
          uyu_por_unidad: 7.206051,
          fecha: "2026-12-10",
          tipo: "venta",
          fuente: "Banco Central del Uruguay",
          fuente_url: null,
        },
      })
    );
    expect(screen.getByText("En reales")).toBeInTheDocument();
    expect(screen.getByText(/142.*\(BCU, 10\/12\)/)).toBeInTheDocument();
    // Con una carga de afuera sin tarifa, se aclara que el equivalente es parcial.
    expect(screen.getByText(/Sin las cargas y peajes de afuera/)).toBeInTheDocument();
  });

  it("sin cotización vigente dice «sin dato», no inventa un número", () => {
    renderDashboard(plan({ ...BASE, costo_otra_moneda: null }));
    expect(screen.getByText("Sin dato de cotización")).toBeInTheDocument();
    expect(screen.queryByText("En reales")).toBeNull();
  });

  it("la parada de afuera muestra la fuente con su atribución y que no está verificada", () => {
    renderDashboard(plan({ ...BASE, costo_otra_moneda: null }));
    const link = screen.getByRole("link", { name: "© Open Charge Map contributors (CC BY 4.0)" });
    expect(link).toHaveAttribute("href", "https://openchargemap.org/site/poi/details/1");
    expect(screen.getByText(/Sin verificar/)).toBeInTheDocument();
  });

  it("un viaje de Uruguay no muestra nada de esto", () => {
    const uy: ParadaV2 = {
      node_id: "station_uy",
      nombre: "Estación UY",
      direccion: null,
      departamento: null,
      ciudad: null,
      operador: "UTE Mueve",
      potencia_kw: 60,
      conectores: [],
      lat: -34.0,
      lon: -55.5,
      added_kwh: 30,
      time_min: 35,
    };
    renderDashboard(plan(BASE, [uy]));
    expect(screen.queryByText("En reales")).toBeNull();
    expect(screen.queryByText("Sin dato de cotización")).toBeNull();
    expect(screen.queryByText(/Sin verificar/)).toBeNull();
    expect(screen.queryByRole("link", { name: /Open Charge Map/ })).toBeNull();
  });
});
