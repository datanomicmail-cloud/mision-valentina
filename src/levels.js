// Cada recorrido se diseña por separado: las alturas y los encuentros son parte del nivel.
export const levels = [
  {
    stage: 0,
    name: "Tarde de Verano",
    subtitle: "La aventura empieza en casa.",
    theme: "summer",
    track: "summer",
    waveTypes: ["patrol", "hopper", "shield", "drone"],
    starPaths: [
      { x: 220, y: 170 },
      { x: 760, y: 140 },
      { x: 1250, y: 115 },
      { x: 1770, y: 130 },
      { x: 2330, y: 155 },
    ],
    bg: "tarde",
    sky: "#9f6374",
    floor: "#4a3348",
    trim: "#eaaa79",
    accent: "#ffe1a0",
    width: 3200,
    masterChest: null,
    spawn: { x: 48, y: 208 },
    checkpoints: [
      { x: 48, y: 208 },
      { x: 960, y: 208 },
      { x: 1980, y: 208 },
      { x: 2785, y: 208 },
    ],
    platforms: [
      // Terrazas amplias y huecos cortos para aprender sin exigir el doble salto.
      { id: "patio", x: 0, y: 242, w: 650, h: 40 },
      { id: "terraza", x: 700, y: 242, w: 680, h: 40 },
      { id: "paseo", x: 1440, y: 242, w: 740, h: 40 },
      { id: "plaza", x: 2240, y: 242, w: 960, h: 40 },
      { id: "macetas", x: 220, y: 204, w: 120, h: 9 },
      { id: "pergola", x: 400, y: 174, w: 130, h: 9 },
      { id: "secreto-patio", x: 465, y: 140, w: 100, h: 8, hidden: true },
      { id: "toldo", x: 760, y: 200, w: 170, h: 9, bounce: true },
      { id: "balcon", x: 1060, y: 178, w: 150, h: 9 },
      { id: "mirador", x: 1260, y: 152, w: 110, h: 9 },
      { id: "secreto-mirador", x: 1340, y: 126, w: 100, h: 8, hidden: true },
      { id: "banco", x: 1510, y: 202, w: 150, h: 9 },
      { id: "olivo", x: 1770, y: 174, w: 145, h: 9 },
      { id: "fuente", x: 2030, y: 198, w: 130, h: 9 },
      { id: "porche", x: 2330, y: 202, w: 160, h: 9, bounce: true },
      { id: "azotea-baja", x: 2520, y: 172, w: 140, h: 9 },
    ],
    boxes: [
      { id: "stage-1-box-1", x: 285, y: 182, power: "triple" },
      { id: "stage-1-box-2", x: 500, y: 118, power: "turbo", hidden: true },
      { id: "stage-1-box-3", x: 1110, y: 156, power: "frenzy" },
      { id: "stage-1-box-4", x: 1370, y: 104, power: "heart", hidden: true },
      { id: "stage-1-box-5", x: 2390, y: 180, power: "triple" },
      { id: "stage-1-box-6", x: 2940, y: 220, power: "heart" },
    ],
    enemies: [
      { type: "patrol", x: 375, y: 213 },
      { type: "patrol", x: 790, y: 171 },
      { type: "hopper", x: 1190, y: 149 },
      { type: "drone", x: 1500, y: 112 },
      { type: "shield", x: 1810, y: 145 },
      { type: "drone", x: 2300, y: 124 },
      { type: "hopper", x: 2560, y: 143 },
    ],
    gates: [
      {
        id: "verano-patio",
        x: 835,
        waves: 4,
        entries: {
          ground: [
            { x: 385, y: 213 },
            { x: 790, y: 213 },
          ],
          air: [
            { x: 385, y: 90 },
            { x: 790, y: 90 },
          ],
        },
      },
      {
        id: "verano-paseo",
        x: 1760,
        waves: 5,
        entries: {
          ground: [
            { x: 1290, y: 213 },
            { x: 1715, y: 213 },
          ],
          air: [
            { x: 1290, y: 85 },
            { x: 1715, y: 85 },
          ],
        },
      },
      {
        id: "verano-plaza",
        x: 2650,
        waves: 6,
        entries: {
          ground: [
            { x: 2150, y: 213 },
            { x: 2605, y: 213 },
          ],
          air: [
            { x: 2150, y: 90 },
            { x: 2605, y: 90 },
          ],
        },
      },
    ],
    tutorials: [
      {
        x: 90,
        text: "← → / A D: muévete · ESPACIO: doble salto. ¡Aria te sigue!",
      },
      { x: 220, text: "J / DISPARAR abre cajas. ¡También puedes tocarlas!" },
      {
        x: 370,
        text: "I / BUSCA: olfatea cerca de destellos turquesa. Hay secretos arriba.",
      },
      {
        x: 650,
        text: "K / PAC: Aria muerde y rompe escudos. Recarga en 2,2 s.",
      },
      {
        x: 950,
        text: "Las banderas guardan tu avance. Reintentos infinitos, siempre juntas.",
      },
      {
        x: 1100,
        text: "Cada estrella carga ★ SÚPER. Al 100%, pulsa U / Shift o ★ SÚPER: 10 s de Leyenda.",
      },
      {
        x: 1420,
        text: "L / AU PIED: 3,5 s de escudo. Devuelve los disparos de los drones.",
      },
    ],
  },
  {
    stage: 1,
    name: "Atardecer en La Albufera",
    subtitle: "Luciérnagas, agua dorada y dos nadadoras.",
    theme: "lagoon",
    track: "lagoon",
    bg: "albufera",
    sky: "#906978",
    floor: "#654333",
    trim: "#f2c583",
    accent: "#b3f6d4",
    width: 3200,
    waveTypes: ["eel", "drone", "aquatic", "mortar"],
    spawn: { x: 48, y: 208 },
    checkpoints: [
      { x: 48, y: 208 },
      { x: 1010, y: 154 },
      { x: 2000, y: 154 },
      { x: 2950, y: 208 },
    ],
    waterZones: [{ x: 280, y: 205, w: 2640, h: 53 }],
    hangBars: [
      { id: "barra-muelle", x: 690, y: 115, w: 270 },
      { id: "cuerda-barca", x: 1630, y: 105, w: 260 },
    ],
    starPaths: [
      { x: 300, y: 218 },
      { x: 680, y: 110 },
      { x: 1110, y: 144 },
      { x: 1610, y: 100 },
      { x: 2260, y: 218 },
      { x: 2630, y: 125 },
    ],
    platforms: [
      { id: "orilla", x: 0, y: 242, w: 280, h: 28 },
      { id: "fondo-seguro", x: 280, y: 258, w: 2640, h: 12, submerged: true },
      { id: "embarcadero", x: 2920, y: 242, w: 280, h: 28 },
      { id: "muelle-entrada", x: 340, y: 188, w: 220, h: 12 },
      { id: "nenufar-uno", x: 590, y: 218, w: 75, h: 8, lily: true },
      {
        id: "barca",
        x: 710,
        y: 180,
        w: 145,
        h: 12,
        boat: true,
        motion: { x: 20, y: 4, speed: 0.8, phase: 0 },
      },
      { id: "muelle-faroles", x: 940, y: 188, w: 330, h: 12 },
      { id: "nenufar-dos", x: 1330, y: 216, w: 90, h: 8, lily: true },
      { id: "muelle-pesca", x: 1480, y: 178, w: 330, h: 12 },
      {
        id: "nenufar-secreto",
        x: 1900,
        y: 222,
        w: 95,
        h: 8,
        lily: true,
        hidden: true,
      },
      { id: "muelle-luciérnagas", x: 2000, y: 188, w: 350, h: 12 },
      { id: "nenufar-tres", x: 2410, y: 215, w: 90, h: 8, lily: true },
      { id: "muelle-salida", x: 2560, y: 178, w: 300, h: 12 },
      { id: "escalon-orilla", x: 2860, y: 220, w: 65, h: 9 },
    ],
    boxes: [
      { id: "stage-2-box-1", x: 430, y: 166, power: "triple" },
      { id: "stage-2-box-2", x: 500, y: 216, power: "heart", hidden: true },
      { id: "stage-2-box-3", x: 1120, y: 166, power: "frenzy" },
      { id: "stage-2-box-4", x: 1930, y: 200, power: "turbo", hidden: true },
      { id: "stage-2-box-5", x: 2180, y: 166, power: "heart" },
      { id: "stage-2-box-6", x: 2740, y: 156, power: "triple" },
    ],
    enemies: [
      { type: "aquatic", x: 640, y: 220 },
      { type: "eel", x: 480, y: 230 },
      { type: "drone", x: 850, y: 88 },
      { type: "mortar", x: 1190, y: 159 },
      { type: "aquatic", x: 1420, y: 220 },
      { type: "eel", x: 1630, y: 230 },
      { type: "bomber", x: 1840, y: 70 },
      { type: "aquatic", x: 2330, y: 219 },
      { type: "eel", x: 2540, y: 230 },
      { type: "shield", x: 2710, y: 149 },
    ],
    gates: [
      {
        id: "albufera-barca",
        x: 900,
        waves: 4,
        entries: {
          ground: [
            { x: 370, y: 159 },
            { x: 790, y: 229 },
          ],
          water: [
            { x: 370, y: 230 },
            { x: 845, y: 230 },
          ],
          air: [
            { x: 370, y: 75 },
            { x: 845, y: 75 },
          ],
        },
      },
      {
        id: "albufera-pesca",
        x: 1850,
        waves: 4,
        entries: {
          ground: [
            { x: 1350, y: 187 },
            { x: 1770, y: 149 },
          ],
          water: [
            { x: 1350, y: 230 },
            { x: 1805, y: 230 },
          ],
          air: [
            { x: 1350, y: 70 },
            { x: 1805, y: 70 },
          ],
        },
      },
      {
        id: "albufera-orilla",
        x: 2810,
        waves: 5,
        entries: {
          ground: [
            { x: 2310, y: 159 },
            { x: 2765, y: 149 },
          ],
          water: [
            { x: 2310, y: 230 },
            { x: 2765, y: 230 },
          ],
          air: [
            { x: 2310, y: 75 },
            { x: 2765, y: 75 },
          ],
        },
      },
    ],
    tutorials: [
      {
        x: 270,
        text: "¡Al agua! SALTAR da una brazada. Puedes salir por cualquier muelle.",
      },
      {
        x: 690,
        text: "Salta hacia la barra: te agarras sola. Muévete y SALTA para soltarte.",
      },
    ],
  },
  {
    stage: 2,
    name: "Magia de Colombia",
    subtitle: "Buganvillas, palmas de cera y secretos bajo la piedra.",
    theme: "colombia",
    track: "colombia",
    bg: "colombia",
    sky: "#8e8878",
    floor: "#775665",
    trim: "#f0ca95",
    accent: "#ffdd61",
    width: 3200,
    waveTypes: ["toucan", "mortar", "shield", "bomber"],
    spawn: { x: 48, y: 130 },
    checkpoints: [
      { x: 48, y: 130 },
      { x: 1050, y: 130 },
      { x: 1970, y: 130 },
      { x: 2820, y: 130 },
    ],
    caves: [
      { x: 860, y: 178, w: 540, h: 74 },
      { x: 2060, y: 178, w: 500, h: 74 },
    ],
    hangBars: [
      { id: "liana-balcon", x: 430, y: 82, w: 260 },
      { id: "cable-colonial", x: 1590, y: 83, w: 280 },
    ],
    starPaths: [
      { x: 280, y: 102 },
      { x: 450, y: 76 },
      { x: 920, y: 226, requiresBlockId: "piedra-cocora" },
      { x: 1600, y: 77 },
      { x: 2130, y: 226, requiresBlockId: "piedra-jardin" },
      { x: 2700, y: 111 },
    ],
    platforms: [
      { id: "plaza-colonial", x: 0, y: 164, w: 860, h: 14 },
      {
        id: "piedra-cocora",
        x: 860,
        y: 136,
        w: 54,
        h: 42,
        solid: true,
        breakable: true,
        hp: 2,
      },
      { id: "arco-cocora", x: 914, y: 164, w: 486, h: 14 },
      { id: "camino-palmas", x: 1460, y: 164, w: 600, h: 14 },
      {
        id: "piedra-jardin",
        x: 2060,
        y: 136,
        w: 54,
        h: 42,
        solid: true,
        breakable: true,
        hp: 2,
      },
      { id: "arco-jardin", x: 2114, y: 164, w: 486, h: 14 },
      { id: "salida-cocora", x: 2660, y: 164, w: 540, h: 14 },
      { id: "balcon-azul", x: 240, y: 122, w: 120, h: 10 },
      { id: "balcon-rosa", x: 560, y: 118, w: 140, h: 10 },
      { id: "balcon-amarillo", x: 1530, y: 120, w: 130, h: 10 },
      { id: "balcon-jardin", x: 1810, y: 117, w: 130, h: 10 },
      { id: "cueva-cocora", x: 860, y: 252, w: 540, h: 18 },
      { id: "resorte-cocora", x: 1300, y: 252, w: 70, h: 8, bounce: true },
      { id: "cueva-jardin", x: 2060, y: 252, w: 500, h: 18 },
      { id: "resorte-jardin", x: 2460, y: 252, w: 70, h: 8, bounce: true },
    ],
    boxes: [
      { id: "stage-3-box-1", x: 285, y: 100, power: "triple" },
      {
        id: "stage-3-box-2",
        x: 1080,
        y: 228,
        power: "heart",
        hidden: true,
        requiresBlockId: "piedra-cocora",
      },
      { id: "stage-3-box-3", x: 600, y: 96, power: "turbo" },
      {
        id: "stage-3-box-4",
        x: 2300,
        y: 228,
        power: "frenzy",
        hidden: true,
        requiresBlockId: "piedra-jardin",
      },
      { id: "stage-3-box-5", x: 1860, y: 95, power: "heart" },
      { id: "stage-3-box-6", x: 2850, y: 142, power: "triple" },
    ],
    enemies: [
      { type: "patrol", x: 360, y: 135 },
      { type: "toucan", x: 540, y: 50 },
      { type: "mortar", x: 730, y: 135 },
      { type: "aquatic", x: 1170, y: 135 },
      { type: "bomber", x: 1570, y: 50 },
      { type: "toucan", x: 1330, y: 55 },
      { type: "shield", x: 1890, y: 88 },
      { type: "hopper", x: 2420, y: 135 },
      { type: "toucan", x: 2260, y: 50 },
      { type: "mortar", x: 3040, y: 135 },
    ],
    gates: [
      {
        id: "colombia-plaza",
        x: 790,
        waves: 4,
        entries: {
          ground: [
            { x: 300, y: 135 },
            { x: 745, y: 135 },
          ],
          air: [
            { x: 300, y: 45 },
            { x: 745, y: 45 },
          ],
        },
      },
      {
        id: "colombia-palmas",
        x: 1910,
        waves: 5,
        entries: {
          ground: [
            { x: 1470, y: 135 },
            { x: 1865, y: 135 },
          ],
          air: [
            { x: 1470, y: 45 },
            { x: 1865, y: 45 },
          ],
        },
      },
      {
        id: "colombia-jardin",
        x: 2740,
        waves: 5,
        entries: {
          ground: [
            { x: 2270, y: 135 },
            { x: 2695, y: 135 },
          ],
          air: [
            { x: 2270, y: 45 },
            { x: 2695, y: 45 },
          ],
        },
      },
    ],
    tutorials: [
      {
        x: 420,
        text: "Las lianas te llevan entre balcones. Agárrate al saltar y vuelve a SALTAR.",
      },
      {
        x: 830,
        text: "Grietas doradas: 2 rayos de plasma o 1 PAC. BUSCA revela tesoros dentro.",
      },
    ],
  },
  {
    stage: 3,
    name: "Noche de Neón",
    subtitle: "Luces arriba. Patitas en marcha.",
    theme: "neon",
    track: "neon",
    waveTypes: ["shield", "bomber", "hopper", "mortar"],
    hangBars: [
      { id: "cable-hotel", x: 610, y: 110, w: 210 },
      { id: "cable-club", x: 1870, y: 85, w: 235 },
    ],
    starPaths: [
      { x: 170, y: 160 },
      { x: 560, y: 115 },
      { x: 940, y: 130 },
      { x: 1480, y: 105 },
      { x: 1850, y: 70 },
      { x: 2360, y: 180 },
    ],
    bg: "neon",
    sky: "#202a50",
    floor: "#23253c",
    trim: "#6ce3d3",
    accent: "#fc8bd4",
    width: 3200,
    masterChest: null,
    spawn: { x: 64, y: 208 },
    checkpoints: [
      { x: 64, y: 208 },
      { x: 1100, y: 186 },
      { x: 2220, y: 162 },
      { x: 2870, y: 208 },
    ],
    platforms: [
      // Azoteas separadas, con cambios de cota y rutas altas de exploración.
      { id: "calle", x: 0, y: 242, w: 360, h: 40 },
      { id: "hotel", x: 470, y: 218, w: 350, h: 64 },
      { id: "cine", x: 900, y: 220, w: 380, h: 62 },
      { id: "torre", x: 1390, y: 196, w: 340, h: 86 },
      { id: "club", x: 1820, y: 196, w: 420, h: 86 },
      { id: "estacion", x: 2330, y: 222, w: 270, h: 60 },
      { id: "salida", x: 2720, y: 242, w: 480, h: 40 },
      { id: "cartel", x: 170, y: 195, w: 100, h: 9 },
      {
        id: "puente-neon",
        x: 385,
        y: 224,
        w: 74,
        h: 10,
        motion: { x: 45, y: 0, speed: 1, phase: 0 },
      },
      { id: "antena-hotel", x: 540, y: 168, w: 120, h: 9 },
      { id: "rotulo", x: 715, y: 122, w: 90, h: 9, crumble: true },
      { id: "secreto-rotulo", x: 795, y: 86, w: 100, h: 8, hidden: true },
      { id: "proyector", x: 940, y: 168, w: 100, h: 9 },
      { id: "escalera-cine", x: 1115, y: 176, w: 100, h: 9 },
      { id: "antena-cine", x: 1170, y: 126, w: 90, h: 9 },
      {
        id: "ascensor-torre",
        x: 1300,
        y: 194,
        w: 76,
        h: 10,
        motion: { x: 0, y: 34, speed: 1.2, phase: 0 },
      },
      { id: "deposito", x: 1480, y: 145, w: 120, h: 9 },
      { id: "antena-torre", x: 1660, y: 100, w: 100, h: 9 },
      { id: "cabina-dj", x: 1880, y: 144, w: 90, h: 9, crumble: true },
      { id: "secreto-club", x: 2025, y: 92, w: 105, h: 8, hidden: true },
      {
        id: "ascensor-club",
        x: 2135,
        y: 154,
        w: 76,
        h: 10,
        motion: { x: 0, y: 38, speed: 1, phase: 1 },
      },
    ],
    boxes: [
      { id: "stage-4-box-1", x: 210, y: 173, power: "turbo" },
      { id: "stage-4-box-2", x: 830, y: 64, power: "frenzy", hidden: true },
      { id: "stage-4-box-3", x: 1205, y: 104, power: "heart" },
      { id: "stage-4-box-4", x: 2075, y: 70, power: "triple", hidden: true },
      { id: "stage-4-box-5", x: 1530, y: 123, power: "heart" },
      { id: "stage-4-box-6", x: 2490, y: 200, power: "triple" },
    ],
    enemies: [
      { type: "shield", x: 610, y: 139 },
      { type: "drone", x: 780, y: 84 },
      { type: "hopper", x: 980, y: 139 },
      { type: "drone", x: 1420, y: 85 },
      { type: "shield", x: 1550, y: 116 },
      { type: "drone", x: 1980, y: 75 },
      { type: "shield", x: 2420, y: 193 },
      { type: "hopper", x: 2750, y: 213 },
    ],
    gates: [
      {
        id: "neon-cine",
        x: 1060,
        waves: 6,
        entries: {
          ground: [
            { x: 610, y: 189 },
            { x: 1015, y: 191 },
          ],
          air: [
            { x: 610, y: 80 },
            { x: 1015, y: 80 },
          ],
        },
      },
      {
        id: "neon-club",
        x: 1990,
        waves: 6,
        entries: {
          ground: [
            { x: 1500, y: 167 },
            { x: 1945, y: 167 },
          ],
          air: [
            { x: 1500, y: 60 },
            { x: 1945, y: 60 },
          ],
        },
      },
      {
        id: "neon-estacion",
        x: 2560,
        waves: 6,
        entries: {
          ground: [
            { x: 2050, y: 167 },
            { x: 2515, y: 193 },
          ],
          air: [
            { x: 2050, y: 75 },
            { x: 2515, y: 75 },
          ],
        },
      },
    ],
    tutorials: [],
  },
  {
    stage: 4,
    name: "Camino al Escenario",
    subtitle: "El último tramo. La mejor compañía.",
    theme: "stage",
    track: "stage",
    isFinalStage: true,
    waveTypes: ["shield", "bomber", "mortar", "hopper"],
    caves: [{ x: 400, y: 176, w: 460, h: 76 }],
    starPaths: [
      { x: 180, y: 130 },
      { x: 470, y: 224 },
      { x: 1020, y: 115 },
      { x: 1470, y: 92 },
      { x: 1850, y: 70 },
      { x: 2320, y: 55 },
    ],
    bg: "escenario",
    sky: "#212038",
    floor: "#302a3b",
    trim: "#dcb974",
    accent: "#ffce69",
    width: 3200,
    masterChest: { x: 3114, y: 202, w: 52, h: 40 },
    spawn: { x: 40, y: 134 },
    checkpoints: [
      { x: 40, y: 134 },
      { x: 940, y: 170 },
      { x: 1960, y: 132 },
      { x: 2770, y: 208 },
    ],
    platforms: [
      // Pasarelas cada vez más altas; el último puente baja a una arena despejada.
      { id: "entrada-backstage", x: 0, y: 168, w: 450, h: 10 },
      { id: "pasarela-cables", x: 510, y: 168, w: 310, h: 10 },
      { id: "pasarela-focos", x: 890, y: 204, w: 400, h: 10 },
      { id: "pasarela-tramoya", x: 1370, y: 184, w: 340, h: 10 },
      { id: "pasarela-sonido", x: 1790, y: 166, w: 380, h: 10 },
      { id: "pasarela-telon", x: 2250, y: 146, w: 350, h: 10 },
      {
        id: "atajo-escena",
        x: 450,
        y: 140,
        w: 60,
        h: 42,
        solid: true,
        breakable: true,
        hp: 2,
      },
      { id: "camara-escena", x: 400, y: 252, w: 460, h: 18 },
      { id: "salida-camara", x: 780, y: 252, w: 65, h: 8, bounce: true },
      { id: "arena", x: 2680, y: 242, w: 520, h: 40 },
      { id: "flightcase", x: 180, y: 128, w: 110, h: 10 },
      { id: "rack", x: 340, y: 100, w: 110, h: 10 },
      {
        id: "elevador-cables",
        x: 450,
        y: 206,
        w: 70,
        h: 10,
        motion: { x: 0, y: 28, speed: 1.1, phase: 0 },
      },
      { id: "mesa-mezclas", x: 610, y: 175, w: 100, h: 10 },
      { id: "puente-focos", x: 785, y: 146, w: 90, h: 10 },
      { id: "foco-lateral", x: 1020, y: 154, w: 100, h: 10 },
      { id: "secreto-focos", x: 1150, y: 110, w: 90, h: 8, hidden: true },
      {
        id: "elevador-tramoya",
        x: 1300,
        y: 178,
        w: 80,
        h: 10,
        motion: { x: 0, y: 34, speed: 1, phase: 1 },
      },
      { id: "baranda", x: 1470, y: 132, w: 100, h: 10 },
      { id: "puente-tramoya", x: 1650, y: 105, w: 90, h: 10 },
      { id: "altavoz", x: 1870, y: 112, w: 100, h: 10 },
      { id: "secreto-sonido", x: 2010, y: 74, w: 100, h: 8, hidden: true },
      {
        id: "puente-escena",
        x: 2170,
        y: 128,
        w: 100,
        h: 10,
        motion: { x: 35, y: 0, speed: 0.9, phase: 0 },
      },
      { id: "foco-cenital", x: 2350, y: 96, w: 110, h: 10 },
      { id: "telon", x: 2510, y: 98, w: 90, h: 10 },
      { id: "bajada-arena", x: 2600, y: 192, w: 120, h: 10 },
    ],
    boxes: [
      { id: "stage-5-box-1", x: 225, y: 106, power: "frenzy" },
      {
        id: "stage-5-box-2",
        x: 650,
        y: 228,
        power: "heart",
        hidden: true,
        requiresBlockId: "atajo-escena",
      },
      { id: "stage-5-box-3", x: 650, y: 128, power: "triple" },
      { id: "stage-5-box-4", x: 2050, y: 52, power: "heart", hidden: true },
      { id: "stage-5-box-5", x: 1510, y: 110, power: "triple" },
      { id: "stage-5-box-6", x: 2400, y: 74, power: "turbo" },
    ],
    enemies: [
      { type: "patrol", x: 300, y: 139 },
      { type: "shield", x: 660, y: 146 },
      { type: "bomber", x: 1080, y: 95 },
      { type: "hopper", x: 1430, y: 155 },
      { type: "mortar", x: 1690, y: 76 },
      { type: "drone", x: 1900, y: 64 },
      { type: "hopper", x: 2310, y: 117 },
      { type: "shield", x: 2500, y: 117 },
      { type: "drone", x: 2610, y: 88 },
    ],
    gates: [
      {
        id: "escena-cables",
        x: 735,
        waves: 7,
        entries: {
          ground: [
            { x: 220, y: 139 },
            { x: 690, y: 139 },
          ],
          air: [
            { x: 220, y: 50 },
            { x: 690, y: 50 },
          ],
        },
      },
      {
        id: "escena-tramoya",
        x: 1630,
        waves: 7,
        entries: {
          ground: [
            { x: 1170, y: 175 },
            { x: 1585, y: 155 },
          ],
          air: [
            { x: 1170, y: 55 },
            { x: 1585, y: 55 },
          ],
        },
      },
      {
        id: "escena-telon",
        x: 2530,
        waves: 7,
        entries: {
          ground: [
            { x: 2050, y: 137 },
            { x: 2485, y: 117 },
          ],
          air: [
            { x: 2050, y: 45 },
            { x: 2485, y: 45 },
          ],
        },
      },
    ],
    tutorials: [],
  },
];

export const totalBoxes = levels.reduce(
  (total, level) => total + level.boxes.length,
  0,
);

export function createLevel(index) {
  const level = structuredClone(levels[index]);
  level.isFinalStage = Boolean(level.isFinalStage);
  level.exitX = level.width - 90;
  level.waterZones ??= [];
  level.hangBars ??= [];
  level.caves ??= [];
  level.stars = level.starPaths.flatMap((path, arc) =>
    Array.from({ length: 8 }, (_, i) => ({
      id: `stage-${index + 1}-star-${arc}-${i}`,
      x: path.x + i * 22,
      y: path.y - Math.sin((i / 7) * Math.PI) * 18,
      w: 11,
      h: 11,
      requiresBlockId: path.requiresBlockId,
    })),
  );

  for (const p of level.platforms) {
    p.originX = p.x;
    p.originY = p.y;
    p.dx = 0;
    p.dy = 0;
    p.revealed = !p.hidden;
  }
  for (const box of level.boxes) {
    box.w = 22;
    box.h = 22;
    box.revealed = !box.hidden;
  }
  for (const gate of level.gates)
    Object.assign(gate, {
      w: 8,
      y: 25,
      h: 217,
      active: false,
      cleared: false,
      wave: 0,
      wait: 0,
      pending: [],
    });
  return level;
}
