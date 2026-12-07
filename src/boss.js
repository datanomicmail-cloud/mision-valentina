import { center, distance, overlap } from "./physics.js";
import { hurtPlayer } from "./combat.js";
import { burst, impact } from "./effects.js";
export function createBoss() {
  return {
    id: "guardian",
    x: 3030,
    y: 160,
    w: 70,
    h: 82,
    hp: 18,
    maxHp: 18,
    phase: 1,
    armor: true,
    exposed: 0,
    revealed: 0,
    fire: 1,
    flash: 0,
    invulnerable: 0,
    dead: false,
  };
}
export function hitBoss(world, kind, damage = 1) {
  const b = world.boss;
  if (!b || b.dead || b.invulnerable > 0) return;
  if (b.phase === 1 && kind !== "reflected") {
    burst(world, center(b), b.y + 30, "#83ead1", 4);
    return;
  }
  if (b.phase === 2 && kind === "pac") {
    b.armor = false;
    b.exposed = 4.5;
    world.message("¡Coraza rota! Dispara al Guardián.");
  }
  if (b.phase === 2 && b.armor) return;
  if (b.phase === 3 && b.revealed <= 0) {
    world.message("El núcleo está oculto. ¡Aria, BUSCA!");
    return;
  }
  b.hp = Math.max(0, b.hp - damage);
  b.flash = 0.15;
  b.invulnerable = 0.12;
  world.shake = 0.15;
  impact(world, center(b), b.y + 30, "#ffce69", true);
  world.audio.sfx("hit");
  const phase = b.hp > 12 ? 1 : b.hp > 6 ? 2 : 3;
  if (phase !== b.phase) {
    b.phase = phase;
    b.armor = true;
    b.exposed = 0;
    b.revealed = 0;
    world.message(
      phase === 2
        ? "FASE 2 · Coraza blindada. ¡PAC y dispara!"
        : "FASE 3 · El núcleo se esconde. ¡BUSCA y dispara!",
      5,
    );
  }
  if (b.hp === 0) {
    b.dead = true;
    burst(world, center(b), b.y + 30, "#ffca65", 55);
    world.audio.sfx("boom");
    world.message("¡Lo habéis conseguido! Abre la Caja Maestra →", 6);
  }
}
export function updateBoss(world, dt) {
  const b = world.boss;
  if (!b || b.dead || world.player.x < 2780) return;
  if (!world.bossStarted) {
    world.bossStarted = true;
    world.audio.setTrack("boss");
    world.message("EL GUARDIÁN · FASE 1: refleja sus notas con AU PIED.", 6);
  }
  for (const key of ["exposed", "revealed", "flash", "invulnerable"])
    b[key] = Math.max(0, b[key] - dt);
  if (b.phase === 2 && b.exposed === 0) b.armor = true;
  b.fire -= dt;
  if (b.fire <= 0) {
    b.fire = b.phase === 1 ? 1.45 : 1.75;
    const p = world.player,
      angle = Math.atan2(p.y + 14 - (b.y + 29), center(p) - center(b));
    for (const delta of b.phase === 3 ? [-0.2, 0, 0.2] : [0])
      world.bullets.push({
        x: center(b) - 25,
        y: b.y + 29,
        w: 8,
        h: 7,
        vx: Math.cos(angle + delta) * 88,
        vy: Math.sin(angle + delta) * 88,
        owner: "enemy",
        sourceId: b.id,
        life: 8,
        music: true,
      });
  }
  if (overlap(world.player, b) || distance(world.player, b) < 30)
    hurtPlayer(world);
}
