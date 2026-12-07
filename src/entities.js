import { config } from "./config.js";
import {
  activePlatform,
  aimY,
  center,
  clamp,
  distance,
  moveBody,
  overlap,
  waterAt,
} from "./physics.js";
import { burst, impact } from "./effects.js";
import { hitEnemy, hitBlock } from "./combat.js";
import { hitBoss } from "./boss.js";

const STAND_H = 34,
  CROUCH_H = 18;
// Único helper de agacharse: conserva los pies y solo se levanta sin techo sólido encima.
function setCrouch(world, p, crouch) {
  if (p.crouching === crouch) return;
  const feet = p.y + p.h,
    h = crouch ? CROUCH_H : STAND_H;
  if (
    !crouch &&
    world.platforms.some(
      (s) =>
        s.solid && activePlatform(s) && overlap({ x: p.x, y: feet - h, w: p.w, h }, s),
    )
  )
    return;
  p.crouching = crouch;
  p.h = h;
  p.y = feet - h;
}

export function createPlayer(spawn) {
  return {
    x: spawn.x,
    y: spawn.y,
    w: 17,
    h: STAND_H,
    crouching: false,
    dive: false,
    vx: 0,
    vy: 0,
    grounded: false,
    facing: 1,
    jumps: 0,
    coyote: 0,
    buffer: 0,
    shoot: 0,
    invulnerable: 1,
    hearts: 4,
    heartShield: false,
    canHang: true,
    hanging: null,
    regrabLock: 0,
    swimming: false,
    powers: { triple: 0, turbo: 0, frenzy: 0 },
  };
}
export function createAria(player) {
  return {
    x: player.x - 20,
    y: player.y + 10,
    w: 25,
    h: 22,
    vx: 0,
    vy: 0,
    grounded: false,
    facing: 1,
    mode: "follow",
    timer: 0,
    cooldowns: { pac: 0, defend: 0, search: 0 },
    targetId: null,
    bitten: false,
    scan: 0,
  };
}
export function updatePlayer(world, input, dt) {
  const p = world.player,
    f = config.physics;
  const jump = input.consume("jump"),
    down = input.down("down"),
    wasGrounded = p.grounded,
    wasSwimming = p.swimming;
  const water = waterAt(p, world),
    swimming = Boolean(water);
  p.invulnerable = Math.max(0, p.invulnerable - dt);
  p.shoot = Math.max(0, p.shoot - dt);
  p.regrabLock = Math.max(0, p.regrabLock - dt);
  for (const key of Object.keys(p.powers))
    p.powers[key] = Math.max(0, p.powers[key] - dt);
  p.coyote = p.grounded ? f.coyote : Math.max(0, p.coyote - dt);
  if (p.grounded) p.jumps = 0;
  const turbo = p.powers.turbo > 0;
  const direction = Number(input.down("right")) - Number(input.down("left"));
  // ABAJO: el solver lo lee como buceo en el agua y como "no engancharse" a barras.
  p.dive = down;
  setCrouch(world, p, down && p.grounded && !swimming && !p.hanging && !jump);
  const target = p.crouching
    ? 0
    : direction * f.speed * (swimming ? 0.8 : turbo ? 1.35 : 1);
  const accel = f.acceleration * (swimming ? 0.3 : 1) * dt;
  p.vx += clamp(target - p.vx, -accel, accel);
  if (direction) p.facing = direction;
  // Un único flanco de salto, con precedencia excluyente colgada > nado > suelo/aire.
  if (p.hanging) {
    p.buffer = 0;
    const bar = world.level.hangBars.find((b) => b.id === p.hanging);
    p.x += p.vx * dt;
    p.y = bar.y - 4;
    p.vy = 0;
    p.grounded = false;
    // ABAJO suelta en seco, SALTAR impulsa arriba/adelante y rebasar un extremo deja caer.
    const beyond = center(p) < bar.x || center(p) > bar.x + bar.w;
    if (down || jump || beyond) {
      p.hanging = null;
      p.regrabLock = beyond && !down && !jump ? 0.3 : 0.35;
      if (jump) {
        p.vy = -f.jump * 0.92;
        if (direction) p.vx = direction * f.speed;
        p.jumps = 1;
        world.audio.sfx("jump");
      } else if (down) p.vy = 35;
    }
  } else if (swimming) {
    p.buffer = 0;
    p.jumps = 0;
    if (jump) {
      // Brazada ascendente; cerca de la superficie sirve para salir a muelles y barcas.
      p.vy = p.y + p.h * 0.45 - water.y < 16 ? -300 : -170;
      world.audio.sfx("splash");
      for (let i = 0; i < 7; i++)
        world.particles.push({
          kind: "bubble",
          x: center(p) - p.facing * (6 + i * 2),
          y: p.y + p.h * 0.6 + Math.random() * 6,
          vx: -p.facing * (10 + Math.random() * 14),
          vy: -20 - Math.random() * 25,
          life: 0.9,
          max: 0.9,
          color: "#c8f4ef",
          size: 0.8 + Math.random() * 1.4,
        });
    }
  } else {
    p.buffer = jump ? f.jumpBuffer : Math.max(0, p.buffer - dt);
    if (p.buffer > 0 && (p.coyote > 0 || p.jumps < 2)) {
      if (!p.grounded && p.coyote <= 0 && p.jumps === 0) p.jumps = 1;
      p.vy = -f.jump * (turbo ? 1.2 : 1);
      p.jumps++;
      p.buffer = 0;
      p.coyote = 0;
      p.grounded = false;
      p.platformId = null;
      world.audio.sfx("jump");
      burst(world, center(p), p.y + p.h, "#e3c2a0", 5);
    }
  }
  p.previousBottom = p.y + p.h;
  if (!p.hanging) moveBody(p, world, dt);
  if (!wasGrounded && p.grounded)
    burst(world, center(p), p.y + p.h, "#efd4ab", 8);
  if (wasSwimming !== p.swimming) {
    // Chapoteo con gotas y onda al entrar o salir de la superficie.
    world.audio.sfx("splash");
    impact(world, center(p), p.y + p.h * 0.7, "#a5e8e4");
    burst(world, center(p), p.y + p.h * 0.7, "#d6fbf6", 8);
  }
  if (p.swimming && Math.sin(world.time * 17) > 0.8)
    world.particles.push({
      kind: "bubble",
      x: center(p),
      y: p.y + 18,
      vx: Math.sin(world.time * 4) * 8,
      vy: -18,
      life: 0.7,
      max: 0.7,
      color: "#b0e8e5",
      size: 1.2,
    });
  const legendary = world.progress.superTimer > 0;
  if ((input.down("shoot") || legendary) && p.shoot === 0) {
    p.shoot = legendary ? 0.13 : 0.17;
    world.audio.sfx("shoot");
    const x = center(p) + p.facing * 12,
      y = aimY(p),
      speed = legendary ? 410 : 340,
      width = legendary ? 23 : 15,
      height = legendary ? 5 : 3;
    let aim = 0,
      nearest = 280;
    for (const target of [
      ...world.enemies.filter((enemy) => !enemy.dead),
      ...(world.boss && !world.boss.dead ? [world.boss] : []),
      ...world.platforms.filter((block) => block.breakable && activePlatform(block)),
    ]) {
      const dx = (center(target) - x) * p.facing,
        dy = target.y + target.h / 2 - y,
        distance = Math.hypot(dx, dy),
        angle = Math.atan2(dy, dx);
      if (
        dx >= -12 &&
        distance <= nearest &&
        angle >= (-72 * Math.PI) / 180 &&
        angle <= (25 * Math.PI) / 180
      ) {
        aim = angle;
        nearest = distance;
      }
    }
    burst(world, x, y, "#fff3b1", 4);
    for (const spread of legendary || p.powers.triple > 0
      ? [-0.18, 0, 0.18]
      : [0])
      world.bullets.push({
        x: x - width / 2,
        y: y - height / 2,
        w: width,
        h: height,
        vx: Math.cos(aim + spread) * speed * p.facing,
        vy: Math.sin(aim + spread) * speed,
        life: 1.4,
        owner: "player",
        reflected: false,
        pierce: legendary,
        hitIds: new Set(),
      });
  }
  if (p.y > config.height + 60) {
    p.hearts = 0;
    world.respawning = true;
  }
}
export function updateAria(world, input, dt) {
  const a = world.aria,
    p = world.player,
    rules = config.aria;
  for (const key of Object.keys(a.cooldowns))
    a.cooldowns[key] = Math.max(0, a.cooldowns[key] - dt);
  a.timer = Math.max(0, a.timer - dt);
  a.scan = Math.max(0, a.scan - dt);
  for (const [action, cooldown] of [
    ["defend", rules.defendCooldown],
    ["pac", rules.pacCooldown],
    ["search", rules.searchCooldown],
  ]) {
    if (!input.consume(action) || a.cooldowns[action] > 0) continue;
    a.cooldowns[action] = cooldown;
    world.audio.sfx(action);
    if (action === "search") {
      a.scan = 0.8;
      let found = 0;
      for (const object of [...world.boxes, ...world.platforms])
        if (
          object.hidden &&
          Math.abs(object.x - center(p)) < 215 &&
          !object.revealed
        ) {
          object.revealed = true;
          found++;
          burst(world, object.x, object.y, "#83ead1");
        }
      if (world.boss && !world.boss.dead && distance(a, world.boss) < 270) {
        world.boss.revealed = 7;
        found++;
      }
      world.message(
        found
          ? "¡Buen olfato! Secretos revelados."
          : "Aria busca… acércate a destellos o al Guardián.",
      );
    } else if (action === "defend") {
      a.mode = "defend";
      a.timer = rules.defendDuration;
      world.message("AU PIED · ¡Devuelve sus disparos!");
    } else {
      a.mode = "pac";
      a.timer = 0.7;
      a.bitten = false;
      const targets = [
        ...world.enemies.filter((e) => !e.dead),
        ...world.platforms.filter((b) => b.breakable && activePlatform(b)),
        ...(world.boss && !world.boss.dead ? [world.boss] : []),
      ]
        .filter((e) => distance(a, e) < 300)
        .sort((x, y) => distance(a, x) - distance(a, y));
      a.targetId = targets[0]?.id || null;
    }
  }
  if (a.timer === 0) a.mode = "follow";
  const comet =
    world.progress.superTimer > 0 && a.mode === "follow" && a.scan === 0;
  if (a.mode === "pac") {
    const target = [
      ...world.enemies,
      ...world.platforms.filter((b) => b.breakable && activePlatform(b)),
      world.boss,
    ].find((e) => e && e.id === a.targetId && !e.dead);
    if (target) {
      a.facing = center(target) > center(a) ? 1 : -1;
      a.vx = a.facing * 440;
      a.vy = clamp((target.y + target.h - a.h - a.y) * 12, -340, 340);
      // La mordida alcanza el objetivo; no deja a Aria atravesar otros muros sólidos.
      moveBody(a, world, dt);
      if (
        overlap({ x: a.x - 9, y: a.y - 9, w: a.w + 18, h: a.h + 18 }, target) &&
        !a.bitten
      ) {
        a.bitten = true;
        world.shake = 0.16;
        impact(world, center(target), target.y + 12, "#ffce69", true);
        if (target === world.boss) hitBoss(world, "pac", 1);
        else if (target.breakable) hitBlock(world, target, 2);
        else hitEnemy(world, target, 3, "pac", a.facing);
      }
    } else {
      a.vx = a.facing * 170;
      moveBody(a, world, dt);
    }
  } else {
    const victim =
      (p.powers.frenzy > 0 || comet) && a.mode === "follow" && a.scan === 0
        ? [
            ...world.enemies,
            ...(comet && world.boss && !world.boss.dead ? [world.boss] : []),
          ]
            .filter((e) => !e.dead && distance(a, e) < (comet ? 240 : 140))
            .sort((x, y) => distance(a, x) - distance(a, y))[0]
        : null;
    const destination = victim
      ? center(victim) - a.w / 2
      : p.x - p.facing * (a.mode === "defend" ? 10 : 29);
    a.vx = clamp(
      (destination - a.x) * (victim ? 12 : 7),
      victim ? -300 : -165,
      victim ? 300 : 165,
    );
    if (Math.abs(a.vx) > 6) a.facing = a.vx > 0 ? 1 : -1;
    if (victim) a.vy = clamp((victim.y - a.y) * 8, -240, 240);
    else if (a.grounded && (p.y + 25 < a.y || Math.abs(destination - a.x) > 65))
      a.vy = -285;
    if (waterAt(a, world) && p.y < a.y - 8) a.vy = -130;
    moveBody(a, world, dt);
    if (victim && distance(a, victim) < 40) {
      if (victim === world.boss) hitBoss(world, "pac", 1);
      else hitEnemy(world, victim, 3, "pac", a.facing);
    }
    if (a.mode === "defend") {
      a.x = p.x - p.facing * 12;
      a.y = p.y + p.h - a.h;
      a.facing = p.facing;
    }
  }
  if (a.y > 300 || Math.abs(a.x - p.x) > 260 || a.x < world.camera - 60) {
    a.x = p.x - p.facing * 28;
    a.y = p.y;
    a.vx = 0;
    a.vy = 0;
    a.platformId = null;
    burst(world, center(a), a.y, "#e7cb8f", 5);
  }
}
