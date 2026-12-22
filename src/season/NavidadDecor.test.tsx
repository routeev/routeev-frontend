import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { SiteFooter } from "../site/SiteFooter";
import { SiteHeader } from "../site/SiteHeader";

const root = document.documentElement;
afterEach(() => root.removeAttribute("data-season"));

function show(page: "home" | "app") {
  const { container } = render(
    <QueryClientProvider client={new QueryClient()}>
      <LanguageProvider>
        <MemoryRouter>
          <SiteHeader loggedIn={false} page={page} />
          <SiteFooter home />
        </MemoryRouter>
      </LanguageProvider>
    </QueryClientProvider>
  );
  return {
    lights: container.querySelector('[data-adorno="guirnalda"]'),
    farewell: container.querySelector("footer p")!.textContent,
  };
}

describe("adornos de Navidad", () => {
  it("en temporada hay guirnalda y el pie saluda", () => {
    root.setAttribute("data-season", "navidad");
    const { lights, farewell } = show("home");
    expect(lights).toHaveAttribute("aria-hidden", "true");
    expect(farewell).toBe("Felices fiestas.");
  });

  it("en el mapa no hay guirnalda", () => {
    root.setAttribute("data-season", "navidad");
    expect(show("app").lights).toBeNull();
  });

  it("fuera de temporada, o apagada, queda todo como siempre", () => {
    const { lights, farewell } = show("home");
    expect(lights).toBeNull();
    expect(farewell).toBe("Buen viaje.");
  });
});
