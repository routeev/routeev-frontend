export const legal = {
  onThisPage: "En esta página",
  privacy: {
    pageTitle: "Política de Privacidad",
    metaDescription:
      "Qué datos recoge RouteEV, para qué los usa, con qué proveedores los comparte, cuánto los conserva y cómo ejercer tus derechos según la Ley 18.331 de Uruguay.",
    lastUpdated: "Última actualización: 27 de diciembre de 2026",
    summary:
      "RouteEV te pide lo mínimo para que la aplicación funcione, no vende tus datos a nadie y no te muestra publicidad. Podés usar el showroom y calcular un viaje entero sin crear una cuenta.",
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
      apps: "En las aplicaciones de iOS y Android, el seguimiento empieza cuando iniciás un viaje y termina cuando llegás o lo cancelás. Si el permiso de ubicación lo permite, sigue con la pantalla bloqueada o con otra aplicación adelante. El recorrido de tu GPS se procesa en el teléfono: no se envía a nuestros servidores ni queda guardado. Si durante el viaje cambiás de ruta, mandamos tu posición para calcular la nueva. Al terminar, el viaje se guarda en tu historial con el origen, el destino, la distancia, las paradas de carga, la energía, el costo y la línea de la ruta calculada hasta donde llegaste.",
      carplay:
        "Si usás la guía de CarPlay, la app manda tu posición a nuestros servidores cuando empieza la guía y cada vez que recalcula el camino. La usamos solo para armar la ruta y no la guardamos.",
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
      "Condiciones de uso de RouteEV: qué garantiza el servicio y qué no, las reglas para lo que publicás y por qué las estimaciones de autonomía y de costo no reemplazan tu propio criterio.",
    lastUpdated: "Última actualización: 18 de diciembre de 2026",
    summaryBefore: "Lo más importante de esta página, si no leés nada más:",
    summaryBold: "las rutas, las estimaciones de batería y los costos de RouteEV son orientativos.",
    summaryAfter:
      "La autonomía real de un vehículo eléctrico depende del clima, la velocidad, la carga, el estado de la batería y cómo manejás. Usá siempre un margen de seguridad y confirmá la disponibilidad de los cargadores antes de salir.",
    whatIs: {
      heading: "Qué es RouteEV",
      body: "Un servicio gratuito para planificar viajes en vehículo eléctrico por Uruguay: calcula el consumo de batería tramo a tramo, sugiere dónde cargar, estima cuánto sale el viaje y tiene un catálogo de autos eléctricos. Funciona en la web (routeev.uy) y en las aplicaciones para iOS y Android, y estos términos valen para todas. Es un proyecto en desarrollo activo: pueden aparecer errores y funcionalidades que cambian.",
      contactBefore:
        "RouteEV se desarrolla en Montevideo, Uruguay. Para cualquier consulta sobre estos términos, escribinos a",
      contactAfter: ".",
    },
    usage: {
      heading: "Uso del servicio",
      items: {
        free: "Podés usar RouteEV sin costo, con cuenta o sin ella.",
        account:
          "Podés crear una cuenta con tu correo o entrar con Google o con Apple. Sos responsable de la actividad de tu cuenta y de mantener tu contraseña a resguardo.",
        minors: "Si sos menor de 18 años, usá RouteEV con el permiso de tu madre, padre o tutor.",
        noAbuse:
          "No está permitido usar RouteEV para algo ilegal, automatizar consultas masivas, intentar sobrecargar el servicio ni extraer la base de datos completa.",
        suspend:
          "Podemos suspender o cerrar las cuentas que hagan un uso abusivo del servicio o no cumplan estos términos.",
      },
    },
    accuracy: {
      heading: "Sobre la exactitud de la información",
      intro: "Los datos de RouteEV vienen de fuentes distintas, y ninguna es infalible:",
      rangeBold: "La autonomía real casi nunca coincide con la de fábrica.",
      rangeRest:
        "El frío, la velocidad, el aire acondicionado, la carga del vehículo y la antigüedad de la batería la reducen.",
      aiBold: "Los autos con la etiqueta «IA» no están verificados.",
      aiRest:
        "Sus datos los estimó una inteligencia artificial a partir de información pública y pueden tener errores.",
      statusBold: "El estado de un cargador puede faltar o estar desactualizado.",
      statusRest:
        "Cuando aparece, viene del operador o de reportes de otros usuarios. Confirmá siempre por otra vía antes de contar con una parada.",
      costBold: "Los costos, tarifas, precios e impuestos son estimaciones.",
      costRest:
        "El costo del viaje, las tarifas de carga, los precios de lista y el IMESI se calculan con información pública que puede cambiar. No son una oferta de venta ni asesoramiento de compra.",
      radarBold: "Las alertas de radar y los límites de velocidad pueden estar incompletos.",
      radarRest: "Salen de datos abiertos. La señalización de la ruta manda siempre.",
      roads:
        "Las rutas se calculan sobre datos viales que pueden estar desactualizados respecto de la realidad de la ruta.",
    },
    driving: {
      heading: "Al volante",
      responsibleBold: "Manejar con seguridad es siempre tu responsabilidad.",
      responsibleRest:
        "Configurá el viaje antes de salir y no manipules el teléfono mientras manejás: si necesitás cambiar algo, pedíselo a quien te acompaña o detenete en un lugar seguro. Respetá la señalización y las normas de tránsito.",
      thirdParty:
        "Si abrís la ruta en Google Maps, Waze o Apple Maps, la navegación queda a cargo de esa aplicación, que tiene sus propios términos.",
    },
    content: {
      heading: "Lo que publicás",
      intro:
        "Las reseñas, calificaciones, fotos y reportes de estado que publicás en una estación los ven los demás usuarios, junto a tu nombre de usuario.",
      items: {
        rules:
          "Publicá solo lo que viste o viviste. No está permitido publicar contenido falso, ofensivo o ilegal, publicidad, ni fotos en las que se reconozca a otras personas.",
        license:
          "Lo que publicás sigue siendo tuyo. Al publicarlo, nos das permiso, gratis y sin exclusividad, para mostrarlo en RouteEV mientras siga publicado.",
        moderation: "Podemos ocultar o borrar lo que no cumpla estas reglas.",
        removal:
          "Podés borrar tus reseñas y fotos cuando quieras, y se borran con tu cuenta. Los reportes de estado se dejan de mostrar a las 6 horas.",
        responsibility: "Sos responsable de lo que publicás.",
      },
    },
    liability: {
      heading: "Limitación de responsabilidad",
      body: "RouteEV se ofrece «tal cual», sin garantía de disponibilidad continua ni de exactitud. Como las estimaciones son orientativas, no respondemos por los perjuicios que resulten de basarse solo en ellas, como quedarse sin batería, llegar a un cargador que no funciona, demoras o gastos de traslado. La decisión final sobre cuándo y dónde cargar es tuya. Nada de esto limita los derechos que te reconoce la ley uruguaya, incluida la Ley 17.250 de Defensa del Consumidor.",
    },
    ip: {
      heading: "Propiedad intelectual",
      part1:
        "El código, el diseño y la marca RouteEV pertenecen a RouteEV. Los datos cartográficos provienen de",
      osmLabel: "OpenStreetMap",
      part2: ", bajo licencia ODbL, y los mapas base de",
      basemapLabel: "OpenFreeMap",
      part3:
        "; ambos están acreditados en cada mapa de la aplicación. Las tipografías Inter y Space Grotesk se usan bajo sus licencias libres.",
      sources:
        "Las fotos de los autos son de sus autores y se usan bajo la licencia que figura junto a cada una, en su mayoría Creative Commons de Wikimedia Commons. La ubicación y los datos de las estaciones de carga vienen de fuentes públicas y de los operadores.",
      weatherBefore: "El pronóstico del clima que usamos para estimar el consumo viene de",
      weatherLabel: "Open-Meteo",
      weatherAfter: ", bajo licencia CC BY 4.0.",
    },
    accounts: {
      heading: "Cuentas y baja",
      before:
        "Podés dejar de usar el servicio cuando quieras. Para eliminar tu cuenta, usá «Eliminar mi cuenta» en tu perfil o escribinos a",
      afterEmailBeforeLink: ". El tratamiento de tus datos está descrito en la",
      privacyLinkLabel: "Política de Privacidad",
      after: ".",
    },
    changes: {
      heading: "Cambios",
      body: "Podemos actualizar estos términos a medida que el producto evoluciona. La fecha del encabezado indica la última versión. Si un cambio importante te afecta, te avisamos antes de que rija, por correo o dentro de la aplicación.",
    },
    law: {
      heading: "Ley aplicable",
      body: "Estos términos se rigen por la legislación de la República Oriental del Uruguay. Cualquier conflicto se resuelve ante los tribunales que correspondan según esa legislación.",
    },
    note: "Este documento está escrito en lenguaje claro a propósito y describe cómo funciona el servicio. No sustituye asesoramiento legal.",
  },
  deleteAccount: {
    pageTitle: "Eliminar tu cuenta",
    metaDescription:
      "Cómo eliminar tu cuenta de RouteEV y todos tus datos: desde la app, desde la web o por correo, qué se borra y qué se conserva.",
    lastUpdated: "Última actualización: 22 de diciembre de 2026",
    summary:
      "Podés eliminar tu cuenta de RouteEV y sus datos cuando quieras, desde la app, desde la web o por correo. No se puede deshacer.",
    app: {
      heading: "Desde la app",
      steps: {
        open: "Abrí RouteEV en tu celular, con la sesión iniciada, y entrá a «Perfil».",
        tap: "Bajá hasta el final y tocá «Eliminar cuenta».",
        confirm: "Confirmá. La cuenta se elimina en el momento.",
      },
    },
    web: {
      heading: "Desde la web",
      intro: "No hace falta tener la app instalada.",
      loginLink: "Iniciá sesión en routeev.uy",
      loginAfter: " con la misma cuenta que usás en la app.",
      open: "Entrá a tu perfil y abrí la pestaña «Mi cuenta».",
      tap: "Al final de la página, elegí «Eliminar mi cuenta» y confirmá.",
      signedInLink: "Ir a eliminar mi cuenta",
    },
    email: {
      heading: "Por correo",
      before: "Si no podés entrar a tu cuenta, escribinos a",
      after:
        "desde el correo con el que te registraste y pedinos que la eliminemos. Respondemos dentro de los plazos que fija la Ley 18.331.",
      subject: "Eliminar mi cuenta de RouteEV",
    },
    deleted: {
      heading: "Qué se borra",
      items: {
        account: "Tu cuenta: correo, nombre, nombre de usuario, contraseña y foto de perfil.",
        vehicles: "Tus vehículos y sus fotos.",
        history: "Tu historial de viajes.",
        contributions:
          "Lo que publicaste en las estaciones: reseñas, calificaciones, fotos y reportes de estado.",
      },
    },
    kept: {
      heading: "Qué se conserva",
      body: "Las estadísticas de uso y los registros de errores. Se guardan con un número de usuario, nunca con tu correo ni tu nombre, y al eliminar la cuenta ese número ya no lleva a ninguna persona.",
      privacyBefore: "El detalle está en la",
      privacyLink: "Política de Privacidad",
      privacyAfter: ".",
    },
    partial: {
      heading: "Si querés borrar solo una parte",
      body: "No hace falta eliminar la cuenta: podés borrar por separado tus vehículos, tu foto de perfil y tus reseñas y fotos de estaciones, desde la app o la web.",
    },
  },
};
