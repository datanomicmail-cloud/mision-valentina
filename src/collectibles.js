import { config } from "./config.js";
import { totalBoxes } from "./levels.js";
import { overlap } from "./physics.js";
import { burst } from "./effects.js";
import { gainSuper } from "./combat.js";

export function accessOpen(world, object) {
  return (
    !object.requiresBlockId ||
    world.platforms.some((b) => b.id === object.requiresBlockId && b.broken)
  );
}
export function updateCollectibles(w) {
  for (const box of w.boxes)
    if (
      !w.progress.collected.has(box.id) &&
      (!box.hidden || box.revealed) &&
      overlap(w.player, box)
    )
      openBox(w, box);
  for (const star of w.level.stars) {
    if (
      w.progress.collectedStars.has(star.id) ||
      !accessOpen(w, star) ||
      !overlap(w.player, star)
    )
      continue;
    w.progress.collectedStars.add(star.id);
    gainSuper(w, config.superGain.star);
    burst(w, star.x + 5, star.y + 5, "#ffe996", 7);
    w.audio.sfx("star");
  }
}
export function openBox(w, box) {
  if (!accessOpen(w, box) || w.progress.collected.has(box.id)) return;
  w.progress.collected.add(box.id);
  gainSuper(w, config.superGain.box);
  const p = w.player;
  if (box.power === "heart") {
    p.hearts = Math.min(4, p.hearts + 1);
    p.heartShield = true;
  } else p.powers[box.power] = config.powers[box.power];
  const names = {
    triple: "Disparo Triple · 10 s de chispas",
    turbo: "Súper Salto / Turbo · 10 s",
    frenzy: "Aria Frenzy · 8 s de energía pura",
    heart: "Escudo Corazón · +1 corazón y un golpe protegido",
  };
  w.message(
    `✦ ${w.progress.collected.size}/${totalBoxes} · ${names[box.power]}`,
  );
  burst(w, box.x + 11, box.y, "#ffda78", 22);
  w.audio.sfx("box");
}
