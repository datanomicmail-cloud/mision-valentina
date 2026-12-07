import { config } from "./config.js";
import {
  activePlatform,
  muzzlePos,
  center,
  clamp,
  moveBody,
  overlap,
  waterAt,
} from "./physics.js";
import { burst, impact } from "./effects.js";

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
        activePlatform(s) && overlap({ x: p.x, y: feet - h, w: p.w, h }, s),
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
    hangShoot: 0,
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
  p.hangShoot = Math.max(0, p.hangShoot - dt);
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
    ? direction * f.speed * 0.45
    : direction * f.speed * (swimming ? 0.8 : turbo ? 1.35 : 1);
  const accel = f.acceleration * (swimming ? 0.3 : 1) * dt;
  p.vx += clamp(target - p.vx, -accel, accel);
  if (direction) p.facing = direction;
  // Un único flanco de salto, con precedencia excluyente colgada > nado > suelo/aire.
  if (p.hanging) {
    p.buffer = 0;
    const bar = world.level.hangBars.find((b) => b.id === p.hanging);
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
  moveBody(p, world, dt);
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
    if (p.hanging) p.hangShoot = 0.35;
    const { x, y } = muzzlePos(p);
    const speed = legendary ? 410 : 340,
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
