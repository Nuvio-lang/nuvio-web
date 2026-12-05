/*
  CONFIGURACIÓN DE LA WEB DE NUVIO
  Es el único archivo que hay que tocar al publicar el primer instalador.
  Todo lo que está vacío ("") queda oculto o desactivado en la página;
  nada se inventa ni se simula.
*/
window.NUVIO_CONFIG = {
  // 1) ACTUALIZACIONES AUTOMÁTICAS (recomendado)
  // Repositorio oficial de releases (público). Formato "usuario/repositorio".
  // La web consulta la API pública de GitHub (sin tokens) y muestra versión, fecha,
  // novedades, historial e instalador. Solo informa en la web: no actualiza la app de Windows.
  githubRepo: "Nuvio-lang/-nuvio-releases",
  // Expresión regular del archivo instalador dentro de cada Release.
  installerPattern: "\\.(exe|msi)$",

  // 2) ALTERNATIVA SIN GITHUB (solo se usa si githubRepo está vacío)
  // Enlace directo al instalador. Si se rellena, tiene prioridad sobre el de Releases.
  installerUrl: "",
  // Lista manual de versiones (la más reciente primero), por si no usas GitHub:
  // { version: "0.1.0", date: "2026-12-20", notes: "- Primera versión\n- ...", url: "https://...", size: 52428800 }
  releases: [],

  // 3) DATOS DEL PRODUCTO (déjalos vacíos hasta confirmarlos)
  windows: "",            // p. ej. "Windows 10 y 11" (solo si lo has comprobado)

  // 4) ENLACES DEL PIE DE PÁGINA
  instagram: "https://www.instagram.com/nuvio730/",
  privacyUrl: "",         // se muestra solo si existe
  termsUrl: "",           // se muestra solo si existe

  // 5) IMÁGENES de la sección «Descubrir». Ahora son ilustraciones hechas con el diseño real de Nuvio;
  //    para sustituirlas por capturas reales, cambia la ruta de src y quita «(ilustración)» del título.
  // (antes: CAPTURAS REALES) para la sección «Descubrir»
  // Guarda las imágenes en /assets y escribe aquí su ruta.
  // Con showPendingFrames en false, las que no tengan imagen se ocultan.
  showPendingFrames: true,
  screenshots: [
    { id: "panel",         title: "Panel flotante (ilustración)",   src: "assets/panel.png", alt: "Panel flotante de Nuvio en Windows" },
    { id: "ojos",          title: "Ojos animados (ilustración)",    src: "assets/ojos.png", alt: "Los ojos de Nuvio en la isla" },
    { id: "notificaciones",title: "Notificaciones (ilustración)",   src: "assets/notificaciones.png", alt: "Una notificación leída por Nuvio" },
    { id: "enfoque",       title: "Enfoque (ilustración)",          src: "assets/enfoque.png", alt: "Sesión de enfoque en Nuvio" },
    { id: "interaccion",   title: "Interacción (ilustración)",      src: "assets/interaccion.png", alt: "Nuvio respondiendo al usuario" }
  ]
};
