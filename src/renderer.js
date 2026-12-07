import { config } from "./config.js";
import { drawSprite, getImage } from "./assets.js";
import {
  drawScenery,
  drawPlatform,
  drawWater,
  drawAtmosphere,
} from "./scenery.js";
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
    if (w.shake > 0)
      ctx.translate(
        Math.round((Math.random() - 0.5) * 4),
        Math.round((Math.random() - 0.5) * 3),
      );
    ctx.translate(-Math.round(w.camera), 0);
    drawScenery(ctx, w);
    drawWater(ctx, w);
    for (const platform of w.platforms) drawPlatform(ctx, w, platform);
    for (const star of w.level.stars)
      if (!w.progress.collectedStars.has(star.id)) {
        ctx.globalAlpha =
          star.requiresBlockId &&
          !w.platforms.find((b) => b.id === star.requiresBlockId)?.broken
            ? 0.35
            : 1;
        drawSprite(
          ctx,
          "star_coin",
          star.x + 5.5,
          star.y + 11 + Math.sin(t * 4 + star.x) * 1.5,
          11,
        );
      }
    ctx.globalAlpha = 1;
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
    for (const gate of w.gates)
      for (const entry of gate.pending) {
        // Si la entrada está fuera de cámara, el aviso sigue visible en su borde.
        const x = Math.max(
          w.camera + 14,
          Math.min(w.camera + 466, entry.x + entry.w / 2),
        );
        ctx.strokeStyle = Math.sin(t * 24) > 0 ? "#fff3b1" : "#8ff5e8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(
          x,
          entry.y + 12,
          12 + entry.timer * 12,
          11,
          0,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
        ctx.fillStyle = "#fff3b1";
        ctx.font = "bold 12px monospace";
        ctx.textAlign = "center";
        ctx.fillText("!", x, entry.y + 16);
      }
    for (const box of w.boxes)
      if (!w.progress.collected.has(box.id)) {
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
    if (w.level.isFinalStage) {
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
      ctx.save();
      const friendly = bullet.owner === "player";
      const color = bullet.pierce
        ? `hsl(${(t * 180 + bullet.x) % 360} 100% 78%)`
        : friendly
          ? "#ffdd8a"
          : "#ff8db8";
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = friendly ? 10 : 4;
      ctx.lineWidth = bullet.h;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bullet.x - bullet.vx * 0.065, bullet.y - bullet.vy * 0.065);
      ctx.lineTo(bullet.x + bullet.w / 2, bullet.y + bullet.h / 2);
      ctx.stroke();
      ctx.strokeStyle = friendly ? "#c2fff5" : "#fff1c4";
      ctx.lineWidth = friendly ? 1.4 : 1;
      ctx.beginPath();
      ctx.moveTo(bullet.x - bullet.vx * 0.027, bullet.y);
      ctx.lineTo(bullet.x + bullet.w / 2, bullet.y);
      ctx.stroke();
      if (bullet.bomb || bullet.music) {
        ctx.fillStyle = "#fff0c1";
        ctx.font = "10px monospace";
        ctx.fillText("♪", bullet.x - 2, bullet.y + 2);
      }
      ctx.restore();
    }
    for (const ring of w.rings) {
      ctx.save();
      ctx.globalAlpha = ring.life / ring.max;
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = 1.5;
      ctx.shadowColor = ring.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(
        ring.x,
        ring.y,
        3 + (1 - ring.life / ring.max) * 27,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
      ctx.restore();
    }
    this.drawAria(w);
    this.drawPlayer(w);
    for (const p of w.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      if (p.kind === "bubble") {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;
    drawWater(ctx, w, true);
    drawAtmosphere(ctx, w);
    ctx.restore();
    // Grano de líneas tenue en las mismas coordenadas lógicas del mundo.
    ctx.fillStyle = "#100c2010";
    for (let y = 0; y < 270; y += 3) ctx.fillRect(0, y, 480, 1);
    if (w.bossStarted && !w.boss.dead) this.drawBossHud(w);
  }
  drawPlayer(w) {
    const p = w.player,
      ctx = this.ctx;
    if (w.progress.superTimer > 0) {
      const aura = ctx.createRadialGradient(
        center(p),
        p.y + 17,
        4,
        center(p),
        p.y + 17,
        38 + Math.sin(w.time * 12) * 3,
      );
      aura.addColorStop(0, "#fff0b977");
      aura.addColorStop(0.55, "#ffb9cf55");
      aura.addColorStop(1, "#ffb9cf00");
      ctx.fillStyle = aura;
      ctx.fillRect(p.x - 35, p.y - 25, 90, 90);
    }
    if (p.shoot > 0.11) {
      const x = center(p) + p.facing * 17,
        y = p.y + 14;
      ctx.strokeStyle = "#fff3bf";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 5, y);
      ctx.lineTo(x + 5, y);
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x, y + 5);
      ctx.stroke();
    }
    if (p.invulnerable > 0 && Math.floor(w.time * 16) % 2 === 0)
      ctx.globalAlpha = 0.45;
    const moving = Math.abs(p.vx) > 8,
      pose = p.hanging
        ? "hang"
        : !p.grounded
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
    if (w.player.powers.frenzy > 0 || w.progress.superTimer > 0) {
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
            : w.progress.superTimer > 0
              ? "aria_comet"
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
    const sprite = `enemy_${e.type === "hopper" ? "patrol" : e.type}`;
    if (
      (e.type === "eel" && ["charge", "shock"].includes(e.phase)) ||
      (e.type === "toucan" && e.phase === "telegraph")
    ) {
      ctx.strokeStyle = Math.sin(w.time * 28) > 0 ? "#9ef7ed" : "#ffdc7e";
      ctx.fillStyle = e.phase === "shock" ? "#9ef7ed44" : "#ffdc7e22";
      ctx.lineWidth = e.phase === "shock" ? 2 : 1;
      ctx.beginPath();
      ctx.ellipse(
        center(e),
        e.y + e.h / 2,
        e.phase === "shock" ? 42 : 24,
        15,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 5; i++) {
        const angle = w.time * 9 + (i * Math.PI * 2) / 5;
        ctx.fillRect(
          center(e) + Math.cos(angle) * 23,
          e.y + 8 + Math.sin(angle) * 14,
          3,
          3,
        );
      }
    }
    if ((e.type === "mortar" || e.type === "bomber") && e.fire < 0.8) {
      ctx.save();
      ctx.strokeStyle = "#ffba9977";
      ctx.setLineDash([3, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(center(e), e.y);
      if (e.type === "mortar") {
        const vx = Math.max(
          -165,
          Math.min(165, (center(w.player) - center(e)) / 1.2),
        );
        for (let t = 0.1; t <= 1.2; t += 0.1)
          ctx.lineTo(center(e) + vx * t, e.y - 210 * t + 175 * t * t);
      } else ctx.lineTo(center(e), 250);
      ctx.stroke();
      ctx.restore();
    }
    drawSprite(
      ctx,
      sprite,
      center(e),
      e.y + e.h,
      e.type === "eel"
        ? 24
        : e.type === "toucan"
          ? 28
          : e.type === "drone"
            ? 21
            : e.type === "shield"
              ? 34
              : 30,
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
