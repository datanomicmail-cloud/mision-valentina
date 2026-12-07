import { activePlatform, center, clamp, moveBody, overlap } from "./physics.js";
import { burst } from "./effects.js";
import { hitEnemy, hurtPlayer } from "./combat.js";

export function createEnemy(type, x, y, id) {
  const airborne = type === "drone" || type === "bomber";
  return {
    id,
    type,
    x,
    y,
    w: airborne ? 31 : 25,
    h: airborne ? 20 : 29,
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
  };
}
export function updateEnemies(world, dt) {
  const p = world.player;
  for (const e of world.enemies) {
    if (e.dead || Math.abs(e.x - p.x) > 540) continue;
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
    if (e.type === "drone" || e.type === "bomber") {
      e.y = e.homeY + Math.sin(world.time * 2 + e.homeX) * 14;
      e.x = e.homeX + Math.sin(world.time * 0.8 + e.homeX) * 80;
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
      if (e.type !== "mortar" && Math.abs(e.x - e.homeX) > 110)
        e.vx = (e.homeX - e.x) * 0.6;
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
    if (overlap(p, e)) {
      if (
        p.vy > 30 &&
        p.previousBottom < e.y + 12 &&
        !["drone", "bomber"].includes(e.type) &&
        !e.armored
      ) {
        hitEnemy(world, e, 3, "stomp");
        p.vy = -200;
        world.audio.sfx("pac");
      } else hurtPlayer(world);
    }
  }
}
