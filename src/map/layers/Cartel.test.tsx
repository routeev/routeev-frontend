import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { StationPhoto } from "../../api/stationPhotos";
import { CartelFoto } from "./Cartel";

vi.mock("react-leaflet", () => ({ useMap: () => ({ eachLayer: vi.fn() }) }));
vi.mock("../../api/stationPhotos", () => ({
  getStationPhotos: vi.fn(),
  stationPhotoBlobUrl: vi.fn(async (path: string) => `blob:${path}`),
}));

const api = await import("../../api/stationPhotos");

const CALLE = {
  id: "m-1",
  tipo: "mapillary",
  url: "/calle",
  credito: { texto: "x", enlace: "x", licencia: "x", licencia_url: "x" },
} as StationPhoto;
const SUBIDA = { id: "u-1", tipo: "usuario", url: "/subida", credito: null } as StationPhoto;

function renderFoto(fotos: StationPhoto[]) {
  vi.mocked(api.getStationPhotos).mockResolvedValue({ fotos, puede_subir: 5 });
  const client = new QueryClient();
  const { container } = render(
    <QueryClientProvider client={client}>
      <CartelFoto nodeId="station_x" />
    </QueryClientProvider>
  );
  return { container, client };
}

describe("CartelFoto", () => {
  it("muestra la foto subida, aunque también haya una de la calle", async () => {
    const { container } = renderFoto([CALLE, SUBIDA]);
    await waitFor(() =>
      expect(container.querySelector("img")?.getAttribute("src")).toBe("blob:/subida")
    );
  });

  it("la de la calle no va: ahí no hay lugar para el autor que pide su licencia", async () => {
    const { container, client } = renderFoto([CALLE]);
    await waitFor(() =>
      expect(client.getQueryState(["stationPhotos", "station_x"])?.status).toBe("success")
    );
    expect(container.querySelector("img")).toBeNull();
  });
});
