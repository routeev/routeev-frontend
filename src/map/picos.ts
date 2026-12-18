import type { EstadoEstacion, EstadoPico } from "../api/graph";

/** Cuántos se ven con la ficha cerrada. CargaYa usa 4 y en el panel entran 2 filas de 2. */
export const PICOS_CERRADO = 4;

// Lo que sirve al llegar va primero; dentro de cada estado, el orden del cargador.
const ORDEN: Record<EstadoEstacion, number> = { disponible: 0, ocupado: 1, fuera_de_servicio: 2, desconocido: 3 };

export function ordenarPicos(picos: EstadoPico[]): EstadoPico[] {
  return [...picos].sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado] || a.n - b.n);
}

/** Libres por tipo de conector; el tipo con más picos primero. */
export function porConector(picos: EstadoPico[]): { tipo: string; libres: number; total: number }[] {
  const m = new Map<string, { tipo: string; libres: number; total: number }>();
  for (const p of picos) {
    const c = m.get(p.tipo) ?? { tipo: p.tipo, libres: 0, total: 0 };
    c.total += 1;
    if (p.estado === "disponible") c.libres += 1;
    m.set(p.tipo, c);
  }
  return [...m.values()].sort((a, b) => b.total - a.total || a.tipo.localeCompare(b.tipo));
}
