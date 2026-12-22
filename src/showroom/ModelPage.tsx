import { useQuery } from "@tanstack/react-query";
import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { showroomModel, type ShowroomMetrics, type ShowroomModel } from "../api/showroom";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconCar, IconRetry } from "../map/panelIcons";
import { cloudinaryResize } from "../shared/cloudinaryResize";
import type { CatalogLine } from "./catalog";
import { fitTitle } from "./fitTitle";
import { useFormat, type Format } from "./format";
import { formatPriceDate } from "./formatPriceDate";
import { TripSimulator } from "./TripSimulator";
import { useModelPhoto } from "./useModelPhoto";
import styles from "./ModelPage.module.css";
import ui from "./ui.module.css";

/** Hasta dónde llega la barra de autonomía; más, si el auto da más. */
const RANGE_SCALE = 500;

interface ModelPageProps {
  line: CatalogLine;
  loggedIn: boolean;
}

/**
 * La ficha de un modelo, /showroom/<marca>/<modelo>. Las cifras del auto
 * salen del catálogo (ya bajado) y se ven al instante; costos y tiempos de
 * carga llegan aparte, con la ficha de la versión elegida.
 */
export function ModelPage({ line, loggedIn }: ModelPageProps) {
  const { t, lang } = useTranslation();
  const tm = t.showroom.model;
  const f = useFormat();
  const [searchParams, setSearchParams] = useSearchParams();
  const model = line.versions.find((v) => v.id === searchParams.get("v")) ?? line.main;
  const name = `${line.brand} ${line.name}`;

  const ficha = useQuery({
    queryKey: ["showroomModel", model.id],
    queryFn: ({ signal }) => showroomModel(model.id, signal),
  });
  const metricas = ficha.data?.metricas;

  function selectVersion(id: string) {
    // replace: cambiar de versión no es un paso para el botón "atrás".
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (id === line.main.id) next.delete("v");
        else next.set("v", id);
        return next;
      },
      { replace: true, preventScrollReset: true }
    );
  }

  const km = model.autonomia_aprox_km;
  const homologada = model.autonomia_homologada_km;
  const scale = Math.max(RANGE_SCALE, line.maxRange);
  const precio = model.precio_uy;

  return (
    <article aria-labelledby="h-model" className={styles.page}>
      <div className={styles.sheet}>
        <header className={styles.names}>
          <h1 id="h-model" className={ui.bigTitle} style={fitTitle(name)}>
            {name}
          </h1>
          {line.aliases.length > 0 && (
            <p>
              {tm.alsoKnown(
                new Intl.ListFormat(lang, { type: "disjunction" }).format(line.aliases)
              )}
            </p>
          )}
        </header>

        <Photo line={line} model={model} name={name} />

        <div>
          {line.versions.length > 1 && (
            <VersionPicker line={line} selected={model} onSelect={selectVersion} f={f} />
          )}

          <p className={styles.range}>
            <strong>{f.n(km)}</strong> <span>{tm.realRange}</span>
          </p>
          <div className={styles.rangeBar} aria-hidden="true">
            <i style={{ transform: `scaleX(${km / scale})` }} />
          </div>
          {homologada && homologada !== km ? (
            <p className={styles.maker}>{tm.maker(f.n(homologada))}</p>
          ) : null}

          <dl className={styles.data}>
            <Datum label={tm.statBattery}>{f.n(model.bateria_kwh, 1)} kWh</Datum>
            <Datum label={tm.statConsumption}>{f.n(model.consumo_kwh_km * 100, 1)} kWh</Datum>
            <Datum label={tm.statCharge}>{f.n(model.potencia_carga_kw)} kW</Datum>
            {!ficha.isError && (
              <>
                <Datum label={tm.cost100}>
                  <Cost value={metricas?.costo_uyu_100km} f={f} />
                </Datum>
                <Datum label={tm.costFull}>
                  <Cost value={metricas?.costo_carga_completa_uyu} f={f} />
                </Datum>
              </>
            )}
            {precio && (
              <>
                <Datum label={tm.listPrice}>USD {f.n(precio.precio_usd)}</Datum>
                {precio.imesi_2027.tramo === "exento" ? (
                  <Datum label={tm.imesiEstimated(0)}>{tm.imesiExempt}</Datum>
                ) : (
                  <Datum label={tm.imesiEstimated(precio.imesi_2027.porcentaje_2027)}>
                    USD {f.n((precio.precio_usd * precio.imesi_2027.porcentaje_2027) / 100)}
                  </Datum>
                )}
              </>
            )}
          </dl>
          {ficha.isError ? (
            <p role="alert" className={styles.metricsError}>
              {tm.metricsError}
              <button type="button" onClick={() => void ficha.refetch()}>
                <IconRetry size={16} />
                {tm.retry}
              </button>
            </p>
          ) : (
            !metricas && (
              <p className="sr-only" role="status">
                {tm.metricsLoading}
              </p>
            )
          )}

          <p className={styles.note}>
            {[
              tm.realNote,
              metricas && tm.costNote(f.n(metricas.energia_uyu_kwh, 2)),
              precio && tm.imesiNote(formatPriceDate(precio.verificado_el, lang)),
              model.fuente === "ia" && tm.sourceAi,
            ]
              .filter(Boolean)
              .join(" ")}
          </p>
          {loggedIn && (
            <Link to="/app" className={[ui.btnOutline, styles.ctaApp].join(" ")}>
              {tm.ctaApp}
            </Link>
          )}
        </div>
      </div>

      <section id="simular" aria-labelledby="h-sim" className={styles.sim}>
        <div className={styles.inner}>
          <h2 id="h-sim">{t.showroom.simulationForm.title}</h2>
          <TripSimulator line={line} model={model} />
        </div>
      </section>

      <ChargingSection metricas={metricas} isError={ficha.isError} f={f} />
    </article>
  );
}

function Photo({ line, model, name }: { line: CatalogLine; model: ShowroomModel; name: string }) {
  const { t } = useTranslation();
  const tm = t.showroom.model;
  // La foto de esta versión si tiene una propia; si no, la del modelo.
  const own = model.foto_url ? { url: model.foto_url, credito: model.foto_credito } : undefined;
  const { ref, photo, onPhotoError } = useModelPhoto(name, true, own ?? line.photo);
  const found = photo?.encontrada && photo.url ? photo : null;
  const credit = found?.credito;

  return (
    <figure className={styles.figure}>
      <div className={styles.photo} ref={ref}>
        {found ? (
          <img
            src={cloudinaryResize(found.url, 1000)}
            alt={name}
            decoding="async"
            onError={onPhotoError}
          />
        ) : (
          photo && (
            <span className={styles.noPhoto}>
              <IconCar size={72} />
              {tm.noPhoto}
            </span>
          )
        )}
      </div>
      {found && (
        <figcaption>
          {[credit?.autor ? `${tm.photo}: ${credit.autor}` : tm.photo, credit?.licencia]
            .filter(Boolean)
            .join(", ")}
          ,{" "}
          <a
            href={credit?.archivo_url ?? "https://commons.wikimedia.org/"}
            target="_blank"
            rel="noopener noreferrer"
          >
            Wikimedia Commons
          </a>
        </figcaption>
      )}
    </figure>
  );
}

function Datum({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Cost({ value, f }: { value: number | undefined; f: Format }) {
  if (value == null) return <span className={styles.skeleton} aria-hidden="true" />;
  return <>$U {f.n(value)}</>;
}

interface VersionPickerProps {
  line: CatalogLine;
  selected: ShowroomModel;
  onSelect: (id: string) => void;
  f: Format;
}

/** Las versiones como radios. Flechas para moverse. */
function VersionPicker({ line, selected, onSelect, f }: VersionPickerProps) {
  const { t } = useTranslation();
  const tm = t.showroom.model;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const versions = line.versions;

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    const step =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + versions.length) % versions.length;
    onSelect(versions[next]!.id);
    refs.current[next]?.focus();
  }

  return (
    <div className={styles.versions}>
      <p id="ver-l">{tm.versionsTitle}</p>
      <div role="radiogroup" aria-labelledby="ver-l">
        {versions.map((v, i) => {
          const on = v.id === selected.id;
          return (
            <button
              key={v.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              onClick={() => onSelect(v.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              <b>{v.version?.trim() || tm.baseVersion}</b>
              <span>{f.n(v.bateria_kwh, 1)} kWh</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface ChargingSectionProps {
  metricas: ShowroomMetrics | undefined;
  isError: boolean;
  f: Format;
}

/** Cargar del 10 al 80 % en cada potencia de la red: cuánto tarda y cuánto sale. */
function ChargingSection({ metricas, isError, f }: ChargingSectionProps) {
  const { t } = useTranslation();
  const tm = t.showroom.model;

  if (!metricas) {
    if (isError) return null;
    return (
      <div aria-hidden="true" className={[styles.inner, styles.charging].join(" ")}>
        <div className={styles.chargingSkeleton} />
      </div>
    );
  }

  const tarifas = metricas.tarifas_red;
  const tariffs = tarifas
    ? [
        tm.tariffsHead(tarifas.operador ?? "UTE", tarifas.vigencia),
        tarifas.dc &&
          tm.tariffDc(f.n(tarifas.dc.energia_uyu_kwh, 2), f.n(tarifas.dc.cargo_base_uyu)),
        tarifas.ac &&
          tm.tariffAc(f.n(tarifas.ac.energia_uyu_kwh, 2), f.n(tarifas.ac.cargo_base_uyu)),
      ].filter(Boolean)
    : [];
  const slowest = Math.max(...metricas.carga.map((r) => r.minutos), 1);

  return (
    <section aria-labelledby="h-chg" className={[styles.inner, styles.charging].join(" ")}>
      <div className={styles.chargingHead}>
        <h2 id="h-chg">{tm.chargeTitle(metricas.carga_desde_pct, metricas.carga_hasta_pct)}</h2>
        <p>{tm.chargeBody(f.n(metricas.carga_km_recuperados))}</p>
      </div>
      <ul>
        {metricas.carga.map((r) => (
          <li key={`${r.potencia_kw}-${r.modalidad ?? ""}`}>
            <p>
              <b>{f.n(r.potencia_kw)} kW</b>
              <span>
                {[
                  tm.stations(r.estaciones, f.n(r.estaciones)),
                  r.modalidad,
                  r.potencia_efectiva_kw < r.potencia_kw && tm.takes(f.n(r.potencia_efectiva_kw)),
                ]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </p>
            <i aria-hidden="true" style={{ width: `${(r.minutos / slowest) * 100}%` }} />
            <strong>{f.duration(r.minutos)}</strong>
            <em>{r.costo_uyu != null ? `$U ${f.n(r.costo_uyu)}` : "—"}</em>
          </li>
        ))}
      </ul>
      <p className={styles.note}>{[...tariffs, tm.chargeNote].join(" ")}</p>
    </section>
  );
}
