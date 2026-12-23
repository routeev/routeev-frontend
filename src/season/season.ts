import { useSyncExternalStore } from "react";

// La temporada vive en un atributo de <html> (data-season), igual que el tema
// (data-theme): los adornos solo necesitan saber si mostrarse. Lo pone el
// script inline de index.html antes del primer paint, con estas MISMAS fechas
// -- si cambian acá, cambian allá (lo chequea src/test/indexHtml.test.ts).
//
// Durante la ventana está siempre puesta: no hay interruptor. A diferencia de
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
} as const;

/** Prendida AHORA: el atributo que puso el script de index.html. */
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
