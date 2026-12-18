export const legal = {
  eyebrow: "Legal",
  privacy: {
    pageTitle: "Política de Privacidad",
    metaDescription:
      "Qué datos recoge RouteEV, para qué los usa, con qué proveedores los comparte, cuánto los conserva y cómo ejercer tus derechos según la Ley 18.331 de Uruguay.",
    lastUpdated: "Última actualización: 18 de diciembre de 2026",
    summary:
      "En resumen: RouteEV te pide lo mínimo para que la aplicación funcione, no vende tus datos a nadie y no te muestra publicidad. Podés usar el showroom y calcular un viaje entero sin crear una cuenta.",
    responsible: {
      heading: "Quién es responsable de tus datos",
      before:
        "RouteEV es un proyecto desarrollado en Montevideo, Uruguay. Esta política vale para la web (routeev.uy) y para las aplicaciones de iOS y Android. Para cualquier consulta sobre tus datos personales podés escribir a",
      after: ".",
    },
    dataCollected: {
      heading: "Qué datos recogemos",
      intro: "Depende de cómo uses el servicio.",
    },
    noAccount: {
      heading: "Si no creás una cuenta",
      body: "No te pedimos ningún dato personal. Los orígenes y destinos que elegís se procesan para devolverte la ruta y no quedan asociados a ninguna persona. Si escribís una dirección a mano, se la consultamos al buscador de OpenStreetMap (Nominatim) para ubicarla en el mapa. Además registramos estadísticas de uso, como en cualquier sitio: lo explicamos en «Cookies, medición y errores».",
    },
    withAccount: {
      heading: "Si creás una cuenta",
      account: {
        label: "Tu cuenta.",
        body: "Correo, nombre de usuario y, si la elegís, contraseña. La contraseña se guarda cifrada: ni nosotros podemos leerla. Para confirmar tu correo o recuperar la contraseña te mandamos un código por mail.",
      },
      profilePhoto: {
        label: "Foto de perfil.",
        body: "Solo si la subís.",
      },
      vehicles: {
        label: "Tus vehículos.",
        body: "Modelo, capacidad de batería, consumo y, si la subís, una foto del vehículo. Si identificás tu auto con una foto, esa foto se manda a un proveedor de inteligencia artificial solo para reconocer la marca y el modelo, y no la guardamos.",
      },
      history: {
        label: "Tu historial de viajes.",
        body: "Orígenes, destinos, distancias y consumo de los viajes que guardás.",
      },
      contributions: {
        label: "Lo que publicás en las estaciones.",
        body: "Reseñas, calificaciones, fotos y reportes de estado. Los ven los demás usuarios, junto a tu nombre de usuario. A las fotos les borramos antes los datos ocultos del archivo, como la ubicación del celular. Podés borrar tus reseñas y fotos cuando quieras. Los reportes de estado se dejan de mostrar a las 6 horas.",
      },
    },
    google: {
      heading: "Si entrás con Google o con Apple",
      body: "Google nos comparte tu correo y tu nombre para crear la cuenta. Apple nos comparte tu correo, o una dirección de reenvío de Apple si elegís ocultarlo, y tu nombre si lo compartís. No recibimos tu contraseña ni tenemos acceso a ningún otro dato de esas cuentas.",
    },
    mobileTracking: {
      heading: "Si usás el seguimiento de viaje",
      body: "En la web, RouteEV usa tu ubicación mientras el viaje está activo y tenés la pestaña del navegador abierta, para calcular tu progreso y la batería restante. Esa ubicación se procesa en tu teléfono y no se envía a nuestros servidores salvo que guardes el viaje. Si bloqueás la pantalla o el navegador pasa a segundo plano, el seguimiento se corta: es una limitación del navegador, no algo que RouteEV controle. En la web y en las aplicaciones, podés revocar el permiso de ubicación desde los ajustes del navegador o del teléfono en cualquier momento.",
    },
    usage: {
      heading: "Para qué usamos los datos",
      items: {
        login: "Para que puedas iniciar sesión y encontrar tus vehículos y viajes.",
        routes: "Para calcular rutas ajustadas a tu vehículo.",
        emails:
          "Para mandarte los correos de la cuenta: confirmación y recuperación de contraseña. No mandamos publicidad.",
        stats:
          "Para entender qué partes del producto se usan y cuáles no, y para detectar y corregir errores.",
      },
      noSellBold: "No vendemos ni cedemos tus datos personales a terceros",
      noSellRest: ", ni los usamos para publicidad.",
    },
    sharing: {
      heading: "Con quién los compartimos",
      intro:
        "Solo con los proveedores que hacen falta para que el servicio funcione, y a cada uno le pasamos únicamente lo necesario para su tarea:",
      items: {
        hosting:
          "Infraestructura: el servidor de la aplicación, donde también se guardan las fotos de tus vehículos y de las estaciones, y la base de datos (Supabase) están en San Pablo, Brasil; la web se sirve desde Vercel.",
        cloudinary: "Cloudinary guarda tu foto de perfil.",
        resend: "Resend envía los correos de la cuenta.",
        posthog: "PostHog recibe las estadísticas de uso y los registros de errores.",
        ai: "Anthropic u OpenAI reciben la foto de tu auto si lo identificás con una foto, o el nombre del modelo que buscás con inteligencia artificial.",
        nominatim:
          "Nominatim, de la Fundación OpenStreetMap, recibe las direcciones que escribís a mano.",
        login: "Google y Apple, si elegís entrar con ellos.",
      },
      transfer:
        "Varios de estos proveedores están fuera de Uruguay, en Brasil y en Estados Unidos, así que tus datos pueden guardarse o procesarse allí.",
    },
    retention: {
      heading: "Cuánto los conservamos",
      body: "Mientras tengas la cuenta activa. Podés eliminarla desde tu perfil, con «Eliminar mi cuenta», o pidiéndonoslo por correo: borramos tus datos personales, tus vehículos, tu historial de viajes y lo que publicaste en las estaciones, fotos incluidas. Podemos conservar estadísticas que ya no permiten identificarte.",
    },
    rights: {
      heading: "Tus derechos",
      before: "La",
      lawNameBold: "Ley 18.331 de Protección de Datos Personales",
      afterLawBeforeEmail:
        "de Uruguay te da derecho a acceder a tus datos, corregirlos, actualizarlos y pedir que se eliminen. Escribinos a",
      afterEmail: "y respondemos dentro de los plazos que fija la ley.",
      complaint:
        "Si considerás que no atendimos bien tu pedido, podés reclamar ante la Unidad Reguladora y de Control de Datos Personales (URCDP).",
    },
    cookies: {
      heading: "Cookies, medición y errores",
      session:
        "Para mantener tu sesión iniciada se guarda un identificador en tu propio navegador, que se borra cuando cerrás sesión. Ahí también quedan tus preferencias, como el idioma o el tema.",
      analytics:
        "Usamos PostHog para contar qué pantallas se visitan y para registrar los errores de la aplicación. Para eso guarda en tu navegador un identificador propio de RouteEV, que no se comparte con otros sitios. Si tenés cuenta, esos datos se asocian a tu número de usuario, nunca a tu correo, tu nombre ni tus coordenadas. No grabamos tu pantalla ni lo que tocás, y no usamos cookies de publicidad. Si bloqueás estas herramientas en tu navegador, RouteEV funciona igual.",
    },
    changes: {
      heading: "Cambios en esta política",
      body: "Si cambia algo importante, actualizamos la fecha del encabezado y, si el cambio te afecta directamente, te avisamos.",
    },
    note: "Este documento describe cómo funciona RouteEV en la práctica y está escrito en lenguaje claro a propósito. No sustituye asesoramiento legal.",
  },
  terms: {
    pageTitle: "Términos y Condiciones",
    metaDescription:
      "Condiciones de uso de RouteEV: qué garantiza el servicio, qué no, y por qué las estimaciones de autonomía no reemplazan tu propio criterio al manejar.",
    lastUpdated: "Última actualización: 4 de agosto de 2026",
    summaryBefore: "Lo más importante de esta página, si no leés nada más:",
    summaryBold: "las rutas y estimaciones de batería de RouteEV son orientativas.",
    summaryAfter:
      "La autonomía real de un vehículo eléctrico depende del clima, la velocidad, la carga, el estado de la batería y cómo manejás. Usá siempre un margen de seguridad y confirmá la disponibilidad de los cargadores antes de salir.",
    whatIs: {
      heading: "Qué es RouteEV",
      body: "Un servicio gratuito que estima rutas para vehículos eléctricos en Uruguay, calculando el consumo de batería tramo a tramo y sugiriendo paradas de carga. Es un proyecto en desarrollo activo: pueden aparecer errores y funcionalidades que cambian.",
    },
    usage: {
      heading: "Uso del servicio",
      items: {
        free: "Podés usar RouteEV para planificar tus viajes, sin costo.",
        account: "Sos responsable de la actividad de tu cuenta y de mantener tu contraseña a resguardo.",
        noAbuse:
          "No está permitido automatizar consultas masivas, intentar sobrecargar el servicio, ni extraer la base de datos completa.",
        suspend: "Podemos suspender cuentas que hagan un uso abusivo del servicio.",
      },
    },
    accuracy: {
      heading: "Sobre la exactitud de la información",
      intro:
        "Los datos de vehículos provienen de especificaciones de fábrica, y la ubicación de las estaciones de carga de fuentes públicas. Ni unos ni otros son infalibles:",
      item1Bold: "La autonomía real casi nunca coincide con la de fábrica.",
      item1Rest: "El frío, la velocidad, el aire acondicionado, la carga del vehículo y la antigüedad de la batería la reducen.",
      item2Bold: "RouteEV no sabe si un cargador está ocupado o fuera de servicio en este momento.",
      item2Rest: "Confirmá siempre por otra vía antes de contar con una parada.",
      item3:
        "Las rutas se calculan sobre datos viales que pueden estar desactualizados respecto de la realidad de la ruta.",
      responsibleBold: "Manejar con seguridad es siempre tu responsabilidad.",
      responsibleRest: "No uses la aplicación mientras conducís y respetá la señalización y las normas de tránsito.",
    },
    liability: {
      heading: "Limitación de responsabilidad",
      body: "RouteEV se ofrece «tal cual», sin garantía de disponibilidad continua ni de exactitud. En la medida que lo permita la ley, no nos hacemos responsables por perjuicios derivados del uso del servicio, incluidos quedarse sin batería, llegar a un cargador que no funciona, demoras o gastos de traslado. La decisión final sobre cuándo y dónde cargar es tuya.",
    },
    ip: {
      heading: "Propiedad intelectual",
      part1: "El código, el diseño y la marca RouteEV pertenecen a RouteEV. Los datos cartográficos provienen de",
      osmLabel: "OpenStreetMap",
      part2: ", bajo licencia ODbL, y los mapas base de",
      basemapLabel: "OpenFreeMap",
      part3:
        "; ambos están acreditados en cada mapa de la aplicación. Las tipografías Inter y Space Grotesk se usan bajo sus licencias libres.",
    },
    accounts: {
      heading: "Cuentas y baja",
      before: "Podés dejar de usar el servicio cuando quieras y pedir que borremos tu cuenta escribiendo a",
      afterEmailBeforeLink: ". El tratamiento de tus datos está descrito en la",
      privacyLinkLabel: "Política de Privacidad",
      after: ".",
    },
    changes: {
      heading: "Cambios",
      body: "Podemos actualizar estos términos a medida que el producto evoluciona. La fecha del encabezado indica la última versión.",
    },
    law: {
      heading: "Ley aplicable",
      body: "Estos términos se rigen por la legislación de la República Oriental del Uruguay.",
    },
    note: "Este documento está escrito en lenguaje claro a propósito y describe cómo funciona el servicio. No sustituye asesoramiento legal.",
  },
};
