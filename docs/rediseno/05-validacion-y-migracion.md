# Rediseño de RouteEV · Fase 5: validación y plan de migración

13/12/2026. Figma: https://www.figma.com/design/AAPMr7k5eQ4rKQXTHqqAkh · Sistema (HTML): https://claude.ai/artifact/QfV2u9vaBZDoR6dNwLeuzk · Fuente de tokens: `docs/rediseno/sistema/project/tokens.json`.

No se tocó código de producción ni se hicieron commits.

## 1. Auditoría automática de las pantallas (Figma)

Revisé las 37 pantallas de la página «Pantallas» con un script de solo lectura, que no cambia nada en el archivo.

| Control | Resultado inicial | Corrección | Final |
|---|---|---|---|
| Rellenos de color sin variable | 0 | — | 0 |
| Trazos sin variable | 1 por pantalla de mapa | Es el anillo blanco del punto de tu posición: blanco fijo en los tres temas, a propósito | Documentado |
| Textos sin estilo | Logotipo «routeev» (16) e iniciales del avatar | Estilos nuevos `Marca/Logotipo` y `Marca/Iniciales` | 0 |
| Fuente equivocada por plataforma | DM Sans en la landing (web); Inter en la ficha móvil | Variante nueva de Botón «Web grande» (48, Inter); Segmento web en la landing; estilos de texto móviles en el chip | 0 |
| Áreas táctiles móviles < 44 px | Segmento (40) y botones de texto web (40) en 12 pantallas | Segmento móvil a 48; variante nueva de Botón «Móvil · Texto» (48, DM Sans) | 0, salvo el Switch |
| Switch móvil | 52 × 32 visual | El área táctil de 48 se resuelve en código con `hitSlop`, como en la app hoy | Documentado |

En el proceso apareció una regresión: al cambiar de variante, 16 botones perdieron su texto. Conecté las variantes nuevas a la propiedad Etiqueta y restauré cada texto. Después lo revisé con capturas.

## 2. Contraste (WCAG 2.1 AA)

Lo medí con script sobre los valores finales en Oscuro, Claro y Noche, y contra los mapas base reales de OpenFreeMap (`#0c0c0c` dark y `#f2f3f0` positron).

- **Texto:** todos los textos pasan 4,5:1 en sus fondos posibles. Los mínimos están en claro: `text-faint` 4,71 y `brand-text` 4,70.
- **Texto sobre relleno:** `on-brand` 10,0 / 6,7 / 8,3 y `on-danger` 4,62 / 5,48 / 5,1. Chips: «Disponible» 8,5 (oscuro) y 4,6 (claro).
- **Elementos no textuales (3:1):** `border-control` 3,6 a 3,9; ruta 11,8 / 3,1 / 8,9; ruta alternativa 3,6 / 3,2 / 3,8; destino 7,4 / 4,8 / 6,3.
- **Ajustes respecto del código de hoy, solo en claro:** `text-faint` (`#6b7684` → `#616c79`, porque hoy da 4,07), ruta `#0f9d72` (el `#12b886` da 2,3 sobre positron) y un borde de controles nuevo (el `--border-strong` de hoy no llega a 3:1).
- **Advertencia:** en claro, el botón primario `#12b886` contra el panel blanco da 2,6:1. No es obligatorio, porque el texto del botón contrasta 6,7, pero en claro el botón se percibe más débil.

**Lo que no se puede validar en Figma:** el orden de foco real, los anuncios del lector de pantalla y el texto agrandado del sistema. Quedan para la QA en código (sección 5).

## 3. Fidelidad: funciones que había que conservar

| Función (auditoría §5) | Dónde quedó | Estado |
|---|---|---|
| 3 modos con su explicación | Opción de modo: planificar web y móvil | ✓ |
| Paradas intermedias | «+ Agregar una parada» en planificar web | ✓ (falta el estado con paradas cargadas) |
| Ida y vuelta | Segmento «Solo ida / Ida y vuelta» | ✓ |
| ¿Tenés dónde cargar en el destino? | Segmento obligatorio con ayuda | ✓ |
| Margen en 3 tonos con consejo | Boleto: Con margen, Margen bajo y Crítico | ✓ |
| Desglose de tiempo y costo, peajes | Resultado web | ✓ |
| Clima en la ruta | Resultado web | ✓ (no está en el resultado móvil) |
| Avisos de parada (horario caro, 30 kW, sin cable, ocupación) | Fila de parada con aviso | ✓ (diseñado uno: horario caro) |
| Respaldo y lugares cerca a pie | — | ✗ Falta diseñar |
| Moneda regional (ARS/BRL) | — | ✗ Falta diseñar |
| Viaje en vivo (radar, velocidad, desvío, GPS) | Móvil y web | ✓ |
| Ficha: fotos, reseñas, reporte de la comunidad | Web y móvil (fotos y reseñas en su estado vacío) | ✓ |
| Reporte encolado sin conexión (móvil) | — | ✗ Falta el estado «Lo enviamos cuando vuelva la conexión.» |
| Reglas del chip (sin dato no se dibuja, fuente y hora, piso «menos de 1 min») | Chip y Línea de fuente; ficha sin dato | ✓ |
| La ruta nunca se bloquea por una estación ocupada | Aviso naranja que no bloquea (propuesta) | ✓ como propuesta |
| Tres paletas del móvil | Variables en 3 modos; viaje en vivo en Noche | ✓ |
| i18n ES/EN | Solo se diseñó en español | ⚠ Falta probar textos largos en inglés |
| Estaciones con filtros (pestaña Estaciones) | Pestaña presente | ✗ Falta diseñar la lista con filtros |
| Showroom: índice de marcas, búsqueda con IA, costos e IMESI | Ficha de modelo parcial | ⚠ Parcial |
| Perfil web: Viajes y gasto, Mi cuenta | Solo Mis autos | ⚠ Parcial |

No se inventaron funciones: todo lo que no existe está rotulado como *propuesta*. Los datos son reales (backend y documento) o están rotulados como ejemplo.

## 4. Plan de migración al código

### 4.1 Web (`src/styles/tokens.css`): cómo pasar de cada variable de hoy

Entre paréntesis, los usos actuales de cada una.

| Hoy | Pasa a | Cambia el valor | Nota |
|---|---|---|---|
| `--bg`, `--text`, `--text-muted` | `bg`, `text`, `text-muted` | No | |
| `--bg-panel` (95) | `surface` | No | |
| `--bg-panel-raised` (10) | `surface-raised` | Solo en claro: `#fff` → `#f0f3f6` | Revisar los 10 usos en claro |
| `--bg-sunken` (55) | `bg-sunken` | No | |
| `--bg-track` (33) | `bg-sunken` o `border` | No | Según sea pista o línea |
| `--border` | `border` | No | |
| `--border-soft` (36) | `border` | Sí, sube un poco | Revisar a la vista |
| `--border-strong` (85) | `border-control` donde marca un control; `border` donde decora | Sí (3:1) | **El de más riesgo:** clasificar uso por uso |
| `--text-faint` | `text-faint` | Solo en claro | |
| `--accent-astar` (111) | `brand` / `positive` según el significado | No (mismo valor) | Clasificar uso por uso; no cambia nada a la vista |
| `--accent-text` (59) | `brand-text` / `positive-text` | No | Ídem |
| `--accent-soft` (17), `--accent-astar-dim` (4) | `brand-soft` / `positive-soft` | No | |
| `--ok` (0) | `positive` | — | Hoy no se usa |
| `--button-primary-text` (22), `--button-primary-hover` (11) | `on-brand`, `brand-hover` | No | |
| `--accent-dijkstra` (5), `-dim` (1) | `route-alt` (rutas) / `warning` (avisos) | Sí: las rutas pasan a gris | También en `RouteLayers.tsx` y `NavigationMap.tsx` (hex escritos a mano) |
| `--warn`, `--warn-text`, `--warn-soft`, `--on-warn` | `warning*` | No | |
| `--danger` (15), `--danger-fill` (1) | `danger` (relleno) | Solo un ajuste en claro | |
| `--danger-text`, `--danger-soft`, `--error-text` (12) | `danger-text`, `danger-soft` | No | `--error-text` se une a `danger-text` |
| `--danger-line` (13), `--live-line` (2) | Se mantienen como tokens de componente | No | Bordes de avisos |
| `--accent-live`, `--live-text`, `--live-soft` | `live*` | No | |
| `--point-origin`, `--point-dest`, `--dest-text`, `--dest-soft` | `point-origin`, `point-dest` | No | |
| `--overlay` (2) | `scrim` | No | |
| `--overlay-hover` (16) | `hover` | No | |
| `--radius` (2), `--radius-sm` (6), `--radius-pill` (13) y 10 radios sueltos | `radius-xs/chip/control/dialog/sheet/round` | Sí | Se van las píldoras (excepto avatar y switch) |
| `--font-mono` (15) | `font-body` con `tabular-nums` | Sí | Sale JetBrains Mono |
| 835 paddings y gaps sueltos, 23 tamaños de fuente | `space-*` y estilos de texto | Sí | Hacerlo por pantalla, junto con cada rediseño |

### 4.2 Orden propuesto (cada paso es un PR chico y reversible)

1. **Tokens nuevos como alias.** Se agregan a `tokens.css` sin cambiar nada a la vista (`--brand: var(--accent-astar)`, etc.), junto con `border-control` y `hover`.
2. **Separar marca de positivo.** Se pasan los ~200 usos verdes a `brand*` o `positive*`. No cambia nada a la vista, porque tienen el mismo valor; lo que se gana es el significado.
3. **Ruta alternativa en gris.** Cambian `RouteLayers.tsx` y `NavigationMap.tsx`, y se definen los colores del mapa (`route`, `route-alt`, `route-casing`) en un solo lugar.
4. **Ajustes de contraste en claro.** `text-faint`, `border-control`, `route` y `surface-raised`.
5. **Tipografía y radios:** se saca JetBrains Mono, se aplica la escala de estilos y los radios.
6. **Pantallas, en el orden de la fase 4,** usando los componentes del sistema.
7. **Móvil (`src/theme/colors.ts`).** Se agregan `positive*`, `routeAlt`, `borderControl` y `hover`; se separa `accent` de lo que significa «disponible» (`accentInk`), y se unifican los textos del estado en vivo («En uso», la fuente, 6 h). El cambio de pines por operador por forma con insignia queda **pendiente de decidir con Edu**.

### 4.3 Riesgos

- **`--border-strong` (85 usos):** si se cambia de una sola vez, aparecen bordes más fuertes donde eran decorativos. Hay que clasificarlo.
- **Pruebas que comparan texto:** las de la landing (`LandingPage.test.tsx` busca «600») y las de textos del estado en vivo se rompen si se unifica la copy. Hay que actualizar las pruebas en el mismo PR.
- **Temporada de Halloween:** pisa `--bg`; hay que revisarla después de cada paso.
- **Estado en vivo:** hasta que esté habilitado, no se publica en superficies públicas.

## 5. QA en código, para cuando se implemente

- **Teclado:** el orden de foco en el panel de `/app` (pestañas → campos → modos → segmentos → botón) y el anillo de foco visible en todos los controles.
- **Lector de pantalla:** `role=status` en el chip y en la línea de fuente, `role=meter` en el medidor, `role=radiogroup` en modos y segmentos, `role=switch` en los switches.
- **Texto grande:** con el texto del sistema al 200 % (móvil) y con zoom del 200 % (web), nada se corta.
- **Inglés:** los textos son más largos y hay que revisar el boleto, las tarjetas y los segmentos.
- **Movimiento reducido:** con `prefers-reduced-motion`, sin shimmer ni animaciones de cámara largas.

## 6. Lo que quedó fuera o pendiente

- **Diseños faltantes:**
  - Lista de estaciones con filtros.
  - Respaldo y lugares cerca a pie en la parada.
  - Moneda regional.
  - Reporte encolado sin conexión.
  - Índice de marcas y búsqueda con IA del showroom.
  - Perfil web: Viajes y gasto, y Mi cuenta.
  - Bloque de costos e IMESI en la ficha del modelo.
  - Tamaño tablet (768).
- **Material oficial:**
  - SVG oficiales de Material Symbols Rounded (los íconos actuales son provisorios).
  - Botones oficiales de Apple y Google.
  - Insignias de App Store y Google Play.
  - Capturas reales de OpenFreeMap para presentar.
- **Decisiones:** pines por forma con insignia; chip en la parada del viaje; reporte comunitario debajo del oficial y «En uso» también en el móvil; banner sin conexión en naranja o neutro; cifras del sitio leídas del backend (328 / 600+ / 604; 261 / 301).
- **Limitaciones de Figma:** las sombras no cambian con el tema (el valor para claro está en la descripción del estilo).

## 7. Decisiones tomadas después de la validación (13/12)

| Tema | Decisión |
|---|---|
| Pines de estaciones | **Forma + insignia.** Pin neutro: círculo para UTE y cuadrado para las privadas. El estado en vivo va en una insignia chica, solo cuando hay dato. Reemplaza el color por red en la web y los 4 colores por operador en el móvil. En el mapa general del móvil se mantiene sin insignias. |
| Chip en la parada del viaje | **Sí.** Chip de 26 px con su fuente y hora, en el resultado de la web y del móvil, solo cuando hay dato. Nunca bloquea el viaje. |
| Oficial y comunidad | **El oficial arriba, la comunidad abajo.** El chip muestra siempre el estado oficial; el reporte de la comunidad va aparte, con su hora, y dura 6 h. El móvil se alinea a la web. |
| Banner sin conexión (móvil) | **Aviso naranja**, con el componente Aviso. |
| Cifras del sitio | **Redondeo fijo:** «600+» versiones de autos (modelos hay menos: 342 al 22/12/2026) y «300+» estaciones en todos los textos. Se actualizan a mano cuando cambie el orden de magnitud. |

Con estas decisiones, los componentes marcados *(propuesta)* en Figma (Pin de estación, chip de 26 y Reporte de la comunidad) pasan a ser el diseño acordado.

## 8. Estado de la implementación en la web (13/12)

Cada paso del §4.2 es un PR apilado sobre el anterior: tokens semánticos (#72), marca y positivo separados (#73), ruta alternativa en gris (#74), contraste en claro (#75), sin JetBrains Mono (#76); después las pantallas: planificador (#77), ficha de estación (#78), viaje en vivo (#79), landing (#80), showroom (#81), perfil (#82), arreglos de la revisión (#83) y login (#84).

**Diferencias con lo planeado, a propósito:**

- **`surface-raised` en claro sigue en blanco (`#fff`)**, no en `#f0f3f6`: se mantuvo así a propósito en el paso 4 (#75), y Figma quedó alineado con ese valor.
- **El `danger` de Figma es `--danger-fill` en el código:** el relleno rojo con texto blanco encima (4,62:1 en oscuro). El `--danger` del código, más claro en oscuro, es para íconos, bordes y marcadores. En Figma, la sintaxis web de la variable apunta a `var(--danger-fill)`.
- **Hover del botón rojo:** oscurece a `--danger-fill-hover` (`#b83636`, 5,8:1). Antes aclaraba a `--danger` y el texto blanco quedaba en 3,3:1.
- **El aviso sin conexión también va en naranja en la web:** la falla de carga del panel y de la lista de estaciones, no solo el banner del móvil.

**Figma y código, alineados.** Las 39 variables de color coinciden con lo que resuelve el navegador en oscuro y en claro (comparado con Playwright y el MCP de Figma). Para eso se re-aliasaron algunas variables del modo Claro y se agregaron cuatro primitivos: `verde/80`, `naranja/80`, `rojo/510` y `azul/560`. Los 6 radios ya coincidían.

**Implementado después de las pantallas:**

- Pines neutros con la red en la forma y el estado en una insignia.
- Chip de 26 px en cada parada.
- Reporte de la comunidad aclarado, con su vigencia de 6 h.
- 559 espaciados pasados a `space-*`, sin cambio visible.
- Hover solo con mouse.
- Barras de progreso con `transform`.
- Interruptor del radar.
- Se sacó la edición Halloween.
- Escala de tamaños de letra (17/12): siete tokens `--font-size-*` (11, 12, 13, 14, 15, 16 y 20 px) y 290 `font-size` pasados a ellos, sin cambio visible (comparado elemento por elemento en seis pantallas). Se llaman `--font-size-*` porque `--text-*` ya son los colores de texto y los atajos `--text-display-*`.
- Espaciados fuera de la grilla de 4 (17/12): 346 paddings, gaps y márgenes redondeados al múltiplo de 4 más cercano; en el empate (6, 10, 14, 18…) el padding sube y el gap o el margen baja. Los de 1 a 3 px quedan como están: son ajustes ópticos, no espaciado. Nuevos `--space-10` (40 px) y `--space-14` (56 px).
- Tamaños de letra sueltos (17/12): los medios píxeles suben al paso siguiente (11,5 → 12, 12,5 → 13, 13,5 → 14, 14,5 → 15); 17 y 18 px pasan a `--font-size-lead` (17); 19 a 20; y los títulos y cifras grandes a `--font-size-2xl` (24), `3xl` (28) y `4xl` (36). En el celular, los títulos de marca y de modelo quedan iguales (36 px; eran 40 y 34). Quedan en px, a propósito, los que van dentro de un dibujo o una marca: la velocidad del radar (9), el celular de la bienvenida (10), el logo de la bienvenida (22) y la cifra grande del mapa del hero (44).
- `--border-soft` y `--bg-track` clasificados (17/12): `--border-soft` solo se usa en divisores y bordes suaves. De los 32 fondos con `--bg-track`, 9 son rieles de barra; los otros 23 (botón elegido de un selector, avatares, hovers, esqueletos, chips) pasan a `--bg-fill`, nuevo, con el mismo valor en los dos temas. Sin cambio visible.
- En Figma (17/12): `superficie/bg-track`, `superficie/bg-fill` y `borde/border-soft`, que no estaban, con el valor del código en Oscuro (`azul/860`) y Claro (`neutro/90`, primitivo nuevo, `#e6eaee`). En el modo Noche, que el código no tiene, van provisoriamente a `neutro/860`.
- Navbar y pie (17/12): en el celular, Instagram pasa a la derecha del logo del pie en vez de quedar solo en una línea; en /privacidad y /terminos el pie ya no linkea a la página en la que estás; el idioma y el tema se aclaran al pasar el mouse; los links con forma de botón del header se achican al apretar, como los `<button>`; y los tamaños de letra que quedaban en px dentro de `font:` pasan a la escala (menos el logo del header, 21 px).
- Ficha de modelo en Figma (17/12): los bloques de costos, IMESI 2027 y la tabla «Cargar del 10 % al 80 %» (en el código el rango es del 10 al 80, no del 20), con los datos reales del BYD New E2 X GS, que es una versión con precio e IMESI. La tabla usa un componente nuevo, «Fila de carga». Solo escritorio: en el celular la tabla es una lista.
- Tamaños de letra dentro de `font:` (17/12): los PRs de la escala tomaron `font-size` pero no la forma abreviada `font: 600 18px/1.2 …`. 178 ya tenían un valor de la escala y pasan a su token sin cambio; 25 se redondean con la misma regla del paso anterior (18 → 17, 19 y 21 → 20, 22 → 24).

- Ficha de modelo en el celular en Figma (17/12): frame de 390 px con la página entera hasta la tabla de carga, que en el celular es una lista (componente nuevo «Fila de carga · celular»).
- Pasos nuevos en la escala de letra (17/12, decidido por Edu): `--font-size-section` (26 px) para títulos de pantalla en el celular y cifras medianas, y una escala display de 8 en 8: `--font-size-5xl` (40), `6xl` (48), `7xl` (56) y `8xl` (64). Los 17 tamaños que quedaban fuera pasan a esos pasos; dos se redondean hacia arriba: la autonomía grande de la ficha (44 → 48) y el título del índice de marcas (52 → 56). Solo los dos logos quedan en px (21).

- Navbar y pie en Figma (17/12): componentes nuevos «Navbar» (Landing, Showroom, Mapa, Perfil y Login), «Navbar · celular» y «Footer» (escritorio y celular), iguales a `LandingHeader`, `LoginPage` y `LandingFooter`. Reemplazan la navbar vieja en los 13 frames web y el pie de la landing. En los 7 frames de /app la navbar pasó arriba de todo, como en producción, y el panel se quedó solo con las pestañas. El logo va como texto, sin el ícono; el interruptor de temporada no está porque es temporal.

**Sigue pendiente:** nada del rediseño. Lo que queda son decisiones de producto ya anotadas arriba (por ejemplo, los pines por operador en el móvil).
