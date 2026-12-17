import type { EstadoEstacion, EstadoPico } from "../api/graph";

/** Cuántos se ven con la ficha cerrada. CargaYa usa 4 y en el panel entran 2 filas de 2. */
export const PICOS_CERRADO = 4;

// Lo que sirve al llegar va primero; dentro de cada estado, el orden del cargador.
const ORDEN: Record<EstadoEstacion, number> = { disponible: 0, ocupado: 1, fuera_de_servicio: 2, desconocido: 3 };

export function ordenarPicos(picos: EstadoPico[]): EstadoPico[] {
  return [...picos].sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado] || a.n - b.n);
}
