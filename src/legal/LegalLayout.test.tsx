import { render, screen, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { DeleteAccountPage } from "./DeleteAccountPage";
import { PrivacyPage } from "./PrivacyPage";
import { TermsPage } from "./TermsPage";

describe("páginas legales", () => {
  it.each([
    ["privacidad", PrivacyPage],
    ["términos", TermsPage],
    ["eliminar cuenta", DeleteAccountPage],
  ])("%s: el índice lleva a cada sección del texto", (_, Page) => {
    render(
      <HelmetProvider>
        <LanguageProvider>
          <MemoryRouter>
            <Page />
          </MemoryRouter>
        </LanguageProvider>
      </HelmetProvider>
    );
    const links = within(screen.getByRole("navigation", { name: "En esta página" })).getAllByRole(
      "link"
    );
    const headings = within(screen.getByRole("main")).getAllByRole("heading", { level: 2 });
    expect(links.map((a) => a.textContent)).toEqual(headings.map((h) => h.textContent));
    links.forEach((link, i) => {
      const id = link.getAttribute("href")!.split("#")[1]!;
      expect(document.getElementById(id)).toContainElement(headings[i]!);
    });
  });
});
