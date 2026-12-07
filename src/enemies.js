import { activePlatform, center, clamp, moveBody } from "./physics.js";
import { config } from "./config.js";
import { burst } from "./effects.js";
import { contactEnemy } from "./combat.js";

export function createEnemy(type, x, y, id) {
  const airborne = ["drone", "bomber", "toucan"].includes(type);
  return {
    id,
    type,
    x,
    y,
    w: airborne ? 31 : type === "eel" ? 34 : 25,
    h: airborne ? 20 : type === "eel" ? 16 : 29,
    vx: 0,
    vy: 0,
    homeX: x,
    homeY: y,
    facing: -1,
    turn: 0.8,
    hp: type === "shield" ? 5 : type === "mortar" ? 3 : 2,
    armored: type === "shield",
    stun: 0,
    fire: 1.4,
    hop: 0.8,
    dead: false,
    flash: 0,
    active: false,
    age: 0,
    phase: "patrol",
    phaseTime: 0,
  };
}
export function updateEnemies(world, dt) {
  const p = world.player;
  for (const e of world.enemies) {
    if (
      e.dead ||
      (!e.active && (e.x + e.w < world.camera - 60 || e.x > world.camera + config.width + 40))
    )
      continue;
    e.active = true;
    e.stun = Math.max(0, e.stun - dt);
    e.flash = Math.max(0, e.flash - dt);
    if (e.stun > 0) continue;
    const facing = center(p) > center(e) ? 1 : -1;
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
    e.fire -= dt;
    if (e.phase === "patrol") e.age += dt;
    if (e.type === "eel") {
      const water = world.level.waterZones.find(
        (zone) => e.homeX >= zone.x && e.homeX + e.w <= zone.x + zone.w,
      );
      if (!water) throw new Error(`Anguila fuera del agua: ${e.id}`);
      e.phaseTime += dt;
      if (e.phase === "patrol") {
        const x = clamp(
          e.homeX + Math.sin(e.age * 1.3) * 65,
          water.x,
          water.x + water.w - e.w,
        );
        const y = clamp(
          e.homeY + Math.sin(e.age * 2.5) * 7,
          water.y + 10,
          water.y + water.h - e.h,
        );
        e.vx = (x - e.x) * 5;
        e.vy = (y - e.y) * 5;
        if (e.fire <= 0) {
          e.phase = "charge";
          e.phaseTime = 0;
        }
      } else if (e.phase === "charge" && e.phaseTime >= 0.7) {
        e.phase = "shock";
        e.phaseTime = 0;
        burst(world, center(e), e.y + 8, "#9ef7ed", 12);
      } else if (e.phase === "shock" && e.phaseTime >= 0.45) {
        e.phase = "patrol";
        e.fire = 2.8;
      }
      if (e.phase !== "patrol") {
        e.vx = 0;
        e.vy = 0;
      }
      moveBody(e, world, dt);
      e.x = clamp(e.x, water.x, water.x + water.w - e.w);
      e.y = clamp(e.y, water.y + 10, water.y + water.h - e.h);
    } else if (e.type === "toucan") {
      e.phaseTime += dt;
      if (e.phase === "patrol") {
        e.x = e.homeX + Math.sin(e.age * 0.8) * 35;
        e.y = e.homeY + Math.sin(e.age * 2) * 8;
        if (e.fire <= 0) {
          e.phase = "telegraph";
          e.phaseTime = 0;
        }
      } else if (e.phase === "telegraph" && e.phaseTime >= 0.55) {
        e.phase = "swoop";
        e.phaseTime = 0;
        e.swoopX = e.x;
        e.swoopY = e.y;
        e.swoopDirection = e.facing;
        e.swoopDepth = clamp(p.y + 5 - e.y, 65, 160);
      } else if (e.phase === "swoop") {
        const t = Math.min(1, e.phaseTime / 1.25);
        e.x = clamp(
          e.swoopX + e.swoopDirection * 190 * t,
          0,
          world.level.width - e.w,
        );
        e.y = e.swoopY + Math.sin(Math.PI * t) * e.swoopDepth;
        e.facing = e.swoopDirection;
        if (t === 1) {
          e.homeX = e.x;
          e.homeY = e.y;
          e.age = 0;
          e.phase = "patrol";
          e.fire = 2.4;
        }
      }
    } else if (e.type === "drone" || e.type === "bomber") {
      e.y = e.homeY + Math.sin(e.age * 2) * 14;
      e.x = e.homeX + Math.sin(e.age * 0.8) * 80;
      if (e.fire <= 0 && Math.abs(e.x - p.x) < 350) {
        const angle = Math.atan2(p.y + 15 - e.y, center(p) - center(e));
        const bomber = e.type === "bomber";
        world.bullets.push({
          x: center(e),
          y: e.y + 10,
          w: bomber ? 10 : 7,
          h: bomber ? 10 : 5,
          vx: bomber ? 0 : Math.cos(angle) * 86,
          vy: bomber ? 35 : Math.sin(angle) * 86,
          gravity: bomber ? 125 : 0,
          bomb: bomber,
          music: bomber,
          owner: "enemy",
          sourceId: e.id,
          life: 6,
        });
        e.fire = bomber ? 2.5 : 2.3;
      }
    } else {
      e.vx =
        e.type === "mortar" ? 0 : e.facing * (e.type === "shield" ? 17 : 26);
      if (Math.abs(e.x - e.homeX) > 110) e.vx = (e.homeX - e.x) * 0.6;
      if (e.type === "hopper" || e.type === "aquatic") {
        e.hop -= dt;
        if (e.hop <= 0 && (e.grounded || e.swimming)) {
          e.vy = -215;
          e.hop = 1.7;
          e.vx = e.facing * 60;
          if (e.type === "aquatic") {
            burst(world, center(e), e.y + e.h, "#9eeade", 12);
            world.audio.sfx("splash");
          }
        }
      }
      // Las patrullas conservan su superficie y dejan libre el recorrido.
      const foot = e.x + (e.vx > 0 ? e.w + 5 : -5);
      if (
        e.grounded &&
        !world.platforms.some(
          (s) =>
            activePlatform(s) &&
            foot >= s.x &&
            foot <= s.x + s.w &&
            Math.abs(s.y - e.y - e.h) < 6,
        )
      )
        e.vx = 0;
      moveBody(e, world, dt);
      // Guardia blindado: láser horizontal alto (entre pies−31 y pies−25) que se esquiva agachada.
      if (
        e.type === "shield" &&
        e.fire <= 0 &&
        e.facing === (center(p) > center(e) ? 1 : -1) &&
        Math.abs(center(p) - center(e)) < 260 &&
        Math.abs(p.y + p.h - e.y - e.h) < 24
      ) {
        world.bullets.push({
          x: center(e) + e.facing * 12 - 8,
          y: e.y + e.h - 31,
          w: 16,
          h: 6,
          vx: e.facing * 150,
          vy: 0,
          laser: true,
          owner: "enemy",
          sourceId: e.id,
          life: 3,
        });
        e.fire = 2.6;
      }
      if ((e.type === "mortar" || e.type === "aquatic") && e.fire <= 0) {
        const mortar = e.type === "mortar";
        const water = world.level.waterZones.find(
          (z) => center(e) >= z.x && center(e) <= z.x + z.w,
        );
        const ground = world.platforms
          .filter(
            (s) =>
              activePlatform(s) &&
              center(e) >= s.x &&
              center(e) <= s.x + s.w &&
              s.y >= e.y + e.h - 6,
          )
          .sort((a, b) => a.y - b.y)[0];
        world.bullets.push({
          x: center(e),
          y: mortar ? e.y : (water?.y ?? ground?.y ?? e.homeY + e.h) - 7,
          w: mortar ? 9 : 23,
          h: mortar ? 9 : 6,
          vx: mortar
            ? clamp((center(p) - center(e)) / 1.2, -165, 165)
            : e.facing * 160,
          vy: mortar ? -210 : 0,
          gravity: mortar ? 350 : 0,
          wave: !mortar,
          bomb: mortar,
          owner: "enemy",
          sourceId: e.id,
          life: 5,
        });
        e.fire = mortar ? 2.8 : 2.2;
      }
    }
    if (e.y > 330) {
      e.dead = true;
      continue;
    }
    contactEnemy(world, e);
  }
}
