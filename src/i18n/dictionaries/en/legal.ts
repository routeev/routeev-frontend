export const legal = {
  eyebrow: "Legal",
  privacy: {
    pageTitle: "Privacy Policy",
    metaDescription:
      "What data RouteEV collects, what it uses it for, which providers it shares it with, how long it keeps it, and how to exercise your rights under Uruguay's Law 18.331.",
    lastUpdated: "Last updated: December 18, 2026",
    summary:
      "In short: RouteEV asks for the minimum needed for the app to work, doesn't sell your data to anyone, and doesn't show you ads. You can use the showroom and plan an entire trip without creating an account.",
    responsible: {
      heading: "Who is responsible for your data",
      before:
        "RouteEV is a project developed in Montevideo, Uruguay. This policy applies to the website (routeev.uy) and to the iOS and Android apps. For any question about your personal data, you can write to",
      after: ".",
    },
    dataCollected: {
      heading: "What data we collect",
      intro: "It depends on how you use the service.",
    },
    noAccount: {
      heading: "If you don't create an account",
      body: "We don't ask for any personal data. The origins and destinations you choose are processed to return your route and aren't linked to any person. If you type an address by hand, we look it up with OpenStreetMap's search service (Nominatim) to place it on the map. We also record usage statistics, like any website: see \"Cookies, analytics and errors\".",
    },
    withAccount: {
      heading: "If you create an account",
      account: {
        label: "Your account.",
        body: "Email, username and, if you choose one, a password. The password is stored encrypted: not even we can read it. To confirm your email or reset your password, we send you a code by email.",
      },
      profilePhoto: {
        label: "Profile photo.",
        body: "Only if you upload one.",
      },
      vehicles: {
        label: "Your vehicles.",
        body: "Model, battery capacity, consumption and, if you upload one, a photo of the vehicle. If you identify your car with a photo, that photo is sent to an artificial intelligence provider only to recognize the make and model, and we don't keep it.",
      },
      history: {
        label: "Your trip history.",
        body: "Origins, destinations, distances, and consumption for the trips you save.",
      },
      contributions: {
        label: "What you post on stations.",
        body: "Reviews, ratings, photos and status reports. Other users can see them, along with your username. Before saving photos, we strip the hidden data in the file, such as your phone's location. You can delete your reviews and photos whenever you want. Status reports stop being shown after 6 hours.",
      },
    },
    google: {
      heading: "If you sign in with Google or Apple",
      body: "Google shares your email and name with us to create the account. Apple shares your email, or an Apple relay address if you choose to hide it, and your name if you share it. We don't receive your password or have access to any other data in those accounts.",
    },
    mobileTracking: {
      heading: "If you use trip tracking",
      body: "On the web, RouteEV uses your location while the trip is active and the browser tab is open, to calculate your progress and remaining battery. That location is processed on your phone and isn't sent to our servers unless you save the trip. If you lock the screen or the browser goes to the background, tracking stops: that's a browser limitation, not something RouteEV controls. On the web and in the apps, you can revoke location permission from your browser or phone settings at any time.",
    },
    usage: {
      heading: "What we use the data for",
      items: {
        login: "So you can sign in and find your vehicles and trips.",
        routes: "To calculate routes tailored to your vehicle.",
        emails:
          "To send you account emails: confirmation and password reset. We don't send advertising.",
        stats:
          "To understand which parts of the product are used and which aren't, and to detect and fix errors.",
      },
      noSellBold: "We don't sell or share your personal data with third parties",
      noSellRest: ", nor do we use it for advertising.",
    },
    sharing: {
      heading: "Who we share it with",
      intro:
        "Only with the providers the service needs in order to work, and each one gets only what it needs for its task:",
      items: {
        hosting:
          "Infrastructure: the application server, which also stores your vehicles' and stations' photos, and the database (Supabase) are in São Paulo, Brazil; the website is served by Vercel.",
        cloudinary: "Cloudinary stores your profile photo.",
        resend: "Resend sends account emails.",
        posthog: "PostHog receives usage statistics and error logs.",
        ai: "Anthropic or OpenAI receive the photo of your car if you identify it with a photo, or the name of the model you look up with artificial intelligence.",
        nominatim:
          "Nominatim, from the OpenStreetMap Foundation, receives the addresses you type by hand.",
        login: "Google and Apple, if you choose to sign in with them.",
      },
      transfer:
        "Several of these providers are outside Uruguay, in Brazil and the United States, so your data may be stored or processed there.",
    },
    retention: {
      heading: "How long we keep it",
      body: 'For as long as your account is active. You can delete it from your profile, with "Delete my account", or by asking us by email: we delete your personal data, your vehicles, your trip history, and what you posted on stations, photos included. We may keep statistics that no longer identify you.',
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
      heading: "Cookies, analytics and errors",
      session:
        "To keep you signed in, an identifier is stored in your own browser and deleted when you sign out. Your preferences, such as language or theme, are stored there too.",
      analytics:
        "We use PostHog to count which screens are visited and to log the app's errors. To do that, it stores a RouteEV-specific identifier in your browser that isn't shared with other sites. If you have an account, that data is linked to your user number, never to your email, your name or your coordinates. We don't record your screen or what you tap, and we don't use advertising cookies. If you block these tools in your browser, RouteEV works just the same.",
    },
    changes: {
      heading: "Changes to this policy",
      body: "If something important changes, we update the date in the header and, if the change affects you directly, we let you know.",
    },
    note: "This document describes how RouteEV works in practice and is deliberately written in plain language. It doesn't replace legal advice.",
  },
  terms: {
    pageTitle: "Terms and Conditions",
    metaDescription:
      "RouteEV's terms of use: what the service guarantees, what it doesn't, and why range estimates don't replace your own judgment while driving.",
    lastUpdated: "Last updated: August 4, 2026",
    summaryBefore: "The most important thing on this page, if you read nothing else:",
    summaryBold: "RouteEV's routes and battery estimates are approximate.",
    summaryAfter:
      "An electric vehicle's real-world range depends on weather, speed, load, battery condition, and how you drive. Always keep a safety margin and confirm charger availability before you head out.",
    whatIs: {
      heading: "What RouteEV is",
      body: "A free service that estimates routes for electric vehicles in Uruguay, calculating battery consumption leg by leg and suggesting charging stops. It's a project in active development: bugs and changing features can appear.",
    },
    usage: {
      heading: "Using the service",
      items: {
        free: "You can use RouteEV to plan your trips, at no cost.",
        account: "You're responsible for your account's activity and for keeping your password safe.",
        noAbuse:
          "Automating mass queries, attempting to overload the service, or scraping the full database is not allowed.",
        suspend: "We may suspend accounts that misuse the service.",
      },
    },
    accuracy: {
      heading: "About the accuracy of the information",
      intro:
        "Vehicle data comes from factory specifications, and charging station locations from public sources. Neither is infallible:",
      item1Bold: "Real-world range almost never matches the factory figure.",
      item1Rest: "Cold weather, speed, air conditioning, vehicle load, and battery age all reduce it.",
      item2Bold: "RouteEV doesn't know whether a charger is currently occupied or out of service.",
      item2Rest: "Always confirm through another channel before counting on a stop.",
      item3: "Routes are calculated on road data that may be out of date relative to the real road.",
      responsibleBold: "Driving safely is always your responsibility.",
      responsibleRest: "Don't use the app while driving, and follow road signage and traffic laws.",
    },
    liability: {
      heading: "Limitation of liability",
      body: "RouteEV is provided \"as is\", without warranty of continuous availability or accuracy. To the extent permitted by law, we're not liable for damages arising from use of the service, including running out of battery, arriving at a charger that isn't working, delays, or travel expenses. The final decision on when and where to charge is yours.",
    },
    ip: {
      heading: "Intellectual property",
      part1: "The code, design, and RouteEV brand belong to RouteEV. Map data comes from",
      osmLabel: "OpenStreetMap",
      part2: ", under the ODbL license, and base maps from",
      basemapLabel: "OpenFreeMap",
      part3:
        "; both are credited on every map in the app. The Inter and Space Grotesk typefaces are used under their open licenses.",
    },
    accounts: {
      heading: "Accounts and cancellation",
      before: "You can stop using the service whenever you want and ask us to delete your account by writing to",
      afterEmailBeforeLink: ". How we handle your data is described in the",
      privacyLinkLabel: "Privacy Policy",
      after: ".",
    },
    changes: {
      heading: "Changes",
      body: "We may update these terms as the product evolves. The date in the header shows the latest version.",
    },
    law: {
      heading: "Governing law",
      body: "These terms are governed by the law of the Oriental Republic of Uruguay.",
    },
    note: "This document is deliberately written in plain language and describes how the service works. It doesn't replace legal advice.",
  },
};
