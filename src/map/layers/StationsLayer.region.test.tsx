import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, waitFor } from "@testing-library/react";
import { MapContainer } from "react-leaflet";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Station } from "../../api/graph";
import type { CompareRoutesResult, Recharge } from "../../api/route";
import { LanguageProvider } from "../../i18n/LanguageProvider";
import { useMapStore } from "../mapStore";
import { StationsLayer } from "./StationsLayer";

vi.mock("../useStationStatus", () => ({
  useStationStatus: () => ({ datos: null, estadoDe: () => null }),
}));
vi.mock("../../api/stationReviews", () => ({
  listStationReviewSummaries: vi.fn(() => Promise.resolve({})),
}));

const URUGUAY = {
  node_id: "uy-1",
  nombre: "UTE Rio Branco",
  operador: "UTE",
  potencia_kw: 60,
  lat: -32.6,
  lon: -53.4,
  direccion: "Ruta 26",
  tipo_conector: "CCS2",
  nota: "",
} as Station;

vi.mock("../../api/graph", () => ({
  getStations: vi.fn(() => Promise.resolve([URUGUAY])),
}));

function resultado(recharges: Recharge[]): CompareRoutesResult {
  return {
    astar: { found: true, route_coords: [], route: [], node_coords: [], breakdown: {}, recharges },
    dijkstra: null,
  } as unknown as CompareRoutesResult;
}

function renderLayer() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <LanguageProvider>
        <MapContainer center={[-30, -54]} zoom={5} style={{ height: 400, width: 400 }}>
          <StationsLayer />
        </MapContainer>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

describe("StationsLayer en un viaje regional", () => {
  beforeEach(() => {
    useMapStore.setState({ lastResult: null, selectedStationId: null, picking: null });
  });

  it("dibuja las paradas de Brasil, que no estan en el catalogo, ademas de las de Uruguay", async () => {
    useMapStore.setState({
      lastResult: resultado([
        {
          node_id: "uy-1",
          added_kwh: 30,
          time_min: 50,
          station_name: "UTE Rio Branco",
          lat: -32.6,
          lon: -53.4,
        },
        {
          node_id: "ocm-1",
          added_kwh: 20,
          time_min: 28,
          station_name: "Castelo Charge",
          lat: -31.1,
          lon: -52.2,
          afuera: {
            pais: "BR",
            verificada: false,
            fuente: "ocm",
            fuente_url: null,
            atribucion: "Open Charge Map",
          },
        },
        {
          node_id: "ocm-2",
          added_kwh: 20,
          time_min: 19,
          station_name: "Shell Recharge",
          lat: -29.9,
          lon: -51.1,
        },
      ]),
    });
    const { container } = renderLayer();
    await waitFor(() => expect(container.querySelectorAll(".leaflet-marker-icon")).toHaveLength(3));
  });

  it("una parada sin coordenadas (replay viejo) no rompe nada ni se dibuja", async () => {
    useMapStore.setState({
      lastResult: resultado([
        { node_id: "uy-1", added_kwh: 30, time_min: 50, station_name: "UTE Rio Branco" },
        { node_id: "ocm-1", added_kwh: 20, time_min: 28, station_name: "Castelo Charge" },
      ]),
    });
    const { container } = renderLayer();
    await waitFor(() => expect(container.querySelectorAll(".leaflet-marker-icon")).toHaveLength(1));
  });
});
