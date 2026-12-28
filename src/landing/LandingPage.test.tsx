import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Suspense } from "react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "../welcome/stores";
import { LandingPage } from "./LandingPage";

function renderLanding(entries = ["/"]) {
  const queryClient = new QueryClient();
  return render(
    <HelmetProvider>
      <LanguageProvider>
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={entries} initialIndex={entries.length - 1}>
            <Suspense fallback={null}>
              <LandingPage />
            </Suspense>
          </MemoryRouter>
        </QueryClientProvider>
      </LanguageProvider>
    </HelmetProvider>
  );
}

describe("LandingPage", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    // La bienvenida tiene sus propios tests, abajo.
    sessionStorage.setItem("routeev_welcome_seen", "1");
    document.body.style.overflow = "";
  });

  it("titula con la pregunta del producto, en un solo h1", () => {
    renderLanding();
    const titles = screen.getAllByRole("heading", { level: 1 });
    expect(titles).toHaveLength(1);
    expect(titles[0]).toHaveTextContent("¿Llega tu auto eléctrico? Fijate antes de salir.");
  });

  it("las secciones van en orden y la descarga conserva el ancla del resto del sitio", () => {
    renderLanding();
    const sections = [...document.querySelectorAll("main section")].map((s) => s.id);
    // La primera es Inicio, sin ancla propia.
    expect(sections).toEqual(["", "como-funciona", "picos", "redes", "en-el-auto", "app", "dudas"]);
  });

  it("cuenta el viaje en texto, y la película queda fuera del árbol accesible", () => {
    renderLanding();
    const trip = screen.getByRole("region", { name: /un viaje de Montevideo a Rivera/ });
    expect(within(trip).getByText(/Son 507 km en 6 h 55 min/)).toBeInTheDocument();
    expect(
      within(trip)
        .getAllByRole("listitem")
        .map((li) => li.textContent)
    ).toEqual([
      "Elegís a dónde vas.",
      "Sabés si llegás.",
      "Parás donde conviene.",
      "Manejás tranquilo.",
    ]);
    expect(within(trip).queryByText("Calcular ruta", { ignore: "[aria-hidden] *" })).toBeNull();
  });

  it("la estación de los picos dice que es de ejemplo", () => {
    renderLanding();
    const chargers = screen.getByRole("region", { name: /^¿Hay lugar para cargar\?\s+Fijate\.$/ });
    expect(within(chargers).getByText("Estación de ejemplo")).toBeInTheDocument();
    expect(within(chargers).getByText("2 de 4 libres")).toBeInTheDocument();
  });

  it("las seis dudas se abren de a una", () => {
    renderLanding();
    const faq = screen.getByRole("region", { name: "Dudas" });
    const items = faq.querySelectorAll("details");
    expect(items).toHaveLength(6);
    for (const item of items) {
      expect(item).toHaveAttribute("name", "dudas");
      expect(item).not.toHaveAttribute("open");
    }
  });

  it("el estado de los cargadores se promete solo donde el dato está disponible", () => {
    renderLanding();
    const faq = screen.getByRole("region", { name: "Dudas" });
    expect(
      within(faq).getByText(/con tu cuenta, donde el dato esté disponible/)
    ).toBeInTheDocument();
    expect(within(faq).queryByText(/en casi todas las estaciones/)).toBeNull();
  });

  it("sin sesión: calcular el viaje en el showroom y entrar", () => {
    renderLanding();
    const plan = screen.getAllByRole("link", { name: "Calcular mi viaje" });
    expect(plan).toHaveLength(2);
    for (const link of plan) expect(link).toHaveAttribute("href", "/showroom");
    expect(screen.getByRole("link", { name: "Entrar" })).toHaveAttribute("href", "/login");
  });

  it("con sesión: 'Ir a la app' en vez de entrar", () => {
    localStorage.setItem("routeev_token", "fake-token");
    renderLanding();
    expect(screen.getByRole("link", { name: "Ir a la app" })).toHaveAttribute("href", "/app");
    expect(screen.queryByRole("link", { name: "Entrar" })).not.toBeInTheDocument();
  });

  it("la descarga lleva a las dos tiendas", () => {
    renderLanding();
    const app = within(screen.getByRole("region", { name: "Llegaste. Ahora el tuyo." }));
    expect(app.getByRole("link", { name: /app store/i })).toHaveAttribute("href", APP_STORE_URL);
    expect(app.getByRole("link", { name: /google play/i })).toHaveAttribute(
      "href",
      GOOGLE_PLAY_URL
    );
  });

  it("el pie tiene el contacto y los legales", () => {
    renderLanding();
    const footer = within(screen.getByRole("contentinfo"));
    expect(footer.getByRole("link", { name: "contacto@routeev.uy" })).toHaveAttribute(
      "href",
      "mailto:contacto@routeev.uy"
    );
    expect(footer.getByRole("link", { name: "Privacidad" })).toHaveAttribute("href", "/privacidad");
    expect(footer.getByRole("link", { name: "Términos" })).toHaveAttribute("href", "/terminos");
  });

  it("elegir una red enciende solo sus estaciones", () => {
    renderLanding();
    const networks = screen.getByRole("list", { name: "Estaciones por red" });
    const all = within(networks).getByRole("button", { name: /^Todas/ });
    const ute = within(networks).getByRole("button", { name: /^UTE Mueve/ });
    const lit = () =>
      [...document.querySelectorAll("#redes path[data-on]")].map((p) => p.getAttribute("data-on"));
    expect(all).toHaveAttribute("aria-pressed", "true");
    expect(lit()).toEqual([]);

    fireEvent.click(ute);
    expect(ute).toHaveAttribute("aria-pressed", "true");
    expect(all).toHaveAttribute("aria-pressed", "false");
    expect(lit().filter((on) => on === "true")).toHaveLength(1);

    // El total es la suma de las redes.
    const counts = within(networks)
      .getAllByRole("button")
      .map((b) => Number(b.querySelector("b")?.textContent));
    expect(counts.slice(1).reduce((a, b) => a + b, 0)).toBe(counts[0]);
  });

  it("cambia el idioma desde el header", async () => {
    renderLanding();
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    // El inglés se baja aparte: hasta que llega, la página sigue en español.
    await waitFor(
      () =>
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
          "Will your EV make it? Check before you leave."
        ),
      { timeout: 4000 }
    );
    expect(screen.getByRole("button", { name: "English" })).toHaveAttribute("aria-pressed", "true");
  });

  it("con inglés guardado, la página sale directo en inglés", async () => {
    localStorage.setItem("routeev_lang", "en");
    renderLanding();
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "Will your EV make it? Check before you leave."
    );
    expect(screen.queryByText("Fijate antes de salir.")).not.toBeInTheDocument();
  });

  it("el menú del celular toma el foco, bloquea el scroll y se cierra con Escape", () => {
    renderLanding();
    const toggle = screen.getByRole("button", { name: "Abrir menú" });
    fireEvent.click(toggle);

    const menu = screen.getByRole("dialog", { name: "Menú" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(within(menu).getByRole("link", { name: "Cómo funciona" })).toHaveFocus();
    expect(within(menu).getByRole("link", { name: "Autos eléctricos" })).toHaveAttribute(
      "href",
      "/showroom"
    );
    expect(within(menu).getByRole("link", { name: "Entrar" })).toHaveAttribute("href", "/login");
    expect(document.querySelector("main")).toHaveAttribute("inert");
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Abrir menú" })).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
  });

  it("el foco no sale del menú abierto", () => {
    renderLanding();
    fireEvent.click(screen.getByRole("button", { name: "Abrir menú" }));
    const menu = screen.getByRole("dialog", { name: "Menú" });
    const toggle = screen.getByRole("button", { name: "Cerrar menú" });
    const focusables = menu.querySelectorAll<HTMLElement>("a[href], button");
    const last = focusables[focusables.length - 1]!;

    last.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(toggle).toHaveFocus();

    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(last).toHaveFocus();
  });
});

describe("LandingPage: la bienvenida al entrar al sitio", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    document.body.style.overflow = "";
  });

  afterEach(() => {
    Object.defineProperty(document, "referrer", { value: "", configurable: true });
  });

  // Con más margen que el segundo de siempre: la primera vez, la bienvenida
  // (un chunk aparte) se transforma en frío y puede tardar más.
  const welcome = () =>
    screen.findByRole("dialog", { name: /llevá routeev en el celular/i }, { timeout: 5000 });
  // Que la home ya esté y sin tapar: si la bienvenida se estuviera bajando,
  // la home tampoco estaría (esperan juntas).
  const expectHomeOpen = () => {
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: "Calcular mi viaje" })[0]!.closest("[inert]")
    ).toBeNull();
  };

  it("tapa la home hasta que se sigue en la web, y no vuelve a salir en esa visita", async () => {
    const { unmount } = renderLanding();
    const dialog = await welcome();
    const home = screen.getAllByRole("link", { name: "Calcular mi viaje" })[0]!;
    expect(home.closest("[inert]")).not.toBeNull();
    expect(dialog).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(within(dialog).getByRole("link", { name: /seguir en la web/i }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(home.closest("[inert]")).toBeNull();
    // El scroll vuelve en la limpieza de un efecto, que puede llegar después.
    await waitFor(() => expect(document.body.style.overflow).toBe(""));
    expect(sessionStorage.getItem("routeev_welcome_seen")).toBe("1");

    unmount();
    renderLanding();
    expectHomeOpen();
  });

  it("en una visita nueva vuelve a salir, aunque ya la hayan cerrado antes", async () => {
    // Lo que quedaba de la version anterior (cerrada "para siempre" en este
    // navegador) ya no la esconde: sale en cada visita.
    localStorage.setItem("routeev_welcome_seen", "1");
    renderLanding();
    expect(await welcome()).toBeInTheDocument();
  });

  it("Escape también la cierra", async () => {
    renderLanding();
    await welcome();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("no sale entrando a la home desde otra página del sitio", () => {
    renderLanding(["/showroom", "/"]);
    expectHomeOpen();
  });

  it("no sale con sesión ni a quien llega desde un buscador", () => {
    localStorage.setItem("routeev_token", "fake-token");
    const { unmount } = renderLanding();
    expectHomeOpen();
    unmount();

    localStorage.clear();
    Object.defineProperty(document, "referrer", {
      value: "https://www.google.com.uy/",
      configurable: true,
    });
    renderLanding();
    expectHomeOpen();
  });
});
