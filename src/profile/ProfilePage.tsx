import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { getUsername } from "../api/session";
import { getMe, nombreParaMostrar } from "../api/user";
import { listVehicles } from "../api/vehicles";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconPlus } from "../map/panelIcons";
import { SiteHeader } from "../site/SiteHeader";
import { cloudinaryResize } from "../shared/cloudinaryResize";
import { AccountSection } from "./AccountSection";
import { CarsSection } from "./CarsSection";
import { TripsSection } from "./TripsSection";
import styles from "./ProfilePage.module.css";
import ui from "./ui.module.css";

type SectionId = "autos" | "viajes" | "cuenta";

/** La pestaña que pide el ancla. #sesiones y #eliminar son partes de Mi cuenta. */
function sectionFromHash(hash: string): SectionId {
  const id = hash.slice(1);
  if (id === "viajes") return "viajes";
  if (id === "cuenta" || id === "sesiones" || id === "eliminar") return "cuenta";
  return "autos";
}

/**
 * El perfil: quién sos y tres pestañas (Mis autos, Viajes y gasto, Mi cuenta).
 * La pestaña vive en el ancla (#autos, #viajes, #cuenta), así que se puede
 * enlazar y sobrevive a recargar. Se monta solo la que se está viendo.
 */
export function ProfilePage() {
  const { t } = useTranslation();
  const p = t.profile;
  const { hash } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const me = useQuery({ queryKey: ["me"], queryFn: getMe });
  const vehicles = useQuery({ queryKey: ["vehicles"], queryFn: listVehicles });
  // `/profile?agregar-vehiculo=1`: el alta se abre sola al entrar.
  const [adding, setAdding] = useState(() => searchParams.get("agregar-vehiculo") === "1");
  const active = adding ? "autos" : sectionFromHash(hash);

  const username = me.data?.username ?? getUsername() ?? "";
  const name = nombreParaMostrar(me.data ?? { username }) || t.nav.fallbackUsername;
  const photo = me.data?.photo_url;

  const sections: { id: SectionId; label: string }[] = [
    { id: "autos", label: p.sections.cars },
    { id: "viajes", label: p.sections.trips },
    { id: "cuenta", label: p.sections.account },
  ];

  function closeAdd() {
    setAdding(false);
    if (!searchParams.has("agregar-vehiculo")) return;
    setSearchParams(
      (prev) => {
        prev.delete("agregar-vehiculo");
        return prev;
      },
      { replace: true, preventScrollReset: true }
    );
  }

  return (
    <div className={styles.page}>
      <Helmet>
        <title>{`RouteEV · ${t.nav.myProfile}`}</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <SiteHeader loggedIn page="profile" />

      <main className={styles.main}>
        <div className={styles.identity}>
          <span className={styles.avatar} aria-hidden="true">
            {photo ? (
              <img src={cloudinaryResize(photo, 160) ?? photo} alt="" />
            ) : (
              name.charAt(0).toUpperCase()
            )}
          </span>
          <div className={styles.identityText}>
            <h1 className={styles.name}>{name}</h1>
            {username && <span className={styles.username}>@{username}</span>}
          </div>
          {/* En el celular el mismo botón va al final de la lista (CarsSection). */}
          {active === "autos" && Boolean(vehicles.data?.length) && (
            <button
              type="button"
              className={`${ui.primary} ${styles.add}`}
              onClick={() => setAdding(true)}
            >
              <IconPlus size={18} />
              {p.cars.add}
            </button>
          )}
        </div>

        <nav aria-label={p.sections.label} className={styles.tabs}>
          {sections.map(({ id, label }) => (
            <Link
              key={id}
              to={{ hash: id }}
              replace
              className={styles.tab}
              aria-current={active === id ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>

        {active === "autos" ? (
          <CarsSection adding={adding} onAdd={() => setAdding(true)} onAddClosed={closeAdd} />
        ) : active === "viajes" ? (
          <TripsSection />
        ) : (
          <AccountSection />
        )}
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span>© {new Date().getFullYear()} RouteEV</span>
          <nav aria-label={p.footer.label} className={styles.footerNav}>
            <Link to="/privacidad">{p.footer.privacy}</Link>
            <Link to="/terminos">{p.footer.terms}</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
