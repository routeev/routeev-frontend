# Recorrido

La lista de paradas dibujada como recorrido: un círculo para el origen, un cuadrado numerado por parada y un rombo para el destino, unidos por una línea en `route`.

- Cada parada muestra con cuánto llegás, cuánto cargás y hasta qué %, el tiempo y el costo, con los textos que ya existen.
- Debajo van los **avisos que ya existen**: horario caro, ocupación, equipo de 30 kW, sin cable, carga lenta, más el respaldo y lo que hay cerca a pie. Los avisos usan `warning-soft`. El respaldo y lo cercano son filas secundarias.
- El chip de estado chico en la parada es una *propuesta*. Si la única parada posible está en uso, va un aviso naranja que no bloquea el viaje (también *propuesta*: la API todavía no lo marca).
- Las mismas formas se usan en el mapa y en la caja de origen y destino.
- Los números de este ejemplo son ilustrativos.
