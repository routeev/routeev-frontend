export const showroom = {
  meta: {
    indexTitle: "Showroom de autos eléctricos en Uruguay — RouteEV",
    indexDescription:
      "Buscá tu auto eléctrico por marca y mirá sus números de verdad: autonomía real, batería, cuánto tarda en cargar y cuánto sale en pesos en la red de carga de Uruguay.",
    ogTitle: "Showroom: autos eléctricos con sus números de verdad",
    ogDescription:
      "Autonomía real, batería, tiempo de carga y costo en pesos en la red de carga de Uruguay. Por marca, sin crear cuenta.",
    searchTitle: (q: string) => `Resultados para «${q}» — Showroom RouteEV`,
    brandTitle: (brand: string) =>
      `Autos eléctricos ${brand} en Uruguay — autonomía, batería y carga`,
    brandDescription: (brand: string, models: number) =>
      `${models === 1 ? "El modelo eléctrico" : `Los ${models} modelos eléctricos`} de ${brand} del catálogo, con autonomía real, batería, cuánto tardan en cargar y cuánto salen en pesos en Uruguay.`,
    modelTitle: (name: string) => `${name} — autonomía, batería y carga en Uruguay`,
    modelDescription: (name: string, km: string, kwh: string) =>
      `${name}: ${km} km de autonomía real, ${kwh} kWh de batería. Cuánto tarda en cargar y cuánto salen 100 km en la red de carga de Uruguay, calculado con datos reales.`,
    modelOgTitle: (name: string, km: string) => `${name}: ${km} km de autonomía real en Uruguay`,
    notFoundTitle: "No está en el catálogo — Showroom RouteEV",
  },
  index: {
    title: "Buscá tu auto\neléctrico.",
    intro: (models: string, brands: number) =>
      `${models} modelos de ${brands} marcas, con su autonomía real, cuánto tardan en cargar y cuánto salen en pesos.`,
    examples: "Por ejemplo:",
    searchLabel: "Buscar en el catálogo",
    searchPlaceholder: "Marca o modelo",
    searchPlaceholderShort: "Buscar marca o modelo",
    clearSearch: "Borrar búsqueda",
    allTitle: (n: number) => `Las ${n} marcas`,
    models: (n: number) => (n === 1 ? "1 modelo" : `${n} modelos`),
    versions: (n: number) => (n === 1 ? "1 versión" : `${n} versiones`),
  },
  backToBrands: "Todas las marcas",
  search: {
    title: (q: string) => `Resultados para «${q}»`,
    count: (n: number) => (n === 1 ? "1 modelo" : `${n} modelos`),
    brandLabel: "Marca",
    brandModels: (n: number) => (n === 1 ? "1 modelo" : `${n} modelos`),
    seeBrand: "Ver la marca",
    noResultsTitle: (q: string) => `No encontramos «${q}» en el catálogo.`,
    noResultsBody: "Revisá cómo se escribe, probá con el nombre que usa acá o buscalo por marca.",
    browse: "Ver todas las marcas",
    aiTitle: "Identificar con IA",
    aiBody:
      "Buscamos el auto fuera del catálogo, con sus datos de fábrica, y lo sumamos con la etiqueta IA. Revisá las cifras: pueden tener errores.",
    aiButton: (q: string) => `Identificar «${q}»`,
    aiBusy: "Buscando el auto…",
    aiDone: "Lo sumamos con la etiqueta IA. Las cifras son de fábrica y no están verificadas.",
    aiLimit: "Hasta 8 por hora.",
    aiError: "No pudimos identificar el auto. Probá de nuevo en un momento.",
    aiRateLimited: "Llegaste al tope de 8 búsquedas por hora. Probá de nuevo más tarde.",
  },
  brand: {
    summary: (models: number, versions: number) =>
      `${models} ${models === 1 ? "modelo" : "modelos"}, ${versions} ${versions === 1 ? "versión" : "versiones"}`,
    sortLabel: "Ordenar por",
    sorts: { range: "Autonomía", battery: "Batería", charging: "Carga", consumption: "Consumo" },
    fastOnly: "Solo carga rápida (50 kW o más)",
    count: (shown: number, total: number) =>
      shown === total
        ? `${shown} ${shown === 1 ? "modelo" : "modelos"}`
        : `${shown} de ${total} modelos`,
    noneFast: "Ningún modelo de esta marca acepta 50 kW o más.",
    showAll: "Ver todos",
    single: (brand: string) => `Es el único modelo de ${brand} en el catálogo.`,
    notFoundTitle: "No encontramos esa marca.",
    notFoundBody: "Puede que haya cambiado de nombre o que ya no esté en el catálogo.",
  },
  card: {
    ai: "IA",
    local: (name: string) => `Acá: ${name}`,
    units: { range: "km", battery: "kWh", charging: "kW", consumption: "kWh/100 km" },
    aria: {
      range: (name: string, value: string) => `${name}, ${value} km de autonomía real`,
      battery: (name: string, value: string) => `${name}, batería de ${value} kWh`,
      charging: (name: string, value: string) => `${name}, carga máxima de ${value} kW`,
      consumption: (name: string, value: string) => `${name}, ${value} kWh cada 100 km`,
    },
  },
  model: {
    photo: "Foto",
    noPhoto: "No encontramos una foto con licencia libre de este auto.",
    alsoKnown: (names: string) => `Acá también se lo conoce como ${names}.`,
    versionsTitle: "Elegí tu versión",
    baseVersion: "Base",
    realRange: "km de autonomía real",
    statBattery: "Batería",
    statConsumption: "Consumo cada 100 km",
    statCharge: "Carga máxima",
    maker: (km: string) => `Fabricante: ${km} km`,
    realNote: "La autonomía real la calculamos con el consumo en ruta: no es la del folleto.",
    cost100: "Costo cada 100 km",
    costFull: "Cargar la batería entera",
    costNote: (price: string) => `A precio de casa: $U ${price} el kWh.`,
    ctaApp: "Usar este auto en la app",
    sourceAi: "Este auto lo identificamos con IA: revisá las cifras.",
    metricsLoading: "Cargando los costos y la carga…",
    metricsError: "No pudimos cargar los costos y los tiempos de carga de este auto.",
    retry: "Reintentar",
    listPrice: "Precio de lista",
    imesiEstimated: (pct: number) =>
      pct ? `IMESI 2027 estimado (${pct} %)` : "IMESI 2027 estimado",
    imesiExempt: "Exento",
    imesiNote: (date: string) =>
      `El IMESI es una referencia: se calcula sobre el precio de lista, no sobre lo que pagás. Precio verificado el ${date}.`,
    chargeTitle: (from: number, to: number) => `Del ${from} % al ${to} %`,
    chargeBody: (km: string) =>
      `Sumás ${km} km. Tarda y sale distinto según la estación: estas son las potencias que hay en la red uruguaya.`,
    chargeNote: "Cerca del 80 % la carga se hace más lenta: ahí conviene seguir viaje.",
    stations: (n: number, formatted: string) =>
      n === 1 ? "1 estación" : `${formatted} estaciones`,
    takes: (kw: string) => `el auto toma ${kw} kW`,
    tariffsHead: (operator: string, year: string) => `Pliego ${operator} ${year}.`,
    tariffDc: (kwh: string, base: string) => `DC: $U ${kwh} el kWh + $U ${base} por conexión.`,
    tariffAc: (kwh: string, base: string) => `AC: $U ${kwh} el kWh + $U ${base} por conexión.`,
    notFoundTitle: "No encontramos ese modelo.",
    notFoundBody: "Puede que haya cambiado de nombre o que ya no esté en el catálogo.",
  },
  simulationForm: {
    title: "¿Llegás con este auto?",
    from: "Desde",
    to: "Hasta",
    swap: "Invertir origen y destino",
    battery: "Batería al salir",
    roundTrip: "Ida y vuelta, sin cargar en el destino",
    mapAria: (from: string, to: string) => `Mapa de Uruguay con ${from} y ${to}`,
    calculate: "Calcular viaje",
    recalculate: "Volver a calcular",
    calculating: "Calculando…",
    limit: "Podés simular hasta 10 viajes por hora.",
    sameCity: "Elegí un destino distinto del origen.",
    citiesError: "No pudimos cargar las ciudades.",
  },
  simulationResult: {
    calculatingTitle: "Calculando la ruta tramo a tramo…",
    calculatingBody: "Si el servidor estaba dormido, la primera puede tardar hasta un minuto.",
    errorTitle: "No pudimos calcular el viaje.",
    errorBody: "El servidor no respondió a tiempo. Probá de nuevo en un momento.",
    rateLimited: "Llegaste al tope de 10 simulaciones por hora. Probá de nuevo más tarde.",
    retry: "Reintentar",
    stale: "Cambiaste datos: esto es del cálculo anterior.",
    arriveWith: (to: string) => `Llegás a ${to} con`,
    returnWith: (from: string) => `Volvés a ${from} con`,
    tone: { ok: "Con margen", low: "Margen bajo", crit: "Margen crítico" },
    message: {
      ok: "Te sobra batería para moverte allá.",
      low: "Manejá a 90 km/h o menos para no quedarte corto.",
      crit: "Salí con más carga o sumá una parada.",
    },
    messageBack: {
      ok: "La batería te alcanza de sobra para ir y volver.",
      low: "Manejá a 90 km/h o menos para no quedarte corto.",
      crit: "Salí con más carga o sumá una parada.",
    },
    noTitle: "No llega",
    noBody: (battery: number, to: string) =>
      `Saliendo con ${battery} %, este auto no llega a ${to}, ni parando a cargar en las estaciones del camino.`,
    noWhy: (full: boolean): string =>
      full ? "Elegí un destino más cerca." : "Salí con más batería o elegí un destino más cerca.",
    distance: "Distancia",
    time: "Tiempo",
    cost: "Costo",
    driving: (time: string) => `${time} manejando`,
    traffic: (time: string) => `${time} de demoras por tráfico`,
    charging: (time: string) => `${time} cargando`,
    homeEnergy: (cost: string) => `${cost} de energía de casa`,
    energy: (cost: string) => `${cost} de energía`,
    recharges: (cost: string, n: number) => `${cost} de ${n === 1 ? "recarga" : `${n} recargas`}`,
    tolls: (cost: string, n: number | null) =>
      `${cost} de ${n === 1 ? "1 peaje" : n ? `${n} peajes` : "peajes"}`,
    noTariff: (n: number) =>
      n === 1
        ? "Falta sumar 1 recarga en un operador que no publica su tarifa"
        : `Falta sumar ${n} recargas en operadores que no publican su tarifa`,
    outbound: (to: string) => `Ida a ${to}`,
    return: (from: string) => `Vuelta a ${from}`,
    stops: (n: number) => (n === 0 ? "sin paradas" : n === 1 ? "1 parada" : `${n} paradas`),
    stopAt: (name: string, leg: "ida" | "vuelta" | null) =>
      leg === "ida"
        ? `A la ida parás en ${name}`
        : leg === "vuelta"
          ? `A la vuelta parás en ${name}`
          : `Parás en ${name}`,
    noStops: "Llegás de una, sin parar a cargar en el camino.",
    mapAria: (from: string, to: string, n: number) =>
      `Mapa del viaje de ${from} a ${to}, ${n} ${n === 1 ? "parada" : "paradas"} de carga`,
    powerLimited: (effective: string, nominal: string) =>
      `${effective} kW (la estación da ${nominal})`,
  },
  simulationMap: {
    zoomIn: "Acercar",
    zoomOut: "Alejar",
    popupStop: (kwh: string, duration: string) => `+${kwh} kWh · ${duration}`,
    fit: "Ver todo el viaje",
    replay: "Repetir",
    battery: "Batería",
    starting: "Arrancando…",
  },
  simulationAnimation: {
    cargandoEn: (nombre: string, kwh: string, duracion: string) =>
      `Cargando en ${nombre}… (+${kwh} kWh, ${duracion} reales)`,
    llegoIniciaVuelta: "Llegó al destino. Iniciando la vuelta…",
    volviendo: "Volviendo…",
    enRuta: "En ruta…",
    idaYVueltaCompleta: "Ida y vuelta completa.",
    llegoADestino: "Llegó a destino.",
  },
  states: {
    loading: "Cargando el catálogo",
    loadingSlow:
      "Cargando el catálogo. Si el servidor estaba dormido puede tardar hasta un minuto.",
    errorTitle: "No pudimos cargar el catálogo.",
    errorBody:
      "El servidor a veces tarda cerca de un minuto en despertar. Probá de nuevo en un momento.",
    retry: "Reintentar",
  },
  footerNote:
    "Datos de catálogo aproximados de fabricante. Fotos de Wikimedia Commons, con su autor y licencia en cada ficha.",
  tarifaTexto: {
    noPublicada: "El operador no publica su tarifa",
    precio: (precioKwh: string, conexion: string) =>
      `$U ${precioKwh} el kWh + $U ${conexion} por conexión`,
    ocupacion: (tolerancia: number, precioMin: string) =>
      `Si te quedás enchufado sin cargar, pasados ${tolerancia} min cobran $U ${precioMin} por minuto.`,
  },
};
