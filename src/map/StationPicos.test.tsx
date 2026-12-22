import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { EstadoDeEstacion, EstadoPico } from "../api/graph";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { ordenarPicos, porConector } from "./picos";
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
    </LanguageProvider>
  );
}

afterEach(() => {
  vi.useRealTimers();
});

describe("StationPicos", () => {
  it("cada pico dice su conector, si es AC o DC y lleva el dibujo del enchufe", () => {
    const { container } = renderPicos({
      ...PIRIAPOLIS,
      picos: [
        pico(1, "disponible", 1),
        { ...pico(2, "disponible", 1), tipo: "Tipo 2", potencia_kw: 22 },
      ],
    });
    expect(screen.getByText("Pico 1, DC, 60 kW")).toBeInTheDocument();
    expect(screen.getByText("Pico 2, AC, 22 kW")).toBeInTheDocument();
    expect(container.querySelector('[data-conector="ccs2"]')).not.toBeNull();
    expect(container.querySelector('[data-conector="tipo2"]')).not.toBeNull();
  });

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

    expect(screen.getByRole("heading", { name: "4 de 8 libres" })).toBeInTheDocument();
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

  it("dice cuántos están libres en total", () => {
    renderPicos(PIRIAPOLIS);
    expect(screen.getByText("4 de 8 libres")).toBeInTheDocument();
  });

  it("con un solo tipo de conector no repite el total por conector", () => {
    renderPicos(PIRIAPOLIS);
    // «CCS2» está en cada fila; lo que no va es un segundo total.
    expect(screen.getAllByText(/ de \d libres$/)).toHaveLength(1);
  });

  it("con dos tipos de conector dice los libres de cada uno", () => {
    const picos = PIRIAPOLIS.picos!.map((p) =>
      p.n === 2 || p.n === 8 ? { ...p, tipo: "GB/T" } : p
    );
    renderPicos({ ...PIRIAPOLIS, picos });
    expect(screen.getAllByText("CCS2").length).toBeGreaterThan(0);
    expect(screen.getByText("3 de 6 libres")).toBeInTheDocument();
    expect(screen.getAllByText("GB/T").length).toBeGreaterThan(0);
    expect(screen.getByText("1 de 2 libres")).toBeInTheDocument();
  });

  it("la procedencia la dice el chip de arriba: acá solo si el chip no se dibuja", () => {
    const { unmount } = renderPicos(PIRIAPOLIS);
    expect(screen.queryByText(/Fuente: EVE Manager/)).not.toBeInTheDocument();
    unmount();
    renderPicos({ ...PIRIAPOLIS, estado: "desconocido" });
    expect(screen.getByText(/Fuente: EVE Manager/)).toBeInTheDocument();
  });

  it("con 4 picos o menos no hay botón", () => {
    renderPicos({ ...PIRIAPOLIS, picos: PIRIAPOLIS.picos!.slice(0, 4) });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("porConector", () => {
  it("el tipo con más picos primero", () => {
    const r = porConector([
      pico(1, "disponible", 1),
      { ...pico(2, "ocupado", 1), tipo: "GB/T" },
      pico(3, "ocupado", 1),
    ]);
    expect(r).toEqual([
      { tipo: "CCS2", libres: 1, total: 2 },
      { tipo: "GB/T", libres: 0, total: 1 },
    ]);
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
