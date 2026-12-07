// Edita aquí el regalo y todos los textos de la pantalla final.
export const config = {
  names: { player: "Valentina", dog: "Aria" },
  stageAudioUrls: {}, // URLs MP3 explícitas por clave summer/lagoon/colombia/neon/stage/boss.
  finale: {
    eyebrow: "MISIÓN CUMPLIDA · LA SORPRESA ERA PARA TI",
    title: "¡Feliz cumpleaños, Valentina!",
    dedication:
      "Por todas las aventuras que nos quedan. Por las canciones a pleno pulmón, los saltos sin miedo y los caminos que siempre son mejores contigo. Esta vez la última caja guarda una noche para recordar.",
    signature: "Con todo mi amor. Y un lametón de Aria. ♡",
    passLabel: "PASE VIP DORADO · UNA NUEVA AVENTURA",
    artist: "ARDE BOGOTÁ",
    date: "Viernes 25 de junio de 2027",
    city: "Valencia",
    passFooter: "TÚ + YO · CANTAR HASTA QUEDARNOS SIN VOZ",
    songTitle: "Señor Herrero",
    musicSubtitle: "La banda sonora de nuestra próxima misión.",
    musicButton: "ACTIVAR LA CELEBRACIÓN ♫",
    collectionSubtitle:
      "{count}/{total} cajas encontradas · La mejor recompensa es vivirlo contigo.",
    youtubeVideoId: "XdLmXLk5ItA",
    localAudioUrl: "", // Opcional: 'assets/audio/senor-herrero.mp3'. No se busca si está vacío.
    replayButton: "VOLVER A JUGAR ↻",
  },
  width: 480, // Ancho visible actualizado por Renderer.resize; altura/física estables.
  height: 270,
  physics: {
    step: 1 / 60,
    maxSteps: 4,
    maxDelta: 0.05,
    gravity: 700,
    speed: 100,
    acceleration: 900,
    jump: 264,
    coyote: 0.1,
    jumpBuffer: 0.12,
  },
  aria: {
    pacCooldown: 2.2,
    defendCooldown: 5,
    defendDuration: 3.5,
    searchCooldown: 3,
  },
  powers: { triple: 10, turbo: 10, frenzy: 8 },
  // Carga ★ SÚPER en % (precisión decimal interna; el HUD muestra el entero).
  superGain: { star: 1.5, enemy: 4, box: 6 },
};
