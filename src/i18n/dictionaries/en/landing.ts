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
  hero: {
    eyebrow: "Electric car trip planner · Uruguay",
    titleLead: "Will your EV make it?",
    titleAccent: "Check before you leave.",
    subtitle:
      "Pick your car, set your start and destination, and we’ll tell you where to charge, how long it takes and what it costs. On Uruguay’s real road map.",
    cta: "Try it with my car",
    ctaSignup: "or create a free account",
    ctaApp: "or continue in the app",
    note: "No account needed: pick the model and plan the trip.",
    appLink: "Prefer your phone? Get the app",
    // El viaje de ejemplo del mapa (src/landing/ejemploViaje.ts).
    mapAria:
      "Sample trip from Montevideo to Rivera: 507 km, 1 charging stop in Paso de los Toros, you arrive with 18%",
    vehicle: "BYD Dolphin · leaving at 100%",
    stops: "Stops",
  },
  stores: {
    scanToGet: "Scan to get the app",
    qrAlt: "QR code to get the app",
  },
  data: {
    title: "Built on real data",
    body: "No averages: the calculation uses the road network and chargers that actually exist.",
    departments: "departments, the whole country",
    operators: "charging operators, UTE and private",
    models: "electric car models preloaded",
  },
  battery: {
    title: "Real range isn’t the brochure range.",
    body: "How much charge you leave with changes the whole trip. RouteEV runs the numbers with your model and the real road map, and tells you where to stop.",
    question: "Try it: how much charge do you leave with?",
    sample: "BYD Dolphin · calculated with RouteEV",
    arriveWith: "You arrive with",
    goodMargin: "Good margin",
    lowMargin: "Low margin",
    goodMarginMessage: "You arrive with enough margin to get around.",
    lowMarginMessage:
      "You arrive with little margin. Keep it at 90 km/h or less so you don’t fall short.",
    time: "Time",
    cost: "Cost",
    stops: "Charging stops",
    routeAria: (stops: number) =>
      `Montevideo to Rivera route with ${stops} charging ${stops === 1 ? "stop" : "stops"}`,
  },
  howItWorks: {
    title: "Four steps, no account.",
    body: "It’s exactly what you do in the showroom: open it and within a minute you know if you’ll make it.",
    pickCar: {
      title: "Pick your car",
      body: "Search among 600+ models and see its spec sheet.",
    },
    setPoints: {
      title: "Set start and destination",
      body: "Type an address or tap the map.",
    },
    calculate: {
      title: "We calculate the route",
      body: "On real roads, with the charging stops you need.",
    },
    arrive: {
      title: "See what you arrive with",
      body: "Battery on arrival, trip time and cost.",
    },
    oneStop: "1 stop",
    goodMargin: "Good margin",
  },
  faq: {
    title: "Questions before you go.",
    body: "What people ask us most about the calculation, the data and the account.",
    items: [
      {
        question: "Is RouteEV free?",
        answer: "Yes. Planning a trip costs nothing, on the web or in the phone app.",
      },
      {
        question: "Do I need an account?",
        answer:
          "No. In the showroom you pick a model and plan a trip without signing up. An account lets you save your cars and your trip history.",
      },
      {
        question: "Where does the data come from?",
        answer:
          "The road network is OpenStreetMap’s. The 300+ charging stations are UTE’s and private operators’, and the 600+ models use factory specifications.",
      },
      {
        question: "How accurate is the estimate?",
        answer:
          "It’s a reference calculated with your model and the real road map. The charge you arrive with changes with speed, weather and how loaded the car is, so always leave a margin.",
      },
      {
        question: "How is the trip cost calculated?",
        answer:
          "With the rate each charging operator publishes. If a stop is at an operator that doesn’t publish its rate, we tell you and that charge is left out of the total.",
      },
      {
        question: "My car isn’t on the list. What do I do?",
        answer:
          "Write to us with the make, model and year. In the meantime you can plan with a model that has a similar battery.",
      },
      {
        question: "Can I see if a charger is free before I get there?",
        answer:
          "Yes, when you’re signed in. For almost every station, UTE and private, the station page shows whether each charger is free, charging or out of service, along with the source and how long ago it was read. It’s third-party data and it changes fast, so if you depend on that charge, have a backup.",
      },
      {
        question: "I found a charger that doesn’t work",
        answer:
          "Open the station’s page on the map and report its status. The report helps whoever comes next.",
      },
      {
        question: "What do you do with my data?",
        answer:
          "We keep what your account needs: your cars and your trip history. If you ask us to delete it, we remove all of that.",
        privacyLink: "Read the privacy policy",
      },
    ],
    contact: {
      label: "Contact",
      title: "Can’t find your question? Write to us and someone on the team will answer.",
      topicsAria: "Write about a topic",
      // Cada tema abre el correo con ese asunto.
      topics: ["My car isn’t listed", "Something is wrong", "Another question"],
      copyEmail: "Copy the email address",
      emailCopied: "Email address copied.",
      instagram: "@routeev.uy on Instagram",
      cta: "Write to us",
    },
  },
  closing: {
    title: "Try it with your car.",
    webLabel: "On the web",
    webBody: "Open the showroom, pick your model and plan a trip. No account needed.",
    webCta: "Plan a trip",
    phoneLabel: "On your phone",
    phoneBody: "Plan from your phone and follow the trip while you drive.",
  },
  footer: {
    ariaLabel: "Footer",
  },
};
