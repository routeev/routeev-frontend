export const legal = {
  eyebrow: "Legal",
  privacy: {
    pageTitle: "Privacy Policy",
    metaDescription:
      "What data RouteEV collects, what it's used for, how long it's kept, and how to exercise your rights under Uruguay's Law 18.331.",
    lastUpdated: "Last updated: August 20, 2026",
    summary:
      "In short: RouteEV asks for the bare minimum to make the app work, doesn't sell your data to anyone, and doesn't show you ads. You can use the showroom and plan an entire trip without creating an account or giving us any data.",
    responsible: {
      heading: "Who is responsible for your data",
      before:
        "RouteEV is a project developed in Montevideo, Uruguay. For any question about your personal data, you can write to",
      after: ".",
    },
    dataCollected: {
      heading: "What data we collect",
      intro: "It depends on how you use the service.",
    },
    noAccount: {
      heading: "If you don't create an account",
      body: "We don't collect any personal data. The vehicle catalog and trip simulator work without identifying you. The origins and destinations you choose are processed to return your route and aren't linked to any person.",
    },
    withAccount: {
      heading: "If you create an account",
      username: {
        label: "Username and password.",
        body: "Your password is stored encrypted: not even we can read it.",
      },
      vehicles: {
        label: "Your vehicles.",
        body: "Model, battery capacity, consumption and, if you upload one, a photo of the vehicle.",
      },
      history: {
        label: "Your trip history.",
        body: "Origins, destinations, distances, and consumption of the trips you save.",
      },
      stationPhotos: {
        label: "Charging station photos.",
        body: "Photos you upload to a station or a review are visible to other users, along with your username. Before storing them we remove the file's hidden data, such as your phone's location. You can delete them at any time, and they're deleted with your account.",
      },
    },
    google: {
      heading: "If you sign in with Google",
      body: "Google shares your email address and name with us to create the account. We don't receive your Google password or have access to any other data in your Google account.",
    },
    mobileTracking: {
      heading: "If you use trip tracking",
      body: "RouteEV uses your location while a trip is active and the browser tab stays open, to calculate your progress and remaining battery. That location is processed on your phone and isn't sent to our servers unless you save the trip. If you lock the screen or the browser goes to the background, tracking stops — that's a browser limitation, not something RouteEV controls. You can revoke the location permission from your browser's or phone's settings at any time.",
    },
    usage: {
      heading: "What we use the data for",
      items: {
        login: "So you can log in and find your vehicles and trips.",
        routes: "To calculate routes tailored to your vehicle.",
        stats:
          "To understand which parts of the product get used and which don't, with aggregated statistics that don't identify anyone.",
      },
      noSellBold: "We don't sell or hand over your personal data to third parties",
      noSellRest: ", nor do we use it for advertising.",
    },
    sharing: {
      heading: "Who we share it with",
      body: "Only with the providers the service needs to run: the infrastructure provider that hosts the app, and Google if you choose to sign in with your Google account. Neither uses your data for its own purposes.",
    },
    retention: {
      heading: "How long we keep it",
      body: "For as long as your account is active. If you ask us to delete it, we remove your personal data, vehicles, and trip history. We may keep aggregated statistics that no longer identify you.",
    },
    rights: {
      heading: "Your rights",
      before: "The",
      lawNameBold: "Law 18.331 on the Protection of Personal Data",
      afterLawBeforeEmail:
        "of Uruguay gives you the right to access your data, correct it, update it, and request its deletion. Write to us at",
      afterEmail: "and we'll respond within the timeframes set by law.",
      complaint:
        "If you feel we didn't handle your request properly, you can file a complaint with Uruguay's Personal Data Regulation and Control Unit (URCDP).",
    },
    cookies: {
      heading: "Cookies and analytics",
      body: "RouteEV doesn't use advertising or cross-site tracking cookies. To keep you signed in, we store an identifier in your own browser, which is required for login to work and gets deleted when you sign out. If we add analytics tools that require your consent in the future, we'll ask for it before turning them on.",
    },
    changes: {
      heading: "Changes to this policy",
      body: "If something important changes, we update the date in the header and, if the change affects you directly, we'll let you know.",
    },
    note: "This document describes how RouteEV works in practice and is deliberately written in plain language. It doesn't replace legal advice.",
  },
  terms: {
    pageTitle: "Terms and Conditions",
    metaDescription:
      "RouteEV's terms of use: what the service guarantees and what it doesn't, the rules for what you post, and why range and cost estimates don't replace your own judgment.",
    lastUpdated: "Last updated: December 18, 2026",
    summaryBefore: "The most important thing on this page, if you read nothing else:",
    summaryBold: "RouteEV's routes, battery estimates and costs are approximate.",
    summaryAfter:
      "An electric vehicle's real-world range depends on weather, speed, load, battery condition, and how you drive. Always keep a safety margin and confirm charger availability before you head out.",
    whatIs: {
      heading: "What RouteEV is",
      body: "A free service for planning electric vehicle trips across Uruguay: it calculates battery consumption leg by leg, suggests where to charge, estimates what the trip costs, and has a catalog of electric cars. It works on the web (routeev.uy) and in the iOS and Android apps, and these terms apply to all of them. It's a project in active development: bugs and changing features can appear.",
      contactBefore:
        "RouteEV is developed in Montevideo, Uruguay. For any question about these terms, write to",
      contactAfter: ".",
    },
    usage: {
      heading: "Using the service",
      items: {
        free: "You can use RouteEV at no cost, with or without an account.",
        account:
          "You can create an account with your email or sign in with Google or Apple. You're responsible for your account's activity and for keeping your password safe.",
        minors: "If you're under 18, use RouteEV with the permission of your parent or guardian.",
        noAbuse:
          "Using RouteEV for anything illegal, automating mass queries, attempting to overload the service, or scraping the full database is not allowed.",
        suspend:
          "We may suspend or close accounts that misuse the service or don't follow these terms.",
      },
    },
    accuracy: {
      heading: "About the accuracy of the information",
      intro: "RouteEV's data comes from different sources, and none of them is infallible:",
      rangeBold: "Real-world range almost never matches the factory figure.",
      rangeRest:
        "Cold weather, speed, air conditioning, vehicle load, and battery age all reduce it.",
      aiBold: 'Cars tagged "AI" are not verified.',
      aiRest:
        "Their data was estimated by artificial intelligence from public information and may contain errors.",
      statusBold: "A charger's status may be missing or out of date.",
      statusRest:
        "When it's shown, it comes from the operator or from other users' reports. Always confirm through another channel before counting on a stop.",
      costBold: "Costs, rates, prices and taxes are estimates.",
      costRest:
        "Trip costs, charging rates, list prices and the IMESI tax are calculated from public information that can change. They're not an offer of sale or purchasing advice.",
      radarBold: "Speed camera alerts and speed limits may be incomplete.",
      radarRest: "They come from open data. Road signage always takes precedence.",
      roads:
        "Routes are calculated on road data that may be out of date relative to the real road.",
    },
    driving: {
      heading: "Behind the wheel",
      responsibleBold: "Driving safely is always your responsibility.",
      responsibleRest:
        "Set up your trip before you leave and don't handle your phone while driving: if you need to change something, ask a passenger or stop somewhere safe. Follow road signage and traffic laws.",
      thirdParty:
        "If you open the route in Google Maps, Waze or Apple Maps, navigation is handled by that app, which has its own terms.",
    },
    content: {
      heading: "What you post",
      intro:
        "The reviews, ratings, photos and status reports you post on a station are visible to other users, along with your username.",
      items: {
        rules:
          "Only post what you saw or experienced. False, offensive or illegal content, advertising, and photos in which other people can be recognized are not allowed.",
        license:
          "What you post remains yours. By posting it, you give us free, non-exclusive permission to show it on RouteEV for as long as it stays posted.",
        moderation: "We may hide or delete anything that doesn't follow these rules.",
        removal:
          "You can delete your reviews and photos whenever you want, and they're deleted along with your account. Status reports stop being shown after 6 hours.",
        responsibility: "You're responsible for what you post.",
      },
    },
    liability: {
      heading: "Limitation of liability",
      body: "RouteEV is provided \"as is\", without warranty of continuous availability or accuracy. Because the estimates are approximate, we're not liable for damages that result from relying on them alone, such as running out of battery, arriving at a charger that isn't working, delays, or travel expenses. The final decision on when and where to charge is yours. None of this limits the rights Uruguayan law gives you, including Consumer Protection Law 17.250.",
    },
    ip: {
      heading: "Intellectual property",
      part1: "The code, design, and RouteEV brand belong to RouteEV. Map data comes from",
      osmLabel: "OpenStreetMap",
      part2: ", under the ODbL license, and base maps from",
      basemapLabel: "OpenFreeMap",
      part3:
        "; both are credited on every map in the app. The Inter and Space Grotesk typefaces are used under their open licenses.",
      sources:
        "Car photos belong to their authors and are used under the license shown next to each one, mostly Creative Commons from Wikimedia Commons. Charging station locations and data come from public sources and from the operators.",
      weatherBefore: "The weather forecast we use to estimate consumption comes from",
      weatherLabel: "Open-Meteo",
      weatherAfter: ", under the CC BY 4.0 license.",
    },
    accounts: {
      heading: "Accounts and cancellation",
      before:
        'You can stop using the service whenever you want. To delete your account, use "Delete my account" in your profile or write to',
      afterEmailBeforeLink: ". How we handle your data is described in the",
      privacyLinkLabel: "Privacy Policy",
      after: ".",
    },
    changes: {
      heading: "Changes",
      body: "We may update these terms as the product evolves. The date in the header shows the latest version. If an important change affects you, we'll let you know before it takes effect, by email or in the app.",
    },
    law: {
      heading: "Governing law",
      body: "These terms are governed by the law of the Oriental Republic of Uruguay. Any dispute will be settled by the courts that have jurisdiction under that law.",
    },
    note: "This document is deliberately written in plain language and describes how the service works. It doesn't replace legal advice.",
  },
};
