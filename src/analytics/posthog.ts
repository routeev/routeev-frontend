import type { PostHog } from "posthog-js";

/**
 * PostHog en la web, por ahora SOLO para Error Tracking: las excepciones que
 * se le escapan a la app (window.onerror, promesas sin catch) y las que ataja
 * RouteErrorBoundary llegan a PostHog agrupadas en issues, con la persona
 * afectada y el stack trace ya traducido al codigo fuente (vite.config.ts
 * sube los source maps en el build de Vercel).
 *
 * Lo que queda APAGADO a proposito, para que nadie se lleve una sorpresa:
 *
 * - Autocapture de clicks e inputs: el proyecto de PostHog lo tiene prendido,
 *   pero aca se apaga. Los eventos de producto ya los manda el backend
 *   (routeev-api, app/analytics.py) con nombres pensados; sumar clicks
 *   sueltos duplica y ensucia.
 * - Session replay: grabaria el mapa con el origen del viaje, que suele ser
 *   la casa de alguien. Misma regla que el backend: nada de coordenadas.
 * - Encuestas y heatmaps.
 *
 * Lo que SI va, ademas de los errores: los $pageview (el preset `defaults`
 * los manda en cada navegacion). Son baratos y sin ellos el panel de un error
 * no dice en que pantalla paso.
 *
 * El SDK pesa: se baja con un import() despues del primer pantallazo, asi no
 * suma al chunk de entrada que vite.config.ts se esfuerza por achicar. Lo
 * que pase antes de que cargue no se mide, y esta bien.
 *
 * Sin VITE_POSTHOG_KEY todo esto es un no-op (dev local, tests, previews sin
 * la variable), igual que app/analytics.py en el backend.
 */

const CLAVE = (import.meta.env.VITE_POSTHOG_KEY ?? "").trim();
/** El proyecto de RouteEV esta en la region de EE.UU. (ver routeev-movil, src/analytics/metricas.ts). */
const HOST = (import.meta.env.VITE_POSTHOG_HOST ?? "https://us.i.posthog.com").replace(/\/+$/, "");

let cargando: Promise<PostHog | null> | null = null;

/**
 * El id de usuario, sacado del "sub" del JWT. Tiene que ser EXACTAMENTE el
 * mismo distinct_id que usan el backend (`str(user["id"])`) y la app, o la
 * misma persona aparece dos veces en PostHog.
 */
export function subDelJwt(token: string): string | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const sub = (JSON.parse(json) as { sub?: unknown }).sub;
    return typeof sub === "string" && sub ? sub : null;
  } catch {
    return null;
  }
}

function cargar(): Promise<PostHog | null> {
  if (!CLAVE) return Promise.resolve(null);
  cargando ??= import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(CLAVE, {
        api_host: HOST,
        defaults: "2026-08-30",
        // Exception autocapture prendido desde el codigo: no depende de que
        // el switch del proyecto este prendido para empezar a medir.
        capture_exceptions: true,
        autocapture: false,
        disable_session_recording: true,
        disable_surveys: true,
        enable_heatmaps: false,
        capture_dead_clicks: false,
        person_profiles: "identified_only",
      });
      posthog.register({ origen: "web" });
      return posthog;
    })
    .catch(() => null); // un bloqueador de anuncios o sin red: sin metricas
  return cargando;
}

/** Arranca PostHog si hay clave, y ata la sesion guardada (si hay) a su persona. */
export function iniciarPosthog(token: string | null): void {
  if (!CLAVE) {
    // Solo en dev, y como aviso: tirar un error dejaria a cualquiera sin la
    // clave sin poder levantar la web.
    if (import.meta.env.DEV)
      console.info("[posthog] sin VITE_POSTHOG_KEY: no se mandan errores a PostHog");
    return;
  }
  const arrancar = () => {
    void cargar().then((posthog) => {
      const sub = token ? subDelJwt(token) : null;
      if (posthog && sub) posthog.identify(sub);
    });
  };
  // Despues del load y con el hilo libre: el SDK no compite con los chunks
  // de la pantalla ni con las fuentes que precarga vite.config.ts.
  const cuandoEsteLibre = () =>
    "requestIdleCallback" in window
      ? window.requestIdleCallback(arrancar, { timeout: 4000 })
      : setTimeout(arrancar, 1500);
  if (document.readyState === "complete") cuandoEsteLibre();
  else window.addEventListener("load", cuandoEsteLibre, { once: true });
}

/** Al loguearse (o renovar el token): los errores de aca en mas son de esta persona. */
export function identificar(token: string): void {
  if (!cargando) return; // todavia no arranco: iniciarPosthog lee el token guardado
  const sub = subDelJwt(token);
  if (!sub) return;
  void cargando.then((posthog) => {
    if (posthog && posthog.get_distinct_id() !== sub) posthog.identify(sub);
  });
}

/** Al cerrar sesion: sin esto, lo que pase despues se le cuelga a la persona anterior. */
export function olvidarIdentidad(): void {
  void cargando?.then((posthog) => posthog?.reset());
}

/**
 * Para los errores que la app ataja (RouteErrorBoundary): esos no llegan a
 * window.onerror, asi que el autocapture no los ve. No puede fallar.
 */
export function capturarError(error: unknown, propiedades?: Record<string, unknown>): void {
  if (!CLAVE) return;
  void cargar().then((posthog) => posthog?.captureException(error, propiedades));
}
