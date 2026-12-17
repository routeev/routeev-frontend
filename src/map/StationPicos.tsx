import { useState } from "react";
import type { EstadoDeEstacion, EstadoEstacion } from "../api/graph";
import { useTranslation } from "../i18n/LanguageProvider";
import { timeAgo } from "../shared/timeAgo";
import { PICOS_CERRADO, ordenarPicos } from "./picos";
import styles from "./StationPicos.module.css";

/**
 * Estado por pico de UNA estación, cuando la fuente lo da por conector.
 *
 * Mismas reglas que StationStatusChip: sin picos no se dibuja nada (ni la
 * caja vacía), y siempre con procedencia y antigüedad. El "desde" de cada
 * pico es una cota inferior (ver EstadoPico.desde), así que dice "hace al
 * menos".
 */
export function StationPicos({
  estado,
  actualizado,
  fuente,
}: {
  estado: EstadoDeEstacion | null;
  actualizado: string | null;
  fuente: string;
}) {
  const { t } = useTranslation();
  const sp = t.map.stationPicos;
  const sc = t.map.stationStatus;
  const [abierto, setAbierto] = useState(false);

  const picos = estado?.picos ?? [];
  if (picos.length === 0) return null;

  const ordenados = ordenarPicos(picos);
  const visibles = abierto ? ordenados : ordenados.slice(0, PICOS_CERRADO);
  const resumen = estado?.resumen;
  // La antigüedad de la LECTURA, con las mismas palabras que el chip de estado.
  const cuando = actualizado
    ? timeAgo(actualizado, { haceMin: sc.hace, haceHoras: (h) => sc.hace(h * 60), reciente: sc.reciente })
    : sc.reciente;

  const chips: { clave: keyof NonNullable<typeof resumen>; clase: string }[] = [
    { clave: "disponibles", clase: styles.disponible },
    { clave: "ocupados", clase: styles.ocupado },
    { clave: "fuera_de_servicio", clase: styles.fueraDeServicio },
    { clave: "sin_lectura", clase: styles.desconocido },
  ];

  return (
    <section className={styles.box} aria-labelledby="picos-titulo">
      <p className={styles.eyebrow}>{sp.eyebrow}</p>
      <h3 id="picos-titulo" className={styles.title}>
        {sp.titulo}
      </h3>

      {resumen && (
        <div className={styles.resumen}>
          {chips
            .filter((c) => resumen[c.clave] > 0)
            .map((c) => (
              <span key={c.clave} className={`${styles.resumenChip} ${c.clase}`}>
                {sp.resumen[c.clave](resumen[c.clave])}
              </span>
            ))}
        </div>
      )}

      <ul className={styles.grid}>
        {visibles.map((p) => (
          <li key={p.n} className={styles.pico}>
            <span className={styles.n}>{sp.pico(p.n)}</span>
            <span className={styles.conector}>
              {p.tipo}
              {p.potencia_kw != null && ` · ${p.potencia_kw} kW`}
            </span>
            <span className={`${styles.estado} ${claseDe(p.estado)}`}>
              <span className={styles.dot} aria-hidden="true" />
              <span>
                {sp.estado[p.estado]}
                {p.desde && <span className={styles.desde}>{timeAgo(p.desde, sp)}</span>}
              </span>
            </span>
          </li>
        ))}
      </ul>

      {picos.length > PICOS_CERRADO && (
        <button type="button" className={styles.more} aria-expanded={abierto} onClick={() => setAbierto((a) => !a)}>
          {abierto ? sp.verMenos : sp.verTodos(picos.length)}
        </button>
      )}

      <p className={styles.fuente}>
        {fuente ? sp.fuente(fuente, cuando) : null} {sp.nota}
      </p>
    </section>
  );
}

function claseDe(estado: EstadoEstacion): string {
  return {
    disponible: styles.disponible,
    ocupado: styles.ocupado,
    fuera_de_servicio: styles.fueraDeServicio,
    desconocido: styles.desconocido,
  }[estado];
}
