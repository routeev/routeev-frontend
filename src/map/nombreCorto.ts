import type { RoutePoint } from "./routePoint";

/** Más largo que esto no entra en «¿Tenés dónde cargar en …?» sin partirse mal. */
const MAX = 28;

/**
 * El nombre de un punto, corto, para meterlo en una frase: «Rivera» y no
 * «Departamento de Rivera» ni «Rivera (ciudad)». Devuelve null cuando no hay un
 * nombre que sirva (un punto marcado a mano, coordenadas o una dirección muy
 * larga): ahí la frase dice «el destino».
 */
export function nombreCorto(
  punto: Pick<RoutePoint, "name" | "provisional"> | null | undefined
): string | null {
  if (!punto || punto.provisional) return null;
  const corto = punto.name
    .split(",")[0]!
    .replace(/^Departamento de /, "")
    .replace(/ department$/, "")
    .replace(/ \((ciudad|city)\)$/, "")
    .trim();
  if (!corto || corto.length > MAX || /^-?\d/.test(corto)) return null;
  return corto;
}
