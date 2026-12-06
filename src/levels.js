// Cada recorrido se diseña por separado: las alturas y los encuentros son parte del nivel.
export const levels = [
  {
    stage: 0,
    name: "Tarde de Verano",
    subtitle: "La aventura empieza en casa.",
    bg: "tarde", sky: "#9f6374", floor: "#4a3348", trim: "#eaaa79", accent: "#ffe1a0",
    width: 3200,
    masterChest: null,
    spawn: { x: 48, y: 208 },
    checkpoints: [
      { x: 48, y: 208 }, { x: 960, y: 208 },
      { x: 1980, y: 208 }, { x: 2785, y: 208 },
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
      { id: "toldo", x: 760, y: 200, w: 170, h: 9 },
      { id: "balcon", x: 1060, y: 178, w: 150, h: 9 },
      { id: "mirador", x: 1260, y: 152, w: 110, h: 9 },
      { id: "secreto-mirador", x: 1340, y: 126, w: 100, h: 8, hidden: true },
      { id: "banco", x: 1510, y: 202, w: 150, h: 9 },
      { id: "olivo", x: 1770, y: 174, w: 145, h: 9 },
      { id: "fuente", x: 2030, y: 198, w: 130, h: 9 },
      { id: "porche", x: 2330, y: 202, w: 160, h: 9 },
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
      { id: "verano-patio", x: 835, waves: 4 },
      { id: "verano-paseo", x: 1760, waves: 5 },
      { id: "verano-plaza", x: 2650, waves: 6 },
    ],
    tutorials: [
      { x: 90, text: "← → / A D: muévete · ESPACIO: doble salto. ¡Aria te sigue!" },
      { x: 220, text: "J / DISPARAR abre cajas. ¡También puedes tocarlas!" },
      { x: 370, text: "I / BUSCA: olfatea cerca de destellos turquesa. Hay secretos arriba." },
      { x: 650, text: "K / PAC: Aria muerde y rompe escudos. Recarga en 2,2 s." },
      { x: 950, text: "Las banderas guardan tu avance. Reintentos infinitos, siempre juntas." },
      { x: 1420, text: "L / AU PIED: 3,5 s de escudo. Devuelve los disparos de los drones." },
    ],
  },
  {
    stage: 1,
    name: "Noche de Neón",
    subtitle: "Luces arriba. Patitas en marcha.",
    bg: "neon", sky: "#202a50", floor: "#23253c", trim: "#6ce3d3", accent: "#fc8bd4",
    width: 3200,
    masterChest: null,
    spawn: { x: 64, y: 208 },
    checkpoints: [
      { x: 64, y: 208 }, { x: 1100, y: 186 },
      { x: 2220, y: 162 }, { x: 2870, y: 208 },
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
      { id: "puente-neon", x: 385, y: 224, w: 74, h: 10, motion: { x: 45, y: 0, speed: 1, phase: 0 } },
      { id: "antena-hotel", x: 540, y: 168, w: 120, h: 9 },
      { id: "rotulo", x: 715, y: 122, w: 90, h: 9 },
      { id: "secreto-rotulo", x: 795, y: 86, w: 100, h: 8, hidden: true },
      { id: "proyector", x: 940, y: 168, w: 100, h: 9 },
      { id: "escalera-cine", x: 1115, y: 176, w: 100, h: 9 },
      { id: "antena-cine", x: 1170, y: 126, w: 90, h: 9 },
      { id: "ascensor-torre", x: 1300, y: 194, w: 76, h: 10, motion: { x: 0, y: 34, speed: 1.2, phase: 0 } },
      { id: "deposito", x: 1480, y: 145, w: 120, h: 9 },
      { id: "antena-torre", x: 1660, y: 100, w: 100, h: 9 },
      { id: "cabina-dj", x: 1880, y: 144, w: 90, h: 9 },
      { id: "secreto-club", x: 2025, y: 92, w: 105, h: 8, hidden: true },
      { id: "ascensor-club", x: 2135, y: 154, w: 76, h: 10, motion: { x: 0, y: 38, speed: 1, phase: 1 } },
    ],
    boxes: [
      { id: "stage-2-box-1", x: 210, y: 173, power: "turbo" },
      { id: "stage-2-box-2", x: 830, y: 64, power: "frenzy", hidden: true },
      { id: "stage-2-box-3", x: 1205, y: 104, power: "heart" },
      { id: "stage-2-box-4", x: 2075, y: 70, power: "triple", hidden: true },
      { id: "stage-2-box-5", x: 1530, y: 123, power: "heart" },
      { id: "stage-2-box-6", x: 2490, y: 200, power: "triple" },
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
      { id: "neon-cine", x: 1060, waves: 6 },
      { id: "neon-club", x: 1990, waves: 6 },
      { id: "neon-estacion", x: 2560, waves: 6 },
    ],
    tutorials: [],
  },
  {
    stage: 2,
    name: "Camino al Escenario",
    subtitle: "El último tramo. La mejor compañía.",
    bg: "escenario", sky: "#212038", floor: "#302a3b", trim: "#dcb974", accent: "#ffce69",
    width: 3200,
    masterChest: { x: 3114, y: 202, w: 52, h: 40 },
    spawn: { x: 40, y: 208 },
    checkpoints: [
      { x: 40, y: 208 }, { x: 940, y: 170 },
      { x: 1960, y: 132 }, { x: 2770, y: 208 },
    ],
    platforms: [
      // Pasarelas cada vez más altas; el último puente baja a una arena despejada.
      { id: "entrada-backstage", x: 0, y: 242, w: 450, h: 10 },
      { id: "pasarela-cables", x: 510, y: 224, w: 310, h: 10 },
      { id: "pasarela-focos", x: 890, y: 204, w: 400, h: 10 },
      { id: "pasarela-tramoya", x: 1370, y: 184, w: 340, h: 10 },
      { id: "pasarela-sonido", x: 1790, y: 166, w: 380, h: 10 },
      { id: "pasarela-telon", x: 2250, y: 146, w: 350, h: 10 },
      { id: "arena", x: 2680, y: 242, w: 520, h: 40 },
      { id: "flightcase", x: 180, y: 202, w: 110, h: 10 },
      { id: "rack", x: 340, y: 172, w: 110, h: 10 },
      { id: "elevador-cables", x: 450, y: 206, w: 70, h: 10, motion: { x: 0, y: 28, speed: 1.1, phase: 0 } },
      { id: "mesa-mezclas", x: 610, y: 175, w: 100, h: 10 },
      { id: "puente-focos", x: 785, y: 146, w: 90, h: 10 },
      { id: "foco-lateral", x: 1020, y: 154, w: 100, h: 10 },
      { id: "secreto-focos", x: 1150, y: 110, w: 90, h: 8, hidden: true },
      { id: "elevador-tramoya", x: 1300, y: 178, w: 80, h: 10, motion: { x: 0, y: 34, speed: 1, phase: 1 } },
      { id: "baranda", x: 1470, y: 132, w: 100, h: 10 },
      { id: "puente-tramoya", x: 1650, y: 105, w: 90, h: 10 },
      { id: "altavoz", x: 1870, y: 112, w: 100, h: 10 },
      { id: "secreto-sonido", x: 2010, y: 74, w: 100, h: 8, hidden: true },
      { id: "puente-escena", x: 2170, y: 128, w: 100, h: 10, motion: { x: 35, y: 0, speed: 0.9, phase: 0 } },
      { id: "foco-cenital", x: 2350, y: 96, w: 110, h: 10 },
      { id: "telon", x: 2510, y: 98, w: 90, h: 10 },
      { id: "bajada-arena", x: 2600, y: 192, w: 120, h: 10 },
    ],
    boxes: [
      { id: "stage-3-box-1", x: 225, y: 180, power: "frenzy" },
      { id: "stage-3-box-2", x: 1180, y: 88, power: "heart", hidden: true },
      { id: "stage-3-box-3", x: 650, y: 153, power: "triple" },
      { id: "stage-3-box-4", x: 2050, y: 52, power: "heart", hidden: true },
      { id: "stage-3-box-5", x: 1510, y: 110, power: "triple" },
      { id: "stage-3-box-6", x: 2400, y: 74, power: "turbo" },
    ],
    enemies: [
      { type: "patrol", x: 300, y: 213 },
      { type: "shield", x: 660, y: 146 },
      { type: "drone", x: 1080, y: 95 },
      { type: "hopper", x: 1430, y: 155 },
      { type: "shield", x: 1690, y: 76 },
      { type: "drone", x: 1900, y: 64 },
      { type: "hopper", x: 2310, y: 117 },
      { type: "shield", x: 2500, y: 117 },
      { type: "drone", x: 2610, y: 88 },
    ],
    gates: [
      { id: "escena-cables", x: 735, waves: 7 },
      { id: "escena-tramoya", x: 1630, waves: 7 },
      { id: "escena-telon", x: 2530, waves: 7 },
    ],
    tutorials: [],
  },
];

export function createLevel(index) {
  const level = structuredClone(levels[index]);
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
      w: 8, y: 25, h: 217,
      active: false, cleared: false, wave: 0, wait: 0,
    });
  return level;
}
