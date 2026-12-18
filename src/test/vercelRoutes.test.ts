import { describe, expect, it } from "vitest";
// ?raw por lo mismo que indexHtml.test.ts: sin node:fs, para que `tsc -b`
// del build no necesite tipos de Node.
import vercelRaw from "../../vercel.json?raw";
import { router } from "../routes";

// vercel.json ya no manda CUALQUIER dirección a index.html: solo las rutas
// que existen. Todo lo demás cae en dist/404.html (ver notFoundPagePlugin en
// vite.config.ts) con estado 404 de verdad, en vez del 200 que veía Google
// para direcciones inventadas.
//
// El costo es que la lista de rutas vive en dos lados. Si alguien suma una
// ruta en routes.tsx y no en vercel.json, en el navegador anda (la navegación
// interna no le pregunta al servidor) pero recargar o abrir un link directo a
// esa página da 404 en producción. Este test es el que avisa.

interface Rewrite {
  source: string;
  destination: string;
}

const vercel = JSON.parse(vercelRaw) as { rewrites: Rewrite[]; trailingSlash?: boolean };

/**
 * Lo mínimo de path-to-regexp (el formato de "source" de Vercel) que usa
 * vercel.json: `:nombre(a|b)`, `:nombre?` y `:nombre`. Vercel compara con
 * barra final estricta; trailingSlash: false redirige /app/ a /app antes.
 */
function aRegex(source: string): RegExp {
  const cuerpo = source
    .replace(/\/:\w+\?/g, "(?:/[^/]+)?")
    .replace(/:\w+\(([^)]+)\)/g, "(?:$1)")
    .replace(/(?<!\?):\w+/g, "[^/]+");
  return new RegExp(`^${cuerpo}$`);
}

const spa = vercel.rewrites
  .filter((r) => r.destination === "/index.html")
  .map((r) => aRegex(r.source));
const sirveLaApp = (path: string) => path === "/" || spa.some((re) => re.test(path));

/** Una dirección de ejemplo por ruta: cada parámetro (opcional o no) con un valor. */
function ejemplos(path: string): string[] {
  const completa = path.replace(/:\w+\??/g, "x");
  const sinOpcionales = path.replace(/\/:\w+\?/g, "");
  return [...new Set([completa, sinOpcionales])];
}

const rutas = (router.routes[0]?.children ?? [])
  .map((r) => r.path)
  .filter((p): p is string => Boolean(p) && p !== "*");

describe("vercel.json y routes.tsx", () => {
  it("hay rutas para revisar", () => {
    expect(rutas.length).toBeGreaterThan(5);
  });

  it.each(rutas)("Vercel sirve la app en %s", (ruta) => {
    for (const ejemplo of ejemplos(ruta)) {
      expect(sirveLaApp(ejemplo), `${ejemplo} no tiene rewrite en vercel.json`).toBe(true);
    }
  });

  it("una dirección que no existe no se reescribe (responde 404)", () => {
    for (const path of ["/no-existe", "/appx", "/app/algo", "/showroom/a/b/c", "/app.html"]) {
      expect(sirveLaApp(path), path).toBe(false);
    }
  });

  it("la barra final se normaliza (si no, /app/ daría 404)", () => {
    expect(vercel.trailingSlash).toBe(false);
  });
});
