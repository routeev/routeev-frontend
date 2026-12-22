import { useEffect, useState, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { getToken } from "../api/session";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconChevronDown } from "../map/panelIcons";
import { SiteFooter } from "../site/SiteFooter";
import { SiteHeader } from "../site/SiteHeader";
import styles from "./LegalLayout.module.css";

export interface LegalSection {
  /** Para el índice y para linkear (/privacidad#rights). */
  id: string;
  heading: string;
  body: ReactNode;
}

interface LegalLayoutProps {
  title: string;
  description: string;
  /** La ruta de la página ("/privacidad"), para el canonical. */
  path: string;
  lastUpdated: string;
  summary: ReactNode;
  sections: LegalSection[];
  /** Aclaración al final, después de la última sección. */
  note?: string;
}

/**
 * Layout compartido por /privacidad y /terminos: el header y el pie de todo el
 * sitio, el resumen arriba y una columna de lectura con su índice, porque
 * quien entra busca una respuesta concreta.
 */
export function LegalLayout({
  title,
  description,
  path,
  lastUpdated,
  summary,
  sections,
  note,
}: LegalLayoutProps) {
  const { t } = useTranslation();
  const current = useCurrentSection(sections);
  const [indexOpen, setIndexOpen] = useState(false);

  const index = (
    <ol>
      {sections.map(({ id, heading }) => (
        <li key={id}>
          <Link
            to={`#${id}`}
            aria-current={id === current ? "location" : undefined}
            onClick={() => setIndexOpen(false)}
          >
            {heading}
          </Link>
        </li>
      ))}
    </ol>
  );

  return (
    <div className={styles.page}>
      <Helmet>
        <title>{`${title} — RouteEV`}</title>
        <meta name="description" content={description} />
        {/* Como la landing y el showroom: sin canonical, /privacidad?ref=x o
            /privacidad/ cuentan para Google como páginas distintas. */}
        <link rel="canonical" href={`https://routeev.uy${path}`} />
      </Helmet>

      <SiteHeader loggedIn={Boolean(getToken())} page="legal" />

      <main className={styles.legal}>
        <h1>{title}</h1>
        <div className={styles.intro}>
          {/* En escritorio, la fecha en su propio renglón. */}
          <p className={styles.date}>{lastUpdated.replace(": ", ":\n")}</p>
          <p className={styles.summary}>{summary}</p>
        </div>

        {/* En el celular el índice se despliega; en escritorio va al costado. */}
        <details
          className={styles.indexMobile}
          open={indexOpen}
          onToggle={(e) => setIndexOpen(e.currentTarget.open)}
        >
          <summary>
            {t.legal.onThisPage}
            <IconChevronDown />
          </summary>
          {index}
        </details>

        <div className={styles.columns}>
          <nav className={styles.index} aria-label={t.legal.onThisPage}>
            {index}
          </nav>
          <div className={styles.text}>
            {sections.map(({ id, heading, body }) => (
              <section key={id} id={id} aria-labelledby={`${id}-titulo`}>
                <h2 id={`${id}-titulo`}>{heading}</h2>
                {body}
              </section>
            ))}
            {note && <p className={styles.note}>{note}</p>}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

/** La última sección cuyo título ya pasó por debajo del header. */
function useCurrentSection(sections: LegalSection[]): string | undefined {
  const [current, setCurrent] = useState<string | undefined>(sections[0]?.id);
  const ids = sections.map((s) => s.id).join(" ");

  useEffect(() => {
    const all = ids.split(" ");
    const update = () => {
      const passed = all.filter(
        (id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 180
      );
      const { scrollHeight } = document.documentElement;
      // Al fondo de todo, la última puede no llegar nunca hasta arriba.
      const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= scrollHeight - 2;
      setCurrent((atEnd ? all.at(-1) : passed.at(-1)) ?? all[0]);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [ids]);

  return current;
}
