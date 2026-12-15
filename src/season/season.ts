import { useSyncExternalStore } from "react";

// La temporada vive en un atributo de <html> (data-season), igual que el tema
// (data-theme): los adornos solo necesitan saber si mostrarse. Lo pone el
// script inline de index.html antes del primer paint, con estas MISMAS fechas
// y esta MISMA clave -- si cambian acá, cambian allá (lo chequea
// src/test/indexHtml.test.ts).
//
// Durante la ventana arranca prendida y cualquiera la puede apagar y volver a
// prender con el interruptor del header (SeasonSwitch). A diferencia de
// Halloween, Navidad NO es un disfraz de paleta: no fuerza el oscuro ni
// cambia un solo token. Son adornos (guirnalda, pino, regalo, gorro) que se
// pintan con los colores de siempre, en claro y en oscuro.
//
// El 27/12 a las 00:00 se apaga sola, sin publicar nada. Después de esa fecha
// se puede borrar src/season/ y las líneas de index.html (como se hizo con
// Halloween en el PR #91).

export type Season = "navidad";

export const NAVIDAD = {
  // Hora de Montevideo (UTC-3 todo el año). El fin es exclusivo: el 27/12 a
  // las 00:00 ya no está.
  start: Date.parse("2026-12-15T00:00:00-03:00"),
  end: Date.parse("2026-12-27T00:00:00-03:00"),
  // Con el año: apagarla este año no la apaga para el próximo.
  edition: "navidad-2026",
} as const;

// Mismo prefijo routeev_ que el resto de las claves de localStorage, y la
// misma clave que usó Halloween: guarda la EDICIÓN apagada, así que un
// "halloween-2026" viejo no apaga Navidad.
export const SEASON_OFF_KEY = "routeev_season_off";

export function isSeasonWindow(now: number = Date.now()): boolean {
  return now >= NAVIDAD.start && now < NAVIDAD.end;
}

/** Prendida AHORA: el atributo que puso el script de index.html (o el interruptor). */
export function readSeason(): Season | null {
  return document.documentElement.getAttribute("data-season") === "navidad" ? "navidad" : null;
}

// Sin store propio: el DOM ya es el estado.
function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-season"],
  });
  return () => observer.disconnect();
}

/** La temporada prendida, para lo que se dibuja solo con ella (adornos, estados vacíos). */
export function useSeason(): Season | null {
  return useSyncExternalStore(subscribe, readSeason, () => null);
}

/**
 * Para el interruptor: si hay una temporada en curso (`available`, para que
 * después del 27/12 no quede ningún control suelto) y si está prendida (`on`).
 */
export function useSeasonSwitch(): { available: boolean; on: boolean } {
  const on = useSeason() !== null;
  return { available: isSeasonWindow(), on };
}
