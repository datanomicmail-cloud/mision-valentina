import { config } from "./config.js";
import { activePlatform, center, clamp, distance, moveBody, overlap, waterAt } from "./physics.js";
import { burst, impact } from "./effects.js";
import { hitEnemy, hitBlock } from "./combat.js";
import { hitBoss } from "./boss.js";

export function createAria(player) {
  return {
    x: player.x - 20,
    y: player.y + 10,
    w: 25,
    h: 22,
    vx: 0,
    vy: 0,
    grounded: false,
    swimming: false,
    dive: false,
    leap: null,
    facing: 1,
    mode: "follow",
    timer: 0,
    cooldowns: { pac: 0, defend: 0, search: 0 },
    targetId: null,
    bitten: false,
    scan: 0,
  };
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
  const comet = world.progress.superTimer > 0 && a.mode === "follow" && a.scan === 0;
  const targets = [
    ...world.enemies.filter((e) => !e.dead),
    ...world.platforms.filter((b) => b.breakable && activePlatform(b)),
    ...(world.boss && !world.boss.dead ? [world.boss] : []),
  ];
  const victim = a.mode === "pac"
    ? targets.find((e) => e.id === a.targetId)
    : (p.powers.frenzy > 0 || comet) && a.mode === "follow" && a.scan === 0
      ? targets.filter((e) => distance(a, e) < (comet ? 240 : 140))
        .sort((x, y) => distance(a, x) - distance(a, y))[0] : null;
  const destination = victim ? center(victim) : center(p) - p.facing * (a.mode === "defend" ? 12 : 29);
  const surfaces = world.platforms.filter(activePlatform);
  const water = waterAt(a, world);
  a.dive = Boolean(water && p.swimming && p.y > a.y + 18);
  const outside = a.x + a.w < world.camera - 30 || a.x > world.camera + config.width + 30 || a.y > config.height + 30;
  if (outside && !a.leap && (Math.abs(center(a) - center(p)) > 180 || a.y > config.height + 30)) {
    // La única recolocación ocurre fuera de cámara, antes de entrar con una parábola visible.
    const t = 0.9;
    const landing = surfaces.map((s) => platformAfter(s, t, world)).map((s) => ({
      s, x: clamp(center(p), s.x + a.w / 2 + 5, s.x + s.w - a.w / 2 - 5),
    })).filter(({ s, x }) => !s.crumble && s.w > a.w + 10 && Math.abs(x - center(p)) < 130 &&
      x > world.camera + 20 && x < world.camera + config.width - 20 &&
      !surfaces.some((other) => other.id !== s.id && overlap({ x: x - a.w / 2, y: s.y - a.h, w: a.w, h: a.h }, platformAfter(other, t, world))))
      .sort((u, v) => Math.abs(u.x - center(p)) - Math.abs(v.x - center(p)))[0];
    if (landing) {
      const x = a.x < world.camera ? world.camera - a.w - 32 : world.camera + config.width + 32;
      const y = Math.min(20, landing.s.y - a.h - 20);
      const vx = (landing.x - a.w / 2 - x) / t;
      const vy = (landing.s.y - a.h - y - config.physics.gravity * t * t / 2) / t;
      const launch = { ...a, x, y };
      if (clearArc(world, launch, vx, vy, t)) {
        a.x = x; a.y = y; a.vx = vx; a.vy = vy;
        a.grounded = false; a.platformId = null;
        a.leap = { vx, remaining: t + 0.25 };
      }
    }
  }
  if (a.leap && (a.grounded || water) && a.vy >= 0) a.leap = null;
  if (a.leap) {
    a.leap.remaining -= dt;
    if (a.leap.remaining <= 0) a.leap = null;
  }
  if (a.leap) a.vx = a.leap.vx;
  else {
    const speed = victim ? (a.mode === "pac" ? 440 : 260) : 165;
    a.vx = clamp((destination - center(a)) * 7, -speed, speed);
    let leap = victim && ["bomber", "drone", "toucan"].includes(victim.type) &&
      (a.grounded || water) && !a.dive
      ? planAttackJump(world, a, victim, speed) : null;
    if (!leap && a.grounded && !water && Math.abs(a.vx) > 6) {
      const direction = Math.sign(a.vx), foot = center(a) + direction * (a.w / 2 + 12);
      const support = surfaces.some((s) => foot >= s.x && foot <= s.x + s.w && Math.abs(s.y - a.y - a.h) < 5);
      const obstacle = surfaces.some((s) => overlap({ x: a.x + direction * 14, y: a.y, w: a.w, h: a.h - 2 }, s));
      const higher = (victim || !p.hanging) && p.y + p.h < a.y + a.h - 18 && Math.abs(destination - center(a)) > 25;
      const unstable = surfaces.find((s) => s.id === a.platformId)?.shake > 0;
      const entersWater = world.level.waterZones.some((z) => foot >= z.x && foot <= z.x + z.w && z.y < a.y + a.h + 65);
      if ((!support && !entersWater) || obstacle || higher || unstable) {
        leap = planJump(world, a, destination);
        if (!leap && (obstacle || !support)) a.vx = 0;
      }
    }
    if (!leap && water && !a.dive && Math.abs(a.vx) > 6) {
      const obstacle = surfaces.some((s) => overlap({
        x: a.x + Math.sign(a.vx) * 14, y: a.y, w: a.w, h: a.h,
      }, s));
      if (obstacle || p.y + p.h < water.y) leap = planJump(world, a, destination);
      // Si no hay arco libre (p. ej. ya está contra el nenúfar), pasa por debajo.
      if (obstacle && !leap) a.dive = true;
    }
    if (leap) {
      a.vx = leap.vx; a.vy = leap.vy;
      a.leap = { vx: leap.vx, remaining: leap.t + 0.35 };
      a.grounded = false; a.platformId = null;
    }
  }
  if (Math.abs(a.vx) > 6) a.facing = Math.sign(a.vx);
  moveBody(a, world, dt);
  if (victim && (a.mode !== "pac" || !a.bitten) &&
      overlap({ x: a.x - 9, y: a.y - 9, w: a.w + 18, h: a.h + 18 }, victim)) {
    a.bitten = true;
    if (victim === world.boss) hitBoss(world, "pac", 1);
    else if (victim.breakable) hitBlock(world, victim, 2);
    else hitEnemy(world, victim, 3, "pac", a.facing);
    impact(world, center(victim), victim.y + 12, "#ffce69", true);
  }
  if (a.swimming && Math.sin(world.time * 14) > 0.75) {
    for (const front of [true, false]) world.particles.push({
      kind: "bubble", x: center(a) + a.facing * (front ? 12 : -18),
      y: !a.dive && water && a.y < water.y + 5 ? water.y + 1 : a.y + 12,
      vx: -a.vx * 0.18 + (front ? a.facing * 12 : 0), vy: front ? -12 : -3,
      life: 0.45, max: 0.45, color: "#d6fbf6", size: front ? 1.6 : 2.4,
    });
  }
}

// Predicción geométrica de apoyos; la trayectoria se ejecuta siempre con moveBody.
function platformAfter(p, t, world) {
  return p.motion ? { ...p,
    x: p.originX + Math.sin((world.time + t) * p.motion.speed + p.motion.phase) * (p.motion.x || 0),
    y: p.originY + Math.sin((world.time + t) * p.motion.speed + p.motion.phase) * (p.motion.y || 0),
  } : p;
}
function clearArc(world, a, vx, vy, duration) {
  const surfaces = world.platforms.filter(activePlatform);
  for (let t = 0.025; t < duration - 0.025; t += 0.025) {
    const body = { x: a.x + vx * t, y: a.y + vy * t + config.physics.gravity * t * t / 2, w: a.w, h: a.h };
    if (surfaces.some((s) => overlap(body, platformAfter(s, t, world)))) return false;
  }
  return true;
}
// Embestida balística: cruza la altura del blanco y termina en un apoyo libre.
// No se corrige la velocidad vertical en vuelo ni se usa al enemigo como suelo.
function planAttackJump(world, a, victim, speed) {
  const gravity = config.physics.gravity,
    dy = victim.y + victim.h / 2 - a.y - a.h / 2;
  for (const launch of [350, 420, 480]) {
    const discriminant = launch * launch + 2 * gravity * dy;
    if (discriminant <= 0) continue;
    for (const intercept of [(launch - Math.sqrt(discriminant)) / gravity,
      (launch + Math.sqrt(discriminant)) / gravity]) {
      if (intercept < 0.12 || intercept > 0.65) continue;
      const vx = (center(victim) - center(a)) / intercept;
      if (Math.abs(vx) > speed) continue;
      for (const s of world.platforms.filter(activePlatform)) {
        if (s.w < a.w + 10) continue;
        let t = intercept, landing;
        for (let i = 0; i < 4; i++) {
          landing = platformAfter(s, t, world);
          const d = launch * launch + 2 * gravity * (landing.y - a.y - a.h);
          if (d <= 0) { t = 0; break; }
          t = (launch + Math.sqrt(d)) / gravity;
        }
        if (t <= intercept || (s.shake > 0 && s.shake < t + 0.15)) continue;
        landing = platformAfter(s, t, world);
        const x = a.x + vx * t;
        if (x < landing.x + 3 || x + a.w > landing.x + landing.w - 3) continue;
        if (clearArc(world, a, vx, -launch, t)) return { vx, vy: -launch, t };
      }
    }
  }
  return null;
}
function planJump(world, a, destination) {
  const gravity = config.physics.gravity, direction = Math.sign(destination + world.player.vx * 0.6 - center(a));
  let best = null;
  for (const s of world.platforms.filter(activePlatform)) {
    if (s.w < a.w + 10 || Math.abs(s.x - a.x) > 600) continue;
    for (const launch of [290, 350]) {
      let t = 2 * launch / gravity, landing;
      for (let i = 0; i < 4; i++) {
        landing = platformAfter(s, t, world);
        const discriminant = launch * launch + 2 * gravity * (landing.y - a.y - a.h);
        if (discriminant <= 0) { t = 0; break; }
        t = (launch + Math.sqrt(discriminant)) / gravity;
      }
      if (!t) continue;
      landing = platformAfter(s, t, world);
      if (s.shake > 0 && s.shake < t + 0.15) continue;
      const x = clamp(destination + world.player.vx * t, landing.x + a.w / 2 + 5, landing.x + landing.w - a.w / 2 - 5);
      if ((x - center(a)) * direction < 30) continue;
      const vx = (x - center(a)) / t;
      if (Math.abs(vx) > 280 || !clearArc(world, a, vx, -launch, t)) continue;
      const score = Math.abs(x - destination - world.player.vx * t) + t * 12;
      if (!best || score < best.score) best = { vx, vy: -launch, t, score };
    }
  }
  return best;
}
