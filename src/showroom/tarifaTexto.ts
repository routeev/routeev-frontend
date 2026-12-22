import type { TarifaRecarga } from "../api/showroom";
import type { showroom } from "../i18n/dictionaries/en/showroom";
import type { Format } from "./format";

type TarifaTextoDict = typeof showroom.tarifaTexto;

export interface TextoTarifa {
  /** Cómo se arma el precio, o que el operador no lo publica. */
  precio: string;
  /** Lo que cobran por quedarse enchufado sin cargar. No está sumado en ningún total. */
  ocupacion: string | null;
}

/**
 * La tarifa de cada parada de la simulación. Es una función pura a propósito:
 * el copy mezcla tres formatos distintos ($U/kWh con dos decimales, monto
 * entero de conexión, $U/min de ocupación) y así se puede testear sin montar
 * el componente.
 */
export function textoTarifa(t: TarifaRecarga, tt: TarifaTextoDict, n: Format["n"]): TextoTarifa {
  // Operador sin pliego publicado: el backend manda costo null y acá no se
  // inventa un número -- solo se avisa que el total no lo incluye.
  if (!t.tarifa_conocida) return { precio: tt.noPublicada, ocupacion: null };
  return {
    precio: tt.precio(n(t.tarifa_uyu_kwh ?? 0, 2), n(t.cargo_base_uyu ?? 0)),
    ocupacion:
      t.ocupacion_uyu_min != null && t.ocupacion_tolerancia_min != null
        ? tt.ocupacion(t.ocupacion_tolerancia_min, n(t.ocupacion_uyu_min, 2))
        : null,
  };
}
