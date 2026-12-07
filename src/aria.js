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
    canHang: true,
    hanging: null,
    regrabLock: 0,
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
  a.regrabLock = Math.max(0, a.regrabLock - dt);
  const targets = [
    ...world.enemies.filter((e) => !e.dead),
    ...world.platforms.filter((b) => b.breakable && activePlatform(b)),
    ...(world.boss && !world.boss.dead ? [world.boss] : []),
  ];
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
      a.leap = null;
      a.vy = Math.max(0, a.vy);
      a.targetId = null;
      world.message("AU PIED · ¡Devuelve sus disparos!");
    } else {
      a.mode = "pac";
      a.timer = 1.15;
      a.bitten = false;
      a.leap = null;
      a.targetId = targets.filter((e) => distance(p, e) <= 320 &&
        e.x + e.w >= world.camera && e.x <= world.camera + config.width &&
        (e.y + e.h >= a.y + a.h - 14 || planAttackJump(world, a, e, 460)))
        .sort((x, y) => {
          const rank = (e) => Number((center(e) - center(p)) * p.facing < -14) * 2 + Number(Boolean(e.breakable));
          return rank(x) - rank(y) || distance(a, x) - distance(a, y);
        })[0]?.id || null;
    }
  }
  if (a.timer === 0) a.mode = "follow";
  const comet = world.progress.superTimer > 0 && a.mode === "follow" && a.scan === 0;
  const victim = a.mode === "pac"
    ? targets.find((e) => e.id === a.targetId)
    : (p.powers.frenzy > 0 || comet) && a.mode === "follow" && a.scan === 0
      ? targets.filter((e) => distance(a, e) < (comet ? 240 : 140))
        .sort((x, y) => distance(a, x) - distance(a, y))[0] : null;
  const destination = victim ? center(victim) : center(p) - p.facing * (a.mode === "defend" ? 12 : 29);
  const surfaces = world.platforms.filter(activePlatform);
  const water = waterAt(a, world);
  a.dive = Boolean(water && p.swimming && p.y > a.y + 18);
  const bar = world.level.hangBars.find((b) => b.id === a.hanging);
  const playerBar = world.level.hangBars.find((b) => b.id === p.hanging);
  let hangLeap = null;
  if (bar) {
    a.y = bar.y - 4;
    a.vy = 0;
    a.grounded = false;
    a.leap = null;
    if (victim || !playerBar || playerBar.id !== bar.id) {
      a.hanging = null;
      a.regrabLock = 0.35;
      const nextBar = playerBar || (p.vy < -80 && !p.dive
        ? world.level.hangBars.filter((b) => (b.x - bar.x) * p.facing > 0 && Math.abs(b.x - bar.x) < 360)
          .sort((x, y) => Math.abs(x.x - bar.x) - Math.abs(y.x - bar.x))[0] : null);
      hangLeap = victim ? planAttackJump(world, a, victim, a.mode === "pac" ? 460 : 260)
        : nextBar ? planHangJump(world, a, nextBar, destination) : null;
      if (!hangLeap && !p.dive) hangLeap = {
        vx: clamp((destination - center(a)) * 7 + p.vx, -320, 320),
        vy: Math.min(p.vy, -config.physics.jump * 0.92), t: 0.8,
      };
      if (!hangLeap) a.vy = 35;
    }
  }
  const outside = a.x + a.w < world.camera - 30 || a.x > world.camera + config.width + 30 || a.y > config.height + 30;
  if (outside && !a.hanging && !a.leap && (Math.abs(center(a) - center(p)) > 180 || a.y > config.height + 30)) {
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
  const speed = victim ? (a.mode === "pac" ? 460 : 260) : a.mode === "defend" ? 320 : 165;
  const followVx = clamp((destination - center(a)) * (a.mode === "defend" ? 14 : 7) +
    (a.mode === "defend" ? p.vx : 0), -speed, speed);
  if (a.leap && !hangLeap) a.vx = a.mode === "defend" ? followVx : a.leap.vx;
  else {
    a.vx = followVx;
    if (a.hanging) a.vx = clamp((clamp(destination, bar.x, bar.x + bar.w) - center(a)) * 10 + p.vx, -speed, speed);
    let leap = hangLeap || (!victim && playerBar && !a.hanging && (a.grounded || water)
      ? planHangJump(world, a, playerBar, destination) : null);
    if (!leap && a.mode === "defend" && !playerBar && (a.grounded || water) && p.vy < -80)
      leap = { vx: followVx, vy: Math.min(-290, p.vy), t: 0.8 };
    if (!leap && victim && victim.y + victim.h / 2 < a.y + a.h / 2 - 14 &&
      (a.grounded || water) && !a.dive
    ) leap = planAttackJump(world, a, victim, speed);
    if (!leap && !a.hanging && a.grounded && !water && Math.abs(a.vx) > 6) {
      const direction = Math.sign(a.vx), foot = center(a) + direction * (a.w / 2 + 12);
      const support = surfaces.some((s) => foot >= s.x && foot <= s.x + s.w && Math.abs(s.y - a.y - a.h) < 5);
      const obstacle = surfaces.some((s) => overlap({ x: a.x + direction * 14, y: a.y, w: a.w, h: a.h - 2 }, s));
      const higher = (victim || !p.hanging) && p.y + p.h < a.y + a.h - 18;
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
  if (a.mode === "defend") a.facing = p.facing;
  else if (Math.abs(a.vx) > 6) a.facing = Math.sign(a.vx);
  moveBody(a, world, dt);
  if (a.hanging) a.leap = null;
  if (victim && (a.mode !== "pac" || !a.bitten) &&
      overlap({ x: a.x - 14, y: a.y - 14, w: a.w + 28, h: a.h + 28 }, victim)) {
    a.bitten = true;
    if (a.mode === "pac") a.timer = Math.min(a.timer, 0.15);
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
  for (const launch of [290, 350, 420, 480]) {
    const discriminant = launch * launch + 2 * gravity * dy;
    if (discriminant <= 0) continue;
    const rising = (launch - Math.sqrt(discriminant)) / gravity,
      falling = (launch + Math.sqrt(discriminant)) / gravity;
    // Los blancos apoyados se alcanzan por encima del borde de su plataforma.
    for (const intercept of ["drone", "bomber", "toucan"].includes(victim.type)
      ? [rising, falling] : [falling, rising]) {
      if (intercept < 0.04 || intercept > 0.65) continue;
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
        // El solver resuelve el contacto con el blanco/plataforma: no exigir un arco
        // vacío hasta el aterrizaje, que descartaría morder bloques o subir tejados.
        return { vx, vy: -launch, t };
      }
    }
  }
  return null;
}
function planHangJump(world, a, bar, destination) {
  const gravity = config.physics.gravity, dy = bar.y - 4 - a.y;
  for (const launch of [290, 350, 420, 480]) {
    const discriminant = launch * launch + 2 * gravity * dy;
    if (discriminant <= 0) continue;
    const t = (launch + Math.sqrt(discriminant)) / gravity;
    const x = clamp(destination + world.player.vx * t, bar.x + 8, bar.x + bar.w - 8);
    const vx = (x - center(a)) / t;
    if (Math.abs(vx) <= 320 && clearArc(world, a, vx, -launch, t))
      return { vx, vy: -launch, t };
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
