import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { RouterProvider, createMemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as auth from "../api/auth";
import * as route from "../api/route";
import * as user from "../api/user";
import * as vehicles from "../api/vehicles";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { ProfilePage } from "./ProfilePage";

vi.mock("../api/vehicles", () => ({
  listVehicles: vi.fn(),
  listEvModels: vi.fn(),
  createVehicle: vi.fn(),
  updateVehicle: vi.fn(),
  deleteVehicle: vi.fn(),
  uploadVehiclePhoto: vi.fn(),
  deleteVehiclePhoto: vi.fn(),
  lookupVehicleAiPhoto: vi.fn(),
  vehiclePhotoUrl: vi.fn(),
}));

vi.mock("../api/route", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../api/route")>()),
  getHistory: vi.fn(),
  getConsumption: vi.fn(),
  getMonthlyStats: vi.fn(),
  getVehicleStats: vi.fn(),
}));

vi.mock("../api/auth", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../api/auth")>()),
  logoutAll: vi.fn(),
}));

vi.mock("../api/user", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../api/user")>()),
  getMe: vi.fn(),
  updateMyDisplayName: vi.fn(),
  requestMyEmailChange: vi.fn(),
  confirmMyEmailChange: vi.fn(),
  changeMyPassword: vi.fn(),
  deleteMyAccount: vi.fn(),
}));

const ME = { username: "marcela", display_name: "Marcela Pérez", email: "marcela@gmail.com" };
const DOLPHIN = {
  id: 1,
  name: "BYD Dolphin",
  battery_capacity_kwh: 44.9,
  consumption_kwh_per_km: 0.169,
  charging_power_kw: 60,
  has_photo: false,
  foto_modelo_url: "https://example.com/dolphin.jpg",
  foto_modelo_credito: { autor: "User 3204", licencia: "CC BY-SA 4.0" },
};
const HOME_CAR = {
  id: 3,
  name: "El auto de casa",
  battery_capacity_kwh: 50,
  consumption_kwh_per_km: 0.17,
  charging_power_kw: 50,
  has_photo: false,
};
const now = new Date();
const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

function renderProfile(path = "/profile") {
  const router = createMemoryRouter(
    [
      { path: "/profile", element: <ProfilePage /> },
      { path: "/", element: <p>Inicio</p> },
    ],
    { initialEntries: [path] }
  );
  render(
    <HelmetProvider>
      <LanguageProvider>
        <QueryClientProvider
          client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
        >
          <RouterProvider router={router} />
        </QueryClientProvider>
      </LanguageProvider>
    </HelmetProvider>
  );
  return router;
}

const type = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("ProfilePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    localStorage.setItem("routeev_token", "tok");
    localStorage.setItem("routeev_username", "marcela");
    vi.mocked(user.getMe).mockResolvedValue(ME as user.Me);
    vi.mocked(vehicles.listVehicles).mockResolvedValue([DOLPHIN, HOME_CAR] as vehicles.Vehicle[]);
    vi.mocked(vehicles.listEvModels).mockResolvedValue([
      {
        marca: "BYD",
        modelo: "Seal",
        bateria_kwh: 61.4,
        consumo_kwh_km: 0.15,
        potencia_carga_kw: 110,
        autonomia_aprox_km: 409,
      },
    ]);
    vi.mocked(route.getHistory).mockResolvedValue([
      {
        id: 1,
        created_at: "2026-09-02T09:10:00Z",
        origin_name: "Salto",
        destination_name: "Artigas",
        vehicle_id: 3,
        distance_km: null,
        energy_kwh: null,
        trip_time_min: null,
        costo_uyu_total: null,
        recharge_count: 0,
      },
      {
        id: 2,
        created_at: "2026-10-12T18:20:00Z",
        origin_name: "Montevideo",
        destination_name: "Rivera",
        vehicle_id: 1,
        start_battery_kwh: 44.9,
        distance_km: 497.3,
        energy_kwh: 84.1,
        trip_time_min: 375,
        costo_uyu_total: 740,
        recharge_count: 1,
      },
    ] as route.HistoryEntry[]);
    vi.mocked(route.getConsumption).mockImplementation(async (periodo) =>
      periodo === "24h"
        ? {
            periodo,
            desde: "2026-10-12T00:00:00Z",
            hasta: "2026-10-13T00:00:00Z",
            totales: {
              viajes: 0,
              km: 0,
              kwh: 0,
              costo_uyu: 0,
              recargas: 0,
              tiempo_min: 0,
              kwh_100km: null,
              costo_uyu_km: null,
            },
            viajes: [],
            mas_viajes: false,
          }
        : {
            periodo,
            desde: null,
            hasta: "2026-10-13T00:00:00Z",
            totales: {
              viajes: 2,
              km: 632.1,
              kwh: 106.9,
              costo_uyu: 916,
              recargas: 1,
              tiempo_min: 500,
              kwh_100km: 16.9,
              costo_uyu_km: 1.449,
            },
            viajes: [
              {
                id: 2,
                created_at: "2026-10-12T18:20:00Z",
                vehicle_id: 1,
                vehicle_name: "BYD Dolphin",
                origin_name: "Montevideo",
                destination_name: "Rivera",
                arrived: true,
                distance_km: 497.3,
                energy_kwh: 84.1,
                costo_uyu_total: 740,
                trip_time_min: 375,
                recharge_count: 1,
                start_battery_kwh: 44.9,
              },
              {
                id: 7,
                created_at: "2025-01-05T10:00:00Z",
                vehicle_id: 1,
                vehicle_name: "BYD Dolphin",
                origin_name: "Colonia",
                destination_name: "Carmelo",
                arrived: true,
                distance_km: 134.8,
                energy_kwh: 22.8,
                costo_uyu_total: 176,
                trip_time_min: 125,
                recharge_count: 0,
                start_battery_kwh: 40,
              },
            ],
            mas_viajes: false,
          }
    );
    vi.mocked(route.getMonthlyStats).mockResolvedValue([
      {
        month: thisMonth,
        trip_count: 2,
        total_distance_km: 632.1,
        total_energy_kwh: 106.9,
        total_cost_uyu: 916,
        total_recharges: 1,
        avg_distance_km: 316,
        avg_cost_uyu: 458,
      },
      {
        month: "2020-09",
        trip_count: 1,
        total_distance_km: 177.6,
        total_energy_kwh: 29.5,
        total_cost_uyu: 231,
        total_recharges: 1,
        avg_distance_km: 177.6,
        avg_cost_uyu: 231,
      },
    ]);
    vi.mocked(route.getVehicleStats).mockResolvedValue([
      {
        vehicle_name: "BYD Dolphin",
        trip_count: 2,
        total_distance_km: 632.1,
        total_energy_kwh: 106.9,
        total_cost_uyu: 916,
        cost_uyu_per_km: 1.449,
        total_recharges: 1,
      },
      {
        vehicle_name: "Nissan Leaf (40 kWh)",
        trip_count: 1,
        total_distance_km: 177.6,
        total_energy_kwh: 29.5,
        total_cost_uyu: 231,
        cost_uyu_per_km: 1.3,
        total_recharges: 1,
      },
    ]);
  });

  it("autos primero, con la autonomía como cifra grande y el crédito de la foto del catálogo", async () => {
    renderProfile();
    expect(
      await screen.findByRole("heading", { level: 1, name: "Marcela Pérez" })
    ).toBeInTheDocument();
    const cars = screen.getByRole("region", { name: "Mis autos" });
    expect(await within(cars).findByText("BYD Dolphin")).toBeInTheDocument();
    // 44,9 kWh ÷ 0,169 kWh/km.
    expect(within(cars).getByText("266")).toBeInTheDocument();
    expect(
      within(cars).getByText("Foto de referencia: User 3204, CC BY-SA 4.0")
    ).toBeInTheDocument();
  });

  it("las pestañas muestran una sección por vez y viven en el ancla", async () => {
    const router = renderProfile();
    const tabs = await screen.findByRole("navigation", { name: "Secciones del perfil" });
    expect(within(tabs).getByRole("link", { name: "Mis autos" })).toHaveAttribute(
      "aria-current",
      "page"
    );

    fireEvent.click(within(tabs).getByRole("link", { name: "Mi cuenta" }));
    expect(router.state.location.hash).toBe("#cuenta");
    expect(screen.getByRole("region", { name: "Mi cuenta" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Eliminar cuenta" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Mis autos" })).toBeNull();
  });

  it("agregar abre el alta desde el botón de arriba, y cerrarla devuelve el foco", async () => {
    renderProfile();
    await screen.findByText("BYD Dolphin");
    const add = screen.getAllByRole("button", { name: "Agregar un auto" })[0]!;
    add.focus();
    fireEvent.click(add);
    expect(screen.getByRole("dialog", { name: "Agregar un auto" })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(add).toHaveFocus();
  });

  it("eliminar un auto pide confirmación propia, con el foco en Cancelar", async () => {
    vi.mocked(vehicles.deleteVehicle).mockResolvedValue(undefined);
    renderProfile();
    fireEvent.click(await screen.findByRole("button", { name: "Más opciones para BYD Dolphin" }));
    const menu = screen.getByRole("menu");
    expect(within(menu).getAllByRole("menuitem")[0]).toHaveFocus();
    fireEvent.click(within(menu).getByRole("menuitem", { name: "Eliminar auto" }));

    const dialog = screen.getByRole("alertdialog", { name: "¿Eliminar BYD Dolphin?" });
    expect(within(dialog).getByRole("button", { name: "Cancelar" })).toHaveFocus();
    fireEvent.click(within(dialog).getByRole("button", { name: "Eliminar auto" }));
    await waitFor(() => expect(vehicles.deleteVehicle).toHaveBeenCalled());
    expect(vi.mocked(vehicles.deleteVehicle).mock.calls[0]![0]).toBe(1);
  });

  it("editar un auto: el mismo formulario, con sus datos, y guarda con PUT", async () => {
    vi.mocked(vehicles.updateVehicle).mockResolvedValue({
      ...DOLPHIN,
      consumption_kwh_per_km: 0.155,
    } as vehicles.Vehicle);
    renderProfile();
    fireEvent.click(await screen.findByRole("button", { name: "Más opciones para BYD Dolphin" }));
    fireEvent.click(within(screen.getByRole("menu")).getByRole("menuitem", { name: "Editar" }));

    const dialog = screen.getByRole("dialog", { name: "Editar BYD Dolphin" });
    // Directo al formulario: sin el paso de elegir de dónde salen los datos.
    expect(within(dialog).queryByRole("combobox")).not.toBeInTheDocument();
    expect(within(dialog).getByLabelText("Nombre")).toHaveFocus();
    expect(within(dialog).getByLabelText("Nombre")).toHaveValue("BYD Dolphin");
    expect(within(dialog).getByLabelText("Batería")).toHaveValue("44,9");
    expect(within(dialog).getByLabelText("Consumo")).toHaveValue("16,9");
    expect(within(dialog).getByLabelText("Carga máxima")).toHaveValue("60");
    expect(within(dialog).getByText(/Los viajes que ya hiciste no cambian/)).toBeInTheDocument();

    type("Consumo", "15,5");
    fireEvent.click(within(dialog).getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() =>
      expect(vehicles.updateVehicle).toHaveBeenCalledWith(1, {
        name: "BYD Dolphin",
        battery_capacity_kwh: 44.9,
        consumption_kwh_per_km: 0.155,
        charging_power_kw: 60,
      })
    );
    expect(vehicles.createVehicle).not.toHaveBeenCalled();
  });

  it("editar: avisa si el nombre es de otro auto, pero deja conservar el propio", async () => {
    vi.mocked(vehicles.updateVehicle).mockResolvedValue(DOLPHIN as vehicles.Vehicle);
    renderProfile();
    fireEvent.click(await screen.findByRole("button", { name: "Más opciones para BYD Dolphin" }));
    fireEvent.click(within(screen.getByRole("menu")).getByRole("menuitem", { name: "Editar" }));
    const dialog = screen.getByRole("dialog", { name: "Editar BYD Dolphin" });

    type("Nombre", "el auto de casa");
    fireEvent.click(within(dialog).getByRole("button", { name: "Guardar cambios" }));
    expect(within(dialog).getByLabelText("Nombre")).toHaveAccessibleDescription(
      /Ya tenés un auto con ese nombre/
    );
    expect(vehicles.updateVehicle).not.toHaveBeenCalled();

    type("Nombre", "byd dolphin");
    fireEvent.click(within(dialog).getByRole("button", { name: "Guardar cambios" }));
    await waitFor(() => expect(vehicles.updateVehicle).toHaveBeenCalled());
    expect(vi.mocked(vehicles.updateVehicle).mock.calls[0]![1].name).toBe("byd dolphin");
  });

  it("editar no redondea los datos: guardar sin tocar nada manda los mismos números", async () => {
    const preciso = { ...HOME_CAR, battery_capacity_kwh: 45.12, consumption_kwh_per_km: 0.1455 };
    vi.mocked(vehicles.listVehicles).mockResolvedValue([preciso] as vehicles.Vehicle[]);
    vi.mocked(vehicles.updateVehicle).mockResolvedValue(preciso as vehicles.Vehicle);
    renderProfile();
    fireEvent.click(
      await screen.findByRole("button", { name: "Más opciones para El auto de casa" })
    );
    fireEvent.click(within(screen.getByRole("menu")).getByRole("menuitem", { name: "Editar" }));
    const dialog = screen.getByRole("dialog", { name: "Editar El auto de casa" });

    expect(within(dialog).getByLabelText("Batería")).toHaveValue("45,12");
    expect(within(dialog).getByLabelText("Consumo")).toHaveValue("14,55");
    fireEvent.click(within(dialog).getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() =>
      expect(vehicles.updateVehicle).toHaveBeenCalledWith(3, {
        name: "El auto de casa",
        battery_capacity_kwh: 45.12,
        consumption_kwh_per_km: 0.1455,
        charging_power_kw: 50,
      })
    );
  });

  describe("el conector a la vista", () => {
    const AVISO = /^¿Tu auto carga con GB\/T\?/;
    beforeEach(() => window.localStorage.removeItem("routeev_conector_notice_ack"));

    it("cada auto dice su conector: CCS2 si la API no lo manda", async () => {
      vi.mocked(vehicles.listVehicles).mockResolvedValue([
        { ...DOLPHIN, conector: "gbt" } as vehicles.Vehicle,
        HOME_CAR as vehicles.Vehicle,
      ]);
      renderProfile();
      expect(await screen.findByText("GB/T, sin adaptador")).toBeInTheDocument();
      expect(screen.getAllByText("CCS2")).toHaveLength(1);
    });

    it("con todos los autos en CCS2 avisa una vez que se puede marcar GB/T, y cerrarlo queda guardado", async () => {
      renderProfile();
      expect(await screen.findByText(AVISO)).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "Entendido" }));
      expect(screen.queryByText(AVISO)).toBeNull();
      expect(window.localStorage.getItem("routeev_conector_notice_ack")).toBe("1");

      // Al volver a entrar no aparece de nuevo.
      cleanup();
      renderProfile();
      await screen.findAllByText("CCS2");
      expect(screen.queryByText(AVISO)).toBeNull();
    });

    it("si ya hay un GB/T marcado no avisa: ya sabe que la opción existe", async () => {
      vi.mocked(vehicles.listVehicles).mockResolvedValue([
        { ...DOLPHIN, conector: "gbt_con_adaptador" } as vehicles.Vehicle,
      ]);
      renderProfile();
      await screen.findByText("GB/T, con adaptador a CCS2");
      expect(screen.queryByText(AVISO)).toBeNull();
    });

    it("sin autos no hay a quién avisarle", async () => {
      vi.mocked(vehicles.listVehicles).mockResolvedValue([]);
      renderProfile();
      await screen.findByText("Todavía no cargaste ningún auto");
      expect(screen.queryByText(AVISO)).toBeNull();
    });
  });

  it("el conector del auto: CCS2 si no se dice, y solo se manda cuando cambia", async () => {
    vi.mocked(vehicles.updateVehicle).mockResolvedValue(DOLPHIN as vehicles.Vehicle);
    renderProfile();
    fireEvent.click(await screen.findByRole("button", { name: "Más opciones para BYD Dolphin" }));
    fireEvent.click(within(screen.getByRole("menu")).getByRole("menuitem", { name: "Editar" }));
    const dialog = screen.getByRole("dialog", { name: "Editar BYD Dolphin" });

    // Un auto de una API anterior al campo es CCS2.
    const grupo = within(dialog).getByRole("group", { name: "Conector de carga rápida" });
    expect(within(grupo).getAllByRole("radio")).toHaveLength(3);
    expect(within(grupo).getByRole("radio", { name: /^CCS2/ })).toBeChecked();

    fireEvent.click(within(grupo).getByRole("radio", { name: /GB\/T, sin adaptador/ }));
    expect(within(grupo).getByRole("radio", { name: /GB\/T, sin adaptador/ })).toBeChecked();
    fireEvent.click(within(dialog).getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() =>
      expect(vehicles.updateVehicle).toHaveBeenCalledWith(1, {
        name: "BYD Dolphin",
        battery_capacity_kwh: 44.9,
        consumption_kwh_per_km: 0.169,
        charging_power_kw: 60,
        conector: "gbt",
      })
    );
  });

  it("editar un auto que ya es GB/T lo muestra elegido y no lo manda si no lo tocás", async () => {
    vi.mocked(vehicles.listVehicles).mockResolvedValue([
      { ...DOLPHIN, conector: "gbt_con_adaptador" } as vehicles.Vehicle,
      HOME_CAR as vehicles.Vehicle,
    ]);
    vi.mocked(vehicles.updateVehicle).mockResolvedValue(DOLPHIN as vehicles.Vehicle);
    renderProfile();
    fireEvent.click(await screen.findByRole("button", { name: "Más opciones para BYD Dolphin" }));
    fireEvent.click(within(screen.getByRole("menu")).getByRole("menuitem", { name: "Editar" }));
    const dialog = screen.getByRole("dialog", { name: "Editar BYD Dolphin" });
    expect(
      within(dialog).getByRole("radio", { name: /GB\/T, con adaptador a CCS2/ })
    ).toBeChecked();

    type("Consumo", "15,5");
    fireEvent.click(within(dialog).getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() =>
      expect(vehicles.updateVehicle).toHaveBeenCalledWith(1, {
        name: "BYD Dolphin",
        battery_capacity_kwh: 44.9,
        consumption_kwh_per_km: 0.155,
        charging_power_kw: 60,
      })
    );
  });

  it("agregar un auto GB/T: el conector viaja con el alta", async () => {
    vi.mocked(vehicles.createVehicle).mockResolvedValue({
      ...HOME_CAR,
      id: 9,
      name: "BYD Seal",
    } as vehicles.Vehicle);
    renderProfile("/profile?agregar-vehiculo=1");
    const dialog = await screen.findByRole("dialog", { name: "Agregar un auto" });
    const search = within(dialog).getByRole("combobox", { name: "Buscá el modelo" });
    fireEvent.change(search, { target: { value: "seal" } });
    await within(dialog).findByRole("option", { name: /BYD Seal/ });
    fireEvent.keyDown(search, { key: "ArrowDown" });
    fireEvent.keyDown(search, { key: "Enter" });

    expect(within(dialog).getByRole("radio", { name: /^CCS2/ })).toBeChecked();
    fireEvent.click(within(dialog).getByRole("radio", { name: /GB\/T, con adaptador a CCS2/ }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Agregar a mis autos" }));

    await waitFor(() =>
      expect(vehicles.createVehicle).toHaveBeenCalledWith({
        name: "BYD Seal",
        battery_capacity_kwh: 61.4,
        consumption_kwh_per_km: 0.15,
        charging_power_kw: 110,
        conector: "gbt_con_adaptador",
      })
    );
  });

  describe("el cable Tipo 2", () => {
    async function abrirEdicion() {
      renderProfile();
      fireEvent.click(await screen.findByRole("button", { name: "Más opciones para BYD Dolphin" }));
      fireEvent.click(within(screen.getByRole("menu")).getByRole("menuitem", { name: "Editar" }));
      return screen.getByRole("dialog", { name: "Editar BYD Dolphin" });
    }
    const DATOS = {
      name: "BYD Dolphin",
      battery_capacity_kwh: 44.9,
      consumption_kwh_per_km: 0.169,
      charging_power_kw: 60,
    };

    it("viene tildado (un auto de una API anterior lleva cable) y no se manda si no se toca", async () => {
      vi.mocked(vehicles.updateVehicle).mockResolvedValue(DOLPHIN as vehicles.Vehicle);
      const dialog = await abrirEdicion();
      expect(within(dialog).getByRole("switch", { name: /Llevo un cable Tipo 2/ })).toBeChecked();

      fireEvent.click(within(dialog).getByRole("button", { name: "Guardar cambios" }));
      await waitFor(() => expect(vehicles.updateVehicle).toHaveBeenCalledWith(1, DATOS));
    });

    it("destildarlo manda cable_tipo2: false", async () => {
      vi.mocked(vehicles.updateVehicle).mockResolvedValue(DOLPHIN as vehicles.Vehicle);
      const dialog = await abrirEdicion();
      fireEvent.click(within(dialog).getByRole("switch", { name: /Llevo un cable Tipo 2/ }));
      expect(
        within(dialog).getByRole("switch", { name: /Llevo un cable Tipo 2/ })
      ).not.toBeChecked();

      fireEvent.click(within(dialog).getByRole("button", { name: "Guardar cambios" }));
      await waitFor(() =>
        expect(vehicles.updateVehicle).toHaveBeenCalledWith(1, { ...DATOS, cable_tipo2: false })
      );
    });

    it("un auto guardado sin cable lo muestra destildado, y volver a tildarlo manda true", async () => {
      vi.mocked(vehicles.listVehicles).mockResolvedValue([
        { ...DOLPHIN, cable_tipo2: false } as vehicles.Vehicle,
        HOME_CAR as vehicles.Vehicle,
      ]);
      vi.mocked(vehicles.updateVehicle).mockResolvedValue(DOLPHIN as vehicles.Vehicle);
      const dialog = await abrirEdicion();
      const cable = within(dialog).getByRole("switch", { name: /Llevo un cable Tipo 2/ });
      expect(cable).not.toBeChecked();

      fireEvent.click(cable);
      fireEvent.click(within(dialog).getByRole("button", { name: "Guardar cambios" }));
      await waitFor(() =>
        expect(vehicles.updateVehicle).toHaveBeenCalledWith(1, { ...DATOS, cable_tipo2: true })
      );
    });

    it("un alta sin cable lo manda; el conector no viaja si es el de siempre", async () => {
      vi.mocked(vehicles.createVehicle).mockResolvedValue({
        ...HOME_CAR,
        id: 9,
        name: "BYD Seal",
      } as vehicles.Vehicle);
      renderProfile("/profile?agregar-vehiculo=1");
      const dialog = await screen.findByRole("dialog", { name: "Agregar un auto" });
      const search = within(dialog).getByRole("combobox", { name: "Buscá el modelo" });
      fireEvent.change(search, { target: { value: "seal" } });
      await within(dialog).findByRole("option", { name: /BYD Seal/ });
      fireEvent.keyDown(search, { key: "ArrowDown" });
      fireEvent.keyDown(search, { key: "Enter" });

      fireEvent.click(within(dialog).getByRole("switch", { name: /Llevo un cable Tipo 2/ }));
      fireEvent.click(within(dialog).getByRole("button", { name: "Agregar a mis autos" }));

      await waitFor(() =>
        expect(vehicles.createVehicle).toHaveBeenCalledWith({
          name: "BYD Seal",
          battery_capacity_kwh: 61.4,
          consumption_kwh_per_km: 0.15,
          charging_power_kw: 110,
          cable_tipo2: false,
        })
      );
    });
  });

  it("?agregar-vehiculo=1 abre el alta: catálogo → revisar los datos → agregar", async () => {
    vi.mocked(vehicles.createVehicle).mockResolvedValue({
      ...HOME_CAR,
      id: 9,
      name: "BYD Seal",
    } as vehicles.Vehicle);
    renderProfile("/profile?agregar-vehiculo=1");
    const dialog = await screen.findByRole("dialog", { name: "Agregar un auto" });
    const search = within(dialog).getByRole("combobox", { name: "Buscá el modelo" });
    expect(search).toHaveFocus();

    fireEvent.change(search, { target: { value: "seal" } });
    const option = await within(dialog).findByRole("option", { name: /BYD Seal/ });
    fireEvent.keyDown(search, { key: "ArrowDown" });
    expect(option).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(search, { key: "Enter" });

    expect(within(dialog).getByText("Revisá los datos")).toBeInTheDocument();
    // Con coma, como se escribe acá; y la autonomía estimada en vivo.
    expect(within(dialog).getByLabelText("Batería")).toHaveValue("61,4");
    expect(within(dialog).getByText("409")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Agregar a mis autos" }));

    await waitFor(() =>
      expect(vehicles.createVehicle).toHaveBeenCalledWith({
        name: "BYD Seal",
        battery_capacity_kwh: 61.4,
        consumption_kwh_per_km: 0.15,
        charging_power_kw: 110,
      })
    );
  });

  it("a mano: valida al guardar, avisa el nombre repetido y lleva el foco al primer error", async () => {
    renderProfile("/profile?agregar-vehiculo=1");
    const dialog = await screen.findByRole("dialog", { name: "Agregar un auto" });
    // Que ya estén los autos, para comparar el nombre.
    await screen.findAllByText("El auto de casa");
    fireEvent.click(within(dialog).getByRole("button", { name: /Completar a mano/ }));
    type("Nombre", "el auto de casa");
    type("Consumo", "0");
    fireEvent.click(within(dialog).getByRole("button", { name: "Agregar a mis autos" }));

    const name = within(dialog).getByLabelText("Nombre");
    expect(name).toHaveFocus();
    expect(name).toHaveAccessibleDescription(/Ya tenés un auto con ese nombre/);
    expect(within(dialog).getByLabelText("Batería")).toHaveAttribute("aria-invalid", "true");
    expect(vehicles.createVehicle).not.toHaveBeenCalled();
  });

  it("consumo por período: cifras del mes por defecto, la lista del período y el cambio a 24 h", async () => {
    renderProfile("/profile#viajes");
    const periods = await screen.findByRole("radiogroup", { name: "Tu consumo" });
    expect(within(periods).getByRole("radio", { name: "Mes" })).toHaveAttribute(
      "aria-checked",
      "true"
    );
    expect(route.getConsumption).toHaveBeenCalledWith("30d");
    expect(await screen.findByText("107")).toBeInTheDocument();
    expect(screen.getByText("Gastaste").textContent).toBe("Gastaste $U916");
    expect(
      screen.getByText(/^16,9 kWh cada 100 km y \$U 1,45 por km\. Es un estimado/)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Ver en el mapa el viaje de Montevideo a Rivera" })
    ).toHaveAttribute("href", "/app?viaje=2");
    // Un viaje que no está entre los últimos de /history igual se lista y se abre por id.
    expect(
      screen.getByRole("link", { name: "Ver en el mapa el viaje de Colonia a Carmelo" })
    ).toHaveAttribute("href", "/app?viaje=7");

    // Con las flechas, como cualquier grupo de radios: Mes → Semana → 24 h.
    fireEvent.keyDown(within(periods).getByRole("radio", { name: "Mes" }), { key: "ArrowLeft" });
    expect(within(periods).getByRole("radio", { name: "Semana" })).toHaveFocus();
    fireEvent.click(within(periods).getByRole("radio", { name: "24 h" }));
    expect(
      await screen.findByText("No hiciste viajes en las últimas 24 horas.")
    ).toBeInTheDocument();
    expect(route.getConsumption).toHaveBeenCalledWith("24h");
    expect(screen.queryByRole("link", { name: /Colonia a Carmelo/ })).not.toBeInTheDocument();
  });

  it("por mes y por auto: el costo por km con dos decimales", async () => {
    renderProfile("/profile#viajes");
    expect(await screen.findByText("$U 1,45 por km")).toBeInTheDocument();

    const previous = screen.getByRole("button", { name: /Septiembre 2020/ });
    expect(previous).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(previous);
    expect(screen.getByText("Costo por km")).toBeInTheDocument();
    expect(screen.getByText("$U 1,30")).toBeInTheDocument();
  });

  it("cambiar el correo es en dos pasos y el código llega al correo nuevo", async () => {
    vi.mocked(user.requestMyEmailChange).mockResolvedValue({
      confirmation_required: true,
      new_email: "marcela.perez@gmail.com",
    });
    vi.mocked(user.confirmMyEmailChange).mockResolvedValue({
      ...ME,
      email: "marcela.perez@gmail.com",
    } as user.Me);
    renderProfile("/profile#cuenta");
    fireEvent.click(await screen.findByRole("button", { name: "Cambiar correo" }));
    expect(screen.getByText("Paso 1 de 2")).toBeInTheDocument();
    type("Correo nuevo", "marcela.perez@gmail.com");
    fireEvent.click(screen.getByRole("button", { name: "Enviar código" }));

    expect(await screen.findByText("Paso 2 de 2")).toBeInTheDocument();
    expect(screen.getByText("marcela.perez@gmail.com", { selector: "strong" })).toBeInTheDocument();
    type("Código de 6 dígitos", "48 29 13");
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() => expect(user.confirmMyEmailChange).toHaveBeenCalledWith("482913"));
  });

  it("contraseña: valida que coincidan antes de mandar", async () => {
    renderProfile("/profile#cuenta");
    fireEvent.click(await screen.findByRole("button", { name: "Cambiar contraseña" }));
    type("Contraseña actual", "clave-vieja-1");
    type("Contraseña nueva", "ruta-a-rivera");
    type("Repetí la contraseña nueva", "ruta-a-punta");
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(screen.getByLabelText("Repetí la contraseña nueva")).toHaveAccessibleDescription(
      "Las contraseñas no coinciden."
    );
    expect(user.changeMyPassword).not.toHaveBeenCalled();
  });

  it("eliminar la cuenta pide un segundo paso y después cierra la sesión", async () => {
    vi.mocked(user.deleteMyAccount).mockResolvedValue(undefined);
    const router = renderProfile("/profile#cuenta");
    fireEvent.click(await screen.findByRole("button", { name: "Eliminar mi cuenta" }));
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Sí, eliminar mi cuenta" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/"));
    expect(localStorage.getItem("routeev_token")).toBeNull();
  });

  it("cerrar sesión en todos los dispositivos pide confirmación y después saca de acá también", async () => {
    vi.mocked(auth.logoutAll).mockResolvedValue(undefined);
    const router = renderProfile("/profile#cuenta");
    fireEvent.click(await screen.findByRole("button", { name: "Cerrar en todos" }));
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus();
    expect(auth.logoutAll).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Sí, cerrar en todos" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/"));
    expect(auth.logoutAll).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem("routeev_token")).toBeNull();
  });

  it("si cerrar en todos falla, lo dice y la sesión de acá sigue abierta", async () => {
    vi.mocked(auth.logoutAll).mockRejectedValue(new Error("No se pudo conectar con el servidor."));
    const router = renderProfile("/profile#cuenta");
    fireEvent.click(await screen.findByRole("button", { name: "Cerrar en todos" }));
    fireEvent.click(screen.getByRole("button", { name: "Sí, cerrar en todos" }));
    expect(await screen.findByText("No se pudo conectar con el servidor.")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/profile");
    expect(localStorage.getItem("routeev_token")).toBe("tok");
  });
});
