export const map = {
  replay: {
    suffix: (date: string) => `Trip from ${date}`,
  },
  // Open a charger in the app people drive with (ComoLlegar.tsx).
  directions: {
    label: "Directions",
    appleMaps: "Apple Maps",
    aria: (app: string, place: string) => `Directions to ${place} with ${app} (opens separately)`,
    // The whole route in the app people already use (NavegarRutaCompleta.tsx).
    fullRoute: {
      label: "Navigate the whole route",
      scopeAll: "the whole route",
      scopeFirstStop: "up to the first stop",
      aria: (app: string, scope: string) => `Navigate with ${app}: ${scope} (opens separately)`,
      noteWithStops:
        "Google Maps opens the whole route with the charging stops, but it may pick another road between them. Waze and Apple Maps open only up to the first stop.",
      noteNoStops:
        "This trip needs no charging: it opens in full. Google Maps may pick another road.",
      tooMany: "That is more stops than Google Maps accepts. Waze opens only up to the first one.",
    },
  },
  tripDashboard: {
    // The mode's name comes from routeInput.routeMode (the one that was
    // chosen); this only says what it meant for THIS route.
    tripMode: {
      label: "Trip type",
      eficiente: "Balances time and battery.",
      rapido: "You arrive sooner and use more battery.",
      economico: "You spend less on charging.",
    },
    legs: {
      label: "Trip leg",
      out: "Outbound",
      back: "Return",
      leg: (n: number) => `Leg ${n}`,
      summary: (time: string, recharges: string, cost: string) =>
        `Round trip: ${time} · ${recharges} · ${cost}`,
      summaryStops: (time: string, recharges: string, cost: string) =>
        `Whole trip: ${time} · ${recharges} · ${cost}`,
      outN: (n: number) => `Out ${n}`,
      backN: (n: number) => `Back ${n}`,
      recharges: (n: number) => (n === 1 ? "1 recharge" : `${n} recharges`),
      incomplete: "We couldn't plan the whole trip: check the leg that has no route.",
      hint: "Each trip is started separately: when you arrive, move on to the next one.",
    },
    ownConsumption: (cons: string) =>
      `Calculated with ${cons} kWh/100 km, the consumption you set for this trip.`,
    weather: {
      line: (wind: string, temp: string) => `${wind}, ${temp}.`,
      headwind: (kmh: string) => `${kmh} km/h headwind`,
      tailwind: (kmh: string) => `${kmh} km/h tailwind`,
      calm: "Almost no wind",
      temp: (c: string) => `${c} °C`,
      more: (pct: string) => `Adds ${pct}% to consumption.`,
      less: (pct: string) => `Cuts consumption by ${pct}%.`,
      same: "Consumption doesn't change.",
      source: "Forecast by Open-Meteo",
    },
    margin: {
      noPlanFallback:
        " There's no charging plan that respects that margin on this trip: showing the best route available.",
      reserveApplied: (pct: string) =>
        ` Since you said you don't have anywhere to charge at the destination, the trip was calculated keeping ${pct}% in reserve so you can reach a charger.`,
      reserveNotEnough:
        " It's also not enough to reach a charger after arriving: check whether you'll be able to charge before then.",
    },
    destinationCharger: {
      distance: (km: string) => `${km} km in a straight line.`,
      tooFar: "It's too far to count on: check whether you'll be able to charge before you arrive.",
    },
    stopCard: {
      occupationValue: (price: string, min: number) => `$ ${price}/min after ${min} min`,
      horarioCaroValue: (barato: string) =>
        `Pricier at this hour: $ ${barato}/kWh in another time slot`,
      backupValue: (name: string, km: number, tooFar: boolean, porRuta = false) =>
        `${name} at ${km} km${porRuta ? " by road" : ""}${tooFar ? ". There is no other one nearby" : ""}`,
      avisos: {
        equipo_30kw:
          "30 kW unit: slow charging. Users report faults, and that some models can't charge here; keep the backup in mind.",
        sin_cable: "Charger without a cable: bring your own (Type 2).",
        carga_lenta:
          "Slow AC charging (about 7 kW): this stop takes hours. If you can, charge more at the previous fast stop.",
      },
      poiParadaLarga: "for a longer stop",
      poiDist: (m: number) => `${m} m away`,
      poiCategoria: {
        cafe_kiosco: "Café / shop",
        bano: "Restroom",
        farmacia: "Pharmacy",
        comida_rapida: "Fast food",
        comida: "Sit-down meal",
        compras: "Supermarket",
      },
    },
    startTrip: "Start trip",
    startTripAgain: "Start trip again",
    cancelTrip: "Cancel trip",
    cancelPlan: "Cancel",
    live: {
      gpsDebug: (accuracy: string, gap: string) => `GPS: accuracy ±${accuracy}m · every ${gap}s`,
      radarAlert: (name: string) => `Radar ahead: ${name}`,
      radarAlertWithSpeed: (name: string, maxspeed: number) =>
        `Radar ahead: ${name} (max ${maxspeed} km/h)`,
      radarVibration: "Vibrate when approaching a radar",
    },
  },
  // /app side panel: the shell (tabs, bottom sheet) and the redesign's new
  // copy. Anything that already existed stays in its usual section.
  panel: {
    ariaLabel: "Trip panel",
    tabTrip: "Trip",
    tabStations: "Stations",
    sheetPlan: "Plan your trip",
    sheetSummary: (from: string, to: string, time: string) => `${from} to ${to}, ${time}`,
    plan: {
      chargeHelp: {
        no: "We'll show the charger closest to your destination and keep a buffer.",
      },
      vehicle: "Vehicle",
      changeVehicle: "Change vehicle",
      change: "Change",
      continue: "Continue",
      howToEnable: "How to turn it on",
      noLocation: "We couldn't see your location.",
      batteryAtStart: "Battery at departure",
      range: (km: string) => `About ${km} km of range`,
      levels: { high: "High", mid: "Medium", low: "Low" },
      tripConsumption: {
        open: "Change consumption",
        label: "Consumption for this trip",
        help: (carCons: string) =>
          `Your car uses ${carCons}. With a different value we don't add the weather.`,
        invalid: "Enter a number between 1 and 500, for example 20.",
        check: "Check the consumption",
        useCars: "Use the car's",
      },
      noVehicleTitle: "You haven't added a car yet",
      noVehicleBody: "Pick it from 600+ versions in your profile. It takes a minute.",
      calculating: "Planning route…",
      calculatingNote: "Looking for charging stops along the way.",
      calculatingSlow: "This is taking longer than usual. Still working on it.",
      retry: "Try again",
    },
    stations: {
      search: "Search by name or city",
      filters: { all: "All", fast: "Fast", ute: "UTE", priv: "Private" },
      count: (n: number) => `${n} ${n === 1 ? "station" : "stations"}`,
      countFast: "of 50 kW or more",
      noMatch: (q: string) => `No stations match “${q}”.`,
      byDistance: "by straight-line distance",
      statusSource: (fuente: string, cuando: string) => `Availability per ${fuente}, ${cuando}`,
      away: (km: string) => `${km} km away`,
      worksWithMyCar: "Only those that work with my car",
      seeAllNearby: (n: number) => `See all ${n} places`,
      noMatchFilter: "No stations with that filter.",
      loadFailedTitle: "We couldn't load the stations",
      loadFailedBody: "You can keep planning your trip. Try again in a few seconds.",
      loading: "Loading stations…",
      back: "Stations",
      maxPower: "kW maximum power",
      connectors: (n: number) => (n === 1 ? "1 connector" : `${n} connectors`),
      connectorsTitle: "Connectors",
      info: "Station details",
      rating: "rating",
      note: "Note",
      reportTitle: "Report status",
      reportQuestion: "How is it right now?",
      reportFirst: "No reports yet. Be the first.",
      // 6 h: the backend's STATION_STATUS_REPORT_TTL_HOURS.
      reportHelp:
        "Reported by people who were there, separate from the official status. Each report shows for 6 h.",
      sendReport: "Send report",
      reportThanks: "Thanks. Others can see it now.",
      reviews: "Reviews",
      reviewCount: (n: number) => (n === 1 ? "1 review" : `${n} reviews`),
      noReviewsTitle: "No reviews yet",
      noReviewsBody: "Share how it went and help the next driver.",
    },
    price: {
      title: "Price",
      energy: "Energy",
      approx: "Approximate price",
      mode: { DC: "Fast charging (DC)", AC: "Slow charging (AC)" },
      perKwh: (min: string, max: string | null) => `$ ${min}${max ? ` to $ ${max}` : ""} per kWh`,
      byHour: "depending on the time of day",
      base: (price: string) => `plus $ ${price} to connect`,
      idle: (price: string) => `$ ${price}/min if you overstay`,
      parking: (price: string) => `$ ${price}/min for parking`,
      unknown: "No known rate.",
    },
    trip: {
      title: (from: string, to: string) => `${from} to ${to}`,
      edit: "Edit",
      arriveWith: "You arrive with",
      noWeather:
        "This estimate doesn’t account for the weather: a headwind or cold will use more than this.",
      advice: {
        ok: "Plenty of battery left to get around.",
        low: "Tight margin. Keep it at 90 km/h or below to be safe.",
        crit: "You would arrive almost empty. Start with more charge or pick “Fastest arrival” to add a stop.",
      },
      time: "Time",
      cost: "Cost",
      timeParts: {
        driving: (time: string) => `${time} driving`,
        traffic: (time: string) => `${time} in traffic`,
        charging: (time: string) => `${time} charging`,
      },
      costParts: {
        home: (cost: string) => `${cost} at home`,
        energy: (cost: string) => `${cost} for energy`,
        recharges: (cost: string) => `${cost} for charging`,
        tolls: (cost: string, n: number) => `${cost} for ${n === 1 ? "one toll" : `${n} tolls`}`,
        tollsUnknown: "tolls of unknown amount",
        tollsPartial: "other tolls of unknown amount",
      },
      and: "and",
      departWith: (pct: string) => `You leave with ${pct}%`,
      arriveWithPct: (pct: string) => `You arrive with ${pct}%`,
      atTime: (hora: string) => `, at ${hora}`,
      leavingNow: (pct: string) => `Leaving now with ${pct}%`,
      moreData: "More trip details",
      stopMore: "Directions and more details",
      seeStation: "See station",
      destinationReachable: "You have enough battery to get there.",
      radars: (n: number) => `Speed cameras on the way (${n})`,
      radarKm: (km: string) => `About ${km} km from the start`,
      radarMax: (kmh: number) => `Limit ${kmh} km/h`,
      radarNoMax: "Speed limit unknown",
      withoutTariff: (n: number) => `${n} ${n === 1 ? "stop" : "stops"} without a rate`,
      otherCurrency: { ARS: "In Argentine pesos", BRL: "In Brazilian reais" } as Record<
        string,
        string
      >,
      otherCurrencyValue: (monto: string, fecha: string) => `≈ ${monto} (BCU, ${fecha})`,
      otherCurrencyNoData: "No exchange rate available",
      otherCurrencyPartial: "Excludes charging and tolls abroad, which have no known rate.",
      abroadSource: "Source",
      abroadUnverified: "Unverified",
      distance: "Distance",
      avgSpeed: "Average speed",
      batteryUsed: "Battery used",
      tolls: "Tolls",
      noTolls: "No tolls",
      destinationCharger: (to: string | null) => `Charger closest to ${to ?? "your destination"}`,
      routeTitle: "Route",
      stopAdd: "battery",
      stopTime: "charging",
      stopCost: "charge",
      noRate: "No rate",
      notice: "Heads-up",
      fee: "If you stay plugged in",
      hora: "Time of day",
      backup: "If it's not working",
      nearby: "Walkable",
      noStops: "No charging stops needed.",
      noRouteTitle: "We couldn't find a route",
      noRouteBody: (pct: number) =>
        `Starting with ${pct}% battery, no combination of chargers gets you to your destination.`,
      noRouteTips: [
        "Start with more charge.",
        "Try “Fastest arrival”: it looks for closer chargers.",
      ],
      noRouteNoCable:
        "Without a Type 2 cable we don't count on posts that have no cable. If you get one, set it on your car.",
      noRouteGbt:
        "With GB/T and no adapter you can only charge at stations that have GB/T, and there are few. If you have an adapter, set it on your car.",
      editTrip: "Edit trip",
      live: "On trip",
      traveled: "Traveled",
      battery: "Battery",
      elapsed: "Time",
      speed: "Speed",
      of: (km: string) => `of ${km} km`,
    },
  },
  page: {
    title: "RouteEV · Map",
    showPanel: "Show panel",
    hidePanel: "Hide panel",
    loadFailed: (failed: string) =>
      `Couldn't load: ${failed}. Check your connection and try again.`,
    tapToMark: (role: "origin" | "destination") =>
      `Tap the map to mark ${role === "origin" ? "the origin" : "the destination"}`,
    cancel: "Cancel",
    calculateRoute: "Plan route",
    readyToCalculate: "Ready to plan.",
  },
  liveTrip: {
    saveFailed: "The trip could not be saved to your history. Its data was lost.",
    saveNoPlan:
      "This route comes from a trip you already saved. Calculate the route again to record a new one.",
    arrived: "You arrived at your destination",
    offRoute: (km: string) =>
      `You're ${km} km from the calculated route: progress can't be tracked until you're on it.`,
    passedStation: (name: string) => `You passed ${name}: battery updated`,
    driftedFromRoute: "You drifted away from the calculated route",
    onRoute: "On route...",
    permissionDenied:
      "Location permission denied: enable it in your browser settings to follow the trip live.",
    searchingGps: "Searching for GPS signal...",
    locationUnavailable: "We couldn't get your location right now.",
    unsupportedBrowser:
      "Your browser doesn't support geolocation: live trip tracking isn't available.",
    insecureContext: "Live tracking needs a secure connection (HTTPS).",
    searchingLocation: "Finding your location...",
    tooFarFromOrigin: (km: string) =>
      `Can't start the trip: you're ${km} km from the route's origin. Get closer to the origin, or recalculate the route from where you are now (you can use "Use my location as origin").`,
  },
  stationReviews: {
    loading: "Loading reviews...",
    loadError: "Couldn't load reviews for this station.",
    starsRequired: "Choose a star rating.",
    saveError: "Couldn't save the review.",
    deleteError: "Couldn't delete the review.",
    uploadPhotoError: "Couldn't upload the photo.",
    removePhotoError: "Couldn't remove the photo.",
    yourReview: "Your review",
    writeReview: "Write a review",
    commentPlaceholder: "How was your experience at this station? (optional)",
    removePhoto: "Remove photo",
    changePhoto: "Change photo",
    addPhoto: "Add photo",
    saving: "Saving...",
    update: "Update",
    publish: "Publish",
    delete: "Delete",
  },
  stationPhotos: {
    title: "Photos",
    loadError: "Couldn't load the photos.",
    add: "Add photo",
    adding: "Uploading...",
    emptyHint: "No photos yet. Upload one of the charger to help others find it.",
    limitReached:
      "You've uploaded the maximum number of photos for this station. Delete one to add another.",
    uploadError: "Couldn't upload the photo.",
    deleteError: "Couldn't delete the photo.",
    reportError: "Couldn't send the report.",
    open: (n: number, total: number) => `View photo ${n} of ${total}`,
    by: (autor: string) => `Photo by ${autor}`,
    fromReview: "From a review",
    streetView: "Street view",
    close: "Close",
    previous: "Previous",
    next: "Next",
    delete: "Delete photo",
    confirmDelete: "Delete this photo?",
    report: "Report",
    reportTitle: "What's wrong with this photo?",
    reportReasons: {
      inapropiada: "Inappropriate content",
      no_es_el_lugar: "Not this charger",
      datos_personales: "Shows personal data (faces, plates)",
      otro: "Other problem",
    },
    sendReport: "Send report",
    reported: "Thanks. We'll review it.",
    cancel: "Cancel",
  },
  stationStatusReport: {
    funciona: "Working",
    ocupado: "Occupied",
    noFunciona: "Not working",
    enviando: "Sending...",
    sendError: "Couldn't send the report.",
    reporte: (estado: string, cuando: string) => `${estado} · ${cuando}`,
    haceMin: (minutos: number) => `${minutos} min ago`,
    haceHoras: (horas: number) => `${horas} h ago`,
    reciente: "just now",
  },
  routeAutocomplete: {
    originLabel: "From",
    destinationLabel: "To",
    roleLabel: (role: "origin" | "destination"): string =>
      role === "origin" ? "origin" : "destination",
    searching: "Searching...",
    // What each suggestion is (see map/lugares.ts).
    kindDepartment: "Department",
    kindCity: "City",
    kindStreet: "Street",
    kindAddress: "Address",
    departmentHint: (capital: string) => `Takes you to ${capital}, its capital`,
    capitalOf: (departamento: string) => `Capital of ${departamento}`,
    streetHint: "Street intersection",
    departmentValue: (departamento: string) => `${departamento} department`,
    cityValue: (nombre: string, departamento: string) =>
      nombre === departamento ? `${nombre} (city)` : `${nombre}, ${departamento}`,
    departmentChosen: (capital: string) =>
      `Using the center of ${capital}, the department's capital.`,
    addressFound: (address: string) => `Found: ${address}`,
    addressFoundAbroad: (address: string, pais: string) =>
      `Found: ${address}${pais === "BR" ? ", Brazil" : pais === "AR" ? ", Argentina" : ""}`,
    addressImprecise: (km: string) =>
      ` (${km} km from the nearest street in our covered map -- may not be accurate)`,
    addressSearchError: "Couldn't search for that address.",
    keepTyping: "Keep typing to search...",
    searchAsAddress: "Search as a full address",
    suggestions: "Suggestions",
    clearRole: (roleLabel: string) => `Clear the ${roleLabel}`,
    stopLabel: (n: number) => `Stop ${n}`,
    stopPlaceholder: "A stop along the way",
    removeStop: (n: number) => `Remove stop ${n}`,
    pickOnMapActive: (roleLabel: string) =>
      `Tap the map to mark the ${roleLabel}, or tap here to cancel`,
    pickOnMap: (roleLabel: string) => `Mark the ${roleLabel} by tapping the map`,
    pickOnMapActiveSr: (roleLabel: string) =>
      `Tap the map to mark the ${roleLabel}. Tap this button again to cancel.`,
  },
  // Lo que dice un punto marcado por coordenada mientras no tiene nombre de calle.
  pointLabels: {
    myLocation: "Your location",
    pointOnMap: "Point on the map",
  },
  geolocation: {
    permissionDenied:
      "You didn't grant us permission to see your location. You can enable it from the lock icon in your browser's address bar.",
    unableToDetermine:
      "We couldn't determine your location. Check that GPS or device location is turned on.",
    timeout: "Finding your location took too long. Try again.",
    genericError: "We couldn't get your location.",
    unsupportedBrowser: "This browser can't give us your location.",
    grantPermissionHint: 'If the browser asks, choose "Allow".',
    found: (meters: number) => `Found you, within ${meters} m.`,
    noGpsFallback: "No GPS available: finding your approximate location via Wi-Fi...",
  },
  routeInput: {
    originPlaceholder: "Where are you starting?",
    destinationPlaceholder: "Where are you going?",
    chargerAtDestination: {
      legend: (destino: string | null) =>
        `Can you charge in ${destino ?? "the place you are going"}?`,
      yes: "Yes, I can",
      no: "No, I can't",
    },
    routeMode: {
      legend: "How do you want to travel?",
      eficiente: "Most efficient",
      rapido: "Fastest arrival",
      economico: "Lowest cost",
    },
    roundTrip: {
      roundTrip: "Round trip",
      help: "We also plan the way back, starting with the battery you arrive with.",
    },
    useMyLocation: "Use my location",
    locatingYou: "Finding your location...",
    swapPoints: "Swap origin and destination",
    stops: {
      add: "Add stop",
      full: (max: number) => `You have used all ${max} stops a trip can have.`,
      roundTripLimit: (max: number) => `A round trip can have up to ${max} stops.`,
      tooManyForRoundTrip: (max: number) =>
        `With more than ${max} stops the way back cannot be planned: remove one.`,
    },
  },
  nextStep: {
    chooseOrigin: "Choose where you start: type an address or tap the map.",
    chooseDestination: "Now choose where you are going.",
    samePoint: "The origin and destination are too close together: move one of them.",
    loadingVehicles: "Hang on, we're loading your vehicles.",
    addVehicle: "Add a car to plan the trip.",
    answerCharger: "To calculate the route, tell us if you can charge when you arrive.",
    fillStops: "Choose the stops you added, or remove them.",
    readyToCalculate: "All set: tap “Plan route”.",
  },
  vehiclePanel: {
    activeVehicle: "Active vehicle",
    loadingVehicles: "Loading vehicles...",
    addVehicle: "Add a car",
  },
  stationDetail: {
    goHere: "Go from my location",
    locatingYou: "Finding your location...",
  },
  stationDetailRows: {
    address: "Address",
    department: "Department",
    noCable: " (no cable)",
    connector: "Connector",
    operator: "Operator",
    payWith: "Pay with",
    getOnAndroid: "Android",
    getOnIphone: "iPhone",
    coordinates: "Coordinates",
  },
  // Live status of a charging station. There is no "unknown" label on purpose:
  // when the source says nothing, or says something we can't translate, the
  // chip is not rendered at all (see StationStatusChip).
  stationPicos: {
    pico: (n: number) => `Charger ${n}`,
    estado: {
      disponible: "Free",
      ocupado: "Charging",
      fuera_de_servicio: "Unavailable",
      desconocido: "No reading",
    },
    // "5 of 8 free": for the whole station and for each connector type.
    libresDe: (libres: number, total: number) => `${libres} of ${total} free`,
    // A lower bound: the API sees the change when it reads, not when it happened.
    haceMin: (minutos: number) => `for at least ${minutos} min`,
    haceHoras: (horas: number) => `for at least ${horas} h`,
    reciente: "for under 1 min",
    verTodos: (n: number) => `Show all ${n} chargers`,
    verMenos: "Show less",
    fuente: (fuente: string, cuando: string) => `Source: ${fuente}, updated ${cuando}.`,
    nota: "“At least”: we count from when we saw the change.",
  },
  stationStatus: {
    estado: {
      disponible: "Available",
      ocupado: "In use",
      fuera_de_servicio: "Out of order",
    },
    // Always shown next to the chip: this is somebody else's reading, from
    // some moment. Both facts change what you should do with it.
    origen: (fuente: string, cuando: string) => `per ${fuente}, ${cuando}`,
    hace: (minutos: number) => `${minutos} min ago`,
    reciente: "less than 1 min ago",
  },
  speedAdvisory: {
    pendingRechargeNotNeeded:
      "At this pace you're using less than expected: you might not need the planned charging stop.",
    arrivingWithMargin: "You'll arrive with battery to spare at this pace.",
    tightBase: (extraPct: number) =>
      `You'll make it, but with very little battery to spare (only ~${extraPct}% left at this pace).`,
    tightSuggestion: (speed: number) =>
      ` Slowing down to ~${speed} km/h would give you more margin.`,
    tightMaintain: " Keep this pace, don't speed up.",
    warnBase: (currentSpeed: number, suggestedSpeed: number) =>
      `At your current pace (~${currentSpeed} km/h) the battery won't get you there. Slowing down to ~${suggestedSpeed} km/h should get you there with what you have left`,
    warnPendingRecharge: ", without needing the planned charging stop.",
    warnNoPendingRecharge: ".",
    dangerPendingRecharge:
      "The battery won't get you there even if you slow down: stick to the plan and stop at the next charging station.",
    dangerNoPendingRecharge: "The battery won't get you there even if you slow down.",
  },
  mapCanvas: {
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    locateFailed: (reason: string) =>
      `We couldn't center the map on your location: ${reason}. Showing all of Uruguay.`,
    reasonPermissionDenied:
      "you didn't grant this site location permission, or it was blocked in a previous visit. To enable it: tap the 🔒 lock icon next to the site's address and turn on location (or check that location is turned on for your device)",
    reasonUnableToDetermine:
      "we couldn't determine your location (check that GPS or device location is turned on)",
  },
  stars: {
    ratingLabel: (value: string) => `${value} out of 5 stars`,
    starLabel: (n: number) => `${n} out of 5 stars`,
  },
  layers: {
    originDestinationMarkers: {
      origin: "Origin",
      destination: "Destination",
      stop: (n: number) => `Stop ${n}`,
    },
    routeLayers: {
      tollAmount: (amount: string) => `Toll, ${amount}`,
      tollUnknownAmount: "Amount unknown",
      toll: "Toll",
      radar: "Speed camera",
    },
    stationsLayer: {
      chargeStop: (n: string) => `Charging stop ${n}`,
      abroadUnverified: "Unverified",
    },
  },
};
