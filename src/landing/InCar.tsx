import { useTranslation } from "../i18n/LanguageProvider";
import {
  IconAndroidAuto,
  IconCall,
  IconCarPlay,
  IconCharger,
  IconGrid,
  IconMusic,
  IconSignal,
} from "./homeIcons";
import styles from "./LandingPage.module.css";
import { StreetMap } from "./StreetMap";

const FAST = "Evergo Shopping Tres Cruces";
const SLOW = "Parking MP 18 de Setiembre";

/** Las otras apps de la barra del auto; RouteEV es la abierta. */
function DockApps() {
  return (
    <>
      <i className={[styles.ap, styles.on].join(" ")}>
        <img src="/apple-touch-icon.png" alt="" />
      </i>
      <i className={styles.ap}>
        <IconCall />
      </i>
      <i className={styles.ap}>
        <IconMusic />
      </i>
    </>
  );
}

/** En el auto: Android Auto y CarPlay, cada uno con su forma de ordenar la pantalla. */
export function InCar() {
  const { t } = useTranslation();
  const c = t.landing.inCar;
  return (
    <section
      id="en-el-auto"
      aria-labelledby="auto-titulo"
      className={[styles.enauto, styles.alterna].join(" ")}
    >
      <div className={styles.ancho}>
        <h2 id="auto-titulo" className={styles.gran}>
          {c.title}
        </h2>
        <p className="sr-only">{c.summary}</p>

        <div className={styles.sistema}>
          <h3>
            <IconAndroidAuto />
            <span>
              Android
              <br /> Auto
            </span>
          </h3>
          <div className={[styles.tablero, styles.aa].join(" ")} aria-hidden="true">
            <div className={styles.dentro}>
              <div className={styles.plano}>
                <StreetMap />
              </div>
              <div className={styles.cerca}>
                <div className={styles.tit}>{c.nearbyChargers}</div>
                <div className={styles.carg}>
                  <IconCharger />
                  <div>
                    <b>{FAST}</b>
                    <span>
                      {c.fast} · {c.fastPrice}
                    </span>
                  </div>
                </div>
                <div className={styles.carg}>
                  <IconCharger />
                  <div>
                    <b>{SLOW}</b>
                    <span>
                      {c.slow} · {c.slowTag}
                    </span>
                  </div>
                </div>
              </div>
              <div className={styles.riel}>
                <span className={styles.apps}>
                  <DockApps />
                </span>
                <span className={styles.hora}>
                  <IconSignal />
                  9:41
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className={[styles.sistema, styles.der].join(" ")}>
          <h3>
            <IconCarPlay />
            <span>
              Apple
              <br /> CarPlay
            </span>
          </h3>
          <div className={[styles.tablero, styles.cp].join(" ")} aria-hidden="true">
            <div className={styles.dentro}>
              <div className={styles.riel}>
                <span className={styles.hora}>
                  9:41
                  <IconSignal />
                </span>
                <DockApps />
                <i className={styles.gr}>
                  <IconGrid />
                </i>
              </div>
              <div className={styles.cuad}>
                <div className={styles.pest}>
                  <span className={styles.on}>{c.tabNearby}</span>
                  <span>{c.tabDepartments}</span>
                  <span>{c.tabTrip}</span>
                </div>
                <div className={styles.cerca}>
                  <div className={styles.carg}>
                    <div>
                      <b>{FAST}</b>
                      <span>{c.fast}</span>
                      <span>{c.fastPrice}</span>
                    </div>
                  </div>
                  <div className={styles.carg}>
                    <div>
                      <b>{SLOW}</b>
                      <span>{c.slow}</span>
                      <span>{c.slowTag}</span>
                    </div>
                  </div>
                </div>
                <div className={styles.plano}>
                  <StreetMap viewBox="438 5 358 350" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <p className={styles.creditoM}>© OpenStreetMap · OpenFreeMap</p>
      </div>
    </section>
  );
}
