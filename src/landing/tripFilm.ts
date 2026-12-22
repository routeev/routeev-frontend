import { DESTINATION, ORIGIN, ROUTE, STOP_AT, pointAt, type Point } from "./tripRoute";

/**
 * La película de la home: el trazo verde del título se aleja hasta el mapa
 * entero y el viaje se muestra solo, con la app avanzando al lado.
 *
 * Va aparte de React porque cambia en cada cuadro: todo sale de `t` (los
 * milisegundos transcurridos), así que pausar congela la escena completa y
 * saltar a cualquier momento la deja igual que si hubiera llegado sola.
 * TripStory.tsx pone el HTML y marca con data-p cada pieza que esto mueve.
 */

/** Los textos que cambian mientras corre (del diccionario). */
export interface FilmTexts {
  destination: string;
  percent: (n: number) => string;
  onRoute: string;
  charging: string;
  arrived: string;
  calculate: string;
  calculating: string;
  start: string;
  cancel: string;
  pause: string;
  resume: string;
  replay: string;
}

type Pieza =
  | "inicio"
  | "viaje"
  | "app"
  | "frases"
  | "trazo"
  | "tierra"
  | "borde"
  | "ruta"
  | "mvd"
  | "rivera"
  | "parada"
  | "auto"
  | "p1"
  | "p2"
  | "p3"
  | "escribe"
  | "cursor"
  | "cuerpo"
  | "enviaje"
  | "pct"
  | "barra"
  | "km"
  | "bat"
  | "min"
  | "vel"
  | "estado"
  | "accion"
  | "accion-t"
  | "gira"
  | "control"
  | "control-t";

type Estado = "espera" | "corre" | "pausa" | "fin";

/** Escala y desplazamiento sobre las coordenadas del mapa. */
interface Camara {
  s: number;
  x: number;
  y: number;
}

interface Medidas {
  chico: boolean;
  W: number;
  H: number;
  cam0: Camara;
  todo: Camara;
  ejeX: number;
  ejeY: number;
  s1: number;
  grosor: number;
  /** Alto de cada pantalla de la app; `lleno` es el de la segunda sin recortar. */
  altos: number[];
  lleno: number;
  cuerpo: number;
}

interface Marcha {
  km: number;
  bat: number;
  min: number;
  lugar: Point;
  modo: "ruta" | "carga" | "llego";
  quieto: boolean;
}

const ETAPAS = [0, 3000, 7000, 10000],
  FIN = 18000;
const tramo = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const suave = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const sale = (k: number) => 1 - (1 - k) ** 4;
const leve = (k: number) => k - (Math.sin(2 * Math.PI * k) / (2 * Math.PI)) * 0.75; // arranca y frena de a poco
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

// Zoom puro entre dos cámaras: la escala va en progresión geométrica
function entre(a: Camara, b: Camara, k: number): Camara {
  const s = a.s * (b.s / a.s) ** k,
    q = Math.abs(b.s - a.s) < 0.01 ? k : (s - a.s) / (b.s - a.s);
  return { s, x: mezcla(a.x, b.x, q), y: mezcla(a.y, b.y, q) };
}
/* ---------- Datos del viaje ---------- */
function marcha(t: number): Marcha {
  const a = leve(tramo(t, 10400, 13200)),
    c = tramo(t, 13400, 14700),
    b = leve(tramo(t, 14900, 17200));
  const km = 261 * a + 246 * b;
  return {
    km,
    bat: 100 - 75 * a + 64 * c - 70 * b,
    min: 192 * a + 40 * c + 183 * b,
    lugar: pointAt(STOP_AT * a + (1 - STOP_AT) * b),
    modo: b >= 1 ? "llego" : a >= 1 && b <= 0 ? "carga" : "ruta",
    quieto: a <= 0,
  };
}
const horas = (minutos: number) => {
  const m = Math.round(minutos),
    h = Math.floor(m / 60);
  return h ? `${h} h${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`;
};

/** Arranca la película dentro de `root` y devuelve cómo desmontarla. */
export function mountTripFilm(root: HTMLElement, textos: FilmTexts): () => void {
  const $ = (id: Pieza) => root.querySelector<HTMLElement>(`[data-p="${id}"]`)!;

  /* ---------- Cámara: escala y desplazamiento sobre el viewBox ---------- */
  let G = {} as Medidas;
  function medir() {
    const ini = $("inicio").getBoundingClientRect(),
      v = $("viaje").getBoundingClientRect();
    const app = $("app").getBoundingClientRect(),
      fr = $("frases").getBoundingClientRect();
    const chico = window.innerWidth < 900,
      W = v.width,
      H = v.height;
    // Inicio: un tramo ampliado; el punto de salida cae justo en el borde de abajo
    const s0 = ini.height / 62;
    const sal = chico
      ? { x: 453, y: 483, en: 0.86 * W }
      : { x: 435.7, y: 344, en: Math.max(0.43 * W, app.right - v.left + 70) };
    const cam0 = { s: s0, x: sal.en - sal.x * s0, y: -sal.y * s0 };
    // Todo Uruguay
    const lado = chico && app.left - v.left > W * 0.4; // teléfono acostado
    let abajo = lado ? H - 22 : chico ? app.top - v.top - 20 : H - 62;
    let arriba = chico ? fr.bottom - v.top + 44 : 134;
    let ejeX = lado
      ? (app.left - v.left) * 0.66
      : chico
        ? W * 0.5
        : (app.right + fr.left) / 2 - v.left;
    // Pantalla baja: el mapa sube al costado de la frase
    if (chico && abajo - arriba < 170) {
      arriba = 104;
      if (!lado) {
        ejeX = W * 0.64;
        abajo -= 26;
      }
    }
    const s1 = (abajo - arriba) / 570;
    const ejeY = (arriba + abajo) / 2 + (chico ? 6 : 0);
    const todo = { s: s1, x: ejeX - 491 * s1, y: arriba - 94 * s1 };
    G = {
      chico,
      W,
      H,
      cam0,
      todo,
      ejeX,
      ejeY,
      s1,
      grosor: chico ? 3 : 4.2,
      altos: [],
      lleno: 0,
      cuerpo: 0,
    };
    // Alto de cada pantalla de la app
    G.altos = (["p1", "p2", "p3"] as const).map((id) => {
      const e = $(id),
        h = e.hidden;
      e.hidden = false;
      const a = e.offsetHeight;
      e.hidden = h;
      return a;
    });
    G.lleno = G.altos[1]!;
    G.altos[1] = Math.min(G.altos[1]! - 130, 520);
    // Trazo del inicio
    const p = $("trazo");
    const ys = ROUTE.filter((q) => q[1] <= sal.y + 24 && q[1] >= sal.y - 110).reverse();
    p.setAttribute(
      "d",
      "M" +
        ys
          .map((q) => [
            (q[0] * s0 + cam0.x).toFixed(1),
            (q[1] * s0 + cam0.y + ini.height).toFixed(1),
          ])
          .join(" ")
    );
    p.setAttribute("stroke-width", (G.grosor * s0).toFixed(1));
  }
  const centrada = (p: Point, s: number): Camara => ({
    s,
    x: G.ejeX - p[0] * s,
    y: G.ejeY - p[1] * s,
  });
  function camara(t: number, auto: Point): Camara {
    const zp = G.s1 * (G.chico ? 2.3 : 1.75),
      zv = G.s1 * (G.chico ? 1.9 : 1.55);
    if (t < 3000) return entre(G.cam0, G.todo, suave(tramo(t, 0, 1700)));
    const parada = centrada(pointAt(STOP_AT), zp);
    if (t < 9500) return entre(G.todo, parada, suave(tramo(t, 6900, 8000)));
    // El auto va adelante y la cámara lo acompaña
    const seg = centrada([mezcla(491, auto[0], 0.6), mezcla(379, auto[1], 0.72)], zv);
    if (t < 12000) return entre(parada, seg, suave(tramo(t, 9500, 10900)));
    return entre(seg, G.todo, suave(tramo(t, 16300, 17700)));
  }

  const frases = [...$("frases").children];
  const texto = (e: HTMLElement, s: string) => {
    if (e.textContent !== s) e.textContent = s;
  };
  const poner = (id: Pieza, p: Point, cam: Camara, op: number, esc: number) => {
    const e = $(id);
    e.setAttribute(
      "transform",
      `translate(${(p[0] * cam.s + cam.x).toFixed(1)} ${(p[1] * cam.s + cam.y).toFixed(1)}) scale(${esc.toFixed(3)})`
    );
    e.setAttribute("opacity", op.toFixed(2));
  };
  const pantalla = (id: Pieza, op: number, y = 0) => {
    const e = $(id);
    e.hidden = op <= 0;
    e.style.opacity = String(op);
    e.style.transform = `translateY(${y.toFixed(1)}px)`;
  };

  /* ---------- La película: todo sale de t, así pausar congela la escena entera ---------- */
  function dibujar(t: number) {
    const m = marcha(t),
      cam = camara(t, m.lugar),
      s = cam.s;
    const zoom = tramo(t, 0, 1700);

    // Mapa
    const tierra = $("tierra");
    tierra.style.transform = `translate(${cam.x.toFixed(1)}px,${cam.y.toFixed(1)}px) scale(${s.toFixed(4)})`;
    tierra.style.opacity = tramo(zoom, 0.42, 0.8).toFixed(3);

    // Ruta: al alejarse se recoge hacia Montevideo; en la etapa 2 se dibuja entera
    const largo = t < 3000 ? 1 - suave(tramo(t, 250, 1500)) : suave(tramo(t, 3000, 4500));
    const d =
      "M" +
      ROUTE.map((p) => (p[0] * s + cam.x).toFixed(1) + " " + (p[1] * s + cam.y).toFixed(1)).join(
        "L"
      );
    const ancho = Math.max(G.grosor * s, G.chico ? 4 : 5.5);
    for (const id of ["borde", "ruta"] as const) {
      const e = $(id);
      e.setAttribute("d", d);
      e.setAttribute("stroke-width", (id === "ruta" ? ancho : ancho + 5).toFixed(1));
      e.setAttribute("stroke-dasharray", `${largo.toFixed(4)} 2`);
      e.style.display = largo > 0.002 ? "" : "none";
    }

    // Marcadores
    const llega = (a: number, b: number) => sale(tramo(t, a, b));
    const m1 = llega(1250, 1600),
      m2 = llega(2050, 2400),
      m3 = llega(7600, 7950);
    poner("mvd", ORIGIN, cam, m1, mezcla(0.9, 1, m1));
    poner("rivera", DESTINATION, cam, m2, mezcla(0.9, 1, m2));
    poner("parada", pointAt(STOP_AT), cam, m3, mezcla(0.85, 1, m3));
    poner("auto", m.lugar, cam, llega(10000, 10250), 1);

    // Pantalla 1
    const letras = Math.round(tramo(t, 1450, 2050) * 6);
    texto($("escribe"), textos.destination.slice(0, letras));
    $("cursor").style.opacity = t < 2300 ? "1" : "0";
    pantalla("p1", 1 - tramo(t, 3900, 4060));

    // Pantalla 2, y su scroll hasta la parada
    if (!G.chico)
      $("cuerpo").style.height =
        mezcla(
          mezcla(G.altos[0]!, G.altos[1]!, suave(tramo(t, 3900, 4300))),
          G.altos[2]!,
          suave(tramo(t, 10000, 10400))
        ).toFixed(1) + "px";
    const e2 = tramo(t, 4000, 4250) * (1 - tramo(t, 10000, 10160));
    const baja = Math.max(0, G.lleno - G.cuerpo);
    pantalla("p2", e2, -baja * suave(tramo(t, 6900, 7700)));

    // Pantalla 4
    pantalla("p3", tramo(t, 10100, 10350));
    $("enviaje").dataset.modo = m.modo;
    const k = m.km / 507;
    texto($("pct"), textos.percent(Math.floor(k * 100 + 1e-6)));
    $("barra").style.transform = `scaleX(${k.toFixed(4)})`;
    texto($("km"), String(Math.round(m.km)));
    texto($("bat"), String(Math.round(m.bat)));
    texto($("min"), horas(m.min));
    texto($("vel"), m.modo === "ruta" && !m.quieto ? "81" : "0");
    texto(
      $("estado"),
      m.modo === "llego" ? textos.arrived : m.modo === "carga" ? textos.charging : textos.onRoute
    );

    // Botón del pie: es siempre el mismo
    const modo = t < 2750 ? "" : t < 4050 ? "calcula" : t < 10050 ? "inicia" : "cancela";
    const bot = $("accion");
    bot.dataset.modo = modo;
    texto(
      $("accion-t"),
      {
        "": textos.calculate,
        calcula: textos.calculating,
        inicia: textos.start,
        cancela: textos.cancel,
      }[modo]
    );
    const toque = Math.max(
      Math.sin(Math.PI * tramo(t, 2550, 2850)),
      Math.sin(Math.PI * tramo(t, 9700, 10000))
    );
    bot.style.transform = `scale(${(1 - 0.035 * toque).toFixed(3)})`;
    $("gira").style.transform = `rotate(${(t * 0.5) % 360}deg)`;

    // Frases
    const et = ETAPAS.filter((x) => t >= x).length - 1;
    frases.forEach((f, i) => f.toggleAttribute("data-on", i === et || (t >= FIN && !G.chico)));
  }

  /* ---------- Reproducción ---------- */
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
  let t = 0,
    estado: Estado = "espera",
    visible = false,
    antes = 0,
    cuadro = 0,
    terminado = false;
  const control = $("control");
  function rotular() {
    control.dataset.e = estado === "espera" ? "corre" : estado;
    control.style.visibility = estado === "espera" ? "hidden" : "";
    texto(
      $("control-t"),
      { espera: textos.pause, corre: textos.pause, pausa: textos.resume, fin: textos.replay }[
        estado
      ]
    );
  }
  function paso(ahora: number) {
    cuadro = 0;
    if (estado !== "corre" || !visible) return;
    t = Math.min(FIN, t + Math.min(50, antes ? ahora - antes : 16));
    antes = ahora;
    dibujar(t);
    if (t >= FIN) {
      estado = "fin";
      rotular();
    } else seguir();
  }
  function seguir() {
    if (!cuadro) cuadro = requestAnimationFrame(paso);
  }
  function correr() {
    estado = "corre";
    antes = 0;
    root.dataset.partio = "";
    rotular();
    seguir();
  }
  function alternar() {
    if (estado === "corre") {
      estado = "pausa";
      rotular();
    } else {
      if (estado === "fin") t = 1700;
      correr();
    }
  }
  control.addEventListener("click", alternar);
  const mirador = new IntersectionObserver(
    ([e]) => {
      if (!e) return;
      // "De verdad en pantalla": ocupa el 65 % de la ventana para arrancar
      const ocupa =
        e.intersectionRect.height / Math.min(window.innerHeight, e.boundingClientRect.height);
      visible = ocupa > 0.2;
      if (estado === "espera" && ocupa >= 0.65 && !quieto.matches) correr();
      else if (estado === "corre" && visible) {
        antes = 0;
        seguir();
      }
    },
    { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }
  );
  mirador.observe($("viaje"));

  function acomodar() {
    medir();
    // Alto visible con la pantalla del resultado puesta (en ventanas bajas la app se achica)
    if (!G.chico) $("cuerpo").style.height = G.altos[1]! + "px";
    G.cuerpo = $("cuerpo").clientHeight;
    dibujar(t);
  }
  function preferencia() {
    if (quieto.matches) {
      t = FIN;
      estado = "fin";
      root.dataset.partio = "";
    }
    rotular();
    acomodar();
  }
  quieto.addEventListener("change", preferencia);
  preferencia();
  const medidor = new ResizeObserver(acomodar);
  medidor.observe($("viaje"));
  medidor.observe($("inicio"));
  void document.fonts?.ready.then(() => {
    if (!terminado) acomodar();
  });

  return () => {
    terminado = true;
    cancelAnimationFrame(cuadro);
    mirador.disconnect();
    medidor.disconnect();
    control.removeEventListener("click", alternar);
    quieto.removeEventListener("change", preferencia);
  };
}
