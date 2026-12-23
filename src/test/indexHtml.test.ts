import { afterEach, describe, expect, it, vi } from "vitest";
// ?raw y no node:fs a proposito: `npm run build` corre `tsc -b` sobre los tests
// tambien, y este proyecto no tiene @types/node (ni hace falta) -- importar
// node:fs/node:path o usar __dirname rompe el BUILD DE PRODUCCION, no solo el
// test. Asi lo carga Vite, que es quien lo resuelve igual en test y en build.
import html from "../../index.html?raw";
import { NAVIDAD, readSeason } from "../season/season";

// El index.html no lo revisa nadie: no pasa por TypeScript, ni por ESLint, y
// Vite lo sirve tal cual esté (un comentario mal cerrado no es un error de
// build). Eso lo deja como el único archivo del frontend donde un typo llega
// a producción sin que se queje ninguna herramienta.
//
// Y ya pasó: el comentario que documenta el script del tema se cerraba con la
// marca de fin de comentario de CSS/JS en vez de la de HTML, así que el
// comentario seguía abierto y se tragaba el <script> entero -- 26 líneas más
// abajo, hasta el cierre del bloque del favicon. El script nunca se ejecutó en
// producción, y el parpadeo que ese script existe para evitar volvió sin que
// se notara en ninguna revisión.
//
// Lo que sigue no prueba el HTML "en general": prueba las dos cosas que ese
// archivo tiene que garantizar y que un comentario roto rompe en silencio --
// que el script del tema llegue vivo al navegador, y que las etiquetas de
// SEO/previsualización queden en el <head>, que es el único lugar donde los
// scrapers sin JS (WhatsApp, Twitter, Google) las leen.
//
// Se parsea con el DOMParser de jsdom, que implementa el mismo algoritmo de
// parseo que el navegador (incluidos los modos de inserción que mandan al
// <body> todo lo que venga después de un texto suelto en el <head>). Mirar el
// archivo con una expresión regular no serviría: el bug original es justamente
// que el texto SE VE bien y el parser lo interpreta distinto.

const doc = new DOMParser().parseFromString(html, "text/html");

describe("index.html", () => {
  // El motivo de existir del script: aplicar data-theme antes del primer
  // paint. Si queda dentro de un comentario, el único lugar que aplica el
  // tema pasa a ser App.tsx (dentro del ciclo de React, después de bajar y
  // ejecutar el bundle) y quien eligió claro ve el flash oscuro.
  it("el script del tema llega vivo al DOM (no comentado)", () => {
    const inline = Array.from(doc.querySelectorAll("script:not([src])"));
    expect(inline.some((s) => s.textContent?.includes("routeev_theme"))).toBe(true);
  });

  // Las fechas de la temporada están en dos lugares: el script inline (que
  // decide antes del primer paint) y src/season/season.ts. Acá se corre el
  // script de verdad en los bordes de la ventana.
  describe("la temporada", () => {
    const script = Array.from(doc.querySelectorAll("script:not([src])"))
      .map((s) => s.textContent ?? "")
      .find((t) => t.includes("data-season"))!;

    function abrirEl(cuando: number) {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(cuando);
      document.documentElement.removeAttribute("data-season");
      new Function(script)();
      return readSeason();
    }

    afterEach(() => {
      vi.useRealTimers();
      document.documentElement.removeAttribute("data-season");
      window.localStorage.clear();
    });

    it("está puesta del 15/12 hasta el final del 26/12, hora de Montevideo", () => {
      expect(abrirEl(NAVIDAD.start - 1)).toBeNull();
      expect(abrirEl(NAVIDAD.start)).toBe("navidad");
      expect(abrirEl(Date.parse("2026-12-26T23:59:59-03:00"))).toBe("navidad");
      expect(abrirEl(NAVIDAD.end)).toBeNull();
      expect(NAVIDAD.end).toBe(Date.parse("2026-12-27T00:00:00-03:00"));
    });

    it("también para quien la había apagado cuando existía el interruptor", () => {
      window.localStorage.setItem("routeev_season_off", "navidad-2026");
      expect(abrirEl(Date.parse("2026-12-24T12:00:00-03:00"))).toBe("navidad");
    });
  });

  // Un comentario sin cerrar deja texto suelto en el <head>; el parser cierra
  // el <head> ahí mismo y manda al <body> TODO lo que viene después. El
  // síntoma es invisible en el navegador (React repone las etiquetas con
  // Helmet al montar) y solo se nota en los scrapers, que no ejecutan JS.
  it("las etiquetas de SEO y previsualización quedan en el <head>", () => {
    for (const selector of [
      "title",
      'meta[name="description"]',
      'meta[property="og:title"]',
      'meta[property="og:image"]',
      'meta[name="twitter:card"]',
      'link[rel="icon"]',
      'meta[name="viewport"]',
    ]) {
      const el = doc.querySelector(selector);
      expect(el, `falta ${selector}`).not.toBeNull();
      expect(el?.parentElement?.tagName, `${selector} tendría que estar en <head>`).toBe("HEAD");
    }
  });

  // El nombre que Google muestra arriba de cada resultado ("RouteEV" en vez de
  // "routeev.uy") sale de este bloque. Va acá, en el HTML crudo, y sin
  // data-fallback: App.tsx saca lo marcado así al montar, y este tiene que
  // quedarse también en la página ya armada.
  it("declara el nombre del sitio (WebSite) en el <head>", () => {
    const bloques = Array.from(doc.querySelectorAll('script[type="application/ld+json"]'));
    expect(bloques).toHaveLength(1);
    const bloque = bloques[0]!;
    expect(bloque.parentElement?.tagName).toBe("HEAD");
    expect(bloque.hasAttribute("data-fallback")).toBe(false);
    expect(JSON.parse(bloque.textContent ?? "")).toEqual({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "RouteEV",
      alternateName: ["Route EV", "routeev.uy"],
      url: "https://routeev.uy/",
    });
  });

  // El <body> es el punto de montaje de React y el script de entrada (que
  // Vite mueve al <head> al construir). Fuera de #root, texto suelto no puede
  // venir de otro lado que un comentario roto -- y se ve en pantalla. Lo de
  // adentro de #root es a propósito (ver el test siguiente). Las etiquetas
  // de <head> que se caen al <body> por ese mismo motivo las cubre el test
  // de arriba; este agarra el síntoma visible.
  it("el <body> no tiene texto suelto fuera de #root ni etiquetas de <head>", () => {
    const root = doc.getElementById("root");
    expect(root?.parentElement?.tagName).toBe("BODY");
    const fuera = doc.body.cloneNode(true) as HTMLElement;
    fuera.querySelector("#root")?.remove();
    expect(fuera.textContent?.trim()).toBe("");
    expect(doc.body.querySelectorAll("meta, link, title").length).toBe(0);
  });

  // Lo que lee quien no ejecuta JS (buscadores, el verificador de sitios de
  // AWS Activate): con #root vacío veían una página en blanco. React lo
  // reemplaza en el primer render. El contacto tiene que ser del dominio: un
  // correo gratuito acá contradice el dominio de la empresa.
  it("#root trae una descripción del sitio con el contacto del dominio", () => {
    const texto = doc.getElementById("root")?.textContent ?? "";
    expect(texto).toContain("RouteEV");
    expect(texto).toContain("contacto@routeev.uy");
    expect(texto).not.toMatch(/@(gmail|hotmail|outlook|yahoo)\./i);
  });

  // Con JS, lo que se ve hasta que React monta es el indicador de carga y no
  // el texto para buscadores; sin JS, al revés. Las dos piezas viven en #root
  // y dependen de la clase "js" que pone un script del <head>.
  it("el texto para buscadores se oculta con JS y deja el indicador de carga", () => {
    const root = doc.getElementById("root")!;
    expect(root.querySelector("main[data-nojs]")).not.toBeNull();
    const shell = root.querySelector("[data-shell]");
    expect(shell).not.toBeNull();
    // Vacío: el "Cargando…" va por CSS, para no sumar texto al HTML crudo.
    expect(shell?.textContent).toBe("");
    const inline = Array.from(doc.querySelectorAll("head script:not([src])"));
    expect(inline.some((s) => s.textContent?.includes('classList.add("js")'))).toBe(true);
    const css = Array.from(doc.querySelectorAll("head style")).map((s) => s.textContent ?? "");
    expect(css.some((t) => t.includes(".js [data-nojs]") && t.includes(".js [data-shell]"))).toBe(
      true
    );
  });
});
