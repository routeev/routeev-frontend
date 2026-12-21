import type { ReactNode } from "react";
import { formaConector, type FormaConector } from "./conectores";

/**
 * Frente de cada conector, en el trazo de panelIcons.tsx (1.6, 24 px de
 * grilla). Es el enchufe visto de frente, simplificado para que se lea a
 * 16-20 px: los pines grandes son puntos llenos y se dejan solo los que
 * distinguen un tipo de otro. Diseño: Figma, página «Exploración ·
 * estaciones», componentes Conector/*.
 *
 * Siempre va al lado del nombre escrito («CCS2»): el dibujo ayuda a
 * reconocerlo en el poste, no reemplaza el texto. Por eso es aria-hidden.
 */

const PATHS: Record<FormaConector, ReactNode> = {
  ccs2: (
    <>
      <path d="M8.4 3H15.6A6.5 6.5 0 1 1 8.4 3Z" />
      <rect x="5" y="16" width="14" height="6" rx="3" />
      <g fill="currentColor" stroke="none">
        <circle cx="10" cy="7.4" r="1.25" />
        <circle cx="14" cy="7.4" r="1.25" />
        <circle cx="9" cy="19" r="1.5" />
        <circle cx="15" cy="19" r="1.5" />
      </g>
    </>
  ),
  tipo2: (
    <>
      <path d="M5.78 6.5H18.22A9 9 0 1 1 5.78 6.5Z" />
      <g fill="currentColor" stroke="none">
        <circle cx="9.9" cy="9.6" r="1.05" />
        <circle cx="14.1" cy="9.6" r="1.05" />
        <circle cx="7.7" cy="14" r="1.5" />
        <circle cx="12" cy="14" r="1.5" />
        <circle cx="16.3" cy="14" r="1.5" />
      </g>
    </>
  ),
  gbt: (
    <>
      <circle cx="12" cy="13" r="9" />
      <path d="M9.8 4.1V2.2H14.2V4.1" />
      <g fill="currentColor" stroke="none">
        <circle cx="7.6" cy="13" r="1.9" />
        <circle cx="16.4" cy="13" r="1.9" />
        <circle cx="12" cy="13" r="1.1" />
      </g>
    </>
  ),
  chademo: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <circle cx="12" cy="12" r="5.6" />
      <g fill="currentColor" stroke="none">
        <circle cx="9.6" cy="12" r="1.5" />
        <circle cx="14.4" cy="12" r="1.5" />
      </g>
    </>
  ),
};

/** El ícono del tipo, o null si no tenemos dibujo para ese tipo. */
export function ConnectorIcon({ tipo, size = 20 }: { tipo: string | null | undefined; size?: number }) {
  const forma = formaConector(tipo);
  if (!forma) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      data-conector={forma}
    >
      {PATHS[forma]}
    </svg>
  );
}
