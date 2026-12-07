import { config } from "./config.js";
import { drawSprite, getImage } from "./assets.js";
import {
  drawScenery,
  drawPlatform,
  drawWater,
  drawAtmosphere,
} from "./scenery.js";
import { muzzlePos, waterAt, center, clamp } from "./physics.js";

export class Renderer {
  constructor(canvas) {
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.resize();
  }
  resize() {
    // Tamaño CSS real: cambia al mostrarse/ocultarse el dock táctil bajo el canvas.
    const canvas = this.ctx.canvas,
      { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    // Misma escala en ambos ejes: los móviles anchos muestran más recorrido.
    canvas.width = Math.round(config.height * width / height * 3);
    canvas.height = config.height * 3;
    this.renderScale = 3;
    config.width = canvas.width / this.renderScale;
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
    ctx.fillRect(0, 0, config.width, config.height);
    const bg = getImage(w.level.bg),
      offset = Math.floor((w.camera / (w.level.width - config.width)) * 160);
    if (bg) {
      const width = Math.max(640, config.width + 160),
        height = width * bg.height / bg.width;
      ctx.drawImage(bg, -offset, config.height - height, width, height);
    }
    const shade = ctx.createLinearGradient(0, 100, 0, 270);
    shade.addColorStop(0, "#13132200");
    shade.addColorStop(1, "#1313229c");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, config.width, config.height);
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
      const exitX = w.level.exitX;
      ctx.fillStyle = "#83ead1";
      ctx.font = "8px monospace";
      ctx.textAlign = "center";
      ctx.fillText("SIGUE →", exitX, 200);
      ctx.fillRect(exitX - 2, 209, 3, 33);
    }
    for (const bullet of w.bullets) {
      ctx.save();
      const friendly = bullet.owner === "player";
      const color = bullet.pierce
        ? `hsl(${(t * 180 + bullet.x) % 360} 100% 78%)`
        : friendly
          ? "#ffdd8a"
          : "#ff8db8";
      if (bullet.laser || bullet.wave) {
        // Láser alto (agacharse) y onda rasante (saltar): franjas horizontales legibles.
        const glow = bullet.laser ? "#ff5f8f" : "#ffce69";
        ctx.fillStyle = friendly ? "#ffdd8a" : glow;
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 8;
        ctx.fillRect(bullet.x - Math.sign(bullet.vx) * 10, bullet.y, bullet.w + 10, bullet.h);
        ctx.fillStyle = "#fff4f0";
        ctx.fillRect(bullet.x, bullet.y + bullet.h / 2 - 1, bullet.w, 2);
        ctx.restore();
        continue;
      }
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = friendly ? 10 : 4;
      ctx.lineWidth = bullet.h;
      ctx.lineCap = "round";
      const x = center(bullet),
        y = bullet.y + bullet.h / 2;
      ctx.beginPath();
      ctx.moveTo(x - bullet.vx * 0.065, y - bullet.vy * 0.065);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.strokeStyle = friendly ? "#c2fff5" : "#fff1c4";
      ctx.lineWidth = friendly ? 1.4 : 1;
      ctx.beginPath();
      ctx.moveTo(x - bullet.vx * 0.027, y - bullet.vy * 0.027);
      ctx.lineTo(x, y);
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
    for (let y = 0; y < config.height; y += 3) ctx.fillRect(0, y, config.width, 1);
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
      const { x, y } = muzzlePos(p);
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
    const moving = Math.abs(p.vx) > 8;
    if (p.swimming && !p.hanging) {
      // Nado horizontal: inclinación suave según vy (bucear baja la cabeza, la brazada la sube).
      ctx.save();
      ctx.translate(center(p), p.y + p.h * 0.45 + Math.sin(w.time * 6) * 0.8);
      ctx.rotate(clamp(p.vy / 260, -0.42, 0.42) * p.facing);
      drawSprite(ctx, "valentina_swim", 0, 8.5, 17, p.facing, 1 + Math.sin(w.time * 9) * 0.03);
      ctx.restore();
    } else {
      const pose = p.hanging
        ? p.hangShoot > 0
          ? "hang_shoot"
          : "hang"
        : p.crouching
          ? "crouch"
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
        pose === "crouch" ? 22 : 38,
        p.facing,
        squash,
      );
    }
    ctx.globalAlpha = 1;
    if (p.heartShield) {
      ctx.strokeStyle = "#ff94b6";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(center(p), p.y + p.h / 2, 18, p.h * 0.7, 0, 0, Math.PI * 2);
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
    const paddling = a.swimming;
    const sprite =
      a.mode === "pac"
        ? "aria_pac"
        : a.mode === "defend"
          ? "aria_aupied"
          : a.scan > 0
            ? "aria_busca"
            : paddling
              ? "aria_swim"
              : w.progress.superTimer > 0
                ? "aria_comet"
                : "aria_run";
    if (a.hanging) {
      // Boca del PNG (68 % del ancho, 3 % del alto) como pivote sobre la barra.
      const image = getImage("aria_hang"), height = 37,
        width = image ? height * image.width / image.height : 25;
      ctx.save();
      ctx.translate(center(a), a.y + 4);
      ctx.rotate(Math.sin(w.time * 6) * 0.055 + clamp(a.vx / 1800, -0.1, 0.1));
      drawSprite(ctx, "aria_hang", -a.facing * width * 0.18, height * 0.97, height, a.facing);
      ctx.restore();
    } else if (paddling) {
      const water = waterAt(a, w),
        surface = water && !a.dive && a.y < water.y + 5;
      const stroke = Math.sin(w.time * 14);
      ctx.save();
      ctx.translate(center(a), a.y + a.h - (surface ? 4 : 1));
      ctx.rotate(a.facing * (surface ? stroke * 0.045 : clamp(a.vy / 280, -0.3, 0.3)));
      drawSprite(ctx, "aria_swim", 0, stroke * 0.7, 24, a.facing);
      ctx.restore();
      if (surface) {
        ctx.strokeStyle = "#d6fbf699";
        ctx.lineWidth = 0.8;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.ellipse(center(a) - a.facing * (15 + i * 6), water.y + 2 + i, 5 + i * 2, 1.5, 0, 0, Math.PI);
          ctx.stroke();
        }
      }
    } else
      drawSprite(
        ctx, sprite, center(a),
        a.y + a.h + (a.grounded ? Math.sin(w.time * 22) * 0.8 : 0),
        a.scan > 0 ? 22 : 26, a.facing,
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
    if (e.x < w.camera - 50 || e.x > w.camera + config.width + 60) return;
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
    if (e.type === "shield" && e.fire < 0.5 && e.active) {
      // Aviso del láser alto: destello en el cañón a la altura del pecho.
      ctx.fillStyle = Math.sin(w.time * 40) > 0 ? "#ff5f8f" : "#ffe0ea";
      ctx.fillRect(center(e) + e.facing * 13 - 2, e.y - 1, 4, 4);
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
      ctx = this.ctx,
      arena = w.level.arena,
      bottom = b.y + b.h;
    // Límites de la Gran Arena: dos columnas de luz que solo confinan al Guardián.
    for (const x of [arena.x, arena.x + arena.w]) {
      const beam = ctx.createLinearGradient(0, arena.y - 150, 0, arena.y);
      beam.addColorStop(0, "#ffce6900");
      beam.addColorStop(1, w.bossStarted && !b.dead ? "#ffce6955" : "#ffce6922");
      ctx.fillStyle = beam;
      ctx.fillRect(x - 3, arena.y - 150, 6, 150);
    }
    if (b.dead) {
      ctx.globalAlpha = 0.25;
      drawSprite(ctx, "boss_guardian", center(b), bottom, 60, b.facing, 0.7);
      ctx.globalAlpha = 1;
      return;
    }
    const windup =
      (b.action === "leap" && b.timer > 1.25) || (b.action === "dash" && b.timer > 0.6);
    if (windup) {
      // Aviso telegrafiado: halo parpadeante y sombra de destino del salto.
      ctx.globalAlpha = 0.35 + Math.sin(w.time * 30) * 0.25;
      ctx.fillStyle = b.action === "dash" ? "#ff5f8f" : "#ffce69";
      ctx.beginPath();
      ctx.ellipse(center(b), bottom - 2, 44, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      if (b.action === "leap") {
        ctx.fillRect(b.targetX, b.targetY - 3, b.w, 3);
      } else {
        ctx.fillRect(center(b) + b.facing * 40, bottom - 34, b.facing * 70, 3);
      }
      ctx.globalAlpha = 1;
    }
    if (b.flash > 0) ctx.globalAlpha = 0.5;
    const squash = windup && b.action === "leap" ? 0.9 : 1;
    drawSprite(
      ctx,
      "boss_guardian",
      center(b),
      bottom + (b.grounded ? Math.sin(w.time * 2) : 0),
      82,
      b.facing,
      squash,
    );
    ctx.globalAlpha = 1;
    if (b.phase === 1 || (b.phase === 2 && b.armor)) {
      ctx.strokeStyle = b.phase === 1 ? "#83ead1" : "#ffcf6a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(center(b), b.y + 40, 40, 47, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (b.action === "stunned") {
      ctx.fillStyle = "#ffce69";
      ctx.font = "10px monospace";
      ctx.textAlign = "center";
      for (let i = 0; i < 3; i++)
        ctx.fillText("✦", center(b) + Math.cos(w.time * 6 + i * 2.1) * 22, b.y - 6 + Math.sin(w.time * 6 + i * 2.1) * 4);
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
    ctx.save();
    ctx.translate((config.width - 480) / 2, 0);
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
      `GUARDIÁN · ${b.phase === 1 ? "↓ AGÁCHATE · AU PIED REFLEJA" : b.phase === 2 ? "SALTA LA ONDA · PAC ROMPE CORAZA" : "BUSCA: REVELA NÚCLEO"}`,
      240,
      34,
    );
    ctx.restore();
  }
}
