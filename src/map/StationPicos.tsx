import { useState } from "react";
import type { EstadoDeEstacion, EstadoEstacion } from "../api/graph";
import { useTranslation } from "../i18n/LanguageProvider";
import { timeAgo } from "../shared/timeAgo";
import { corriente } from "./conectores";
import { ConnectorIcon } from "./connectorIcons";
import { PICOS_CERRADO, ordenarPicos, porConector } from "./picos";
import styles from "./StationPicos.module.css";

/**
 * Estado por pico de UNA estación, cuando la fuente lo da por conector.
 *
 * Mismas reglas que StationStatusChip: sin picos no se dibuja nada (ni la
 * caja vacía), y siempre con procedencia y antigüedad. La procedencia ya la
 * dice el chip de arriba («según EVE Manager, hace 1 min»), así que acá se
 * repite SOLO cuando el chip no se dibuja (estado general desconocido). El
 * "desde" de cada pico es una cota inferior (ver EstadoPico.desde), así que
 * dice "hace al menos".
 *
 * Una sola lectura arriba («5 de 8 libres», que es el título, y una barra con
 * un tramo por pico), los libres por tipo de conector cuando hay más de uno, y la lista.
 * Cada pico lleva el frente de su conector y si es AC o DC (ver conectores.ts).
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
  const libres = picos.filter((p) => p.estado === "disponible").length;
  const conectores = porConector(picos);
  // El chip de estado no se dibuja con «desconocido»: entonces la procedencia va acá.
  const sinChip = !estado || estado.estado === "desconocido";
  const cuando = actualizado
    ? timeAgo(actualizado, {
        haceMin: sc.hace,
        haceHoras: (h) => sc.hace(h * 60),
        reciente: sc.reciente,
      })
    : sc.reciente;

  return (
    <section className={styles.picos} aria-labelledby="picos-titulo">
      <h3 id="picos-titulo" className={styles.title}>
        {sp.libresDe(libres, picos.length)}
      </h3>

      {/* Un tramo por pico, en el mismo orden que la lista. Repite lo que ya
          dice el texto de arriba, así que no se lee en voz alta. */}
      <div className={styles.barra} aria-hidden="true">
        {ordenados.map((p) => (
          <span key={p.n} className={`${styles.tramo} ${claseDe(p.estado)}`} />
        ))}
      </div>

      {conectores.length > 1 && (
        <ul className={styles.conectores}>
          {conectores.map((c) => (
            <li key={c.tipo} className={styles.conector}>
              <ConnectorIcon tipo={c.tipo} size={22} />
              <span className={styles.conectorTipo}>{c.tipo}</span>
              <span>{sp.libresDe(c.libres, c.total)}</span>
            </li>
          ))}
        </ul>
      )}

      <div className={styles.lista}>
        <ul className={styles.filas}>
          {visibles.map((p) => (
            <li key={p.n} className={styles.fila}>
              {/* El hueco se reserva aunque no haya dibujo, para que los textos queden alineados. */}
              <span className={styles.icono}>
                <ConnectorIcon tipo={p.tipo} size={26} />
              </span>
              <span className={styles.cual}>
                <span className={styles.n}>{p.tipo || "—"}</span>
                <span className={styles.tipo}>
                  {[
                    sp.pico(p.n),
                    corriente(p.tipo, p.potencia_kw),
                    p.potencia_kw != null ? `${p.potencia_kw} kW` : null,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </span>
              <span className={styles.estado}>
                <span className={`${styles.estadoTexto} ${claseDe(p.estado)}`}>
                  <span className={`${styles.glifo} ${claseDe(p.estado)}`} aria-hidden="true" />
                  {sp.estado[p.estado]}
                </span>
                {p.desde && <span className={styles.desde}>{timeAgo(p.desde, sp)}</span>}
              </span>
            </li>
          ))}
        </ul>

        {picos.length > PICOS_CERRADO && (
          <button
            type="button"
            className={styles.more}
            aria-expanded={abierto}
            onClick={() => setAbierto((a) => !a)}
          >
            {abierto ? sp.verMenos : sp.verTodos(picos.length)}
          </button>
        )}
      </div>

      <p className={styles.nota}>
        {sinChip && fuente ? `${sp.fuente(fuente, cuando)} ` : null}
        {sp.nota}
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
