# RouteEV

Sistema de diseño común de la web (`routeev-frontend`) y de la app móvil (`routeev-movil`). **Mantiene los colores actuales del código** (decisión del 13/12: se deja de lado la dirección A «violeta propio»). **Evoluciona** el sistema de diseño móvil que ya existe (`Rediseño de RouteEV/design_handoff_routeev_mobile`): se conservan su escala tipográfica, la grilla de 8, las áreas táctiles, la semántica de estados, la paleta Noche y el patrón de hojas sobre el mapa. Lo nuevo son los radios, la estructura de tokens y las mejoras de uso del color.

Estado: **propuesta para validar**. Todavía no se tocó código. Lo que sigue marcado *(propuesta)* no existe en el producto.

## Principios

1. **Primero la respuesta, después el detalle.** Cada pantalla de viaje contesta en este orden: ¿llego?, ¿dónde cargo?, ¿cuánto tardo y cuánto sale? La cifra grande es una sola por pantalla: el % con el que llegás.
2. **El color significa algo.** Verde es RouteEV, *tu* ruta y lo que está bien (alcanza, disponible): marca y estado positivo comparten valor, pero son tokens distintos. Violeta: solo el destino. Naranja: cuidado. Rojo: no. Azul: vos, ahora. Ningún color se usa para decorar, y ningún estado se dice solo con color: siempre va con un ícono, una forma o un texto.
3. **Honestos con el dato.** Todo estado lleva su fuente y su antigüedad al lado. Si no hay dato, no se dibuja nada. Las estimaciones van con «≈», lo desconocido con «—» y los ejemplos se marcan como ejemplo.
4. **El mapa manda.** La interfaz se apoya en el mapa sin taparlo. Hay una sola elevación sobre el mapa y adentro de los paneles no hay sombras ni cajas dentro de cajas.
5. **Precisos sin ser fríos.** Cifras tabulares en Space Grotesk y frases cortas en el español de acá («Llegás con 24 %», no «Batería estimada al arribo: 24 %»).
6. **Cada plataforma en su idioma.** Web y móvil comparten tokens, íconos, reglas y textos, pero no fuerzan componentes idénticos: en la web hay panel lateral y teclado; en el móvil, hojas, pulgar y 48 px de área táctil.

## Color

Hay tres capas: **primitivos** (los hex de esta página), **semánticos** (los tokens, el único nivel que usa el código) y **de componente** (los define cada plataforma a partir de los semánticos).

Hay tres temas. **Oscuro** es el de siempre. **Claro** tiene la misma jerarquía y es solo para el producto: `/app` y `/profile` en la web, y la app móvil. El sitio público sigue siempre oscuro. **Noche** es solo para el viaje en vivo cuando el tema es oscuro o automático. Los valores son los de hoy: `tokens.css` de la web para oscuro, y `colors.ts` del móvil para claro y Noche (en claro coinciden casi todos; donde difieren, se toma el del móvil, que ya separa relleno y texto para pasar AA).

| Familia | Relleno | Texto | Qué significa | Nunca |
|---|---|---|---|---|
| Marca (verde) | `brand` | `brand-text` | RouteEV, botón primario, tu ruta, paradas, pestaña activa, selección | — |
| Positivo (verde) | `positive` | `positive-text` | la batería alcanza, «Disponible», «Con margen» | — |
| Aviso | `warning` | `warning-text` | «En uso», «Margen bajo», horario caro, aviso de equipo | identificar redes o rutas |
| Peligro | `danger` | `danger-text` | «Fuera de servicio», «Crítico», errores, borrar | — |
| En vivo | `live` | `live-text` | tu posición, el viaje en curso | — |
| Destino | `point-dest` | — | el rombo del destino (violeta, como hoy) | otra cosa |

**Qué cambia respecto del código de hoy (solo uso, no paleta):**
- `--accent-astar` se separa en `brand*` y `positive*`. Hoy valen lo mismo, así que **no cambia nada a la vista**; sirve para que «alcanza» y «disponible» no dependan del color de marca. `--ok` existe pero tiene 0 usos: pasa a ser `positive`.
- `--accent-dijkstra` (naranja de la ruta alternativa) desaparece: las alternativas van en `route-alt`, gris. El naranja queda solo para aviso, así no se confunde con «En uso».
- Pines por operador en el móvil (azul, amarillo, rosa, violeta, gris): se reemplazan por `pin` neutro más la forma *(propuesta, ver Mapa)*.
- `border-control` (nuevo): el `--border-strong` de hoy no llega a 3:1, así que campos y switches no tenían un borde visible. `hover` = `--overlay-hover` de hoy.
- Tres ajustes de contraste en claro: `text-faint` pasa de `#6b7684` (4,07:1, no pasa AA) a `#616c79`; `route` usa `#0f9d72` (el valor actual del mapa) porque el relleno `#12b886` da 2,3:1 sobre positron; y el texto verde es `#0b7a58`.

**Contraste medido (WCAG 2.1).** Todos los textos pasan 4,5:1 en sus fondos posibles en los tres temas. Mínimos: `text-faint` en claro 4,71; `brand-text` en claro 4,70 sobre `bg`. Texto sobre relleno: `on-brand` 10,0 / 6,7 / 8,3; `on-danger` 4,62 / 5,48 / 5,1. Chips «Disponible»: 8,5 (oscuro) y 4,6 (claro). Sobre el basemap de OpenFreeMap: ruta 11,8 / 3,1 / 8,9; ruta alternativa 3,6 / 3,2 / 3,8; destino 7,4 / 4,8 / 6,3. **Ojo:** en claro, el botón primario `#12b886` contra el panel blanco da 2,6:1; no hace falta por norma (el texto del botón pasa), pero en claro el botón se ve menos que en oscuro.

**Temporada de Halloween.** Su fondo violeta `#1f182f` ya no choca con la marca, pero sí queda cerca del violeta del destino: que la temporada cambie la decoración y no el `bg`.

## Tipografía

- **Space Grotesk** es la display: títulos y cifras grandes, siempre con `tabular-nums`. En la landing, los títulos van **en minúsculas** (es la voz de marca). **En el producto, los títulos de pantalla van en formato oración** («Planificar viaje»): una interfaz toda en minúsculas se lee como un estilo y no como información *(refinamiento propuesto sobre el canvas, para validar)*.
- **Inter** en la interfaz web. Las cifras chicas van en Inter 600 con `tabular-nums`. **JetBrains Mono sale** (hoy tiene 15 usos).
- **DM Sans** en el móvil, con la escala del handoff sin cambios.
- Una cifra va con su unidad a la mitad del tamaño, en `text-muted`, sobre la misma línea base. Hay 23 tamaños de fuente distintos en la web, con medios píxeles. Quedan reducidos a los estilos de esta página.
- No hay etiquetas en mayúsculas ni `letter-spacing` positivo.

## Espaciado, grilla y breakpoints

- Base 4: `space-1` a `space-24`. En el móvil manda la grilla de 8 del handoff, con márgenes laterales de 24.
- **Web, producto (`/app`):** el mapa ocupa todo y el panel es de ancho fijo. Por debajo de `bp-md` (768) el panel es una hoja inferior con tres alturas. De 768 a 1023, un panel de 360. De 1024 a 1439, un panel de 400. Desde 1440, un panel de 440.
- **Web, landing:** 12 columnas, máximo 1200, márgenes de 24, 40 o 64 según el ancho. Ritmo vertical de 48, 64 o 96.
- Se reemplazan los 9 breakpoints que hay hoy (640, 760, 860, 900, 1024, 1100, 1200, 1240 y 1280) por los 5 de `breakpoints`.

## Radios, bordes y elevación

- Radios (decidido el 12/12): `radius-control` de 8 en botones, campos, tarjetas y el boleto; `radius-chip` de 6; `radius-xs` de 4; `radius-sheet` de 20 arriba en las hojas; `radius-dialog` de 12. `radius-round` solo para lo que es circular de verdad. **No hay píldoras**: «Con margen» es texto verde, no una cápsula.
- Bordes: 1 px. Lo seleccionado va con fondo `brand-soft` y un borde interior de 1 px en `brand`, más un ícono o un cambio de peso, para no depender del color.
- Elevación: `elevation-float` es para todo lo que flota sobre el mapa. `elevation-overlay` es solo para diálogos y menús. **Adentro de un panel no hay sombras**: se separa con divisores, con filas o con `surface-raised`.
- No hay gradientes, ni glass, ni brillos.

## Forma: cada bloque tiene la forma de lo que es

Viene de la crítica del canvas y se mantiene:
- **Resultado del viaje** = boleto perforado (`radius-control` y una línea de corte punteada con muescas).
- **Paradas** = una línea de recorrido: origen (círculo), paradas (cuadrado numerado, `radius-xs`) y destino (rombo).
- **Datos** = una fila con divisiones finas, no tarjetas.
- **Modos** = una lista con su explicación, no tres botones sueltos.
- **Batería** = un medidor de 10 celdas, cada celda vale 10 %.
- **Origen y destino** = una sola caja con el recorrido dibujado al costado.

## Iconografía

**Material Symbols Rounded**, peso 400, grade 0. Tamaño 24 en el móvil y 20 en la web densa. FILL 0 por defecto y FILL 1 cuando está activo o seleccionado. Es el set del handoff móvil. La web deja sus 5 archivos de SVG propios (`*Icons.tsx`) y exporta los mismos símbolos a SVG, para que las dos plataformas compartan los íconos.

Íconos de dominio: `bolt` (disponible y pin), `schedule` (en uso), `remove` (fuera de servicio, raya), `ev_station`, `route`, `directions_car`, `toll`, `speed` y `warning`.

## Mapa

El basemap es OpenFreeMap (`dark` y `positron`) y **no se recolorea**. Con la marca se pinta solo nuestra capa:
- **Ruta elegida:** `route`, 6 px, con un casing de 2 px en `route-casing`. **Alternativas** y tramos no activos: `route-alt`, 4 px.
- **Origen:** círculo con anillo en `point-origin`. **Destino:** rombo violeta en `point-dest`. **Paradas:** cuadrado numerado de 24 en `brand` con el número en `on-brand`.
- **Estaciones:** pin neutro `pin`. La red se dice con la forma: círculo para UTE y cuadrado para las privadas. El estado va en una insignia de 12 px arriba a la derecha, con el mismo ícono del chip. Sin dato, no hay insignia *(propuesta, para decidir con Edu)*.
- **Tu posición:** `live` con halo `live-soft`. Los clusters van neutros.
- **Controles del mapa:** botones de 40 (web) o 48 (móvil) en `surface` con `elevation-float`, agrupados en una sola columna.

## Estado en vivo de los cargadores

Reglas, que ya están en el código de la web y se mantienen:
1. Sin dato no se dibuja nada. `desconocido` cuenta como sin dato.
2. La fuente y la antigüedad van siempre al lado, nunca en un tooltip: «según la fuente oficial, hace 2 min». La antigüedad se redondea para abajo y el piso es «hace menos de 1 min».
3. «Disponible», «En uso» y «Fuera de servicio». Los mismos textos en web y móvil *(propuesta: hoy el móvil dice «Ocupada»)*.
4. El reporte de la comunidad va aparte y abajo, con su hora. Nunca reemplaza al estado oficial *(propuesta)*. Dura 6 h, como devuelve la API.
5. Una estación en uso nunca bloquea el viaje.
6. **No se anuncia en nada público** hasta que esté habilitado.

## Voz y textos

Español rioplatense, voseo, segunda persona y frases cortas. Se usan los textos que ya tiene la app (ver los diccionarios `src/i18n/dictionaries/es`). No se inventan textos nuevos en Figma sin marcarlos. Las cifras del producto (modelos, estaciones) **se leen del backend o no se muestran**: hoy la web dice 328 y también 600+, y 261 estaciones. Los datos de ejemplo se rotulan «Ejemplo».

## Accesibilidad

AA como mínimo y medido. Foco visible con `focus-ring` de 2 px separado 2 px. Áreas táctiles de 48 en el móvil (64 en el viaje en vivo) y controles de 40 en la web. Nada se dice solo con color. Los estados se anuncian a los lectores de pantalla (`role=status` para el chip y la fuente). Se respetan `prefers-reduced-motion` y el tamaño de texto del sistema.

## Movimiento

`duration-fast` 150 para cambios de estado, `duration-base` 250 para entradas, y `duration-camera` 500 para la cámara del mapa. Curva `ease-standard`. En el móvil se mantienen los springs `snappy` y `gentle`. Nada se anima solo para llamar la atención.
