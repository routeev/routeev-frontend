# MedidorBateria

Medidor de batería de 10 celdas, cada una vale 10 %. Reemplaza la barra genérica en el inicio del móvil, en planificar y en el resultado.

- El color sigue los niveles del producto: `positive` (alta o con margen), `warning` (media o margen bajo) y `danger` (baja o crítica). El nivel **siempre va escrito** al lado.
- La cifra grande va en Space Grotesk y la autonomía con «≈».
- `role="meter"` con su valor. En planificar, el medidor es un control (stepper de ±5 %), no solo lectura.
