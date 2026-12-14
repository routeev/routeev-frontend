# Rediseño de RouteEV · Fase 1: auditoría y plan

12/12/2026. Solo lectura: no se tocó código de producción, no hay commits ni PR.

> **Actualización 13/12:** se dejó de lado la dirección A (violeta). El sistema **mantiene los colores actuales del código**, con las mejoras de uso de la fase 2. Ver la sección 12. Lo que sigue sobre la A queda como registro.

## 0. Qué se pudo inspeccionar y qué no

| Fuente | Estado |
|---|---|
| `rebranding-A-contexto-para-edu.md` | Leído completo. |
| `Prompt_Redisenio_Profesional_RouteEV.md` | Leído completo. |
| `Rebranding_RouteEV_direcciones_de_color.html` | Las dos copias de Descargas son idénticas (mismo MD5). Desempaqueté los 11 tableros y los rendericé. **Vi como imagen 7 de 11**: Web, /app oscuro, Móvil inicio, planificar, resultado, ficha y Estado en vivo. No miré visualmente /app claro, Tokens, Crítica ni Poco margen (sus valores están en el .md). |
| Canvas original en claude.ai | **No accesible**: pide iniciar sesión en claude.ai. Usé el HTML descargado, que es el mismo canvas exportado. |
| Web `routeev-frontend` `main` (`4e7701b`) | Auditada (este worktree). |
| Backend `routeev-backend` `main` (`7f44873`) | Clonado en solo lectura; revisé los módulos. La auditoría del backend es parcial: solo lo que afecta a lo que se muestra. |
| Móvil `routeev-movil` `master` (`f23fcba`) | Clonado en solo lectura; auditado. |
| **Hallazgo:** `routeev-movil/Rediseño de RouteEV/design_handoff_routeev_mobile/` | Hay un **sistema de diseño móvil de alta fidelidad anterior a la A** (README, prototipo y «Sistema de Diseño» en HTML). El documento de rebranding no lo menciona y es la base real de `src/theme/*` del móvil. |
| Figma | Hay un conector de Figma en esta sesión. Para la fase 3 hace falta saber qué archivo o equipo usar. |

## 1. Arquitectura actual

**Web**: Vite, React 19, TypeScript y CSS Modules. Zustand, React Query y React Router 7. Hay dos motores de mapa: Leaflet con capa MapLibre para `/app`, y MapLibre nativo para la navegación. El basemap es OpenFreeMap. Hay i18n ES/EN y PostHog.
- Rutas: `/` (landing), `/login`, `/app` (planificador, protegido), `/profile`, `/showroom/:marca?/:linea?`, `/bienvenida`, `/privacidad` y `/terminos`.
- Temas: `tokens.css` con `:root` oscuro y `[data-theme=light]`. **El tema claro solo aplica a `/app` y `/profile`.** Landing, showroom, login y legales son siempre oscuros (decisión explícita en `src/theme/theme.ts`). Además hay una temporada de Halloween con `data-season`.

**Móvil**: Expo (SDK 57) y expo-router. Pestañas: Viajar, Autos y Perfil. Pantallas apiladas: planificar, rutas, viaje, estación, reportar, modelo, agregar, editar y showroom. MapLibre nativo. Los íconos son Material Icons (`@expo/vector-icons`). Tokens en `src/theme/colors.ts`, con tres paletas: **oscura, clara y «Noche»** (la Noche es solo para el viaje en vivo). Tipos en `type.ts`, y además `layout.ts` y `motion.ts`.

**Backend**: FastAPI, Valhalla y PostgreSQL. Hay módulos de clima, peajes, POIs, radares, tarifas, costo regional, cotizaciones, plan múltiple y estado de estaciones.

## 2. Inventario de funcionalidad (clasificado)

**Implementado (web y móvil salvo aclaración)**
- Planificador con 3 modos (Más eficiente, Lo antes posible, Económico), paradas intermedias, ida y vuelta (con tramos), la pregunta «¿Tenés dónde cargar en el destino?», invertir origen y destino, usar mi ubicación y tocar el mapa.
- Resultado: tono de margen en **3 niveles** (Con margen, Margen bajo, Crítico) con consejo; tiempo desglosado (manejo, tráfico y carga); costo desglosado (energía en casa, energía, recargas y peajes); peajes con monto parcial; cargador más cercano al destino; clima en la ruta (Open-Meteo); viaje sin paradas; sin ruta, con causas (sin cable Tipo 2, GB/T).
- Paradas: cuánto cargás, tiempo y costo, cobro por ocupación, **aviso de horario caro**, avisos del equipo (30 kW, sin cable, carga lenta AC), cargador de respaldo y comercios a pie.
- Viajes regionales (Florianópolis y Buenos Aires), con moneda ARS/BRL según el BCU.
- Viaje en vivo con navegación, aviso de radar y aviso de velocidad.
- Estaciones: lista con filtros (Todas, Rápidas, UTE, Privadas), ficha, fotos, reseñas con estrellas, reporte de la comunidad y «Cómo llegar».
- Showroom (marca, línea y modelo) con simulador de viaje; perfil con autos, historial de viajes y cuenta; login con Google (y Apple en el móvil).

**Parcial**
- Estado en vivo: la web ya tiene `StationStatusChip`. El móvil lo muestra distinto (ver §4).
- Tema claro web: existe, pero solo en `/app` y `/profile`.
- Tokens web: hay escala de espaciado y de tipografía, pero **casi no se usa** (ver §3).

**Propuesto (canvas o documento, no existe)**
- Chip de estado al lado de la parada del viaje; aviso «la única parada está en uso» (necesita un campo nuevo en la API); insignia de estado en el pin; red distinguida por forma; mostrar `desde`; sección «lo que todavía no hace».

**Futuro o bloqueado**
- Estado en vivo para las redes que hoy no lo tienen.

## 3. Problemas de UI/UX y de sistema (medidos en el código)

1. **El verde de marca está mucho más esparcido de lo que dice el documento.** El documento habla de 107 usos de `--accent-astar`. Medí 111, pero además hay `--accent-text` (59), `--accent-soft` (17), `--accent-astar-dim` (4) y `--button-primary-hover` (11): **son unos 200 puntos de color verde** a clasificar entre marca y estado positivo, no 107. `--ok` sigue con 0 usos.
2. **El naranja ya significa dos cosas.** La ruta alternativa se pinta con `--accent-dijkstra` (`#f2a154`, en `RouteLayers.tsx`), y es el mismo valor que «En uso» y que el aviso. El documento solo detecta el choque con el pin de UTE.
3. **Choque nuevo del violeta en el móvil.** Los pines del mapa general se pintan **por operador**: UTE en azul `#4f9dff`, eONE en amarillo, DISA en rosa y **Evergo en violeta `#9b8cff`**. Con la A, Evergo queda casi igual a la marca. El documento dice que el mapa móvil «no marca estado», pero no dice que pinta por red, ni que hay un aro de estado cuando hay un reporte reciente.
4. **El sistema de tokens existe pero no se usa.** En la web hay 835 márgenes y paddings en px a mano contra 3 usos de `--space-*`; 23 tamaños de fuente distintos (con 11,5, 12,5, 13,5 y 14,5 px); 10 radios distintos (16 px 61 veces, 12 px 51, 10 px 35, 14 px 23); `--text-mono-data` y `--shadow-panel` sin uso; 153 hex sueltos en módulos CSS. Breakpoints improvisados: 640, 760, 860, 900, 1024, 1100, 1200, 1240 y 1280.
5. **No hay iconografía compartida.** La web tiene SVG inline repartidos en 5 archivos (`*Icons.tsx`) y el móvil usa Material Icons. No hay un set común.
6. **JetBrains Mono sigue viva** en la web (15 usos de `--font-mono`). El documento ya la saca.
7. **Cifras de producto que no coinciden entre sí.** La landing dice «328 modelos» (héroe, cómo funciona) y «600+» (franja de cifras); el panel de `/app`, «328»; la landing, «261 estaciones»; el backend, 301 estaciones y 604 versiones; el handoff móvil, «630 modelos». El tablero Web del canvas suma **«63.800+ intersecciones»**, que **no está en la landing actual**, aunque el documento dice que usa «las mismas cifras». Hay que verificarlo antes de usarlo.
8. **El canvas simplifica de más el producto real.** El tablero `/app` muestra origen, destino, auto, modo, botón e itinerario. **Le faltan** las paradas intermedias, ida y vuelta, la pregunta del cargador en destino, el resultado completo (desgloses, peajes, clima, 3 tonos de margen), los avisos de parada, el respaldo, los POIs, la pestaña Estaciones con filtros, el viaje en vivo y los estados vacío, carga y error. Si se pasa así a Figma, el diseño «elimina funcionalidad» por omisión.
9. **El margen tiene 2 tonos en el canvas y 3 en el código.** El canvas usa «con margen» y «poco margen»; el código, Con margen, Margen bajo y Crítico.
10. **Mapa ilustrado vs. mapa real.** Los tableros dibujan Uruguay; la app usa OpenFreeMap gris. Hay que diseñar la capa propia (ruta, paradas, pines, controles) sobre capturas del basemap real, en los dos temas.

## 4. Contradicciones entre fuentes (hay que resolverlas antes de diseñar)

| Tema | Documento A | Handoff móvil (implementado) | Código |
|---|---|---|---|
| Radios | 8 px en botones y cajas, 6 px en el chip | 16 en botones y tarjetas, 24 en las hojas, 999 en los badges | Web: 10 valores; móvil: el handoff |
| «Sin datos» | No se dibuja | Chip punteado y regla de 24 h | Web: nada. Móvil: punteado y «24 h», con la API cortando a las 6 h |
| Ocupado | «En uso» | «Ocupada» | El móvil dice las dos cosas: `ui.ts` «Ocupada», `ruta.ts` «En uso», el reporte «Ocupado» |
| Pregunta de prioridad | Se mantiene (canvas) | **Eliminada**, se reemplaza por comparar 3 rutas | El móvil la mantiene y además tiene «Recomendada» |
| Paleta Noche | No la menciona | Definida | Implementada en el móvil; hay que pasarla a la A |
| Tema claro | «Los dos temas, misma calidad» (prompt) | Claro, oscuro y auto | Web: claro solo en `/app` y `/profile` |
| Halloween | El fondo `#1f182f` choca | — | Web y móvil con temporada |

## 5. Lo que hay que preservar sí o sí

Los tres modos y su explicación, las paradas intermedias, ida y vuelta, la pregunta del cargador en destino, el margen en 3 tonos con consejo, los desgloses de tiempo y costo, los peajes, el clima, los avisos de parada (30 kW, sin cable, horario caro, ocupación), el respaldo, los POIs, la moneda regional, el viaje en vivo (radar y velocidad), la ficha con fotos, reseñas y reportes, el reporte encolado sin conexión (móvil), las reglas del chip (sin dato no se dibuja nada; fuente y antigüedad siempre visibles; piso «hace menos de 1 min»), la ruta que nunca se bloquea por una estación ocupada, las tres paletas del móvil y el i18n ES/EN.

## 6. Riesgos

- **Estado en vivo:** hasta que esté habilitado, ningún entregable público (landing o redes) puede mostrarlo como disponible. En Figma, todo lo que tenga estado en vivo va marcado como «interno/propuesta».
- **Duplicar sistemas:** el móvil ya tiene un sistema documentado. Si se hace otro desde cero, quedan dos verdades. La A tiene que **evolucionar el handoff**, no reemplazarlo.
- **Alcance de la migración de color:** unos 200 puntos en la web, más el móvil, más los colores escritos a mano en mapas y la temporada. Es trabajo de ingeniería real, que se planifica después de Figma.
- **Contraste del violeta como relleno:** `#b18cf2` con texto `#1a0f2e` está bien. En claro, `#6b3fd1` con blanco está bien. Pero los pines y la ruta violeta sobre el basemap gris claro todavía no se midieron.
- **Cifras inventadas o desactualizadas** pasando a Figma como si fueran reales (ver §3.7).

## 7. Oportunidades

1. Un set de íconos único (por ejemplo, Material Symbols Rounded, que ya usa el handoff) exportado a SVG para la web: así la iconografía queda compartida.
2. Tokens en tres capas: **primitivos** (escala violeta, neutros con tinte violeta y semánticos), **semánticos** (`brand`, `positive`, `warning`, `danger`, `live`, `route-*`, `pin-*`) y **de componente**. Así la separación entre `--accent-astar` y `--ok` deja de ser un parche.
3. La ruta alternativa en gris (como ya decidió el handoff móvil): libera el naranja para que signifique solo aviso.
4. Pines: la red por forma y el estado por insignia (propuesta del canvas), extendida al móvil para reemplazar los 4 colores por operador.
5. Un componente «Resumen de viaje» que responda en orden las 8 preguntas del prompt (de dónde, a dónde, auto, autonomía, recorrido, paradas, batería al llegar, tiempo y costo), igual en las dos plataformas en contenido aunque no en forma.

## 8. Plan propuesto

**Fase 2: dirección visual (consolidar la A).** Principios (5 o 6, accionables). Paleta en tres capas, con contraste medido en los dos temas y sobre el basemap real. Paleta Noche con la A. Escala tipográfica unificada a partir de la del móvil, mapeada a Inter en la web. Radios: hay que decidir entre 8 y 16 (ver preguntas). Reglas de composición, mapa incluido. Entregable: un documento con los tokens y una página de referencia.

**Fase 3: design system.** Si hay archivo de Figma: variables (primitivos, semánticos y modos claro, oscuro y noche), estilos de texto y componentes con variantes y estados, con Auto Layout. Orden: foundations → primitivos (botón, campo, segmentado, switch, chip/badge, banner, toast, skeleton) → dominio (selector de auto, medidor de batería, chip de estado, pin de estación, parada, resumen de viaje, ficha de estación) → patrones (hoja inferior en el móvil, panel lateral en la web, vacío, error, sin conexión).

**Fase 4: pantallas**, por prioridad: (1) planificador y resultado en `/app` (web) y en planificar y rutas (móvil); (2) ficha de estación; (3) inicio móvil; (4) viaje en vivo; (5) landing; (6) showroom, autos y perfil; (7) login. Cada una con sus estados (vacío, cargando, error, sin conexión) y en los breakpoints 1440, 1024, 768 y 390.

**Fase 5: validación.** Contraste (script), recorrido contra el inventario del §5 pantalla por pantalla, teclado y foco, áreas táctiles, revisión cruzada entre web y móvil, y un plan de migración de tokens para ingeniería.

## 9. Decisiones que necesito antes de la fase 2

1. ~~¿La A evoluciona el handoff móvil existente o lo reemplaza?~~ **Decidido el 12/12: lo evoluciona.** El handoff es la base (escala tipográfica, grilla de 8, áreas táctiles, semántica de estados, paleta Noche, patrones de hoja inferior) y la A le cambia la marca, los valores de color y lo que se decida en los puntos siguientes.
2. **Radios. Decidido: mixto.** 8 px en controles y cajas en las dos plataformas, 20 px arriba en las hojas del móvil y 6 px en el chip de estado.
3. **Prioridad. Decidido: se mantienen los 3 modos** como selector previo. Se rediseña el selector, sin cambiar la lógica. Comparar 3 rutas queda como propuesta futura.
4. **Tema claro. Decidido: solo en el producto** (`/app` y `/profile`, con la misma calidad que el oscuro). El sitio público sigue siempre oscuro.
5. **Estado en vivo en web y móvil:** las 6 filas de la tabla del documento, sobre todo quién gana entre el estado oficial y la comunidad.
6. **Pines:** ¿forma por red e insignia de estado en los dos, abandonando los 4 colores por operador del móvil?
7. **Figma. Decidido: archivo nuevo**, con variables, estilos y componentes con variantes. Riesgo: la cuenta conectada está en el plan Starter (gratis) con asiento de solo lectura («View»). Puede que no deje crear ni editar archivos, y es probable que limite los modos de las variables, que necesitamos para claro, oscuro y noche. Lo confirmo al empezar la fase 3. Si no alcanza, hay dos salidas: pasar a un asiento Full o Professional, o usar colecciones separadas por tema.
8. **Cifras:** ¿cuál es la fuente para los modelos y las estaciones (¿se leen de la API?) y se confirma «63.800+ intersecciones»?

## 10. Fase 2: entregada (12/12)

- La fuente es `docs/rediseno/sistema/project/`: `tokens.json`, `README.md` (libro de marca) y `components/*`.
- Página publicada (privada): https://claude.ai/artifact/QfV2u9vaBZDoR6dNwLeuzk
- Contraste medido con `tools/contrast.py` (scratchpad de la sesión) contra el basemap real de OpenFreeMap. Previews revisados en oscuro y claro. **El tema Noche no tiene previews**: sus valores solo se midieron por contraste.
- Siguen abiertos y marcados como propuesta: pines por forma con insignia, chip en la parada, reporte de la comunidad debajo del oficial, «En uso» también en el móvil, y títulos del producto en formato oración.

## 11. Fase 3 (Figma): en curso, frenada por el plan Starter

Archivo: https://www.figma.com/design/mF0njepAqLyPhhbqnQHoKt

**Hecho:**
- Variables: `Primitivos` (80), `Color` (38 semánticas con alias, scopes, code syntax `var(--…)` y, en la descripción de cada una, sus valores Claro y Noche), `Espaciado` (10) y `Radio` (6).
- 22 estilos de texto y 2 de elevación.
- Componentes: Íconos (14, dibujo provisorio), Botón (28 variantes), Campo (5), Opción de modo (6), Switch (4), Chip de estado (9) y Pin de estación (8).
- Revisados con captura: íconos, botón, campo, opción de modo y switch. **Chip y pin no se llegaron a revisar.**

**Límites del plan Starter que encontramos:**
- 1 modo por colección: solo existe «Oscuro».
- 3 páginas por archivo: quedaron Fundamentos, Componentes y Ejemplos.
- **Tope de llamadas al MCP de Figma:** se alcanzó y frenó el trabajo.

**Pendiente:**
- Componentes de viaje: marcador, fila de parada, medidor, boleto y caja de origen y destino.
- Avisos: banner, toast y skeleton.
- Documentación en Fundamentos y ejemplos.
- Modos Claro y Noche.

### Fase 3, actualización: archivo nuevo en la cuenta educativa (13/12)

El archivo de trabajo pasa a ser https://www.figma.com/design/AAPMr7k5eQ4rKQXTHqqAkh, en la cuenta de ORT con plan estudiante. Tiene 3 modos y 5 páginas. El archivo anterior, en la cuenta Starter, queda obsoleto.

- **Variables:** `Primitivos` (82); `Color` (39 semánticas en Oscuro, Claro y Noche, con alias, scopes y code syntax); `Espaciado` (10); `Radio` (6).
- **Estilos:** 22 de texto y 2 de elevación.
- **Componentes, en 3 páginas:**
  - Íconos (14).
  - Acciones y formularios: Botón (28), Campo (5), Opción de modo (6) y Switch (4).
  - Estado y mapa: Chip de estado (9), Línea de fuente y Pin de estación (8).
  - Viaje y avisos: Marcador de recorrido (3), Celda (4), Medidor de batería (3), Fila de parada (3), Boleto (3), Caja de recorrido, Aviso (4), Toast y Skeleton (3).
- **Documentación:** la página Fundamentos tiene los colores en los 3 temas lado a lado, la tipografía, el espaciado y los radios. La página Ejemplos arma el panel del planificador en oscuro y claro con instancias.
- **Token nuevo:** `hover`. Se detectó al probar el tema claro y se sumó a `tokens.json` y al README.
- **Pendiente o limitaciones:**
  - Íconos provisorios (falta el SVG oficial de Material Symbols).
  - Las sombras no cambian por tema: el estilo de elevación es el del oscuro, y el valor de claro está en su descripción.
  - Las muescas del boleto usan `bg` y sobre el mapa no coinciden del todo.
  - Los componentes son web (Inter): los equivalentes móviles en DM Sans se hacen en la fase 4, con las pantallas.

## 12. Cambio de decisión: colores actuales (13/12)

Se deja de lado la dirección A. El sistema usa la paleta que ya está en el código: `tokens.css` de la web para oscuro y `colors.ts` del móvil para claro y Noche. Todo lo demás se mantiene: tipografía, radios, componentes, estructura de tokens y las mejoras de uso del color.

**Mejoras que se mantienen:**
- Marca y estado positivo en tokens separados, aunque hoy tengan el mismo valor.
- Ruta alternativa en gris, para que el naranja no se confunda con «En uso».
- `border-control` con contraste 3:1.
- Token `hover`.

**Ajustes de contraste en claro, para pasar AA:**
- `text-faint`: de `#6b7684` a `#616c79`.
- La ruta usa `#0f9d72`.

**Actualizado:**
- `docs/rediseno/sistema/project/tokens.json` y el `README.md`.
- La página HTML del sistema (https://claude.ai/artifact/QfV2u9vaBZDoR6dNwLeuzk).
- Las variables de Figma en los tres modos: 81 colores base nuevos; los violetas de marca se eliminaron y queda solo el del destino. Los componentes se actualizaron solos porque están conectados a las variables. Revisé con capturas el panel de ejemplo en oscuro y claro, el chip y el pin.

**Diferenciación:** con el verde de siempre, la identidad propia queda en la forma: boleto, recorrido, medidor y tipografía.

## 13. Fase 4, primera tanda: flujo de planificar (13/12)

En la página «Pantallas» del archivo de Figma, armadas solo con instancias del sistema (0 imágenes, todo editable):

- **Web `/app`, 1440 × 900:** Planificar (oscuro) y Resultado (oscuro y claro). Además, los estados del panel «Calculando» y «Sin ruta».
- **Móvil, 390 × 844:** Planificar (oscuro) y Resultado (oscuro y claro), con DM Sans.
- **Componentes nuevos:**
  - **Segmento**, para elegir entre dos opciones. «¿Tenés dónde cargar en el destino?» y «Solo ida / Ida y vuelta» son preguntas obligatorias de dos opciones, no un switch. El ejemplo anterior lo mostraba mal y quedó corregido.
  - **Pestaña del panel**, **Barra de pestañas móvil** y **Agarre de hoja**.

**Notas:**
- **Mapa:** no pude capturar automáticamente OpenFreeMap porque las teselas no cargan en Chrome sin interfaz. Va un área del color del mapa base, rotulada; la ruta, las paradas y los pines van encima, conectados a los tokens. Para presentar, conviene pegar una captura real debajo.
- **Datos:** los del ejemplo de la landing (BYD Dolphin, Montevideo → Rivera, 24 %). Desgloses, clima, pines y el 40 % de «Sin ruta» son ilustrativos y están rotulados. Saqué una autonomía de «≈ 427 km» que había inventado.
- **Pendiente:**
  - El ícono de Perfil de la barra móvil es provisorio.
  - Las variantes móviles de Campo y Opción de modo se resolvieron cambiando el estilo de texto en la instancia. Más adelante conviene hacer variantes propias.
  - Las sombras de elevación no cambian con el tema.

**Próximas tandas propuestas:**
1. Ficha de estación (web y móvil).
2. Inicio móvil (Viajar).
3. Viaje en vivo (paleta Noche).
4. Landing.
5. Showroom, Autos y Perfil.
6. Login.

## 14. Fase 4, segunda tanda: ficha de estación (13/12)

**Pantallas** (página «Pantallas», con el scroll completo para ver todo el contenido):
- **Web `/app`, oscuro y claro.** El orden es el del código: Volver, nombre y ubicación, chip con su fuente, Fotos (vacío), Conectores, datos (Dirección, Departamento, Operador, Se paga con), Cómo llegar, «¿Cómo está ahora?» (reporte de la comunidad), «Dejá tu reseña» e «Ir hasta acá desde mi ubicación». En el mapa, la estación seleccionada aparece más grande y con halo.
- **Móvil, oscuro.** Una hoja sobre el mapa con «Parada 1 de tu viaje», el chip de 36, Potencia máx. / Precio / Distancia, Conectores, el reporte, «Volver a las rutas» y «Cómo llegar».
- **Móvil, sin dato en vivo.** Una red privada: no se dibuja ningún chip, queda el reporte de la comunidad con su hora y el precio desconocido va como «—».

**Componentes nuevos:** Fila de dato, Fila de conector, Dato destacado, Reporte de la comunidad (sin reporte y con reporte), Fotos vacío y Reseñas («Dejá tu reseña»). Íconos nuevos: enchufe, estrella, persona, cámara, navegar y volver. La barra de pestañas del móvil ya usa el ícono real de Perfil.

**Datos:**
- La estación de ejemplo usa solo datos del documento: ANCAP Paso de los Toros, Ruta 5 km 251,100, UTE Mueve, 2 × CCS2 de 60 kW con cable, $ 11,8/kWh y 237 km.
- «Disponible, hace 2 min» es de ejemplo.
- No se inventaron promedios de reseñas ni coordenadas.
- Cada pantalla con estado en vivo lleva una nota: es un diseño a validar antes de publicarse.

**Pendiente:** los botones del reporte miden 48 de alto en el móvil, pero vienen del componente web. Conviene una variante móvil propia.

## 15. Fase 4, tercera tanda: inicio del móvil (13/12)

**Pantallas** (página «Pantallas», fila de y = 4700):
- **Inicio (Viajar), oscuro y claro:** mapa a pantalla completa con pines sin estado (respeta la decisión del móvil), tu posición en azul con halo y el botón «Mi ubicación». La hoja tiene el auto con «Cambiar auto», el medidor «Batería ahora», el buscador «¿A dónde vas?», los Recientes y la barra de pestañas.
- **Estados, con los textos reales de `ui.home`:**
  - Sin auto: «Agregá tu auto» y «Elegir mi auto».
  - Sin conexión: «Sin conexión · algunas funciones no están disponibles.».
  - Error: «No pudimos cargar tu auto» y «Reintentar».

**Componentes nuevos:** Buscador (web y móvil) y Fila reciente.

**Datos de ejemplo:** los recientes (Rivera, Punta del Este), el 60 % de batería y la ubicación de los pines.

**A decidir:** el banner de sin conexión usa el tono de aviso (naranja). El handoff móvil lo mostraba neutro (`raised`). Lo dejo en aviso porque avisa que algo no va a funcionar.

## 16. Fase 4, cuarta tanda: viaje en vivo (13/12)

**Hallazgo:** el viaje en vivo real **no es navegación giro a giro**. `viaje.tsx` lo dice explícitamente: no hay indicaciones de giro en el plan, así que la tarjeta superior muestra el próximo hito (la próxima carga o el destino) con su distancia. El handoff móvil dibujaba «Seguí por Ruta 9» con un ícono de giro, y eso no existe. El diseño sigue al código.

**Pantallas** (página «Pantallas», fila de y = 5700):
- **Móvil:**
  - Viaje en vivo en **Noche** (la paleta automática con tema oscuro) y en claro.
  - Estados:
    - Buscando GPS: tarjeta «Buscando señal de GPS…» y cifras en «—».
    - Desvío y radar: «Te alejaste de la ruta calculada», «Radar · Adelante: …» y el aviso de desvío con los km.
    - ¡Llegaste!: «El viaje quedó guardado en tu historial.» y «Volver al inicio».
  - Abajo: Llegada, Restan y Al llegar, la próxima carga, silenciar avisos (64 px) y «Terminar viaje».
- **Web `/app`, en viaje:** «En viaje», «En ruta...», Recorrido, Batería, Tiempo y Velocidad, el consejo de velocidad (`speedAdvisory`), el radar, «Vibrar al acercarme a un radar» y «Cancelar viaje». El mapa muestra el tramo recorrido en gris y lo que falta en verde.

**Componentes nuevos:** Tarjeta de hito (próxima carga, destino, aviso, buscando GPS), Próxima carga y Botón de ícono (48 y 64). Ícono nuevo: altavoz.

**Datos de ejemplo:** las cifras del viaje y la hora de llegada son ilustrativas. Los textos de estado y los avisos son los reales de `viaje.ts`, `map.liveTrip` y `map.speedAdvisory`.

**Para decidir:** la tarjeta «Próxima carga» existe solo en el móvil. Unificarla en la web sería una propuesta; no la agregué.

## 17. Fase 4, quinta tanda: landing (13/12)

**Pantallas** (página «Pantallas», x = 4200 en adelante), siempre en oscuro como decidimos:
- **Desktop 1440.** El orden es el de `LandingPage.tsx`, con su copy real:
  - Encabezado.
  - Hero: título grande en minúsculas, el mapa sin marco con la ruta y el boleto apoyado encima.
  - «Hecho con datos reales»: 19, 7 y 600+, en una fila con divisiones finas.
  - Demo de batería: selector de 100, 80 y 60 % y el boleto.
  - «Cuatro pasos, sin cuenta.», con las formas del recorrido.
  - Preguntas frecuentes con la primera abierta.
  - «Probalo con tu auto.», en web y en el celular.
  - Pie.
- **Móvil 390.** Recompuesta en una columna, no achicada:
  - En el hero, el mapa se reemplaza por el boleto, para que la respuesta vaya primero.
  - Las cifras van en filas.
  - Los pasos usan las filas del recorrido.
  - Las preguntas aparecen cerradas.

**Datos:** los de `BatteryDemo.tsx` (100 % → 24 %, 6 h 15, ≈ $U 740; 80 % → 12 %, 6 h 25, ≈ $U 790).

**Sin estado en vivo:** la sección «lo que todavía no hace» del canvas no se incluye. La regla es no mostrar estado en vivo en nada público hasta que esté habilitado.

**A resolver en la copy real:** dice 328 modelos y 261 estaciones en el hero, en los pasos y en las preguntas, pero 600+ en la franja de cifras. Hay que unificar leyendo las cifras del backend. Quedó marcado en la pantalla.

**Pendientes:** las insignias de App Store y Google Play están como botón de texto (falta el material oficial de cada tienda) y falta el tamaño tablet (768).

## 18. Fase 4, sexta tanda: Autos, Perfil y Showroom (13/12)

**Pantallas:**
- **Móvil:**
  - **Autos · Mis autos:** la tarjeta del auto activo, con borde, ✓ y «Activo»; la otra tarjeta; «+ Agregar auto».
  - **Autos · Showroom:** «Buscar entre 604 modelos» y las filas del catálogo, con la autonomía real grande.
  - **Perfil:** «Tu consumo» con períodos y el historial vacío (texto real), Preferencias (Tema y radares), Cuenta y «Cerrar sesión».
- **Web 1440:**
  - **Perfil · Mis autos:** secciones a la izquierda (Mis autos, Viajes y gasto, Mi cuenta), tarjetas de autos y el aviso real sobre GB/T.
  - **Showroom · ficha de modelo (BYD Dolphin):** migas, foto vacía (texto real), «Acá también se lo conoce como E2 y BYD E2.», «Viene en 3 versiones · elegí la tuya», Autonomía real, Batería, Consumo y Carga máxima, «Fabricante: 340 km», «Simular un viaje con este auto» y «Usar este auto en la app».

**Componentes nuevos:** Tarjeta de auto (activo o no), Fila de catálogo y Fila de ajuste.

**Datos reales** de `routeev-backend/data/ev_models.json`:
- BYD Dolphin: 44,9 kWh, 16,9 kWh/100 km, 60 kW, 266 km aproximados y 340 km homologados.
- Seagull EV300: 30,08 kWh, 30 kW, 224 km.
- El resto de las versiones Dolphin y Seagull del catálogo.

No se inventaron viajes ni gastos: el historial va vacío. El usuario es genérico («Usuario de ejemplo»).

**Pendientes:**
- En la ficha del modelo falta el bloque de costos (cada 100 km y batería entera), el IMESI y la tabla «Cargar del 20 % al 80 %». Dependen de tarifas y del pliego, y conviene diseñarlos con datos reales.
- Faltan el índice de marcas del showroom, Viajes y gasto, y Mi cuenta en la web.

## 19. Fase 4, séptima tanda: login (13/12). Fase 4 completa

**Pantallas** (fila de y = 8100):
- **Web:** «Iniciar sesión | Crear cuenta», Google, «o», correo y contraseña («Mínimo 10 caracteres.»), «¿Olvidaste tu contraseña?» e «Iniciar sesión». Hay una versión con error de correo y su texto real.
- **Móvil:** «Entrá a tu cuenta para calcular tu próxima ruta.», Apple, Google, correo, contraseña, «Entrar», «¿Olvidaste tu contraseña?», «Crear una cuenta nueva» y la tarjeta «Explorar catálogo sin cuenta». También con su versión de error.

**Nota:** los botones de Apple y Google se muestran como lugar reservado. En el producto van los botones oficiales: `AppleAuthenticationButton` y Google Identity Services.

**Resumen de la fase 4.** 7 tandas, con pantallas web y móviles:
- Planificar y resultado, ficha de estación, inicio, viaje en vivo, landing, Autos, Perfil, Showroom y login.
- Los estados de cada una (cargando, vacío, error, sin conexión, sin dato en vivo, sin ruta, GPS perdido) y el tema claro donde corresponde.
- Todo hecho con instancias del sistema, sin imágenes y con datos reales o rotulados como ejemplo.

**Siguiente: fase 5 (validación).**

## 20. Fase 5: validación (13/12)

Ver `05-validacion-y-migracion.md`. Ahí están la auditoría automática de las 37 pantallas (con sus correcciones), el contraste medido, la tabla de fidelidad contra las funciones a conservar, el plan de migración de tokens para la web y el móvil, la QA pendiente en código y la lista de lo que quedó afuera.
