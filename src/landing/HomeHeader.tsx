import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation, type Lang } from "../i18n/LanguageProvider";
import { IconCar, IconClose } from "../map/panelIcons";
import { Gorro } from "../season/NavidadDecor";
import { useMediaQuery } from "../shared/useMediaQuery";
import { IconCarScreen, IconHelp, IconMenuTwo, IconSteps, IconTrip } from "./homeIcons";
import { IconUser } from "./landingIcons";
import styles from "./LandingPage.module.css";

const LANGS: { code: Lang; short: string; name: string }[] = [
  { code: "es", short: "ES", name: "Español" },
  { code: "en", short: "EN", name: "English" },
];

const FOCUSABLE = "a[href], button:not([disabled])";

export function LanguageSwitch() {
  const { t, lang, setLang } = useTranslation();
  return (
    <div role="group" aria-label={t.landing.nav.language} className={styles.idioma}>
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          aria-pressed={lang === l.code}
          aria-label={l.name}
          onClick={() => setLang(l.code)}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}

export function PlanTripLink({ onClick }: { onClick?: () => void }) {
  const { t } = useTranslation();
  return (
    <Link to="/showroom" className={styles.boton} onClick={onClick}>
      <IconTrip />
      {t.landing.home.cta}
    </Link>
  );
}

export function HomeLogo({ hat = false, onClick }: { hat?: boolean; onClick?: () => void }) {
  const { t } = useTranslation();
  return (
    <Link
      to="/"
      className={styles.logo}
      aria-label={t.landing.home.logoLabel}
      onClick={onClick}
      style={hat ? { position: "relative" } : undefined}
    >
      {hat && <Gorro />}
      <img src="/apple-touch-icon.png" alt="" width={40} height={40} />
      <span>
        Route<b>EV</b>
      </span>
    </Link>
  );
}

interface HomeHeaderProps {
  loggedIn: boolean;
  menuOpen: boolean;
  onMenuChange: (open: boolean) => void;
}

/**
 * El header de la home, sin enlaces de navegación en escritorio: el resto del
 * sitio usa LandingHeader. Por debajo de 900px todo pasa a un menú a pantalla
 * completa. Los enlaces a secciones van con <Link> y no con <a href="#...">
 * por lo mismo que explica LandingHeader.
 */
export function HomeHeader({ loggedIn, menuOpen, onMenuChange }: HomeHeaderProps) {
  const { t } = useTranslation();
  const h = t.landing.home;
  const n = t.landing.nav;
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isDesktop = useMediaQuery("(min-width: 900px)");
  const open = menuOpen && !isDesktop;
  const close = () => onMenuChange(false);

  // Al bajar, la barra se separa del contenido que le pasa por detrás.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Si la ventana pasa a escritorio, el menú se cierra de verdad: si no,
  // volvería a aparecer solo al achicarla.
  useEffect(() => {
    if (isDesktop && menuOpen) onMenuChange(false);
  }, [isDesktop, menuOpen, onMenuChange]);

  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    const toggle = toggleRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menu?.querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true });

    // El foco da vueltas entre el botón de cerrar y el menú.
    function onKeyDown(e: KeyboardEvent) {
      if (!menu || !toggle) return;
      if (e.key === "Escape") {
        onMenuChange(false);
        toggle.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const items = [toggle, ...menu.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const index = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey
        ? (index <= 0 ? items.length : index) - 1
        : (index + 1) % items.length;
      e.preventDefault();
      items[next]!.focus();
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onMenuChange]);

  const account = loggedIn
    ? { to: "/app", label: t.landing.header.goToApp }
    : { to: "/login", label: h.enter };

  const headerClass = [styles.header, scrolled && styles.solido, open && styles.menuAbierto]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <header className={headerClass}>
        <div className={styles.ancho}>
          <HomeLogo hat onClick={close} />
          <div className={styles.acciones}>
            <LanguageSwitch />
            <Link to={account.to} className={styles.entrar}>
              {account.label}
            </Link>
            <PlanTripLink />
          </div>
          <button
            ref={toggleRef}
            type="button"
            className={styles.abrir}
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? n.closeMenu : n.openMenu}
            onClick={() => onMenuChange(!open)}
          >
            {open ? <IconClose size={24} /> : <IconMenuTwo />}
          </button>
        </div>
      </header>

      {open && (
        <div
          ref={menuRef}
          id="menu-movil"
          role="dialog"
          aria-modal="true"
          aria-label={n.menu}
          className={styles.menu}
        >
          <nav aria-label={n.ariaLabel}>
            <Link to="#como-funciona" onClick={close}>
              <IconSteps size={24} />
              {h.links.howItWorks}
            </Link>
            <Link to="#en-el-auto" onClick={close}>
              <IconCarScreen size={24} />
              {h.links.inCar}
            </Link>
            <Link to="/showroom" onClick={close}>
              <IconCar size={24} />
              {h.links.cars}
            </Link>
            <Link to="#dudas" onClick={close}>
              <IconHelp size={24} />
              {h.links.help}
            </Link>
          </nav>
          <div className={styles.menuPie}>
            <Link to={account.to} onClick={close}>
              <IconUser size={20} />
              {account.label}
            </Link>
            <LanguageSwitch />
          </div>
          <PlanTripLink onClick={close} />
        </div>
      )}
    </>
  );
}
