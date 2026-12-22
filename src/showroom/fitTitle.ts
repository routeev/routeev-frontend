import type { CSSProperties } from "react";

/**
 * Los títulos de marca y modelo son enormes y salen del catálogo ("BYD",
 * "Renault Kangoo Grand E-Tech Electric"). Esto le pasa al CSS cuántas letras
 * tienen que entrar en un renglón: la palabra más larga, o la mitad del nombre
 * si es muy largo, para que no pase de unos tres renglones.
 */
export function fitTitle(title: string): CSSProperties {
  const longest = Math.max(...title.split(/[\s-]+/).map((word) => word.length + 1));
  return { "--title-chars": Math.max(longest, Math.ceil(title.length / 2.2)) } as CSSProperties;
}
