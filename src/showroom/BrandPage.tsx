import { useRef, useState, type KeyboardEvent } from "react";
import { useTranslation } from "../i18n/LanguageProvider";
import { Switch } from "../shared/Switch";
import { hasFastCharge, sortLines, type CatalogBrand, type SortKey } from "./catalog";
import { fitTitle } from "./fitTitle";
import { LineList } from "./LineList";
import styles from "./BrandPage.module.css";
import ui from "./ui.module.css";

const SORT_KEYS: SortKey[] = ["range", "battery", "charging", "consumption"];

/** /showroom/<marca>: todos sus modelos, con orden y el filtro de carga rápida. */
export function BrandPage({ brand }: { brand: CatalogBrand }) {
  const { t } = useTranslation();
  const tb = t.showroom.brand;
  const [sort, setSort] = useState<SortKey>("range");
  const [fastOnly, setFastOnly] = useState(false);

  const all = brand.lines;
  const shown = sortLines(fastOnly ? all.filter(hasFastCharge) : all, sort);

  return (
    <section aria-labelledby="h-brand" className={styles.page}>
      <div className={styles.head}>
        <h1 id="h-brand" className={ui.bigTitle} style={fitTitle(brand.name)}>
          {brand.name}
        </h1>
        <p aria-live="polite">
          {fastOnly
            ? tb.count(shown.length, all.length)
            : tb.summary(all.length, brand.versionCount)}
        </p>
      </div>

      {all.length > 1 && (
        <div className={styles.controls}>
          <SortControl value={sort} onChange={setSort} />
          <Switch
            checked={fastOnly}
            onChange={setFastOnly}
            label={tb.fastOnly}
            className={ui.switch}
          />
        </div>
      )}

      {shown.length > 0 ? (
        <LineList lines={shown} metric={sort} scaleOf={all} />
      ) : (
        <div className={styles.empty}>
          <span>{tb.noneFast}</span>
          <button
            type="button"
            className={[ui.btnOutline, ui.btnSmall].join(" ")}
            onClick={() => setFastOnly(false)}
          >
            {tb.showAll}
          </button>
        </div>
      )}
      {all.length === 1 && <p className={styles.single}>{tb.single(brand.name)}</p>}
    </section>
  );
}

/** Pestañas con semántica de radio: flechas para moverse, como uno nativo. */
function SortControl({ value, onChange }: { value: SortKey; onChange: (key: SortKey) => void }) {
  const { t } = useTranslation();
  const tb = t.showroom.brand;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    const step =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + SORT_KEYS.length) % SORT_KEYS.length;
    onChange(SORT_KEYS[next]!);
    refs.current[next]?.focus();
  }

  return (
    <div role="radiogroup" aria-label={tb.sortLabel} className={styles.sort}>
      {SORT_KEYS.map((key, i) => (
        <button
          key={key}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={value === key}
          tabIndex={value === key ? 0 : -1}
          onClick={() => onChange(key)}
          onKeyDown={(e) => onKeyDown(e, i)}
        >
          {tb.sorts[key]}
        </button>
      ))}
    </div>
  );
}
