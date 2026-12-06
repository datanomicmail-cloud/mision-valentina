import { config } from "./config.js";
import { center, clamp, distance, moveBody, overlap } from "./physics.js";

export function createPlayer(spawn) {
  return {
    x: spawn.x,
    y: spawn.y,
    w: 17,
    h: 34,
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
export function createEnemy(type, x, y, id) {
  return {
    id,
    type,
    x,
    y,
    w: type === "drone" ? 31 : 21,
    h: type === "drone" ? 17 : 29,
    vx: 0,
    vy: 0,
    homeX: x,
    homeY: y,
    facing: -1,
    turn: 0.8,
    hp: type === "shield" ? 5 : 2,
    armored: type === "shield",
    stun: 0,
    fire: 1.4,
    hop: 0.8,
    dead: false,
    flash: 0,
  };
}
export function burst(world, x, y, color, count = 10) {
  for (let i = 0; i < count; i++)
    world.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 140,
      vy: -30 - Math.random() * 100,
      life: 0.25 + Math.random() * 0.4,
      max: 0.65,
      color,
      size: 1 + Math.random() * 2,
    });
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
  burst(world, center(enemy), enemy.y + 12, "#ffcd68");
  if (enemy.hp <= 0) {
    enemy.dead = true;
    world.audio.sfx("boom");
  }
  return true;
}
export function hurtPlayer(world, amount = 1) {
  const p = world.player;
  if (p.invulnerable > 0 || world.respawning) return;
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
export function updatePlayer(world, input, dt) {
  const p = world.player,
    f = config.physics;
  p.invulnerable = Math.max(0, p.invulnerable - dt);
  p.shoot = Math.max(0, p.shoot - dt);
  for (const key of Object.keys(p.powers))
    p.powers[key] = Math.max(0, p.powers[key] - dt);
  p.coyote = p.grounded ? f.coyote : Math.max(0, p.coyote - dt);
  if (p.grounded) p.jumps = 0;
  p.buffer = input.consume("jump") ? f.jumpBuffer : Math.max(0, p.buffer - dt);
  const turbo = p.powers.turbo > 0,
    direction = Number(input.down("right")) - Number(input.down("left"));
  const target = direction * f.speed * (turbo ? 1.35 : 1);
  p.vx += clamp(target - p.vx, -f.acceleration * dt, f.acceleration * dt);
  if (direction) p.facing = direction;
  if (p.buffer > 0 && (p.coyote > 0 || p.jumps < 2)) {
    if (!p.grounded && p.coyote <= 0 && p.jumps === 0) p.jumps = 1;
    p.vy = -f.jump * (turbo ? 1.2 : 1);
    p.jumps++;
    p.buffer = 0;
    p.coyote = 0;
    p.grounded = false;
    world.audio.sfx("jump");
    burst(world, center(p), p.y + p.h, "#e3c2a0", 5);
  }
  p.previousBottom = p.y + p.h;
  moveBody(p, world, dt);
  if (input.down("shoot") && p.shoot === 0) {
    p.shoot = 0.17;
    world.audio.sfx("shoot");
    for (const angle of p.powers.triple > 0 ? [-0.18, 0, 0.18] : [0])
      world.bullets.push({
        x: center(p) + p.facing * 12,
        y: p.y + 14,
        w: 7,
        h: 3,
        vx: 340 * p.facing,
        vy: angle * 340,
        life: 1.25,
        owner: "player",
        reflected: false,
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
    ["pac", rules.pacCooldown],
    ["defend", rules.defendCooldown],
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
        ...(world.boss && !world.boss.dead ? [world.boss] : []),
      ]
        .filter((e) => distance(a, e) < 300)
        .sort((x, y) => distance(a, x) - distance(a, y));
      a.targetId = targets[0]?.id || null;
    }
  }
  if (a.timer === 0) a.mode = "follow";
  if (a.mode === "pac") {
    const target = [...world.enemies, world.boss].find(
      (e) => e && e.id === a.targetId && !e.dead,
    );
    if (target) {
      a.facing = center(target) > center(a) ? 1 : -1;
      a.vx = a.facing * 440;
      a.vy = clamp((target.y + target.h - a.h - a.y) * 12, -340, 340);
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      if (
        overlap({ x: a.x - 8, y: a.y - 8, w: a.w + 16, h: a.h + 16 }, target) &&
        !a.bitten
      ) {
        a.bitten = true;
        world.shake = 0.16;
        burst(world, center(target), target.y + 20, "#ffce69", 18);
        if (target === world.boss) world.biteBoss();
        else hitEnemy(world, target, 3, "pac", a.facing);
      }
    } else {
      a.vx = a.facing * 170;
      moveBody(a, world, dt);
    }
  } else {
    const destination = p.x - p.facing * (a.mode === "defend" ? 10 : 29);
    a.vx = clamp((destination - a.x) * 7, -165, 165);
    if (Math.abs(a.vx) > 6) a.facing = a.vx > 0 ? 1 : -1;
    if (a.grounded && (p.y + 25 < a.y || Math.abs(destination - a.x) > 65))
      a.vy = -285;
    moveBody(a, world, dt);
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
  if (p.powers.frenzy > 0 && a.mode !== "defend") {
    const victim = world.enemies.find((e) => !e.dead && distance(a, e) < 140);
    if (victim) {
      a.x += (center(victim) - center(a)) * Math.min(1, dt * 12);
      if (distance(a, victim) < 40) hitEnemy(world, victim, 3, "pac", a.facing);
    }
  }
}
export function updateEnemies(world, dt) {
  const p = world.player;
  for (const e of world.enemies) {
    if (e.dead || Math.abs(e.x - p.x) > 540) continue;
    e.stun = Math.max(0, e.stun - dt);
    e.flash = Math.max(0, e.flash - dt);
    if (e.stun > 0) continue;
    const facing = center(p) > center(e) ? 1 : -1;
    // El guardia necesita girarse: saltar a su espalda abre una ventana real para disparar.
    if (e.type === "shield" && facing !== e.facing) {
      e.turn -= dt;
      if (e.turn <= 0) {
        e.facing = facing;
        e.turn = 0.8;
      }
    } else {
      e.facing = facing;
      e.turn = 0.8;
    }
    if (e.type === "drone") {
      e.y = e.homeY + Math.sin(world.time * 2 + e.homeX) * 14;
      e.x += clamp(p.x + e.facing * -130 - e.x, -24 * dt, 24 * dt);
      e.fire -= dt;
      if (e.fire <= 0 && Math.abs(e.x - p.x) < 350) {
        const angle = Math.atan2(p.y + 15 - e.y, center(p) - center(e));
        world.bullets.push({
          x: center(e),
          y: e.y + 10,
          w: 7,
          h: 5,
          vx: Math.cos(angle) * 86,
          vy: Math.sin(angle) * 86,
          owner: "enemy",
          sourceId: e.id,
          life: 6,
        });
        e.fire = 2.3;
      }
    } else {
      e.vx = e.facing * (e.type === "shield" ? 17 : 26);
      if (Math.abs(e.x - e.homeX) > 110) e.vx = (e.homeX - e.x) * 0.6;
      if (e.type === "hopper") {
        e.hop -= dt;
        if (e.hop <= 0 && e.grounded) {
          e.vy = -215;
          e.hop = 1.5;
          e.vx = e.facing * 60;
        }
      }
      // No precipitarse al perseguir: el borde se detecta con las mismas plataformas.
      const foot = e.x + (e.vx > 0 ? e.w + 5 : -5);
      if (
        e.grounded &&
        !world.platforms.some(
          (s) =>
            (!s.hidden || s.revealed) &&
            foot >= s.x &&
            foot <= s.x + s.w &&
            Math.abs(s.y - e.y - e.h) < 6,
        )
      )
        e.vx = 0;
      moveBody(e, world, dt);
    }
    if (e.y > 330) {
      e.dead = true;
      continue;
    }
    if (overlap(p, e)) {
      if (
        p.vy > 30 &&
        p.previousBottom < e.y + 12 &&
        e.type !== "drone" &&
        !e.armored
      ) {
        hitEnemy(world, e, 3, "stomp");
        p.vy = -200;
        world.audio.sfx("pac");
      } else hurtPlayer(world);
    }
  }
}
