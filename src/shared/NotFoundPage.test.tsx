import { render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { RouterProvider, createMemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { NotFoundPage } from "./NotFoundPage";

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: "/", element: <p>Inicio</p> },
      { path: "*", element: <NotFoundPage /> },
    ],
    { initialEntries: [path] }
  );
  render(
    <HelmetProvider>
      <LanguageProvider>
        <RouterProvider router={router} />
      </LanguageProvider>
    </HelmetProvider>
  );
}

describe("NotFoundPage", () => {
  it("una dirección que no existe dice que no existe, no que algo falló", () => {
    renderAt("/perfil");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Por acá no hay ruta.");
    expect(screen.queryByText("Algo salió mal")).not.toBeInTheDocument();
  });

  it("ofrece volver al inicio y ver los autos", () => {
    renderAt("/cualquier/cosa");
    expect(screen.getByRole("link", { name: "Ir al inicio" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Ver autos eléctricos" })).toHaveAttribute(
      "href",
      "/showroom"
    );
  });
});
