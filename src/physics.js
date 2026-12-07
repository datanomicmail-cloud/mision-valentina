import { config } from "./config.js";
import { burst } from "./effects.js";
export const overlap = (a, b) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
export const center = (body) => body.x + body.w / 2;
export const distance = (a, b) =>
  Math.hypot(center(a) - center(b), a.y + a.h / 2 - b.y - b.h / 2);
export const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
// Altura del arma de Valentina según su pose (de pie o agachada): origen del plasma y blanco enemigo.
export const aimY = (body) => body.y + body.h * 0.41;
export const activePlatform = (p) =>
  !p.broken && !p.collapsed && (!p.hidden || p.revealed);
export const waterAt = (body, world) =>
  world.level.waterZones.find(
    (z) => overlap(body, z) && body.y + body.h > z.y + 4,
  );

// Humanos, perro y enemigos comparten transporte, sólidos por ejes y superficies de una dirección.
export function moveBody(body, world, dt) {
  const surfaces = world.platforms.filter(activePlatform);
  const support = surfaces.find((p) => p.id === body.platformId);
  const previousX = body.x,
    previousY = body.y;
  body.x = clamp(
    body.x + body.vx * dt + (support?.dx || 0),
    0,
    world.level.width - body.w,
  );
  for (const p of surfaces) {
    if (!p.solid || !overlap(body, p)) continue;
    if (previousX + body.w <= p.x + 1) body.x = p.x - body.w;
    else if (previousX >= p.x + p.w - 1) body.x = p.x + p.w;
    body.vx = 0;
  }
  const water = waterAt(body, world);
  body.swimming = Boolean(water);
  if (water) {
    // Única física acuática: arrastre suave y flotación leve hacia la superficie con
    // un vaivén; con `dive` (ABAJO mantenido) se desciende hasta el fondo sumergido.
    const depth = body.y + body.h * 0.45 - water.y,
      drag = Math.min(1, 2.6 * dt);
    const target = body.dive
      ? 78
      : -clamp(depth * 1.6, 0, 55) + Math.sin(world.time * 3 + body.x * 0.05) * 6;
    body.vy = clamp(body.vy + (target - body.vy) * drag, -320, 110);
    body.vx -= body.vx * Math.min(1, 1.1 * dt);
  } else body.vy += config.physics.gravity * dt;
  body.y += body.vy * dt + (support?.dy || 0);
  body.grounded = false;
  body.platformId = null;
  for (const p of surfaces) {
    if (body.x + body.w <= p.x || body.x >= p.x + p.w) continue;
    if (
      body.vy >= 0 &&
      previousY + body.h <= p.y + Math.max(4, p.dy || 0) &&
      body.y + body.h >= p.y
    ) {
      body.y = p.y - body.h;
      body.vy = 0;
      body.grounded = true;
      body.platformId = p.id;
      if (body.canHang && p.bounce) {
        body.vy = -390;
        body.grounded = false;
        body.platformId = null;
        body.jumps = 0;
        p.compress = 0.25;
        world.audio.sfx("bounce");
      }
      if (body.canHang && p.crumble && !p.shake) p.shake = 0.75;
    } else if (
      p.solid &&
      body.vy < 0 &&
      previousY >= p.y + p.h - 1 &&
      overlap(body, p)
    ) {
      body.y = p.y + p.h;
      body.vy = 0;
    }
  }
  // Agarre automático salvo con ABAJO mantenido (`dive`) o durante el bloqueo de reenganche.
  if (
    body.canHang &&
    !body.grounded &&
    !body.swimming &&
    !body.dive &&
    body.regrabLock <= 0
  ) {
    const bar = world.level.hangBars.find(
      (b) =>
        center(body) >= b.x &&
        center(body) <= b.x + b.w &&
        Math.abs(body.y + 4 - b.y) < 9 &&
        previousY + 4 >= b.y - 12,
    );
    if (bar) {
      body.hanging = bar.id;
      body.y = bar.y - 4;
      body.vy = 0;
      body.jumps = 0;
      body.platformId = null;
    }
  }
}
export function updatePlatforms(world, dt) {
  for (const p of world.platforms) {
    p.dx = 0;
    p.dy = 0;
    p.compress = Math.max(0, (p.compress || 0) - dt);
    if (p.collapsed) {
      p.respawn -= dt;
      if (p.respawn <= 0) {
        p.collapsed = false;
        p.shake = 0;
      }
    }
    if (!activePlatform(p)) continue;
    if (p.shake > 0) {
      p.shake = Math.max(0, p.shake - dt);
      if (p.shake === 0) {
        burst(world, p.x + p.w / 2, p.y, "#ffb4db", 14);
        p.collapsed = true;
        p.respawn = 3;
        world.audio.sfx("break");
        continue;
      }
    }
    const oldX = p.x,
      oldY = p.y;
    if (p.motion) {
      p.x =
        p.originX +
        Math.sin(world.time * p.motion.speed + p.motion.phase) *
          (p.motion.x || 0);
      p.y =
        p.originY +
        Math.sin(world.time * p.motion.speed + p.motion.phase) *
          (p.motion.y || 0);
    }
    p.dx = p.x - oldX;
    p.dy = p.y - oldY;
  }
}
