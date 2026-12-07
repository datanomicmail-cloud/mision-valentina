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
export const muzzlePos = (p) => ({
  x: center(p) + p.facing * 12,
  y: p.hanging ? p.y + 7 : aimY(p),
});
export const activePlatform = (p) =>
  !p.broken && !p.collapsed && (!p.hidden || p.revealed);
export const waterAt = (body, world) =>
  world.level.waterZones.find(
    (z) => overlap(body, z) && body.y + body.h > z.y + 4,
  );

// Un solver de cuatro caras: subpasos y contactos relativos al movimiento de cada superficie.
export function moveBody(body, world, dt) {
  const surfaces = world.platforms.filter(activePlatform);
  const support = body.grounded && body.vy >= 0
    ? surfaces.find((p) => p.id === body.platformId) : null;
  const previousY = body.y;
  const water = waterAt(body, world);
  body.swimming = Boolean(water);
  if (body.hanging) body.vy = 0;
  else if (water) {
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
  const steps = Math.max(1, Math.ceil(Math.max(
    Math.abs(body.vx * dt) + Math.abs(support?.dx || 0),
    Math.abs(body.vy * dt) + Math.abs(support?.dy || 0),
    ...surfaces.map((p) => Math.abs(p.dx || 0) + Math.abs(p.dy || 0)),
  ) / 4));
  for (let step = 1; step <= steps; step++) {
    const oldX = body.x, oldY = body.y;
    body.x += (body.vx * dt + (support?.dx || 0)) / steps;
    for (const p of surfaces) {
      const px = p.x - (p.dx || 0) * (1 - step / steps),
        py = p.y - (p.dy || 0) * (1 - (step - 1) / steps),
        oldPX = px - (p.dx || 0) / steps;
      if (oldY + body.h <= py + 0.001 || oldY >= py + p.h - 0.001) continue;
      if (oldX + body.w <= oldPX + 0.001 && body.x + body.w >= px) {
        body.x = px - body.w;
        body.vx = Math.min(0, body.vx);
      } else if (oldX >= oldPX + p.w - 0.001 && body.x <= px + p.w) {
        body.x = px + p.w;
        body.vx = Math.max(0, body.vx);
      }
    }
    body.x = clamp(body.x, 0, world.level.width - body.w);
    body.y += (body.vy * dt + (support?.dy || 0)) / steps;
    body.grounded = false;
    body.platformId = null;
    for (const p of surfaces) {
      const px = p.x - (p.dx || 0) * (1 - step / steps),
        py = p.y - (p.dy || 0) * (1 - step / steps),
        oldPY = py - (p.dy || 0) / steps;
      if (body.x + body.w <= px + 0.001 || body.x >= px + p.w - 0.001) continue;
      if (oldY + body.h <= oldPY + 0.001 && body.y + body.h >= py) {
        body.y = py - body.h;
        body.vy = 0;
        body.grounded = true;
        body.platformId = p.id;
      } else if (oldY >= oldPY + p.h - 0.001 && body.y <= py + p.h) {
        body.y = py + p.h;
        body.vy = Math.max(0, body.vy);
      }
    }
  }
  // Un ascensor puede cerrar el espacio entre suelo y techo en el mismo paso.
  // Resuelve ambos contactos juntos hacia el hueco libre más próximo, nunca dentro del otro sólido.
  if (surfaces.some((p) => overlap(body, p))) {
    const contacts = surfaces.filter((p) => overlap({ x: body.x - 0.001, y: body.y - 0.001, w: body.w + 0.002, h: body.h + 0.002 }, p));
    const xs = [body.x, ...contacts.flatMap((p) => [p.x - body.w, p.x + p.w])],
      ys = [body.y, ...contacts.flatMap((p) => [p.y - body.h, p.y + p.h])];
    let free = null;
    for (const x of xs) for (const y of ys) {
      if (x < 0 || x + body.w > world.level.width || (y > body.y && y + body.h > config.height)) continue;
      const position = { x, y, w: body.w, h: body.h },
        distance = Math.hypot(x - body.x, y - body.y);
      if ((!free || distance < free.distance) && !surfaces.some((p) => overlap(position, p)))
        free = { x, y, distance };
    }
    if (free) {
      if (free.x !== body.x) body.vx = 0;
      if (free.y !== body.y) body.vy = 0;
      body.x = free.x; body.y = free.y;
      const floor = surfaces.find((p) => body.x + body.w > p.x && body.x < p.x + p.w && Math.abs(body.y + body.h - p.y) < 0.001);
      body.grounded = Boolean(floor);
      body.platformId = floor?.id || null;
    }
  }
  const landed = surfaces.find((p) => p.id === body.platformId);
  if (body === world.player && landed?.bounce) {
    body.vy = -390;
    body.grounded = false;
    body.platformId = null;
    body.jumps = 0;
    landed.compress = 0.25;
    world.audio.sfx("bounce");
  }
  if (body === world.player && landed?.crumble && !landed.shake) landed.shake = 0.75;
  // Agarre automático salvo con ABAJO/bloqueo; Aria solo muerde la barra de Valentina.
  if (
    body.canHang &&
    !body.grounded &&
    !body.swimming &&
    !body.dive &&
    body.regrabLock <= 0
  ) {
    const bar = world.level.hangBars.find(
      (b) =>
        (body === world.player || b.id === world.player.hanging) &&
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
