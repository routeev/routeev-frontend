export const showroom = {
  meta: {
    indexTitle: "Electric car showroom in Uruguay — RouteEV",
    indexDescription:
      "Find your electric car by brand and see its real numbers: real range, battery, how long it takes to charge and what it costs in pesos on Uruguay's charging network.",
    ogTitle: "Showroom: electric cars with their real numbers",
    ogDescription:
      "Real range, battery, charging time and cost in pesos on Uruguay's charging network. Browse by brand, no account needed.",
    searchTitle: (q: string) => `Results for “${q}” — RouteEV Showroom`,
    brandTitle: (brand: string) =>
      `${brand} electric cars in Uruguay — range, battery and charging`,
    brandDescription: (brand: string, models: number) =>
      `The ${models} electric ${brand} ${models === 1 ? "model" : "models"} in the catalog, with real range, battery, how long they take to charge and what they cost in pesos in Uruguay.`,
    modelTitle: (name: string) => `${name} — range, battery and charging in Uruguay`,
    modelDescription: (name: string, km: string, kwh: string) =>
      `${name}: ${km} km of real range, ${kwh} kWh battery. How long it takes to charge and what 100 km cost on Uruguay's charging network, calculated with real data.`,
    modelOgTitle: (name: string, km: string) => `${name}: ${km} km of real range in Uruguay`,
    notFoundTitle: "Not in the catalog — RouteEV Showroom",
  },
  index: {
    title: "Find your\nelectric car.",
    intro: (models: string, brands: number) =>
      `${models} models from ${brands} brands, with their real range, how long they take to charge and what they cost in pesos.`,
    examples: "For example:",
    searchLabel: "Search the catalog",
    searchPlaceholder: "Brand or model",
    searchPlaceholderShort: "Search brand or model",
    clearSearch: "Clear search",
    allTitle: (n: number) => `All ${n} brands`,
    models: (n: number) => (n === 1 ? "1 model" : `${n} models`),
    versions: (n: number) => (n === 1 ? "1 version" : `${n} versions`),
  },
  backToBrands: "All brands",
  search: {
    title: (q: string) => `Results for “${q}”`,
    count: (n: number) => (n === 1 ? "1 model" : `${n} models`),
    brandLabel: "Brand",
    brandModels: (n: number) => (n === 1 ? "1 model" : `${n} models`),
    seeBrand: "See brand",
    noResultsTitle: (q: string) => `We couldn’t find “${q}” in the catalog.`,
    noResultsBody: "Check the spelling, try the local name or browse by brand.",
    browse: "See all brands",
    aiTitle: "Identify with AI",
    aiBody:
      "We look the car up outside the catalog, with its factory specs, and add it with an AI label. Double-check the numbers: they may contain errors.",
    aiButton: (q: string) => `Identify “${q}”`,
    aiBusy: "Looking up the car…",
    aiDone: "Added with an AI label. Figures are factory specs and unverified.",
    aiLimit: "Up to 8 per hour.",
    aiError: "We couldn’t identify the car. Try again in a moment.",
    aiRateLimited: "You reached the limit of 8 lookups per hour. Try again later.",
  },
  brand: {
    summary: (models: number, versions: number) =>
      `${models} ${models === 1 ? "model" : "models"}, ${versions} ${versions === 1 ? "version" : "versions"}`,
    sortLabel: "Sort by",
    sorts: { range: "Range", battery: "Battery", charging: "Charging", consumption: "Efficiency" },
    fastOnly: "Fast charging only (50 kW or more)",
    count: (shown: number, total: number) =>
      shown === total
        ? `${shown} ${shown === 1 ? "model" : "models"}`
        : `${shown} of ${total} models`,
    noneFast: "No model from this brand accepts 50 kW or more.",
    showAll: "Show all",
    single: (brand: string) => `It’s the only ${brand} model in the catalog.`,
    notFoundTitle: "We couldn’t find that brand.",
    notFoundBody: "It may have changed its name or isn’t in the catalog anymore.",
  },
  card: {
    ai: "AI",
    local: (name: string) => `Here: ${name}`,
    units: { range: "km", battery: "kWh", charging: "kW", consumption: "kWh/100 km" },
    aria: {
      range: (name: string, value: string) => `${name}, ${value} km of real range`,
      battery: (name: string, value: string) => `${name}, ${value} kWh battery`,
      charging: (name: string, value: string) => `${name}, ${value} kW max charging`,
      consumption: (name: string, value: string) => `${name}, ${value} kWh every 100 km`,
    },
  },
  model: {
    photo: "Photo",
    noPhoto: "We couldn’t find a freely licensed photo of this car.",
    alsoKnown: (names: string) => `In Uruguay it’s also known as ${names}.`,
    versionsTitle: "Pick your version",
    baseVersion: "Base",
    realRange: "km of real range",
    statBattery: "Battery",
    statConsumption: "Consumption every 100 km",
    statCharge: "Max charging",
    maker: (km: string) => `Manufacturer: ${km} km`,
    realNote: "We calculate real range from on-road consumption: it isn’t the brochure figure.",
    cost100: "Cost every 100 km",
    costFull: "Full battery charge",
    costNote: (price: string) => `At home rates: $U ${price} per kWh.`,
    ctaApp: "Use this car in the app",
    sourceAi: "We identified this car with AI: double-check the numbers.",
    metricsLoading: "Loading costs and charging…",
    metricsError: "We couldn’t load the costs and charging times for this car.",
    retry: "Try again",
    listPrice: "List price",
    imesiEstimated: (pct: number) =>
      pct ? `Estimated 2027 IMESI tax (${pct}%)` : "Estimated 2027 IMESI tax",
    imesiExempt: "Exempt",
    imesiNote: (date: string) =>
      `The IMESI tax is for reference only: it’s calculated on the list price, not what you pay. Price checked on ${date}.`,
    chargeTitle: (from: number, to: number) => `From ${from}% to ${to}%`,
    chargeBody: (km: string) =>
      `You add ${km} km. Time and cost depend on the station: these are the power levels on Uruguay’s network.`,
    chargeNote: "Charging slows down near 80%: that’s when it pays to keep driving.",
    stations: (n: number, formatted: string) => (n === 1 ? "1 station" : `${formatted} stations`),
    takes: (kw: string) => `the car takes ${kw} kW`,
    tariffsHead: (operator: string, year: string) => `${operator} ${year} rates.`,
    tariffDc: (kwh: string, base: string) => `DC: $U ${kwh} per kWh + $U ${base} per session.`,
    tariffAc: (kwh: string, base: string) => `AC: $U ${kwh} per kWh + $U ${base} per session.`,
    notFoundTitle: "We couldn’t find that model.",
    notFoundBody: "It may have changed its name or isn’t in the catalog anymore.",
  },
  simulationForm: {
    title: "Will you make it with this car?",
    from: "From",
    to: "To",
    swap: "Swap start and destination",
    battery: "Battery when leaving",
    roundTrip: "Round trip, no charging at the destination",
    mapAria: (from: string, to: string) => `Map of Uruguay showing ${from} and ${to}`,
    calculate: "Calculate trip",
    recalculate: "Calculate again",
    calculating: "Calculating…",
    limit: "You can simulate up to 10 trips per hour.",
    sameCity: "Pick a destination different from the start.",
    citiesError: "We couldn’t load the cities.",
  },
  simulationResult: {
    calculatingTitle: "Calculating the route leg by leg…",
    calculatingBody: "If the server was asleep, the first one can take up to a minute.",
    errorTitle: "We couldn’t calculate the trip.",
    errorBody: "The server didn’t respond in time. Try again in a moment.",
    rateLimited: "You reached the limit of 10 simulations per hour. Try again later.",
    retry: "Try again",
    stale: "You changed something: this is the previous result.",
    arriveWith: (to: string) => `You get to ${to} with`,
    returnWith: (from: string) => `You get back to ${from} with`,
    tone: { ok: "Good margin", low: "Low margin", crit: "Critical margin" },
    message: {
      ok: "You have charge to spare to get around.",
      low: "Keep it at 90 km/h or less so you don’t fall short.",
      crit: "Leave with more charge or add a stop.",
    },
    messageBack: {
      ok: "You have plenty of charge to go and come back.",
      low: "Keep it at 90 km/h or less so you don’t fall short.",
      crit: "Leave with more charge or add a stop.",
    },
    noTitle: "Won’t make it",
    noBody: (battery: number, to: string) =>
      `Leaving at ${battery}%, this car can’t get to ${to}, even stopping to charge at the stations on the way.`,
    noWhy: (full: boolean): string =>
      full ? "Pick a closer destination." : "Leave with more charge or pick a closer destination.",
    distance: "Distance",
    time: "Time",
    cost: "Cost",
    driving: (time: string) => `${time} driving`,
    traffic: (time: string) => `${time} of traffic delays`,
    charging: (time: string) => `${time} charging`,
    homeEnergy: (cost: string) => `${cost} for home energy`,
    energy: (cost: string) => `${cost} for energy`,
    recharges: (cost: string, n: number) => `${cost} for ${n === 1 ? "charging" : `${n} charges`}`,
    tolls: (cost: string, n: number | null) =>
      `${cost} for ${n === 1 ? "1 toll" : n ? `${n} tolls` : "tolls"}`,
    noTariff: (n: number) =>
      n === 1
        ? "Not included: 1 charge with an operator that doesn’t publish its rates"
        : `Not included: ${n} charges with operators that don’t publish their rates`,
    outbound: (to: string) => `Outbound to ${to}`,
    return: (from: string) => `Back to ${from}`,
    stops: (n: number) => (n === 0 ? "no stops" : n === 1 ? "1 stop" : `${n} stops`),
    stopAt: (name: string, leg: "ida" | "vuelta" | null) =>
      leg === "ida"
        ? `On the way there you stop at ${name}`
        : leg === "vuelta"
          ? `On the way back you stop at ${name}`
          : `You stop at ${name}`,
    noStops: "You make it in one go, no charging stops on the way.",
    mapAria: (from: string, to: string, n: number) =>
      `Map of the trip from ${from} to ${to}, ${n} charging ${n === 1 ? "stop" : "stops"}`,
    powerLimited: (effective: string, nominal: string) => `${effective} kW (station: ${nominal})`,
  },
  simulationMap: {
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    popupStop: (kwh: string, duration: string) => `+${kwh} kWh · ${duration}`,
    fit: "See the whole trip",
    replay: "Replay",
    battery: "Battery",
    starting: "Starting…",
  },
  simulationAnimation: {
    cargandoEn: (nombre: string, kwh: string, duracion: string) =>
      `Charging at ${nombre}… (+${kwh} kWh, ${duracion} actual)`,
    llegoIniciaVuelta: "Arrived at the destination. Starting the return…",
    volviendo: "Returning…",
    enRuta: "On the road…",
    idaYVueltaCompleta: "Round trip complete.",
    llegoADestino: "Arrived at destination.",
  },
  states: {
    loading: "Loading the catalog",
    loadingSlow: "Loading the catalog. If the server was asleep it can take up to a minute.",
    errorTitle: "We couldn’t load the catalog.",
    errorBody: "The server sometimes takes about a minute to wake up. Try again in a moment.",
    retry: "Try again",
  },
  footerNote:
    "Catalog data are approximate manufacturer figures. Photos from Wikimedia Commons, with author and license on each page.",
  tarifaTexto: {
    noPublicada: "The operator doesn’t publish its rate",
    precio: (precioKwh: string, conexion: string) =>
      `$U ${precioKwh} per kWh + $U ${conexion} per session`,
    ocupacion: (tolerancia: number, precioMin: string) =>
      `If you stay plugged in without charging, after ${tolerancia} min they bill $U ${precioMin} per minute.`,
  },
};
