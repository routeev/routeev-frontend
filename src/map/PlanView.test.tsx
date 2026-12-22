import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Vehicle } from "../api/vehicles";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { useMapStore } from "./mapStore";
import { PlanView } from "./PlanView";
import { fromCoords } from "./routePoint";

vi.mock("../api/graph", () => ({
  getLocalidades: vi.fn(() => Promise.resolve({ localidades: [] })),
  geocode: vi.fn(),
}));

const TESLA = {
  id: 1,
  name: "Tesla Model 3",
  battery_capacity_kwh: 57.5,
  consumption_kwh_per_km: 0.137,
  charging_power_kw: 170,
} as Vehicle;

const CALC = { calculate: vi.fn(), isPending: false, startedAt: 0, error: null };

function renderPlan(calc = CALC) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <LanguageProvider>
        <MemoryRouter>
          <PlanView calc={calc} mapNotice={null} loadFailed={[]} onRetryLoad={() => {}} />
        </MemoryRouter>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

function listoMenosLaPregunta() {
  const s = useMapStore.getState();
  s.resetTripPlanning();
  s.setVehicles([TESLA]);
  s.selectVehicle(TESLA.id);
  s.setStartBatteryPct(80);
  s.setOrigin(fromCoords(-34.9055, -56.1851));
  s.setDestination(fromCoords(-30.905, -55.55));
}

describe("PlanView", () => {
  beforeEach(() => {
    localStorage.clear();
    listoMenosLaPregunta();
  });

  const boton = (nombre: string) => screen.getByRole("button", { name: nombre });
  const seguir = () => fireEvent.click(boton("Continuar"));
  /** Hasta el último paso, donde están el cargador de destino y la vuelta. */
  const hastaElFinal = () => {
    seguir();
    seguir();
  };

  describe("los pasos", () => {
    it("arranca mostrando solo el viaje, el auto y la batería", () => {
      renderPlan();

      expect(screen.getByText("Tesla Model 3", { selector: "span" })).toBeInTheDocument();
      expect(screen.getByRole("slider", { name: "Batería al salir" })).toBeInTheDocument();
      expect(screen.queryByRole("group", { name: "¿Cómo querés viajar?" })).toBeNull();
      expect(screen.queryByRole("group", { name: /dónde cargar/ })).toBeNull();
    });

    it("«Continuar» despliega un paso por vez y termina en «Calcular ruta»", () => {
      renderPlan();

      seguir();
      expect(screen.getByRole("group", { name: "¿Cómo querés viajar?" })).toBeInTheDocument();
      expect(screen.queryByRole("group", { name: /dónde cargar/ })).toBeNull();

      seguir();
      expect(screen.getByRole("group", { name: /dónde cargar/ })).toBeInTheDocument();
      expect(boton("Calcular ruta")).toBeInTheDocument();
    });

    it("soltar la barra de batería abre el segundo paso, y elegir un modo el tercero", () => {
      renderPlan();
      const barra = screen.getByRole("slider", { name: "Batería al salir" });

      fireEvent.change(barra, { target: { value: "60" } });
      expect(screen.queryByRole("group", { name: "¿Cómo querés viajar?" })).toBeNull();
      fireEvent.pointerUp(barra);
      expect(useMapStore.getState().startBatteryPct).toBe(60);

      // «Más eficiente» ya viene elegido: tocarlo para confirmar también avanza.
      fireEvent.click(screen.getByRole("radio", { name: "Más eficiente" }));
      expect(screen.getByRole("group", { name: /dónde cargar/ })).toBeInTheDocument();
    });

    it("sin destino no avanza: dice qué falta y lleva el foco ahí", () => {
      useMapStore.getState().clearDestination();
      renderPlan();
      expect(boton("Continuar")).toHaveAttribute("aria-disabled", "true");
      expect(screen.queryByText("Ahora elegí a dónde vas.")).toBeNull();

      seguir();

      expect(screen.getByText("Ahora elegí a dónde vas.")).toBeInTheDocument();
      expect(screen.getByRole("combobox", { name: "Hasta" })).toHaveFocus();
      expect(screen.queryByRole("group", { name: "¿Cómo querés viajar?" })).toBeNull();
    });

    it("al volver de «Editar» con todo contestado se ven los tres", () => {
      useMapStore.getState().setCargadorEnDestino(true);
      renderPlan();

      expect(screen.getByRole("group", { name: "¿Cómo querés viajar?" })).toBeInTheDocument();
      expect(screen.getByRole("group", { name: /dónde cargar/ })).toBeInTheDocument();
      expect(boton("Calcular ruta")).not.toHaveAttribute("aria-disabled");
    });
  });

  it("no calcula hasta que se contesta si hay dónde cargar en el destino", () => {
    const calc = { ...CALC, calculate: vi.fn() };
    renderPlan(calc);
    hastaElFinal();

    // Ninguna respuesta viene marcada: es una decisión de la persona.
    expect(screen.getByRole("radio", { name: "Sí, tengo" })).not.toBeChecked();
    expect(screen.getByRole("radio", { name: "No tengo" })).not.toBeChecked();
    fireEvent.click(boton("Calcular ruta"));
    expect(calc.calculate).not.toHaveBeenCalled();
    expect(
      screen.getByText("Para calcular la ruta, contanos si tenés dónde cargar al llegar.")
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Sí, tengo" })).toHaveFocus();

    fireEvent.click(screen.getByRole("radio", { name: "No tengo" }));

    expect(useMapStore.getState().cargadorEnDestino).toBe(false);
    expect(
      screen.getByText("Te mostramos el cargador más cercano al destino y llegás con margen.")
    ).toBeInTheDocument();
    fireEvent.click(boton("Calcular ruta"));
    expect(calc.calculate).toHaveBeenCalledTimes(1);
  });

  it("la pregunta del cargador nombra el destino cuando tiene un nombre corto", () => {
    useMapStore
      .getState()
      .setDestination({ name: "Departamento de Rivera", lat: -30.9, lon: -55.5 });
    renderPlan();
    hastaElFinal();

    expect(
      screen.getByRole("group", { name: "¿Tenés dónde cargar en Rivera?" })
    ).toBeInTheDocument();
  });

  it("con un punto marcado a mano dice «el destino»", () => {
    renderPlan();
    hastaElFinal();

    expect(
      screen.getByRole("group", { name: "¿Tenés dónde cargar en el destino?" })
    ).toBeInTheDocument();
  });

  it("la batería dice su nivel: alta, media o baja", () => {
    renderPlan();
    const barra = screen.getByRole("slider", { name: "Batería al salir" });

    expect(barra).toHaveAttribute("aria-valuetext", "80 %, Alta");
    fireEvent.change(barra, { target: { value: "35" } });
    expect(barra).toHaveAttribute("aria-valuetext", "35 %, Media");
    fireEvent.change(barra, { target: { value: "15" } });
    expect(barra).toHaveAttribute("aria-valuetext", "15 %, Baja");
  });

  it("sin vehículos cargados invita a agregar uno", () => {
    useMapStore.getState().setVehicles([]);
    renderPlan();

    expect(screen.getByText("Todavía no cargaste ningún auto")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /agregar un auto/i })).toHaveAttribute(
      "href",
      "/profile?agregar-vehiculo=1"
    );
  });

  // A5/F4 del plan de cambios: un consumo para este viaje nomás.
  it("el consumo para este viaje arranca plegado y cambia la autonomía con esta batería", () => {
    renderPlan();

    expect(screen.queryByLabelText("Consumo para este viaje")).toBeNull();
    // 57,5 kWh al 80 % con el consumo del auto (0,137): 336 km.
    expect(screen.getByText("Unos 336 km de autonomía")).toBeInTheDocument();

    fireEvent.click(boton("Cambiar consumo"));
    fireEvent.change(screen.getByLabelText("Consumo para este viaje"), { target: { value: "23" } });

    expect(useMapStore.getState().consumoViaje).toBe("23");
    // Con 23 kWh/100 km: 57,5 / 0,23 × 0,8 = 200 km.
    expect(screen.getByText("Unos 200 km de autonomía")).toBeInTheDocument();
    expect(
      screen.getByText("Tu auto usa 13,7. Con otro consumo no sumamos el clima.")
    ).toBeInTheDocument();
  });

  it("con un consumo que no sirve no deja calcular, y dice por qué", () => {
    useMapStore.getState().setCargadorEnDestino(true);
    useMapStore.getState().setConsumoViaje("0");
    const calc = { ...CALC, calculate: vi.fn() };
    renderPlan(calc);

    fireEvent.click(boton("Calcular ruta"));

    expect(calc.calculate).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Consumo para este viaje")).toHaveAttribute(
      "aria-invalid",
      "true"
    );
    expect(screen.getByLabelText("Consumo para este viaje")).toHaveFocus();
    expect(screen.getByText("Poné un número entre 1 y 500, por ejemplo 20.")).toBeInTheDocument();
  });

  it("«Usar el del auto» vacía el consumo propio y pliega el campo", () => {
    useMapStore.getState().setConsumoViaje("20");
    renderPlan();

    fireEvent.click(boton("Usar el del auto"));

    expect(useMapStore.getState().consumoViaje).toBe("");
    expect(screen.queryByLabelText("Consumo para este viaje")).toBeNull();
  });

  it("si no pudimos ver la ubicación, lo dice corto y explica cómo activarla al tocar", () => {
    useMapStore.getState().clearOrigin();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <LanguageProvider>
          <MemoryRouter>
            <PlanView
              calc={CALC}
              mapNotice={{ message: "Habilitala desde el candado.", variant: "warn" }}
              loadFailed={[]}
              onRetryLoad={() => {}}
            />
          </MemoryRouter>
        </LanguageProvider>
      </QueryClientProvider>
    );

    expect(screen.queryByText("Habilitala desde el candado.")).toBeNull();
    fireEvent.click(boton("Cómo activarla"));
    expect(screen.getByText("Habilitala desde el candado.")).toBeInTheDocument();
  });
});

describe("PlanView — ida y vuelta", () => {
  beforeEach(() => {
    localStorage.clear();
    listoMenosLaPregunta();
    useMapStore.getState().setCargadorEnDestino(true);
  });

  it("es un interruptor que arranca apagado; prendido, explica con qué batería sale la vuelta", () => {
    renderPlan();
    const vuelta = screen.getByRole("switch", { name: /Ida y vuelta/ });
    expect(vuelta).toHaveAttribute("aria-checked", "false");
    expect(screen.queryByText(/Calculamos también la vuelta/)).toBeNull();

    fireEvent.click(vuelta);

    expect(useMapStore.getState().idaYVuelta).toBe(true);
    expect(vuelta).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText(/saliendo con la batería con la que llegues/)).toBeInTheDocument();
  });
});

describe("PlanView — paradas intermedias", () => {
  beforeEach(() => {
    localStorage.clear();
    listoMenosLaPregunta();
    useMapStore.getState().setCargadorEnDestino(true);
  });

  const agregar = () => fireEvent.click(screen.getByRole("button", { name: "Agregar parada" }));

  it("ofrece agregar una parada recién con origen y destino", () => {
    useMapStore.getState().clearDestination();
    renderPlan();

    expect(screen.queryByRole("button", { name: "Agregar parada" })).toBeNull();
  });

  it("agregar una parada muestra su campo numerado, y la «x» la saca", () => {
    renderPlan();

    agregar();

    expect(screen.getByRole("combobox", { name: "Parada 1" })).toBeInTheDocument();
    expect(useMapStore.getState().paradas).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Quitar la parada 1" }));

    expect(screen.queryByRole("combobox", { name: "Parada 1" })).toBeNull();
    expect(useMapStore.getState().paradas).toHaveLength(0);
  });

  it("una parada elegida se ve con su nombre en el campo", () => {
    renderPlan();
    agregar();
    const { key } = useMapStore.getState().paradas[0]!;

    act(() => useMapStore.getState().setParada(key, { name: "Durazno", lat: -33.38, lon: -56.52 }));

    expect(screen.getByRole("combobox", { name: "Parada 1" })).toHaveValue("Durazno");
  });

  it("mientras haya una parada sin elegir, el paso siguiente lo dice", () => {
    renderPlan();

    agregar();

    expect(screen.getByText("Elegí las paradas que agregaste, o quitalas.")).toBeInTheDocument();
  });

  it("en el máximo apaga «Agregar» y lo explica", () => {
    renderPlan();

    for (let i = 0; i < 4; i++) agregar2();

    expect(screen.getByRole("button", { name: "Agregar parada" })).toBeDisabled();
    expect(screen.getByText("Ya usaste las 4 paradas que entran en un viaje.")).toBeInTheDocument();

    function agregar2() {
      const b = screen.getByRole("button", { name: "Agregar parada" });
      if (!(b as HTMLButtonElement).disabled) fireEvent.click(b);
    }
  });

  it("con ida y vuelta entran 2 paradas", () => {
    renderPlan();
    useMapStore.getState().setIdaYVuelta(true);

    agregar();
    agregar();

    expect(screen.getByRole("button", { name: "Agregar parada" })).toBeDisabled();
    expect(screen.getByText("Con ida y vuelta entran hasta 2 paradas.")).toBeInTheDocument();
  });

  it("con más de 2 paradas, «Ida y vuelta» queda apagado y dice por qué", () => {
    renderPlan();

    agregar();
    agregar();
    agregar();

    expect(screen.getByRole("switch", { name: /Ida y vuelta/ })).toBeDisabled();
    expect(screen.getByText(/no se puede calcular la vuelta/)).toBeInTheDocument();
  });
});
