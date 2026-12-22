import { useEffect, useRef, useState } from "react";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconCamera } from "../map/panelIcons";
import { useMediaQuery } from "../shared/useMediaQuery";
import { StationPlugs } from "./AppPreview";
import { IconShop, IconStar } from "./homeIcons";
import styles from "./LandingPage.module.css";

/** Cuánto se ve la ficha con el pico ocupado antes de que se libere. */
const FREE_AFTER_MS = 2600;

/** Picos libres: mientras se mira la ficha, el pico 2 termina de cargar. Una sola vez. */
export function Chargers() {
  const { t } = useTranslation();
  const c = t.landing.chargers;
  const cardRef = useRef<HTMLDivElement>(null);
  const [freed, setFreed] = useState(false);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    if (freed || reducedMotion || !cardRef.current || !("IntersectionObserver" in window)) return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (entry && entry.intersectionRatio >= 0.6)
          timer = window.setTimeout(() => setFreed(true), FREE_AFTER_MS);
      },
      { threshold: [0, 0.6] }
    );
    observer.observe(cardRef.current);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [freed, reducedMotion]);

  const free = freed || reducedMotion;

  return (
    <section
      id="picos"
      aria-labelledby="picos-titulo"
      className={[styles.picos, styles.alterna, free && styles.libero].filter(Boolean).join(" ")}
    >
      <div className={styles.ancho}>
        <h2 id="picos-titulo">
          <span className={styles.gran}>{c.question}</span>{" "}
          <span className={[styles.gran, styles.fijate].join(" ")}>{c.answer}</span>
        </h2>
        <p className="sr-only">{c.summary}</p>
        <div ref={cardRef} className={styles.ficha} aria-hidden="true">
          <div className={styles.nombre}>{c.station}</div>
          <StationPlugs second={free ? "free" : "charging"} justFreed={freed} />
        </div>
        <div className={styles.ademas}>
          <p>{c.account}</p>
          <ul>
            <li>
              <IconStar />
              {c.reviews}
            </li>
            <li>
              <IconCamera size={22} />
              {c.photos}
            </li>
            <li>
              <IconShop />
              {c.shops}
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
