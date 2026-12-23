import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { PrecioEstacion } from "../api/graph";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { StationCerca, StationPrecio } from "./StationFicha";

const precio = (p: Partial<PrecioEstacion>): PrecioEstacion => ({
  modalidad: null,
  uyu_kwh_min: 12,
  uyu_kwh_max: 12,
  cargo_base_uyu: 0,
  aproximada: false,
  por_horario: false,
  ocupacion_uyu_min: null,
  ocupacion_tolerancia_min: null,
  estacionamiento_uyu_min: null,
  ...p,
});
const ver = (precios: PrecioEstacion[]) =>
  render(
    <LanguageProvider>
      <StationPrecio precios={precios} />
    </LanguageProvider>
  );

describe("Precio en la ficha", () => {
  it("una fila por modalidad, con el cargo por conectarse", () => {
    ver([
      precio({ modalidad: "DC", uyu_kwh_min: 11.8, uyu_kwh_max: 11.8, cargo_base_uyu: 132.9 }),
      precio({ modalidad: "AC" }),
    ]);
    expect(screen.getByText("Carga rápida (DC)")).toBeInTheDocument();
    expect(screen.getByText("Carga lenta (AC)")).toBeInTheDocument();
    expect(screen.getByText("$ 11,80 por kWh")).toBeInTheDocument();
    expect(screen.getByText("más $ 132,90 por conectarte")).toBeInTheDocument();
  });

  it("un rango relevado se dice aproximado", () => {
    ver([precio({ aproximada: true, uyu_kwh_min: 18.3, uyu_kwh_max: 23.85 })]);
    expect(screen.getByText("Aproximado")).toBeInTheDocument();
    expect(screen.getByText("≈ $ 18,30 a $ 23,85 por kWh")).toBeInTheDocument();
  });

  it("sin tarifa conocida no muestra nada, ni el título", () => {
    const { container } = ver([]);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("Cerca a pie", () => {
  const lugar = (n: number) => ({
    nombre: `Lugar ${n}`,
    categoria: "comida" as const,
    dist_m: n * 10,
  });

  it("muestra tres y el resto a pedido", () => {
    render(
      <LanguageProvider>
        <StationCerca cerca={[1, 2, 3, 4, 5].map(lugar)} />
      </LanguageProvider>
    );
    expect(screen.queryByText("Lugar 4")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Ver los 5 lugares" }));
    expect(screen.getByText("Lugar 5")).toBeInTheDocument();
  });

  it("sin lugares no se dibuja nada", () => {
    const { container } = render(
      <LanguageProvider>
        <StationCerca cerca={[]} />
      </LanguageProvider>
    );
    expect(container).toBeEmptyDOMElement();
  });
});
