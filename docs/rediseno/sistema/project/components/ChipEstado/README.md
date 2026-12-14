# ChipEstado

Estado en vivo de una estación: solo tres valores y siempre con fuente y antigüedad en la línea de abajo.

- Alto 32 (web), 36 (ficha móvil) y 26 (parada del viaje, *propuesta*). Padding `0 12px 0 6px`, radio `radius-chip`, cuadro del ícono de 20 × 20 con `radius-xs`, texto 600 14.
- Se distinguen por el color, el ícono (rayo, reloj, raya) y el texto, nunca solo por el color.
- Sin dato o `desconocido`: el componente no se renderiza. No hay variante gris.
- La fuente va en `text-faint` 13: «según {fuente}, {hace}». Lleva `role="status"`.
- El reporte de la comunidad no usa este chip: va abajo, como texto con su hora.
- No se muestra en superficies públicas hasta que esté habilitado.
