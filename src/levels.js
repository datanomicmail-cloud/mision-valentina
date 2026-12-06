const themes = [
  {
    name: "Tarde de Verano",
    subtitle: "La aventura empieza en casa.",
    bg: "tarde",
    sky: "#9f6374",
    floor: "#4a3348",
    trim: "#eaaa79",
    accent: "#ffe1a0",
  },
  {
    name: "Noche de Neón",
    subtitle: "Luces arriba. Patitas en marcha.",
    bg: "neon",
    sky: "#202a50",
    floor: "#23253c",
    trim: "#6ce3d3",
    accent: "#fc8bd4",
  },
  {
    name: "Camino al Escenario",
    subtitle: "El último tramo. La mejor compañía.",
    bg: "escenario",
    sky: "#212038",
    floor: "#302a3b",
    trim: "#dcb974",
    accent: "#ffce69",
  },
];
const boxPositions = [
  [310, 219],
  [770, 131],
  [1220, 170],
  [1670, 125],
  [2210, 164],
  [2660, 219],
];
const powerOrder = ["triple", "turbo", "frenzy", "heart", "triple", "heart"];
export const levels = themes.map((theme, stage) => ({
  ...theme,
  stage,
  width: 3200,
  masterChest: stage === 2 ? { x: 3114, y: 202, w: 52, h: 40 } : null,
  spawn: { x: 50, y: 205 },
  checkpoints: [
    { x: 50, y: 205 },
    { x: 1030, y: 205 },
    { x: 2070, y: 205 },
    { x: 2810, y: 205 },
  ],
  platforms: [
    ...[
      [0, 570],
      [640, 705],
      [1420, 690],
      [2200, 1000],
    ].map(([x, w], i) => ({ id: `ground-${i}`, x, y: 242, w, h: 40 })),
    ...[
      [240, 196, 135],
      [450, 161, 110],
      [670, 167, 160],
      [980, 198, 150],
      [1170, 192, 140],
      [1380, 157, 120],
      [1570, 161, 160],
      [1810, 195, 120],
      [2110, 186, 170],
      [2370, 155, 140],
      [2590, 188, 140],
    ].map(([x, y, w], i) => ({ id: `ledge-${i}`, x, y, w, h: 9 })),
    {
      id: "secret-a",
      x: 730,
      y: 151,
      w: 110,
      h: 8,
      hidden: true,
      revealed: false,
    },
    {
      id: "secret-b",
      x: 1625,
      y: 145,
      w: 120,
      h: 8,
      hidden: true,
      revealed: false,
    },
    ...(stage === 1
      ? [
          {
            id: "lift-a",
            x: 590,
            y: 207,
            w: 64,
            h: 10,
            motion: { x: 45, y: 20, speed: 1.6, phase: 0 },
          },
          {
            id: "lift-b",
            x: 2120,
            y: 202,
            w: 72,
            h: 10,
            motion: { x: 38, y: 27, speed: 1.3, phase: 1 },
          },
        ]
      : []),
  ],
  boxes: boxPositions.map(([x, y], i) => ({
    id: `stage-${stage + 1}-box-${i + 1}`,
    x,
    y,
    w: 22,
    h: 22,
    hidden: i === 1 || i === 3,
    revealed: i !== 1 && i !== 3,
    power: powerOrder[(i + stage) % 6],
  })),
  enemies: [
    { type: "patrol", x: 440, y: 210 },
    { type: stage ? "shield" : "patrol", x: 720, y: 135 },
    { type: "hopper", x: 1260, y: 155 },
    { type: "drone", x: 1510, y: 105 },
    { type: "shield", x: 1700, y: 205 },
    { type: "drone", x: 2360, y: 110 },
    { type: "hopper", x: 2540, y: 150 },
  ],
  // Tres encuentros de ritmo creciente; sin esperas artificiales ni reloj de derrota.
  gates: [880, 1850, 2730].map((x, i) => ({
    id: `stage-${stage}-gate-${i}`,
    x,
    w: 8,
    y: 25,
    h: 217,
    active: false,
    cleared: false,
    wave: 0,
    wait: 0,
    waves: stage === 0 ? [4, 5, 6][i] : stage === 1 ? 6 : 7,
  })),
  tutorials:
    stage === 0
      ? [
          {
            x: 90,
            text: "← → / A D: muévete · ESPACIO: doble salto. ¡Aria te sigue!",
          },
          {
            x: 290,
            text: "J / DISPARAR abre cajas. ¡También puedes tocarlas!",
          },
          {
            x: 560,
            text: "K / PAC: Aria muerde y rompe escudos. Recarga en 2,2 s.",
          },
          {
            x: 680,
            text: "I / BUSCA: olfatea cerca de destellos turquesa. Hay secretos arriba.",
          },
          {
            x: 1400,
            text: "L / AU PIED: 3,5 s de escudo. Devuelve los disparos de los drones.",
          },
          {
            x: 2030,
            text: "Las banderas guardan tu avance. Reintentos infinitos, siempre juntas.",
          },
        ]
      : [],
}));
export function createLevel(index) {
  const level = structuredClone(levels[index]);
  for (const p of level.platforms) {
    p.originX = p.x;
    p.originY = p.y;
    p.dx = 0;
    p.dy = 0;
  }
  return level;
}
