export const landing = {
  meta: {
    title: "RouteEV — Planificá viajes en auto eléctrico por Uruguay",
    description:
      "Calculá si tu auto eléctrico llega, y dónde parar a cargar, sobre el mapa vial real de Uruguay y sus 300+ estaciones de carga de UTE y de operadores privados. 600+ modelos precargados, sin crear cuenta.",
    ogTitle: "¿Llega tu auto eléctrico? Fijate antes de salir.",
    ogDescription:
      "Elegí entre 600+ modelos, marcá origen y destino, y RouteEV te dice si llegás, dónde cargar y cuánto sale. Sobre el mapa real de Uruguay.",
    jsonLdDescription:
      "Planificador de viajes para vehículos eléctricos en Uruguay: calcula si tu auto llega, dónde parar a cargar y cuánto cuesta, sobre el mapa vial real del país.",
  },
  nav: {
    ariaLabel: "Principal",
    // "Inicio" lo usan todas las páginas menos la landing.
    home: "Inicio",
    showroom: "Showroom",
    // /app y /profile.
    map: "Mapa",
    light: "Claro",
    dark: "Oscuro",
    getApp: "Bajar la app",
    here: "Estás acá",
    menu: "Menú",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    language: "Idioma",
  },
  header: {
    goToApp: "Ir a la app",
    login: "Iniciar sesión",
    createAccount: "Crear cuenta",
    createFreeAccount: "Crear cuenta gratis",
  },
  // La home. "\n" es el corte de renglón de los títulos en escritorio.
  home: {
    skip: "Ir a cómo funciona",
    cta: "Calcular mi viaje",
    enter: "Entrar",
    logoLabel: "RouteEV, inicio",
    links: {
      howItWorks: "Cómo funciona",
      inCar: "En el auto",
      cars: "Autos eléctricos",
      help: "Ayuda",
    },
  },
  hero: {
    question: "¿Llega tu auto\neléctrico?",
    answer: "Fijate antes\nde salir.",
    subtitle: "Dónde cargar, cuánto tardás y cuánto sale. En todo Uruguay.",
  },
  // El viaje real de tripRoute.ts, en la app recreada.
  trip: {
    title: "Cómo funciona: un viaje de Montevideo a Rivera",
    steps: [
      "Elegís a\ndónde vas.",
      "Sabés\nsi llegás.",
      "Parás donde\nconviene.",
      "Manejás\ntranquilo.",
    ],
    summary:
      "La app RouteEV calcula el viaje de Montevideo a Rivera en un BYD Dolphin que sale con 100 % de batería. Son 507 km en 6 h 55 min, con un costo estimado de $ 1.546. Hace una parada de 40 minutos en ANCAP Paso de los Toros, donde carga 64 % por $ 587, y llega a Rivera con 19 %.",
    whereTo: "¿A dónde vas?",
    vehicle: "Vehículo",
    vehicleSpecs: "60,5 kWh · 350 km de autonomía",
    batteryAtStart: "Batería al salir",
    carAndCharge: "BYD Dolphin · 100 %",
    edit: "Editar",
    arriveWith: "Llegás con",
    goodMargin: "Con margen",
    goodMarginMessage: "Llegás con batería de sobra para moverte allá.",
    time: "Tiempo estimado",
    cost: "Costo estimado",
    totalCost: "≈ $ 1.546",
    stops: "Paradas de carga · 1",
    stopCharge: "+64 %",
    stopChargeLabel: "Cargás",
    stopTimeLabel: "Tiempo",
    stopCostLabel: "Costo",
    live: "En viaje",
    ofKm: "de 507 km",
    travelled: "Recorrido",
    battery: "Batería",
    elapsed: "Tiempo",
    speed: "Velocidad",
    film: {
      destination: "Rivera",
      percent: (n: number) => `${n} %`,
      onRoute: "En ruta...",
      charging: "Cargando en ANCAP Paso de los Toros",
      arrived: "Llegaste a destino",
      calculate: "Calcular ruta",
      calculating: "Calculando ruta…",
      start: "Iniciar viaje",
      cancel: "Cancelar viaje",
      pause: "Pausar",
      resume: "Seguir",
      replay: "Volver a verla",
    },
  },
  chargers: {
    question: "¿Hay lugar para cargar?",
    answer: "Fijate.",
    summary:
      "Ficha de una estación de ejemplo con cuatro picos. El pico 1, CCS2, DC, 60 kW, está libre. El pico 2, igual, termina de cargar y queda libre. El pico 3, CCS2, DC, 60 kW, no está disponible. El pico 4, Tipo 2, AC, 22 kW, está libre. Quedan 3 de 4 libres.",
    station: "Estación de ejemplo",
    plugs: "Picos",
    plug: (n: number) => `Pico ${n}`,
    type2: "Tipo 2",
    freeCount: (n: number) => `${n} de 4 libres`,
    free: "Libre",
    charging: "Cargando",
    unavailable: "No disponible",
    account: "Con tu cuenta ves cada pico: libre, cargando o fuera de servicio.",
    reviews: "Reseñas",
    photos: "Fotos",
    shops: "Comercios cerca",
  },
  networks: {
    title: "Siete redes.\nUn solo mapa.",
    subtitle: "Más de 300 estaciones en todo Uruguay, sin buscar red por red.",
    listLabel: "Estaciones por red",
    all: "Todas",
    others: "Otros privados",
    station: "estación",
    stations: "estaciones",
  },
  inCar: {
    title: "También en la pantalla de tu auto.",
    summary:
      "RouteEV en la pantalla de un auto, en Android Auto y en Apple CarPlay, con los cargadores cerca sobre el mapa: Evergo Shopping Tres Cruces, a 0,6 km, 50 kW, aproximadamente $ 19,52 por kWh, y Parking MP 18 de Setiembre, a 1,0 km, 7,4 kW, Tipo 2, privado.",
    nearbyChargers: "Cargadores cerca",
    tabNearby: "Cerca",
    tabDepartments: "Departamentos",
    tabTrip: "Tu viaje",
    fast: "0,6 km · 50 kW",
    fastPrice: "≈ $ 19,52/kWh",
    slow: "1,0 km · 7,4 kW · Tipo 2",
    slowTag: "Privado",
  },
  getApp: {
    title: "Llegaste.\nAhora\nel tuyo.",
    summary:
      "La app en un iPhone, con el resultado del viaje de Montevideo a Rivera, y en un Android, con los picos libres de una estación de ejemplo.",
  },
  faq: {
    title: "Dudas",
    items: [
      {
        question: "¿Es gratis?",
        answer: "Sí. Planificar un viaje no tiene costo, ni en la web ni en la app.",
      },
      {
        question: "¿Necesito una cuenta?",
        answer:
          "No para calcular un viaje. La cuenta sirve para guardar tus autos y tu historial, y para ver qué picos están libres.",
      },
      {
        question: "¿De dónde salen los datos?",
        answer:
          "Las rutas son las de OpenStreetMap. Los cargadores, los de UTE Mueve, eONE, DISA EVE Move, Evergo, DMC Mobility, Mobility Recharge, UMT y otros privados. Los autos usan las especificaciones de fábrica.",
      },
      {
        question: "¿Qué tan exacto es?",
        answer:
          "Es una referencia. La batería con la que llegás cambia con la velocidad, el clima y la carga del auto: dejá siempre un margen.",
      },
      {
        question: "¿Veo si un cargador está libre?",
        answer:
          "Sí, con tu cuenta, en casi todas las estaciones. Es un dato de terceros y cambia rápido: si dependés de esa carga, tené una alternativa.",
      },
      {
        question: "¿Cómo se calcula el costo?",
        answer:
          "Con la tarifa que publica cada red. Si una no la publica, te avisamos y esa recarga queda fuera del total.",
      },
    ],
  },
  footer: {
    farewell: "Buen viaje.",
    ariaLabel: "Pie de página",
  },
};
