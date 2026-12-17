import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { EstadoDeEstacion, EstadoPico } from "../api/graph";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { ordenarPicos } from "./picos";
import { StationPicos } from "./StationPicos";

/**
 * Lo que importa: sin picos no se dibuja nada, los libres van primero, y el
 * "desde" de cada pico se dice como cota inferior ("hace al menos").
 */

const AHORA = new Date("2026-12-17T16:00:00Z");

function pico(n: number, estado: EstadoPico["estado"], minutos: number): EstadoPico {
  return {
    n,
    tipo: "CCS2",
    potencia_kw: 60,
    estado,
    crudo: null,
    desde: new Date(AHORA.getTime() - minutos * 60_000).toISOString(),
  };
}

// Piriápolis el 17/12: 2 no disponibles, 2 cargando, 4 libres.
const PIRIAPOLIS: EstadoDeEstacion = {
  estado: "disponible",
  crudo: "Available",
  conectores: [],
  picos: [
    pico(1, "fuera_de_servicio", 130),
    pico(2, "fuera_de_servicio", 130),
    pico(3, "ocupado", 44),
    pico(4, "ocupado", 42),
    pico(5, "disponible", 2),
    pico(6, "disponible", 1),
    pico(7, "disponible", 4),
    pico(8, "disponible", 4),
  ],
  resumen: { disponibles: 4, ocupados: 2, fuera_de_servicio: 2, sin_lectura: 0 },
};

function renderPicos(estado: EstadoDeEstacion | null) {
  return render(
    <LanguageProvider>
      <StationPicos estado={estado} actualizado="2026-12-17T15:59:00Z" fuente="EVE Manager" />
    </LanguageProvider>,
  );
}

afterEach(() => {
  vi.useRealTimers();
});

describe("StationPicos", () => {
  it("sin estado no dibuja nada", () => {
    const { container } = renderPicos(null);
    expect(container).toBeEmptyDOMElement();
  });

  it("con estado por estación pero sin picos (UTE Mueve) no dibuja nada", () => {
    const { container } = renderPicos({ estado: "ocupado", crudo: "Busy", conectores: [] });
    expect(container).toBeEmptyDOMElement();
  });

  it("cerrada muestra 4, los libres primero, y abre los 8", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(AHORA);
    renderPicos(PIRIAPOLIS);

    expect(screen.getByRole("heading", { name: "Picos" })).toBeInTheDocument();
    const cerrada = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(cerrada).toHaveLength(4);
    expect(cerrada.every((t) => t?.includes("Libre"))).toBe(true);
    expect(cerrada[0]).toContain("Pico 5");

    fireEvent.click(screen.getByRole("button", { name: "Ver los 8 picos" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(8);
    expect(screen.getByRole("button", { name: "Mostrar menos" })).toBeInTheDocument();
  });

  it("el desde se dice como cota inferior", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(AHORA);
    renderPicos(PIRIAPOLIS);
    fireEvent.click(screen.getByRole("button", { name: "Ver los 8 picos" }));

    expect(screen.getByText("hace al menos 44 min")).toBeInTheDocument();
    expect(screen.getAllByText("hace al menos 2 h")).toHaveLength(2);
  });

  it("muestra el resumen y la procedencia", () => {
    renderPicos(PIRIAPOLIS);
    expect(screen.getByText("4 libres")).toBeInTheDocument();
    expect(screen.getByText("2 cargando")).toBeInTheDocument();
    expect(screen.getByText("2 no disponibles")).toBeInTheDocument();
    expect(screen.getByText(/Fuente: EVE Manager/)).toBeInTheDocument();
  });

  it("con 4 picos o menos no hay botón", () => {
    renderPicos({ ...PIRIAPOLIS, picos: PIRIAPOLIS.picos!.slice(0, 4) });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("ordenarPicos", () => {
  it("libre, cargando, no disponible, sin lectura; dentro de cada uno, por número", () => {
    const orden = ordenarPicos([
      pico(1, "desconocido", 1),
      pico(2, "fuera_de_servicio", 1),
      pico(3, "ocupado", 1),
      pico(4, "disponible", 1),
      pico(5, "disponible", 1),
    ]).map((p) => p.n);
    expect(orden).toEqual([4, 5, 3, 2, 1]);
  });
});
