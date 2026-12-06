import { config } from "./config.js";
export const overlap = (a, b) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
export const center = (body) => body.x + body.w / 2;
export const distance = (a, b) =>
  Math.hypot(center(a) - center(b), a.y + a.h / 2 - b.y - b.h / 2);
export const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
export function moveBody(body, world, dt) {
  const previousBottom = body.y + body.h;
  if (body.platformId) {
    const support = world.platforms.find((p) => p.id === body.platformId);
    if (support) {
      body.x += support.dx || 0;
      body.y += support.dy || 0;
    }
  }
  body.x = clamp(body.x + body.vx * dt, 0, world.level.width - body.w);
  body.vy += config.physics.gravity * dt;
  body.y += body.vy * dt;
  body.grounded = false;
  body.platformId = null;
  // Todas las superficies son plataformas de una dirección: un único solver para humanos, perro y enemigos.
  if (body.vy >= 0)
    for (const p of world.platforms) {
      if (p.hidden && !p.revealed) continue;
      if (
        body.x + body.w > p.x &&
        body.x < p.x + p.w &&
        previousBottom <= p.y + Math.max(4, p.dy || 0) &&
        body.y + body.h >= p.y
      ) {
        body.y = p.y - body.h;
        body.vy = 0;
        body.grounded = true;
        body.platformId = p.id;
      }
    }
}
export function updatePlatforms(world, dt) {
  for (const p of world.platforms) {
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
