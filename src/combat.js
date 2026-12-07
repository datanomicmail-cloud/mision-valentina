import { config } from "./config.js";
import { activePlatform, center, overlap } from "./physics.js";
import { burst, impact } from "./effects.js";

// Única entrada de carga ★ SÚPER (estrella, baja nueva, caja o daño al jefe); tope 100 %.
export function gainSuper(world, amount) {
  world.progress.superMeter = Math.min(100, world.progress.superMeter + amount);
}

export function contactEnemy(world, enemy) {
  const p = world.player;
  if (
    enemy.type === "eel" &&
    enemy.phase === "shock" &&
    overlap(p, {
      x: enemy.x - 25,
      y: enemy.y - 5,
      w: enemy.w + 50,
      h: enemy.h + 10,
    })
  )
    hurtPlayer(world);
  if (!overlap(p, enemy)) return;
  if (
    p.vy > 30 &&
    p.previousBottom < enemy.y + 12 &&
    !["drone", "bomber", "eel", "toucan"].includes(enemy.type) &&
    !enemy.armored
  ) {
    hitEnemy(world, enemy, 3, "stomp");
    p.vy = -200;
    world.audio.sfx("pac");
  } else hurtPlayer(world);
}

export function hurtPlayer(world, amount = 1) {
  const p = world.player;
  if (p.invulnerable > 0 || world.progress.superTimer > 0 || world.respawning)
    return;
  if (world.aria.mode === "defend") {
    burst(world, center(p), p.y + 14, "#ffda78");
    return;
  }
  if (p.heartShield) {
    p.heartShield = false;
    p.invulnerable = 1;
    world.message("¡Escudo Corazón te ha protegido!");
    return;
  }
  p.hearts -= amount;
  p.invulnerable = 1.5;
  p.vy = -135;
  world.shake = 0.2;
  world.audio.sfx("hit");
  if (p.hearts <= 0) world.respawning = true;
}
export function hitEnemy(
  world,
  enemy,
  damage = 1,
  kind = "shot",
  direction = 1,
) {
  if (enemy.dead) return false;
  if (enemy.armored && kind === "shot" && direction !== enemy.facing) {
    burst(world, center(enemy), enemy.y + 10, "#8fe6db", 4);
    return false;
  }
  if (kind === "pac") {
    enemy.armored = false;
    enemy.stun = 0.85;
  }
  if (kind === "stomp" && enemy.armored) return false;
  enemy.hp -= damage;
  enemy.flash = 0.12;
  impact(
    world,
    center(enemy),
    enemy.y + 12,
    "#ffcd68",
    kind !== "shot" || enemy.hp <= 0,
  );
  if (enemy.hp <= 0) {
    enemy.dead = true;
    world.audio.sfx("boom");
    if (!world.progress.rewardedEnemies.has(enemy.id)) {
      world.progress.rewardedEnemies.add(enemy.id);
      gainSuper(world, config.superGain.enemy);
    }
  }
  return true;
}

export function hitBlock(world, block, damage) {
  if (!block.breakable || !activePlatform(block)) return;
  block.hp = Math.max(0, block.hp - damage);
  impact(
    world,
    center(block),
    block.y + block.h / 2,
    "#ffdc8a",
    block.hp === 0,
  );
  if (block.hp === 0) {
    block.broken = true;
    world.audio.sfx("break");
    world.message(
      "¡Pasadizo abierto! BUSCA y explora; el trampolín te devuelve arriba.",
    );
  }
}
