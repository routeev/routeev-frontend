# Auditoría técnica, SEO y rendimiento — RouteEV (17/12/2026)

Sitio: https://routeev.uy · Repo: `routeev-web` (rama `claude/auditoria-tecnica-seo-routeev-53a008`)

## 1. Resumen ejecutivo

RouteEV es una SPA **Vite 8 + React 19 + TypeScript**, con `react-router-dom` 7 (`createBrowserRouter`,
`src/routes.tsx`), metadatos por página con `react-helmet-async` y despliegue estático en **Vercel**
(`vercel.json`). El `sitemap.xml` no vive en este repo: Vercel lo reenvía a `https://api.routeev.uy/sitemap.xml`,
que genera `routeev-api` (`app/main.py`).

La base ya estaba cuidada (favicon multi-tamaño, OG/Twitter en el HTML crudo, `noindex` en páginas privadas,
preload de fuentes y chunks por ruta, fotos de Cloudinary con `f_auto`, HTTPS + HSTS). Los problemas reales:

1. **Soft 404 (crítico):** toda dirección inexistente respondía **200** con la app (rewrite comodín a `index.html`).
2. **Sitemap con 604 URLs viejas (alta, externo):** lista `/showroom?modelo=<id>`, que la app redirige del lado
   del cliente a `/showroom/<marca>/<línea>`; no son las URLs canónicas y no incluye las páginas de marca.
3. **/showroom en móvil:** CLS **0,21** (deficiente) y LCP **4,9 s** (deficiente, lab).
4. Detalles: `og:image:height` declarado 631 (la imagen mide 630); `/privacidad` y `/terminos` sin canonical;
   URLs del sitio estático viejo (`/app.html`, `/landing.html`, …) respondiendo 200 sin contenido.

## 2. Tabla de estado

| # | Punto | Estado inicial | Estado final |
|---|---|---|---|
| 1.1 | Favicon | Correcto (ICO 16/32/48, PNG 16/32/48, apple-touch 180) | Correcto. Pendiente opcional: manifest + 192/512 |
| 1.2 | Open Graph / Twitter | Parcial (alto declarado 631 ≠ 630; vista previa igual en todas las rutas) | Corregido el alto. Vista previa por ruta: pendiente (requiere prerender) |
| 1.3 | Responsive | Correcto en lo medido (sin scroll horizontal) | Igual; CLS de /showroom corregido |
| 1.4 | LCP | Home móvil 3,1 s (necesita mejoras); /showroom 4,9 s (deficiente) | Sin cambio en LCP (causa estructural, ver §7) |
| 1.5 | WebP/AVIF | Correcto: fotos vía Cloudinary `f_auto,q_auto`; PNG locales de 1–9 KB | Sin cambios (no aporta) |
| 1.6 | Página 404 | Incorrecto: 200 en cualquier ruta (soft 404) | **Corregido**: 404 real vía `404.html`, verificado en preview y en producción |
| 1.7 | HTTPS | Correcto: HTTP→HTTPS 308, www→apex, HSTS 2 años, sin mixed content | Igual |
| 1.8 | Meta title | Correcto: únicos y descriptivos | Igual |
| 1.9 | sitemap.xml | Incorrecto: 604 URLs no canónicas, faltan marcas | En curso en `routeev-api` (routeev/routeev-backend#134) |
| 1.10 | robots.txt | Correcto: accesible, sin bloqueos, referencia al sitemap | Igual |
| 1.11 | SEO complementario | Parcial: legales sin canonical | Corregido |

## 3. Problemas encontrados e impacto

**1.6 — Soft 404 (crítica).** `vercel.json` reescribía `/((?!assets/).*)` a `/index.html`.
`curl` a `https://routeev.uy/no-existe-xyz` daba 200. La app mostraba `NotFoundPage` con `noindex`, así que
Google no la indexaba, pero igual gasta rastreo en URLs basura y la página no cumple el estándar (un 404 real).

**1.9 — Sitemap (alta, externo).** 608 `<loc>`: `/`, `/showroom`, `/privacidad`, `/terminos` y 604
`/showroom?modelo=<id>`. Esas URLs redirigen del lado del cliente a la ficha (`ShowroomPage.tsx`, `<Navigate>`),
cuyo canonical es `/showroom/<marca>/<línea>`. Google ve un sitemap que contradice los canonicals y nunca
recibe las páginas de marca (`/showroom/<marca>`). Varias versiones de una misma línea generan entradas que
terminan en la misma ficha. Generado en `routeev-api/app/main.py` (línea ~390).

**1.3 / 1.4 — /showroom en móvil.** Mientras baja el catálogo, el esqueleto es más bajo que la pantalla y el
pie queda a la vista; cuando llega el catálogo el pie salta (CLS 0,21). El LCP es el `<h1>` del hero, que recién
se pinta cuando llega `GET /api/showroom/models` (preflight CORS + 41 KB). El preflight lo dispara el header
propio `X-RouteEV-Capacidades` (`src/api/client.ts`), que se manda en todos los pedidos. La API ya lo
cachea dos horas (`Access-Control-Max-Age: 7200`, el máximo que respeta Chrome): Lighthouse lo paga porque
arranca con un navegador limpio, pero una visita que ya usó la API en las últimas dos horas no.

**1.4 — Home.** LCP = `<h1 id="hero-titulo">` (texto). Desglose de Lighthouse: TTFB 163 ms + retardo de
render 843 ms. Es render del lado del cliente: el título existe recién cuando baja y corre el chunk de entrada
(`index-*.js`, 128 KB gzip). Sin recursos bloqueantes relevantes, las fuentes con preload, CLS 0.

**1.2 — OG.** `og:image:height` decía 631. Además, como todas las rutas sirven el mismo `index.html`, compartir
`/showroom/byd/dolphin` en WhatsApp muestra la vista previa de la home (los scrapers no ejecutan JS).

**1.11.** `/privacidad` y `/terminos` sin `<link rel="canonical">`. Los legados `/app.html`, `/landing.html`,
`/login.html`, `/profile.html`, `/showroom.html`, `/privacidad.html` y `/terminos.html` (del sitio estático
anterior, ver historial de git) respondían 200 con la pantalla de «no existe».

## 4. Archivos modificados

| Archivo | Cambio |
|---|---|
| `vercel.json` | Se reemplaza el rewrite comodín por rewrites **solo de las rutas reales** (`/:pagina(login\|app\|profile\|privacidad\|terminos\|bienvenida)` y `/showroom/:marca?/:linea?`). Todo lo demás cae en `404.html` con estado 404. `trailingSlash: false` (308 `/app/` → `/app`; sin esto `/app/` daría 404). Redirecciones 308 de los `.html` del sitio viejo. Se mantiene el rewrite del sitemap a la API. |
| `vite.config.ts` | Plugin `notFoundPagePlugin`: emite `dist/404.html` = el `index.html` ya transformado. La SPA arranca y muestra `NotFoundPage` (misma identidad, enlaces a inicio y showroom, `noindex`). |
| `src/test/vercelRoutes.test.ts` (nuevo) | Verifica que cada ruta de `routes.tsx` tenga su rewrite en `vercel.json` y que direcciones inexistentes no lo tengan. Evita que una ruta nueva dé 404 al recargar. |
| `src/showroom/ShowroomStates.module.css` | `.loading { min-height: 100vh }`: el pie arranca fuera de la pantalla mientras carga el catálogo. |
| `src/legal/LegalLayout.tsx`, `PrivacyPage.tsx`, `TermsPage.tsx` | Prop `path` y `<link rel="canonical">`. |
| `index.html` | `og:image:height` 631 → 630 (medido: `og-cover.png` es 1200×630). |

## 5. Pruebas realizadas

| Prueba | Herramienta / comando | Resultado |
|---|---|---|
| Tests | `npm test` (Vitest) | Antes 486/486 · después **497/497** (11 nuevos) |
| Build de producción | `npm run build` (`tsc -b && vite build`) | OK; `dist/404.html` idéntico a `dist/index.html` (`cmp`) |
| Lint | `npm run lint` | 0 errores (2 warnings que ya existían, `MapCanvas.tsx`) |
| Ruteo de Vercel | `@vercel/routing-utils` (el mismo matcher que usa Vercel) sobre el `vercel.json` final | Rutas reales → app; `/no-existe`, `/app/x`, `/showroom/a/b/c` → 404; `.html` viejos → 308 |
| Estado HTTP en producción (antes) | `curl` | HTTP→HTTPS 308, www→apex 307, HSTS; `/no-existe-xyz` **200** |
| Responsive | Navegador integrado, iframes de 320/375/430/768/1024/1280/1440/1920 px sobre `/`, `/showroom`, `/privacidad`, `/terminos`, `/no-existe`, `/login`, `/bienvenida` | Sin scroll horizontal en las 56 combinaciones; un `h1` por página (la home tiene 2 con la bienvenida abierta, ver §8) |
| Estado de carga de /showroom (375×812) | Navegador integrado | Pie en y=964, fuera de los 812 px visibles |
| `noindex` del 404 | Lighthouse SEO sobre `/no-existe` | `is-crawlable` = 0 por `<meta name="robots" content="noindex">` (esperado) |

**Verificado después del merge** (18/12/2026): en el preview, desde Chrome con sesión de Vercel porque el
preview tiene Deployment Protection, y en producción con `curl`. `/no-existe`, `/app/x` y `/showroom/a/b/c`
→ 404, con la página de RouteEV y `noindex`; las rutas reales → 200; `/app/` y los `.html` viejos → 308.

## 6. Métricas (todas de laboratorio, Lighthouse 12, perfil móvil simulado salvo indicación)

| Página | Entorno | Perf | LCP | CLS | TBT |
|---|---|---|---|---|---|
| Home | producción | 93 | 3,1 s | 0 | 80 ms |
| Home (escritorio) | producción | 99 | 0,9 s | 0,008 | 0 ms |
| /showroom | producción | 71 | 4,9 s | 0,21 | 30 ms |
| /showroom **sin** corrección | build local\* | — | 4,7 s | **0,21** | — |
| /showroom **con** corrección | build local\* | — | 4,5 s | **0** | 10 ms |

\* `vite preview` con Chrome headless con `--disable-web-security` (solo ese perfil de prueba) para que la API
responda a `localhost`. Antes/después medidos en el mismo entorno. SEO, accesibilidad y buenas prácticas de la
home: 100/100/100. **No hay datos de campo** (CrUX/PostHog web-vitals) disponibles en esta auditoría.

## 7. Pendientes que requieren intervención externa

1. **Sitemap (`routeev-api`, alta) — en curso en routeev/routeev-backend#134.** Lista `/showroom/<marca>`
   (marcas con más de una línea) y `/showroom/<marca>/<línea>` en vez de `?modelo=`. La API replica las reglas de
   `src/showroom/catalog.ts`; con el catálogo de producción da las mismas 390 URLs que `buildCatalog`. Si la web
   cambia cómo arma esas URLs, `app/showroom_urls.py` de la API tiene que cambiar con ella.
2. **~~Preflight CORS~~ — no hacía falta.** La versión anterior del informe recomendaba agregar `Access-Control-Max-Age`.
   La API ya lo manda (7200 s, el tope de Chrome); la recomendación salió de una medición con navegador limpio.
3. **Search Console:** reenviar el sitemap cuando se mergee el de la API y revisar «Páginas» → «Soft 404».

## 8. Recomendaciones priorizadas

1. **Alta — Prerender de las páginas públicas** (`/`, `/showroom`, marcas, fichas, legales) en el build.
   Mejora el LCP (el `h1` viene en el HTML) y da vista previa propia a cada URL compartida. Es un cambio de
   arquitectura (render en el build + `hydrateRoot`): conviene decidirlo aparte.
2. **Media — /showroom:** pintar el hero (título y buscador) sin esperar el catálogo; solo el contador depende
   de los datos. Baja el LCP de /showroom al tiempo de JS (~2 s en lab). Cambia el estado de carga: decisión de UX.
3. **Baja — `site.webmanifest`** con íconos 192/512 desde el arte original del logo (no escalar el de 180 px).
4. **Baja — La home con la bienvenida abierta** tiene dos `h1` con el mismo texto (el del diálogo y el del hero).
   Googlebot la ve abierta: sin referrer, sin sesión. Pasar el del diálogo a `h2` es inocuo.
5. **Baja —** El logo del header usa `apple-touch-icon.png` (180 px, 7 KB) a 24–30 px; `logo-mark.png` (128 px,
   4 KB) alcanza si es el mismo arte.
