import { config } from "./config.js";
import { drawSprite, getImage } from "./assets.js";
import { center } from "./physics.js";

export class Renderer {
  constructor(canvas) {
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.renderScale = canvas.width / config.width;
  }
  draw(game) {
    const ctx = this.ctx,
      w = game.world,
      t = w.time;
    ctx.setTransform(this.renderScale, 0, 0, this.renderScale, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.save();
    ctx.fillStyle = w.level.sky;
    ctx.fillRect(0, 0, 480, 270);
    const bg = getImage(w.level.bg),
      offset = Math.floor((w.camera / (w.level.width - config.width)) * 160);
    if (bg) ctx.drawImage(bg, -offset, -45, 640, 360);
    const shade = ctx.createLinearGradient(0, 100, 0, 270);
    shade.addColorStop(0, "#13132200");
    shade.addColorStop(1, "#1313229c");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 480, 270);
    if (w.level.stage === 2) {
      ctx.globalAlpha = 0.07;
      ctx.fillStyle = "#ffdc87";
      for (let i = 0; i < 5; i++) {
        const x = i * 120 - ((w.camera * 0.12) % 120);
        ctx.beginPath();
        ctx.moveTo(x, 25);
        ctx.lineTo(x - 80 + Math.sin(t + i) * 30, 250);
        ctx.lineTo(x + 50, 250);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (w.shake > 0)
      ctx.translate(
        Math.round((Math.random() - 0.5) * 4),
        Math.round((Math.random() - 0.5) * 3),
      );
    ctx.translate(-Math.round(w.camera), 0);
    this.drawScenery(w);
    for (const platform of w.platforms) this.drawPlatform(w, platform);
    for (const cp of w.level.checkpoints) {
      const feet = cp.y + w.player.h;
      ctx.fillStyle = "#282238";
      ctx.fillRect(cp.x + 3, feet - 32, 2, 32);
      ctx.fillStyle =
        cp.x <= w.level.checkpoints[w.checkpoint].x ? "#83ead1" : "#a48b9b";
      ctx.fillRect(cp.x + 5, feet - 31, 12, 8);
      if (cp.x === w.level.checkpoints[w.checkpoint].x) {
        ctx.globalAlpha = 0.15 + Math.sin(t * 3) * 0.06;
        ctx.fillStyle = "#83ead1";
        ctx.fillRect(cp.x - 5, feet - 24, 23, 24);
        ctx.globalAlpha = 1;
      }
    }
    for (const gate of w.gates)
      if (!gate.cleared) {
        ctx.globalAlpha = 0.55 + Math.sin(t * 8) * 0.15;
        ctx.fillStyle = w.level.accent;
        ctx.fillRect(gate.x, 45, 3, 197);
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#272336";
        ctx.fillRect(gate.x - 9, 43, 22, 10);
        ctx.fillRect(gate.x - 9, 236, 22, 6);
        if (gate.active) {
          ctx.font = "6px monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = "#ffebba";
          ctx.fillText(`OLEADA ${gate.wave}/${gate.waves}`, gate.x - 75, 80);
        }
      }
    for (const box of w.boxes)
      if (!w.collected.has(box.id)) {
        if (!box.hidden || box.revealed) {
          ctx.globalAlpha = 0.15;
          ctx.fillStyle = box.hidden ? "#83ead1" : "#ffce69";
          ctx.fillRect(box.x - 3, box.y - 3, 28, 28);
          ctx.globalAlpha = 1;
          drawSprite(
            ctx,
            "magic_box",
            box.x + 11,
            box.y + 22 + Math.sin(t * 4 + box.x) * 1.5,
            22,
          );
          ctx.fillStyle = box.hidden ? "#83ead1" : "#ffe6b0";
          ctx.fillRect(box.x + 9, box.y - 5, 2, 2);
        } else {
          ctx.globalAlpha = 0.35 + Math.sin(t * 4) * 0.2;
          ctx.fillStyle = "#83ead1";
          ctx.fillRect(box.x + 9, box.y + 12, 2, 2);
          ctx.fillRect(box.x + 15, box.y + 8, 1, 1);
          ctx.globalAlpha = 1;
        }
      }
    for (const enemy of w.enemies) if (!enemy.dead) this.drawEnemy(w, enemy);
    if (w.boss) this.drawBoss(w);
    if (w.level.stage === 2) {
      const chest = w.level.masterChest;
      if (w.boss.dead) {
        ctx.globalAlpha = 0.14 + Math.sin(t * 5) * 0.05;
        ctx.fillStyle = "#ffce69";
        ctx.beginPath();
        ctx.arc(center(chest), chest.y + 13, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      drawSprite(
        ctx,
        "master_chest",
        center(chest),
        chest.y + chest.h,
        chest.h,
      );
    } else {
      ctx.fillStyle = "#83ead1";
      ctx.font = "8px monospace";
      ctx.textAlign = "center";
      ctx.fillText("SIGUE →", 3130, 200);
      ctx.fillRect(3128, 209, 3, 33);
    }
    for (const bullet of w.bullets) {
      ctx.fillStyle =
        bullet.owner === "enemy"
          ? "#ff8baa"
          : bullet.reflected
            ? "#83ead1"
            : "#ffdc7f";
      ctx.fillRect(
        Math.round(bullet.x),
        Math.round(bullet.y),
        bullet.w,
        bullet.h,
      );
      ctx.globalAlpha = 0.3;
      ctx.fillRect(
        Math.round(bullet.x - bullet.vx * 0.025),
        Math.round(bullet.y),
        bullet.w + 5,
        bullet.h,
      );
      ctx.globalAlpha = 1;
      if (bullet.music) {
        ctx.font = "9px monospace";
        ctx.fillText("♪", bullet.x, bullet.y);
      }
    }
    this.drawAria(w);
    this.drawPlayer(w);
    for (const p of w.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    // Grano de líneas tenue en las mismas coordenadas lógicas del mundo.
    ctx.fillStyle = "#100c2010";
    for (let y = 0; y < 270; y += 3) ctx.fillRect(0, y, 480, 1);
    if (w.bossStarted && !w.boss.dead) this.drawBossHud(w);
  }
  drawScenery(w) {
    const ctx = this.ctx;
    for (let x = 80; x < 3200; x += 210) {
      ctx.fillStyle = "#272237";
      ctx.fillRect(x, 226, 17, 16);
      ctx.fillStyle = w.level.trim;
      ctx.fillRect(x - 1, 225, 19, 3);
      ctx.fillStyle = w.level.stage === 0 ? "#697967" : w.level.accent;
      ctx.fillRect(x + 4, 214, 3, 11);
      ctx.fillRect(x + 8, 209, 3, 16);
      ctx.fillRect(x + 11, 217, 3, 8);
      if (w.level.stage > 0) {
        ctx.globalAlpha = 0.3;
        ctx.fillRect(x, 80, 2, 80);
        ctx.globalAlpha = 1;
        ctx.fillRect(x - 5, 79, 12, 4);
      }
    }
  }
  drawPlatform(w, p) {
    const ctx = this.ctx;
    if (p.x + p.w < w.camera - 10 || p.x > w.camera + 490) return;
    if (p.hidden && !p.revealed) {
      ctx.fillStyle = "#83ead130";
      for (let x = p.x; x < p.x + p.w; x += 16) ctx.fillRect(x, p.y, 2, 1);
      return;
    }
    ctx.fillStyle = p.hidden ? "#497a79" : w.level.floor;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = p.hidden ? "#83ead1" : w.level.trim;
    ctx.fillRect(p.x, p.y, p.w, 3);
    ctx.fillStyle = "#17162c55";
    ctx.fillRect(p.x, p.y + 5, p.w, 2);
    if (p.h > 12)
      for (let x = p.x + 6; x < p.x + p.w; x += 25) {
        ctx.fillStyle = "#130f242f";
        ctx.fillRect(x, p.y + 12, 18, 1);
        ctx.fillRect(x + 12, p.y + 24, 15, 1);
      }
    if (p.motion) {
      ctx.fillStyle = "#ffe0a2";
      ctx.fillRect(p.x + 5, p.y + 6, 3, 2);
      ctx.fillRect(p.x + p.w - 8, p.y + 6, 3, 2);
    }
  }
  drawPlayer(w) {
    const p = w.player,
      ctx = this.ctx;
    if (p.invulnerable > 0 && Math.floor(w.time * 16) % 2 === 0)
      ctx.globalAlpha = 0.45;
    const moving = Math.abs(p.vx) > 8,
      pose = !p.grounded
        ? "jump"
        : p.shoot > 0.08
          ? "shoot"
          : moving
            ? "run"
            : "idle";
    const bob = p.grounded && moving ? Math.sin(w.time * 20) * 1.1 : 0,
      squash = p.grounded && moving ? 1 + Math.sin(w.time * 20) * 0.025 : 1;
    drawSprite(
      ctx,
      `valentina_${pose}`,
      center(p),
      p.y + p.h + bob,
      38,
      p.facing,
      squash,
    );
    ctx.globalAlpha = 1;
    if (p.heartShield) {
      ctx.strokeStyle = "#ff94b6";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(center(p), p.y + 17, 18, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  drawAria(w) {
    const a = w.aria,
      p = w.player,
      ctx = this.ctx;
    if (a.mode === "defend") {
      ctx.fillStyle = "#ffcf6a24";
      ctx.strokeStyle = "#ffda78";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(center(p), p.y + 17, 32, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (w.player.powers.frenzy > 0) {
      ctx.fillStyle = "#ffcf6a44";
      ctx.beginPath();
      ctx.arc(
        center(a),
        a.y + 10,
        25 + Math.sin(w.time * 18) * 3,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    const sprite =
      a.mode === "pac"
        ? "aria_pac"
        : a.mode === "defend"
          ? "aria_aupied"
          : a.scan > 0
            ? "aria_busca"
            : "aria_run";
    drawSprite(
      ctx,
      sprite,
      center(a),
      a.y + a.h + (a.grounded ? Math.sin(w.time * 22) * 0.8 : 0),
      a.scan > 0 ? 22 : 26,
      a.facing,
      1 + Math.sin(w.time * 20) * 0.025,
    );
    if (a.scan > 0) {
      ctx.globalAlpha = a.scan;
      ctx.strokeStyle = "#83ead1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(
        center(p),
        p.y + p.h,
        215 * (1 - a.scan / 0.8),
        35 * (1 - a.scan / 0.8),
        0,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  drawEnemy(w, e) {
    const ctx = this.ctx;
    if (e.x < w.camera - 50 || e.x > w.camera + 530) return;
    if (e.flash > 0) ctx.globalAlpha = 0.5;
    const sprite =
      e.type === "shield"
        ? "enemy_shield"
        : e.type === "drone"
          ? "enemy_drone"
          : "enemy_patrol";
    drawSprite(
      ctx,
      sprite,
      center(e),
      e.y + e.h,
      e.type === "drone" ? 21 : e.type === "shield" ? 34 : 30,
      e.facing,
      e.grounded ? 1 + Math.sin(w.time * 10 + e.x) * 0.02 : 1,
    );
    ctx.globalAlpha = 1;
    if (e.type === "hopper") {
      ctx.strokeStyle = "#bc8bfa";
      ctx.beginPath();
      ctx.moveTo(e.x - 3, e.y + 15);
      ctx.lineTo(e.x + 2, e.y + 10);
      ctx.lineTo(e.x - 1, e.y + 5);
      ctx.stroke();
    }
    if (e.armored) {
      ctx.fillStyle = "#83ead1";
      ctx.fillRect(e.x + (e.facing === 1 ? e.w : -2), e.y + 6, 2, 19);
    }
    if (e.stun > 0) {
      ctx.fillStyle = "#ffce69";
      ctx.font = "9px monospace";
      ctx.fillText("✦", e.x + 5, e.y - 5);
    }
  }
  drawBoss(w) {
    const b = w.boss,
      ctx = this.ctx;
    if (b.dead) {
      ctx.globalAlpha = 0.25;
      drawSprite(ctx, "boss_guardian", center(b), 242, 60, -1, 0.7);
      ctx.globalAlpha = 1;
      return;
    }
    if (b.flash > 0) ctx.globalAlpha = 0.5;
    drawSprite(
      ctx,
      "boss_guardian",
      center(b),
      242 + Math.sin(w.time * 2),
      82,
      -1,
    );
    ctx.globalAlpha = 1;
    if (b.phase === 1 || (b.phase === 2 && b.armor)) {
      ctx.strokeStyle = b.phase === 1 ? "#83ead1" : "#ffcf6a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(center(b), b.y + 40, 40, 47, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (b.phase === 3 && b.revealed > 0) {
      ctx.fillStyle = "#83ead1";
      ctx.shadowColor = "#83ead1";
      ctx.shadowBlur = 10;
      ctx.fillRect(center(b) - 5, b.y + 30, 10, 12);
      ctx.shadowBlur = 0;
    }
  }
  drawBossHud(w) {
    const ctx = this.ctx,
      b = w.boss;
    ctx.fillStyle = "#151323dd";
    ctx.fillRect(135, 25, 210, 21);
    ctx.fillStyle = "#66516a";
    ctx.fillRect(141, 39, 198, 3);
    ctx.fillStyle = "#ffb26b";
    ctx.fillRect(141, 39, (198 * b.hp) / b.maxHp, 3);
    ctx.font = "6px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe6b3";
    ctx.fillText(
      `GUARDIÁN · ${b.phase === 1 ? "AU PIED: REFLEJA" : b.phase === 2 ? "PAC: ROMPE CORAZA" : "BUSCA: REVELA NÚCLEO"}`,
      240,
      34,
    );
  }
}
