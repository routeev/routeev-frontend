/**
 * El viaje de la home: Montevideo → Rivera en un BYD Dolphin al 100 %, calculado
 * con RouteEV. El trazado es el de OpenStreetMap, simplificado, en las
 * coordenadas de img/uruguay.webp (1000 x 760).
 */
export type Point = readonly [x: number, y: number];

export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 760;

export const ROUTE: readonly Point[] =
  "471 664 470 660 463 657 464 652 461 646 466 633 465 626 463 621 461 611 462 608 460 604 460 600 462 598 465 578 468 573 469 566 472 554 470 546 466 543 465 534 465 526 463 516 458 509 456 492 454 489 453 481 450 471 444 461 431 445 433 442 433 440 438 422 439 414 438 397 439 387 436 372 436 363 432 359 432 356 437 340 464 296 467 283 471 279 474 275 481 270 481 261 486 255 488 245 492 235 492 232 495 228 497 222 495 213 498 207 500 206 503 203 508 194 526 187 531 182 533 176 532 173 534 170 536 163 533 150 534 142 536 140 535 130 540 120 543 106 550 94 548 94"
    .split(" ")
    .reduce<[number, number][]>((points, value, i) => {
      if (i % 2) points[points.length - 1]![1] = Number(value);
      else points.push([Number(value), 0]);
      return points;
    }, []);

export const ORIGIN = ROUTE[0]!;
export const DESTINATION = ROUTE[ROUTE.length - 1]!;

const lengths = [0];
for (let i = 1; i < ROUTE.length; i++) {
  const [a, b] = [ROUTE[i - 1]!, ROUTE[i]!];
  lengths.push(lengths[i - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1]));
}

/** El punto a una fracción (0 a 1) del recorrido. */
export function pointAt(fraction: number): Point {
  const distance = Math.max(0, Math.min(1, fraction)) * lengths[lengths.length - 1]!;
  const i = Math.max(
    1,
    lengths.findIndex((l) => l >= distance)
  );
  const k = (distance - lengths[i - 1]!) / (lengths[i]! - lengths[i - 1]!);
  const [a, b] = [ROUTE[i - 1]!, ROUTE[i]!];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}

/** Dónde queda la parada (ANCAP Paso de los Toros), como fracción del recorrido. */
export const STOP_AT = 0.514;
