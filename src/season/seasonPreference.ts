import { NAVIDAD, SEASON_OFF_KEY } from "./season";

/**
 * Prende o apaga la edición Navidad para esta persona.
 *
 * La preferencia se guarda como "apagada esta edición": sin la marca, durante
 * la ventana está prendida (es el default), y el script de index.html la lee
 * antes del primer paint para que no haya parpadeo al recargar.
 *
 * No toca el tema: Navidad son adornos, no una paleta.
 */
export function setSeasonOn(on: boolean): void {
  try {
    if (on) window.localStorage.removeItem(SEASON_OFF_KEY);
    else window.localStorage.setItem(SEASON_OFF_KEY, NAVIDAD.edition);
  } catch {
    // Sin localStorage vale igual para esta visita; solo no se recuerda.
  }
  const root = document.documentElement;
  if (on) root.setAttribute("data-season", "navidad");
  else root.removeAttribute("data-season");
}
