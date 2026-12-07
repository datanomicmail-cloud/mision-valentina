// Cada recorrido vive en su propio módulo: las alturas y los encuentros son parte del nivel.
import verano from "./levels/verano.js";
import albufera from "./levels/albufera.js";
import colombia from "./levels/colombia.js";
import neon from "./levels/neon.js";
import escenario from "./levels/escenario.js";

export const levels = [verano, albufera, colombia, neon, escenario];

export const totalBoxes = levels.reduce(
  (total, level) => total + level.boxes.length,
  0,
);

export function createLevel(index) {
  const level = structuredClone(levels[index]);
  level.isFinalStage = Boolean(level.isFinalStage);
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
  return level;
}
