export const landing = {
  meta: {
    title: "RouteEV — Plan electric car trips across Uruguay",
    description:
      "Find out if your electric car can make it, and where to stop and charge, on the real road map of Uruguay and its 300+ charging stations from UTE and private operators. 600+ preloaded models, no account needed.",
    ogTitle: "Will your electric car make it? Check before you go.",
    ogDescription:
      "Choose from 600+ models, set your origin and destination, and RouteEV tells you if you'll make it, where to charge, and what it costs. On the real map of Uruguay.",
    jsonLdDescription:
      "Trip planner for electric vehicles in Uruguay: calculates whether your car will make it, where to stop and charge, and how much it costs, on the country's real road map.",
  },
  nav: {
    ariaLabel: "Main",
    // "Inicio" lo usan todas las páginas menos la landing.
    home: "Home",
    showroom: "Showroom",
    // /app y /profile.
    map: "Map",
    light: "Light",
    dark: "Dark",
    getApp: "Get the app",
    here: "You are here",
    menu: "Menu",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    language: "Language",
  },
  header: {
    goToApp: "Go to the app",
    login: "Log in",
    createAccount: "Create account",
    createFreeAccount: "Create a free account",
  },
  // La home. "\n" es el corte de renglón de los títulos en escritorio.
  home: {
    skip: "Skip to how it works",
    cta: "Plan my trip",
    enter: "Log in",
    logoLabel: "RouteEV, home",
    links: {
      howItWorks: "How it works",
      inCar: "In your car",
      cars: "Electric cars",
      help: "Help",
    },
  },
  hero: {
    question: "Will your EV\nmake it?",
    answer: "Check before\nyou leave.",
    subtitle: "Where to charge, how long it takes and what it costs. All across Uruguay.",
  },
  // El viaje real de tripRoute.ts, en la app recreada.
  trip: {
    title: "How it works: a trip from Montevideo to Rivera",
    steps: [
      "Pick where\nyou’re going.",
      "See if you’ll\nmake it.",
      "Stop where\nit suits you.",
      "Drive with\nno worries.",
    ],
    summary:
      "The RouteEV app plans the trip from Montevideo to Rivera in a BYD Dolphin leaving with a 100% battery. It is 507 km in 6 h 55 min, with an estimated cost of 1,546 Uruguayan pesos. It makes one 40-minute stop at ANCAP Paso de los Toros, where it charges 64% for 587 pesos, and arrives in Rivera with 19%.",
    whereTo: "Where are you going?",
    vehicle: "Vehicle",
    vehicleSpecs: "60.5 kWh · 350 km of range",
    batteryAtStart: "Battery at departure",
    carAndCharge: "BYD Dolphin · 100%",
    edit: "Edit",
    arriveWith: "You arrive with",
    goodMargin: "Good margin",
    goodMarginMessage: "You arrive with plenty of battery to get around.",
    time: "Estimated time",
    cost: "Estimated cost",
    totalCost: "≈ $ 1,546",
    stops: "Charging stops · 1",
    stopCharge: "+64%",
    stopChargeLabel: "Charge",
    stopTimeLabel: "Time",
    stopCostLabel: "Cost",
    live: "On the way",
    ofKm: "of 507 km",
    travelled: "Travelled",
    battery: "Battery",
    elapsed: "Time",
    speed: "Speed",
    film: {
      destination: "Rivera",
      percent: (n: number) => `${n}%`,
      onRoute: "On route...",
      charging: "Charging at ANCAP Paso de los Toros",
      arrived: "You have arrived",
      calculate: "Plan route",
      calculating: "Planning route…",
      start: "Start trip",
      cancel: "Cancel trip",
      pause: "Pause",
      resume: "Resume",
      replay: "Watch again",
    },
  },
  chargers: {
    question: "Is a charger free?",
    answer: "Check.",
    summary:
      "Page of a sample station with four chargers. Charger 1, CCS2, DC, 60 kW, is free. Charger 2, the same type, finishes charging and becomes free. Charger 3, CCS2, DC, 60 kW, is unavailable. Charger 4, Type 2, AC, 22 kW, is free. 3 of 4 are free.",
    station: "Sample station",
    plugs: "Chargers",
    plug: (n: number) => `Charger ${n}`,
    type2: "Type 2",
    freeCount: (n: number) => `${n} of 4 free`,
    free: "Free",
    charging: "Charging",
    unavailable: "Unavailable",
    account: "With your account you see every charger: free, charging or out of service.",
    reviews: "Reviews",
    photos: "Photos",
    shops: "Shops nearby",
  },
  networks: {
    title: "Seven networks.\nOne map.",
    subtitle: "Over 300 stations across Uruguay, without checking network by network.",
    listLabel: "Stations by network",
    all: "All",
    others: "Other private",
    station: "station",
    stations: "stations",
  },
  inCar: {
    title: "On your car’s screen too.",
    summary:
      "RouteEV on a car screen, in Android Auto and Apple CarPlay, with nearby chargers on the map: Evergo Shopping Tres Cruces, 0.6 km away, 50 kW, about 19.52 pesos per kWh, and Parking MP 18 de Setiembre, 1.0 km away, 7.4 kW, Type 2, private.",
    nearbyChargers: "Nearby chargers",
    tabNearby: "Nearby",
    tabDepartments: "Departments",
    tabTrip: "Your trip",
    fast: "0.6 km · 50 kW",
    fastPrice: "≈ $ 19.52/kWh",
    slow: "1.0 km · 7.4 kW · Type 2",
    slowTag: "Private",
  },
  getApp: {
    title: "Arrived.\nYour\nturn.",
    summary:
      "The app on an iPhone, with the result of the trip from Montevideo to Rivera, and on an Android phone, with the free chargers at a sample station.",
  },
  faq: {
    title: "FAQ",
    items: [
      {
        question: "Is it free?",
        answer: "Yes. Planning a trip costs nothing, on the web or in the app.",
      },
      {
        question: "Do I need an account?",
        answer:
          "Not to plan a trip. An account lets you save your cars and your history, and see which chargers are free.",
      },
      {
        question: "Where does the data come from?",
        answer:
          "The roads are OpenStreetMap’s. The chargers are those of UTE Mueve, eONE, DISA EVE Move, Evergo, DMC Mobility, Mobility Recharge, UMT and other private operators. Cars use factory specifications.",
      },
      {
        question: "How accurate is it?",
        answer:
          "It’s a reference. The battery you arrive with changes with speed, weather and how loaded the car is: always leave a margin.",
      },
      {
        question: "Can I see if a charger is free?",
        answer:
          "Yes, with your account, at almost every station. It’s third-party data and it changes fast: if you depend on that charge, have a backup.",
      },
      {
        question: "How is the cost calculated?",
        answer:
          "With the rate each network publishes. If one doesn’t publish it, we tell you and that charge is left out of the total.",
      },
    ],
  },
  footer: {
    farewell: "Safe trip.",
    ariaLabel: "Footer",
  },
};
