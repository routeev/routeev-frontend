import { useEffect, useRef, useState, type MouseEventHandler } from "react";
import { Link } from "react-router-dom";
import { useTranslation, type Lang } from "../i18n/LanguageProvider";
import { IconCarScreen, IconHelp, IconMenuTwo, IconSteps, IconTrip } from "../landing/homeIcons";
import { IconUser } from "../landing/landingIcons";
import { IconCar, IconClose } from "../map/panelIcons";
import { Gorro, Guirnalda } from "../season/NavidadDecor";
import { SeasonSwitch } from "../season/SeasonSwitch";
import { useMediaQuery } from "../shared/useMediaQuery";
import { AccountMenu, MenuAccount, ThemeSeg } from "./HeaderAccount";
import styles from "./SiteHeader.module.css";

// Cada idioma con su propio nombre, no traducido: quien busca "English" en
// una página en español tiene que poder encontrarlo.
const LANGS: { code: Lang; short: string; name: string }[] = [
  { code: "es", short: "ES", name: "Español" },
  { code: "en", short: "EN", name: "English" },
];

const FOCUSABLE = "a[href], button:not([disabled])";

export function LanguageSwitch() {
  const { t, lang, setLang } = useTranslation();
  return (
    <div role="group" aria-label={t.landing.nav.language} className={styles.lang}>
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

/** "Calcular mi viaje": el botón principal del header, el menú y la home. */
export function PlanTripLink({
  className = styles.primary,
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Link to="/showroom" className={className} onClick={onClick}>
      <IconTrip />
      {t.landing.home.cta}
    </Link>
  );
}

export function SiteLogo({ hat = false, onClick }: { hat?: boolean; onClick?: MouseEventHandler }) {
  const { t } = useTranslation();
  return (
    <Link to="/" className={styles.logo} aria-label={t.landing.home.logoLabel} onClick={onClick}>
      {hat && <Gorro />}
      <img src="/apple-touch-icon.png" alt="" width={40} height={40} />
      <span>
        Route<b>EV</b>
      </span>
    </Link>
  );
}

interface SiteHeaderProps {
  loggedIn: boolean;
  /**
   * Quién lo usa. /app y /profile suman el mapa, el tema y la cuenta en vez de
   * los botones de las páginas públicas.
   */
  page: "home" | "showroom" | "legal" | "app" | "profile";
}

/**
 * El header de todo el sitio. Por debajo de 900px todo pasa a un menú a
 * pantalla completa.
 *
 * Los enlaces a secciones de la home van con <Link> y no con <a href="#...">:
 * un <a> suelto lo toma el <ScrollRestoration /> de routes.tsx como un "atrás"
 * del navegador, restaura el scroll anterior y la página no se mueve.
 */
export function SiteHeader({ loggedIn, page }: SiteHeaderProps) {
  const { t } = useTranslation();
  const h = t.landing.home;
  const n = t.landing.nav;
  const withAccount = page === "app" || page === "profile";
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isDesktop = useMediaQuery("(min-width: 900px)");
  const open = menuOpen && !isDesktop;
  const close = () => setMenuOpen(false);

  // Al bajar, la barra se separa del contenido que le pasa por detrás. En /app
  // la página no se mueve y abajo está el mapa: separada siempre.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Si la ventana pasa a escritorio, el menú se cierra de verdad: si no,
  // volvería a aparecer solo al achicarla.
  if (isDesktop && menuOpen) setMenuOpen(false);

  useEffect(() => {
    if (!open) return;
    const header = headerRef.current;
    const menu = menuRef.current;
    const toggle = toggleRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Lo que quedó tapado no se puede tocar ni leer.
    const covered = [...(header?.parentElement?.children ?? [])].filter(
      (el) => el !== header && el !== menu && !el.hasAttribute("inert")
    );
    covered.forEach((el) => el.setAttribute("inert", ""));
    menu?.querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true });

    // El foco da vueltas entre el botón de cerrar y el menú.
    function onKeyDown(e: KeyboardEvent) {
      if (!menu || !toggle) return;
      if (e.key === "Escape") {
        setMenuOpen(false);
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
      covered.forEach((el) => el.removeAttribute("inert"));
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // En el showroom ya se está donde lleva "Calcular mi viaje": el botón
  // principal es crear la cuenta, o volver a la app si ya hay una.
  const inShowroom = page === "showroom";
  const account = !loggedIn
    ? { to: "/login", label: h.enter }
    : inShowroom
      ? null
      : { to: "/app", label: t.landing.header.goToApp };
  const primary = !inShowroom ? (
    <PlanTripLink onClick={close} />
  ) : loggedIn ? (
    <Link to="/app" className={styles.primary} onClick={close}>
      {t.landing.header.goToApp}
    </Link>
  ) : (
    <Link to="/login?crear=1" className={styles.primary} onClick={close}>
      {t.landing.header.createAccount}
    </Link>
  );

  const section = (hash: string) => (page === "home" ? hash : `/${hash}`);
  const menuItems = withAccount
    ? [
        { to: "/app", label: n.map, Icon: IconTrip, current: page === "app" },
        { to: "/profile", label: t.nav.myProfile, Icon: IconUser, current: page === "profile" },
      ]
    : [
        { to: section("#como-funciona"), label: h.links.howItWorks, Icon: IconSteps },
        { to: section("#en-el-auto"), label: h.links.inCar, Icon: IconCarScreen },
        { to: "/showroom", label: h.links.cars, Icon: IconCar, current: inShowroom },
        { to: section("#dudas"), label: h.links.help, Icon: IconHelp },
      ];

  const headerClass = [
    styles.header,
    page === "home" && styles.fixed,
    (scrolled || page === "app") && styles.solid,
    open && styles.withMenu,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <header ref={headerRef} className={headerClass}>
        <div className={styles.inner}>
          <SiteLogo hat onClick={close} />

          {withAccount && (
            <nav aria-label={n.ariaLabel} className={styles.nav}>
              <Link
                to="/app"
                className={styles.textLink}
                aria-current={page === "app" ? "page" : undefined}
              >
                {n.map}
              </Link>
            </nav>
          )}

          <div className={styles.actions}>
            {page !== "home" && <SeasonSwitch />}
            <LanguageSwitch />
            {withAccount ? (
              <>
                <ThemeSeg />
                <AccountMenu current={page === "profile"} />
              </>
            ) : (
              <>
                {account && (
                  <Link to={account.to} className={styles.textLink}>
                    {account.label}
                  </Link>
                )}
                {primary}
              </>
            )}
          </div>

          {/* En el celular .actions no se ve (pasa al menú): el interruptor de
              temporada va suelto, al lado del botón del menú. */}
          {page !== "home" && <SeasonSwitch className={styles.seasonMobile} />}

          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? n.closeMenu : n.openMenu}
            onClick={() => setMenuOpen(!open)}
          >
            {open ? <IconClose size={24} /> : <IconMenuTwo />}
          </button>
        </div>
        {page !== "app" && <Guirnalda hidden={scrolled || open} />}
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
          <nav aria-label={n.ariaLabel} className={styles.menuNav}>
            {menuItems.map(({ to, label, Icon, current }) => (
              <Link key={to} to={to} aria-current={current ? "page" : undefined} onClick={close}>
                <Icon size={24} />
                {label}
                {current && <span className={styles.here}>{n.here}</span>}
              </Link>
            ))}
          </nav>
          {withAccount ? (
            <>
              <div className={styles.menuPrefs}>
                <ThemeSeg />
                <LanguageSwitch />
              </div>
              <MenuAccount />
            </>
          ) : (
            <>
              <div className={styles.menuPrefs}>
                {account && (
                  <Link to={account.to} className={styles.menuEnter} onClick={close}>
                    <IconUser size={20} />
                    {account.label}
                  </Link>
                )}
                <LanguageSwitch />
              </div>
              {primary}
            </>
          )}
        </div>
      )}
    </>
  );
}
