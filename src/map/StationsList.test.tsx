import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { EstadoDeEstacion, Station } from "../api/graph";
import type { Vehicle } from "../api/vehicles";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { useMapStore } from "./mapStore";
import { StationsList } from "./StationsList";

vi.mock("../api/stationReviews", () => ({
  listStationReviewSummaries: vi.fn(() => Promise.resolve({})),
}));

let estados: Record<string, Partial<EstadoDeEstacion>> = {};
vi.mock("./useStationStatus", () => ({
  useStationStatus: () => ({
    datos: Object.keys(estados).length ? { fuente: "EVE", actualizado: null, estados } : null,
    estadoDe: (id: string) => estados[id] ?? null,
  }),
}));

const st = (
  node_id: string,
  nombre: string,
  operador: string,
  potencia_kw: number,
  departamento: string
) =>
  ({
    node_id,
    nombre,
    operador,
    potencia_kw,
    departamento,
    lat: -34,
    lon: -56,
    direccion: "",
    tipo_conector: "CCS2",
    nota: "",
  }) as Station;

const STATIONS = [
  st("a", "UTE Paso de los Toros", "UTE", 60, "Tacuarembó"),
  st("b", "Estación Península", "Península EV", 30, "Maldonado"),
  st("c", "UTE Artigas", "UTE", 30, "Artigas"),
];

function renderList(props: Partial<{ loadFailed: boolean; onRetry: () => void }> = {}) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <LanguageProvider>
        <StationsList loadFailed={false} onRetry={() => {}} {...props} />
      </LanguageProvider>
    </QueryClientProvider>
  );
}

const nombres = () =>
  within(screen.getByRole("list"))
    .queryAllByRole("button")
    .map((b) => b.textContent ?? "");

describe("StationsList", () => {
  beforeEach(() => {
    localStorage.clear();
    estados = {};
    useMapStore.setState({
      stations: STATIONS,
      selectedStationId: null,
      stationFilter: "all",
      soloMiAuto: false,
      myPosition: null,
      vehicles: [],
      selectedVehicleId: null,
    });
  });

  it("lista todas y dice cuántas hay", () => {
    renderList();

    expect(nombres()).toHaveLength(3);
    expect(screen.getByText("3 estaciones")).toBeInTheDocument();
  });

  it("filtra por rápidas, UTE y privadas", () => {
    renderList();

    fireEvent.click(screen.getByRole("button", { name: /rápidas/i }));
    expect(nombres()).toEqual([expect.stringContaining("Paso de los Toros")]);
    expect(screen.getByText("1 estación de 50 kW o más")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Privadas" }));
    expect(nombres()).toEqual([expect.stringContaining("Península")]);

    fireEvent.click(screen.getByRole("button", { name: "UTE" }));
    expect(nombres()).toHaveLength(2);
  });

  it("el filtro queda en el store, que es de donde lo lee el mapa", () => {
    renderList();

    fireEvent.click(screen.getByRole("button", { name: "UTE" }));
    expect(useMapStore.getState().stationFilter).toBe("ute");

    fireEvent.click(screen.getByRole("button", { name: "Todas" }));
    expect(useMapStore.getState().stationFilter).toBe("all");
  });

  it("busca por nombre o por departamento, sin importar los acentos", () => {
    renderList();

    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "tacuarembo" } });
    expect(nombres()).toEqual([expect.stringContaining("Paso de los Toros")]);

    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "rivera" } });
    expect(screen.getByText("No hay estaciones que coincidan con «rivera».")).toBeInTheDocument();
  });

  it("elegir una abre su detalle", () => {
    renderList();

    fireEvent.click(screen.getByRole("button", { name: /Estación Península/ }));

    expect(useMapStore.getState().selectedStationId).toBe("b");
  });

  it("con la ubicación, ordena por cercanía y dice a cuánto está", () => {
    useMapStore.setState({
      stations: STATIONS.map((s, i) => ({ ...s, lat: -34 + (2 - i) * 0.1 })),
      myPosition: [-34, -56],
    });
    renderList();

    expect(nombres()[0]).toMatch(/Artigas.*a 0,0 km/);
    expect(nombres()[1]).toMatch(/Península.*a 11 km/);
    expect(screen.getByText(/en línea recta/)).toBeInTheDocument();
  });

  it("dice cuántos hay libres, y nada donde no hay dato", () => {
    const pico = (n: number, estado: string) => ({ n, tipo: "CCS2", potencia_kw: 60, estado });
    estados = {
      a: { estado: "disponible", picos: [pico(1, "disponible"), pico(2, "ocupado")] as never },
      // Ninguno libre pero uno sin lectura: «0 de 2» sería mentira.
      b: { estado: "ocupado", picos: [pico(1, "ocupado"), pico(2, "desconocido")] as never },
      c: { estado: "desconocido" },
    };
    renderList();

    expect(nombres()[0]).toContain("1 de 2 libres");
    expect(nombres()[1]).not.toMatch(/libre/);
    expect(nombres()[2]).not.toMatch(/libre|Disponible/);
    expect(screen.getByText(/Libres según EVE/)).toBeInTheDocument();
  });

  it("puede dejar solo las que sirven para el auto elegido", () => {
    const con = (s: Station, tipo: string) => ({
      ...s,
      conectores: [{ tipo, potencia_kw: 60, cantidad: 1 }],
    });
    useMapStore.setState({
      stations: [con(STATIONS[0]!, "CCS2"), con(STATIONS[1]!, "GB/T")],
      vehicles: [{ id: 1, conector: "gbt" } as Vehicle],
      selectedVehicleId: 1,
    });
    renderList();

    fireEvent.click(screen.getByRole("switch", { name: /sirven para mi auto/i }));
    expect(nombres()).toEqual([expect.stringContaining("Península")]);
  });

  it("sin auto no ofrece ese filtro", () => {
    renderList();
    expect(screen.queryByRole("switch")).toBeNull();
  });

  it("si no cargaron, lo dice y deja reintentar", () => {
    const onRetry = vi.fn();
    renderList({ loadFailed: true, onRetry });

    expect(screen.getByRole("alert")).toHaveTextContent("No pudimos cargar las estaciones");
    fireEvent.click(screen.getByRole("button", { name: /reintentar/i }));
    expect(onRetry).toHaveBeenCalled();
  });
});
