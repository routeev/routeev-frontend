import { afterEach, describe, expect, it } from "vitest";
import { syncThemeForRoute } from "../theme/theme";
import { isSeasonWindow, NAVIDAD, readSeason, SEASON_OFF_KEY } from "./season";
import { setSeasonOn } from "./seasonPreference";

const root = document.documentElement;

afterEach(() => {
  root.removeAttribute("data-season");
  root.removeAttribute("data-theme");
  window.localStorage.clear();
  window.history.replaceState(null, "", "/");
});

describe("isSeasonWindow", () => {
  it("arranca el 15/12 a las 00:00 de Montevideo y termina antes del 27/12", () => {
    expect(isSeasonWindow(Date.parse("2026-12-14T23:59:59-03:00"))).toBe(false);
    expect(isSeasonWindow(NAVIDAD.start)).toBe(true);
    expect(isSeasonWindow(Date.parse("2026-12-24T23:59:00-03:00"))).toBe(true);
    expect(isSeasonWindow(NAVIDAD.end - 1)).toBe(true);
    expect(isSeasonWindow(NAVIDAD.end)).toBe(false);
    // El 27/12 a las 00:00 de Montevideo son las 03:00 UTC: un servidor o un
    // navegador en UTC no la puede estirar hasta la medianoche UTC.
    expect(isSeasonWindow(Date.parse("2026-12-27T01:00:00Z"))).toBe(true);
    expect(isSeasonWindow(Date.parse("2026-12-27T03:00:00Z"))).toBe(false);
  });
});

describe("readSeason", () => {
  it("sin atributo no hay temporada", () => {
    expect(readSeason()).toBeNull();
  });

  it("con data-season es navidad", () => {
    root.setAttribute("data-season", "navidad");
    expect(readSeason()).toBe("navidad");
  });

  it("un data-season viejo de Halloween no cuenta", () => {
    root.setAttribute("data-season", "halloween");
    expect(readSeason()).toBeNull();
  });
});

describe("setSeasonOn", () => {
  it("apagarla saca el atributo y recuerda la elección", () => {
    root.setAttribute("data-season", "navidad");
    setSeasonOn(false);
    expect(readSeason()).toBeNull();
    expect(window.localStorage.getItem(SEASON_OFF_KEY)).toBe(NAVIDAD.edition);
  });

  it("prenderla pone el atributo y borra la marca", () => {
    window.localStorage.setItem(SEASON_OFF_KEY, NAVIDAD.edition);
    setSeasonOn(true);
    expect(readSeason()).toBe("navidad");
    expect(window.localStorage.getItem(SEASON_OFF_KEY)).toBeNull();
  });

  // Navidad no es un disfraz de paleta: quien eligió claro en /app lo sigue
  // viendo claro, con la temporada prendida o apagada.
  it("no toca el tema claro guardado", () => {
    window.history.replaceState(null, "", "/app");
    window.localStorage.setItem("routeev_theme", "light");
    syncThemeForRoute("/app");
    setSeasonOn(true);
    expect(root.getAttribute("data-theme")).toBe("light");
    setSeasonOn(false);
    expect(root.getAttribute("data-theme")).toBe("light");
  });
});
