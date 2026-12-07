import { activePlatform, center, overlap } from "./physics.js";
import { config } from "./config.js";
import { hitEnemy, hurtPlayer, hitBlock } from "./combat.js";
import { hitBoss } from "./boss.js";
import { accessOpen, openBox } from "./collectibles.js";
import { burst, impact } from "./effects.js";

export function updateBullets(w, dt) {
  const p = w.player;
  for (const b of w.bullets) {
    b.vy += (b.gravity || 0) * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    for (const block of w.platforms) {
      if (
        b.life <= 0 ||
        !activePlatform(block) ||
        !overlap(b, block) ||
        b.hitIds?.has(block.id)
      )
        continue;
      if (b.owner === "player" && block.breakable)
        hitBlock(w, block, b.pierce ? 2 : 1);
      b.hitIds?.add(block.id);
      if (!b.pierce || activePlatform(block)) b.life = 0;
    }
    if (b.life <= 0) {
      impact(w, b.x, b.y, "#ffdc8a");
      continue;
    }
    if (b.owner === "enemy") {
      const aura = { x: center(p) - 33, y: p.y - 9, w: 66, h: p.h + 20 };
      if (w.aria.mode === "defend" && overlap(b, aura)) {
        b.owner = "player";
        b.reflected = true;
        b.gravity = 0;
        b.bomb = false;
        b.wave = false;
        b.life = 5;
        const source =
          b.sourceId === "guardian"
            ? w.boss
            : w.enemies.find((e) => e.id === b.sourceId && !e.dead);
        const angle = source
          ? Math.atan2(source.y + source.h / 2 - b.y, center(source) - b.x)
          : Math.atan2(-b.vy, -b.vx);
        b.vx = Math.cos(angle) * 205;
        b.vy = Math.sin(angle) * 205;
        w.audio.sfx("reflect");
        burst(w, b.x, b.y, "#ffce69", 8);
      } else if (
        w.aria.mode === "pac" &&
        overlap(b, {
          x: w.aria.x - 12,
          y: w.aria.y - 12,
          w: w.aria.w + 24,
          h: w.aria.h + 24,
        })
      ) {
        b.life = 0;
        impact(w, b.x, b.y, "#83ead1", true);
      } else if (overlap(b, p)) {
        hurtPlayer(w);
        b.life = 0;
      }
    } else {
      for (const e of w.enemies)
        if (!e.dead && !b.hitIds?.has(e.id) && overlap(b, e)) {
          hitEnemy(
            w,
            e,
            b.pierce || b.reflected ? 3 : 1,
            b.pierce ? "super" : b.reflected ? "reflected" : "shot",
            Math.sign(b.vx),
          );
          b.hitIds?.add(e.id);
          if (!b.pierce) {
            b.life = 0;
            break;
          }
        }
      if (
        b.life > 0 &&
        !b.hitIds?.has("guardian") &&
        w.boss &&
        !w.boss.dead &&
        overlap(b, w.boss)
      ) {
        hitBoss(
          w,
          b.reflected ? "reflected" : b.pierce ? "super" : "shot",
          b.reflected ? 3 : b.pierce ? 2 : 1,
        );
        b.hitIds?.add("guardian");
        if (!b.pierce) b.life = 0;
      }
      if (b.life > 0)
        for (const box of w.boxes)
          if (
            accessOpen(w, box) &&
            (!box.hidden || box.revealed) &&
            !w.progress.collected.has(box.id) &&
            overlap(b, box)
          ) {
            openBox(w, box);
            if (!b.pierce) {
              b.life = 0;
              break;
            }
          }
    }
    if (b.life <= 0 && b.bomb) impact(w, b.x, b.y, "#ff92b7", true);
    if (
      b.bomb &&
      b.owner === "enemy" &&
      w.platforms.some((s) => activePlatform(s) && overlap(b, s))
    ) {
      b.life = 0;
      impact(w, b.x, b.y, "#ff92b7", true);
      if (Math.hypot(center(p) - b.x, p.y + 17 - b.y) < 30) hurtPlayer(w);
    }
    if (b.y > 300 || b.y < 0 || b.x < w.camera - 120 || b.x > w.camera + config.width + 170)
      b.life = 0;
  }
  w.bullets = w.bullets.filter((b) => b.life > 0);
}
