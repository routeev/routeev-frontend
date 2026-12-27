export const legal = {
  onThisPage: "On this page",
  privacy: {
    pageTitle: "Privacy Policy",
    metaDescription:
      "What data RouteEV collects, what it uses it for, which providers it shares it with, how long it keeps it, and how to exercise your rights under Uruguay's Law 18.331.",
    lastUpdated: "Last updated: December 27, 2026",
    summary:
      "RouteEV asks for the minimum needed for the app to work, doesn't sell your data to anyone, and doesn't show you ads. You can use the showroom and plan an entire trip without creating an account.",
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
      apps: "In the iOS and Android apps, tracking starts when you start a trip and ends when you arrive or cancel it. If the location permission allows it, tracking continues while the screen is locked or another app is in front. Your GPS track is processed on your phone: it isn't sent to our servers or stored. If you change routes during the trip, we send your position to calculate the new one. When the trip ends, it is saved in your history with the origin, destination, distance, charging stops, energy, cost, and the line of the calculated route up to where you got.",
      carplay:
        "If you use CarPlay guidance, the app sends your position to our servers when guidance starts and each time it recalculates the route. We use it only to build the route and we don't store it.",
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
  deleteAccount: {
    pageTitle: "Delete your account",
    metaDescription:
      "How to delete your RouteEV account and all your data: from the app, on the web, or by email, what gets deleted and what is kept.",
    lastUpdated: "Last updated: December 22, 2026",
    summary:
      "You can delete your RouteEV account and its data whenever you want, from the app, on the web, or by email. This can't be undone.",
    app: {
      heading: "From the app",
      steps: {
        open: 'Open RouteEV on your phone, signed in, and go to "Profile".',
        tap: 'Scroll to the bottom and tap "Delete account".',
        confirm: "Confirm. The account is deleted right away.",
      },
    },
    web: {
      heading: "On the web",
      intro: "You don't need to have the app installed.",
      loginLink: "Sign in at routeev.uy",
      loginAfter: " with the same account you use in the app.",
      open: 'Go to your profile and open the "My account" tab.',
      tap: 'At the bottom of the page, choose "Delete my account" and confirm.',
      signedInLink: "Go to delete my account",
    },
    email: {
      heading: "By email",
      before: "If you can't access your account, write to us at",
      after:
        "from the email address you signed up with and ask us to delete it. We reply within the time limits set by Uruguay's Law 18.331.",
      subject: "Delete my RouteEV account",
    },
    deleted: {
      heading: "What gets deleted",
      items: {
        account: "Your account: email, name, username, password, and profile photo.",
        vehicles: "Your vehicles and their photos.",
        history: "Your trip history.",
        contributions: "What you posted on stations: reviews, ratings, photos, and status reports.",
      },
    },
    kept: {
      heading: "What is kept",
      body: "Usage statistics and error logs. They are stored with a user number, never with your email or your name, and once the account is deleted that number no longer leads to any person.",
      privacyBefore: "The details are in the",
      privacyLink: "Privacy Policy",
      privacyAfter: ".",
    },
    partial: {
      heading: "If you only want to delete some of it",
      body: "You don't need to delete your account: you can separately delete your vehicles, your profile photo, and your station reviews and photos, from the app or the web.",
    },
  },
};
