import { config } from "./config.js";
import { drawSprite } from "./assets.js";

export function drawScenery(ctx, w) {
  const theme = w.level.theme,
    t = w.time;
  if (theme === "colombia") {
    for (const p of w.platforms.filter((p) => p.w > 300 && p.y === 164)) {
      ctx.fillStyle = "#886d75";
      ctx.fillRect(p.x, p.y + p.h, p.w, 270 - p.y - p.h);
      ctx.strokeStyle = "#d8ae8a44";
      ctx.lineWidth = 0.6;
      for (let y = p.y + p.h + 9; y < 270; y += 12) {
        ctx.beginPath();
        ctx.moveTo(p.x, y);
        ctx.lineTo(p.x + p.w, y);
        ctx.stroke();
      }
      for (let x = p.x + 24; x < p.x + p.w - 24; x += 65) {
        ctx.fillStyle = "#342438";
        ctx.beginPath();
        ctx.moveTo(x, 265);
        ctx.lineTo(x, 216);
        ctx.arc(x + 15, 216, 15, Math.PI, 0);
        ctx.lineTo(x + 30, 265);
        ctx.fill();
        ctx.strokeStyle = "#d7ad8a";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#c98e74";
        ctx.fillRect(x - 5, p.y + p.h, 4, 90);
      }
    }
  }
  for (const cave of w.level.caves) {
    const glow = ctx.createRadialGradient(
      cave.x + cave.w / 2,
      cave.y + 48,
      6,
      cave.x + cave.w / 2,
      cave.y + 48,
      cave.w * 0.6,
    );
    glow.addColorStop(0, "#715c49");
    glow.addColorStop(0.35, "#302438");
    glow.addColorStop(1, "#100e20");
    ctx.fillStyle = glow;
    ctx.fillRect(cave.x, cave.y - 7, cave.w, cave.h + 7);
    ctx.fillStyle = "#20192d";
    for (let x = cave.x; x < cave.x + cave.w; x += 27) {
      ctx.beginPath();
      ctx.moveTo(x, cave.y - 7);
      ctx.lineTo(x + 12, cave.y + 12 + Math.sin(x) * 7);
      ctx.lineTo(x + 23, cave.y - 7);
      ctx.fill();
      ctx.fillStyle = "#e3b65e44";
      ctx.fillRect(x + 8, cave.y + cave.h - 12, 3, 5);
      ctx.fillStyle = "#20192d";
    }
  }
  for (const bar of w.level.hangBars) {
    ctx.strokeStyle = theme === "colombia" ? "#789552" : "#d2ba92";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bar.x, bar.y - 55);
    ctx.lineTo(bar.x, bar.y);
    ctx.lineTo(bar.x + bar.w, bar.y);
    ctx.lineTo(bar.x + bar.w, bar.y - 55);
    ctx.stroke();
    for (let x = bar.x + 5; x < bar.x + bar.w; x += 16) {
      ctx.fillStyle = theme === "colombia" ? "#8eac5c" : "#ffedb1";
      if (theme === "colombia") {
        ctx.beginPath();
        ctx.ellipse(x, bar.y - 4, 6, 2.5, -0.5, 0, Math.PI * 2);
        ctx.fill();
      } else ctx.fillRect(x, bar.y - 2, 1, 4);
    }
  }
  for (let x = Math.floor(w.camera / 170) * 170; x < w.camera + config.width + 60; x += 170) {
    const platform = w.platforms.find(
      (p) =>
        p.x <= x + 40 &&
        p.x + p.w > x + 40 &&
        !p.hidden &&
        !p.submerged &&
        !p.broken &&
        !p.collapsed,
    );
    if (!platform) continue;
    const y = platform.y;
    if (theme === "summer" || theme === "colombia") {
      ctx.fillStyle = "#a7645b";
      ctx.fillRect(x + 30, y - 10, 14, 10);
      ctx.fillStyle = "#7b9d65";
      for (let f = 0; f < 6; f++) {
        ctx.beginPath();
        ctx.ellipse(
          x + 30 + f * 3,
          y - 14 - Math.sin(f) * 5,
          4,
          7,
          f,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      if (theme === "colombia") {
        ctx.fillStyle = "#ed7fad";
        for (let f = 0; f < 18; f++) {
          ctx.beginPath();
          ctx.arc(
            x + 22 + (f % 6) * 5,
            y - 10 - Math.floor(f / 6) * 6,
            2.5,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
    }
    if (theme === "lagoon" || theme === "summer") {
      ctx.fillStyle = "#463843";
      ctx.fillRect(x + 65, y - 47, 2, 47);
      ctx.fillStyle = "#ffe2a6";
      ctx.fillRect(x + 62, y - 48, 8, 10);
      const light = ctx.createRadialGradient(
        x + 66,
        y - 43,
        0,
        x + 66,
        y - 43,
        23,
      );
      light.addColorStop(0, "#ffd98955");
      light.addColorStop(1, "#ffd98900");
      ctx.fillStyle = light;
      ctx.fillRect(x + 42, y - 67, 48, 48);
    }
    if (theme === "stage") {
      ctx.fillStyle = "#141827";
      ctx.fillRect(x + 20, y - 35, 24, 35);
      ctx.strokeStyle = "#716574";
      for (const dy of [10, 25]) {
        ctx.beginPath();
        ctx.arc(x + 32, y - dy, 7, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#ffeaa0";
      ctx.fillRect(x + 50, 25, 10, 5);
      ctx.globalAlpha = 0.07;
      ctx.beginPath();
      ctx.moveTo(x + 55, 30);
      ctx.lineTo(x - 70 + Math.sin(t + x) * 50, 250);
      ctx.lineTo(x + 130, 250);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (theme === "neon") {
      ctx.strokeStyle = "#ff82c777";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 70, 0);
      ctx.quadraticCurveTo(x + 100, 75, x + 150, 25);
      ctx.stroke();
    }
  }
}

export function drawPlatform(ctx, w, p) {
  if (
    p.broken ||
    p.collapsed ||
    p.x + p.w < w.camera - 15 ||
    p.x > w.camera + config.width + 25
  )
    return;
  if (p.hidden && !p.revealed) {
    ctx.fillStyle = "#83ead150";
    for (let x = p.x; x < p.x + p.w; x += 16) ctx.fillRect(x, p.y, 2, 1);
    return;
  }
  ctx.save();
  if (p.shake > 0) ctx.translate(Math.sin(w.time * 95) * 1.5, 0);
  const theme = w.level.theme;
  if (p.submerged) {
    // Lecho y rocas de laguna con contorno suavizado, algas y sombra de fondo.
    const rock = p.w < 200;
    const grad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
    grad.addColorStop(0, rock ? "#446263" : "#355155");
    grad.addColorStop(1, "#1e323c");
    ctx.fillStyle = grad;
    ctx.beginPath();
    if (rock) ctx.roundRect(p.x, p.y, p.w, p.h, [10, 10, 2, 2]);
    else ctx.rect(p.x, p.y, p.w, p.h);
    ctx.fill();
    for (let x = p.x + 10; x < p.x + p.w - 6; x += 22) {
      ctx.fillStyle = "#628275";
      ctx.beginPath();
      ctx.ellipse(x, p.y + 3, 5, 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p.breakable) {
    // Teselado en columnas y filas: muros altos (cámaras) quedan cubiertos de arriba abajo.
    const step = Math.max(16, Math.min(p.w, p.h));
    const count = Math.max(1, Math.round(p.w / step)),
      rows = Math.max(1, Math.round(p.h / step));
    const cellW = p.w / count,
      cellH = p.h / rows;
    if (p.hp === 1) {
      ctx.shadowColor = "#ffe28a";
      ctx.shadowBlur = 8;
    }
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < count; i++)
        drawSprite(
          ctx,
          "breakable_block",
          p.x + cellW * (i + 0.5),
          p.y + cellH * (r + 1),
          Math.min(cellH, cellW * 1.05),
        );
    ctx.shadowBlur = 0;
  } else if (p.lily) {
    ctx.fillStyle = "#5c9b73";
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, p.y + 4, p.w / 2, 6, 0, 0.1, Math.PI * 1.95);
    ctx.fill();
    ctx.strokeStyle = "#b0d19a";
    ctx.beginPath();
    ctx.moveTo(p.x + 6, p.y + 3);
    ctx.lineTo(p.x + p.w - 8, p.y + 3);
    ctx.stroke();
    ctx.fillStyle = "#ffd5dd";
    ctx.beginPath();
    ctx.ellipse(p.x + p.w * 0.7, p.y - 2, 5, 3, -0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.bounce) {
    const dip = (p.compress || 0) * 15;
    ctx.fillStyle = "#794657";
    ctx.fillRect(p.x, p.y + dip, p.w, p.h);
    for (let x = p.x; x < p.x + p.w; x += 12) {
      ctx.fillStyle = Math.floor((x - p.x) / 12) % 2 ? "#fff0c1" : "#ed9f82";
      ctx.beginPath();
      ctx.moveTo(x, p.y + dip);
      ctx.lineTo(Math.min(x + 12, p.x + p.w), p.y + dip);
      ctx.lineTo(Math.min(x + 12, p.x + p.w), p.y + p.h + dip);
      ctx.quadraticCurveTo(x + 6, p.y + 16 + dip, x, p.y + p.h + dip);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = p.hidden ? "#497a79" : w.level.floor;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = p.hidden ? "#83ead1" : w.level.trim;
    ctx.fillRect(p.x, p.y, p.w, 3);
    if (theme === "lagoon" && !p.submerged) {
      ctx.strokeStyle = "#271c2566";
      ctx.lineWidth = 0.7;
      for (let x = p.x + 4; x < p.x + p.w; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, p.y + 3);
        ctx.lineTo(x - 2, p.y + p.h);
        ctx.stroke();
        ctx.fillStyle = "#f6d69a";
        ctx.fillRect(x + 4, p.y + 4, 1, 1);
      }
      for (let x = p.x + 12; !p.boat && x < p.x + p.w; x += 65) {
        ctx.fillStyle = "#573b3e";
        ctx.fillRect(x, p.y + p.h, 5, 270 - p.y);
        ctx.fillStyle = "#a57d5f";
        ctx.fillRect(x, p.y + p.h, 1, 270 - p.y);
      }
      if (p.boat) {
        ctx.fillStyle = "#432e38";
        ctx.beginPath();
        ctx.moveTo(p.x - 6, p.y);
        ctx.lineTo(p.x + p.w + 6, p.y);
        ctx.lineTo(p.x + p.w - 10, p.y + 21);
        ctx.lineTo(p.x + 12, p.y + 21);
        ctx.fill();
      }
    } else if (theme === "summer" || theme === "colombia") {
      ctx.strokeStyle = "#2d233b77";
      ctx.lineWidth = 0.7;
      for (let y = p.y + 9; y < p.y + p.h; y += 9) {
        ctx.beginPath();
        ctx.moveTo(p.x, y);
        ctx.lineTo(p.x + p.w, y);
        ctx.stroke();
        for (let x = p.x + (y % 18 ? 12 : 0); x < p.x + p.w; x += 25) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 9);
          ctx.stroke();
        }
      }
      if (p.h <= 14) {
        ctx.strokeStyle = "#594446";
        ctx.beginPath();
        ctx.moveTo(p.x + 5, p.y - 12);
        ctx.lineTo(p.x + p.w - 5, p.y - 12);
        ctx.stroke();
        for (let x = p.x + 5; x < p.x + p.w; x += 19)
          ctx.strokeRect(x, p.y - 16, 1, 16);
      }
    } else {
      ctx.strokeStyle = theme === "neon" ? "#8bf7ed55" : "#c2af8e99";
      ctx.lineWidth = 0.8;
      for (let x = p.x; x < p.x + p.w - 14; x += 18) {
        ctx.beginPath();
        ctx.moveTo(x, p.y + 4);
        ctx.lineTo(x + 16, p.y + p.h - 1);
        ctx.lineTo(x + 16, p.y + 4);
        ctx.lineTo(x, p.y + p.h - 1);
        ctx.stroke();
      }
      if (p.motion) {
        ctx.fillStyle = "#fff2b0";
        ctx.fillRect(p.x + 5, p.y + 5, 3, 2);
        ctx.fillRect(p.x + p.w - 8, p.y + 5, 3, 2);
      }
    }
    if (p.crumble) {
      // Superficie frágil (rótulo o tablón): contorno discontinuo en todos los mundos.
      ctx.strokeStyle = "#ff91c8";
      ctx.lineWidth = 0.8;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
      ctx.setLineDash([]);
    }
    const shadow = ctx.createLinearGradient(0, p.y + 4, 0, p.y + p.h);
    shadow.addColorStop(0, "#080a1800");
    shadow.addColorStop(1, "#080a1866");
    ctx.fillStyle = shadow;
    ctx.fillRect(p.x, p.y + 4, p.w, Math.max(0, p.h - 4));
  }
  ctx.restore();
}

export function drawWater(ctx, w, foreground = false) {
  for (const water of w.level.waterZones) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(water.x, water.y, water.w, water.h);
    ctx.clip();
    if (!foreground) {
      const fill = ctx.createLinearGradient(0, water.y, 0, water.y + water.h);
      fill.addColorStop(0, "#74b9aa70");
      fill.addColorStop(1, "#19394ed9");
      ctx.fillStyle = fill;
      ctx.fillRect(water.x, water.y, water.w, water.h);
    } else {
      ctx.fillStyle = "#55b8c018";
      ctx.fillRect(water.x, water.y + 3, water.w, water.h - 3);
      ctx.strokeStyle = "#f2dc9a99";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (
        let x = Math.max(water.x, w.camera);
        x <= Math.min(water.x + water.w, w.camera + config.width);
        x += 3
      ) {
        const y = water.y + Math.sin(x * 0.07 + w.time * 2) * 1.4;
        if (x === Math.max(water.x, w.camera)) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      for (let i = 0; i < 28; i++) {
        const x = w.camera + ((i * 43.1 + Math.sin(w.time + i) * 6) % config.width),
          y = water.y + 5 + ((i * 13) % water.h);
        ctx.fillStyle = i % 3 ? "#f2cd7a44" : "#b5f1e744";
        ctx.fillRect(x, y, 4 + Math.sin(w.time * 2 + i) * 3, 0.6);
      }
    }
    ctx.restore();
  }
}

export function drawAtmosphere(ctx, w) {
  const theme = w.level.theme,
    t = w.time;
  for (let i = 0; i < 38; i++) {
    const x =
      w.camera +
      ((((i * 97.31 - w.camera * 0.2 + t * (theme === "neon" ? 12 : 3)) % (config.width + 40)) +
        (config.width + 40)) %
        (config.width + 40)) -
      20;
    const y = 35 + ((i * 37.73) % 185) + Math.sin(t * 0.8 + i) * 12;
    ctx.save();
    ctx.globalAlpha = 0.25 + (Math.sin(t * 2 + i) + 1) * 0.22;
    if (theme === "colombia") {
      ctx.translate(x, y);
      ctx.rotate(Math.sin(t + i) * 0.3);
      ctx.fillStyle = "#ffe66e";
      const wing = 1 + Math.abs(Math.sin(t * 7 + i)) * 3;
      ctx.beginPath();
      ctx.ellipse(-wing / 2, 0, wing, 2.2, -0.5, 0, Math.PI * 2);
      ctx.ellipse(wing / 2, 0, wing, 2.2, 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme === "neon") {
      ctx.strokeStyle = i % 2 ? "#73eee0" : "#fc9dd9";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 2, y + 8);
      ctx.stroke();
    } else if (theme === "stage") {
      if (i % 4 === 0) {
        ctx.globalAlpha = 0.06;
        ctx.fillStyle = "#ffcf7a";
        ctx.beginPath();
        ctx.ellipse(x, y + 20, 22, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.globalAlpha = 0.35 + (Math.sin(t * 3 + i) + 1) * 0.28;
        ctx.fillStyle = i % 2 ? "#ffd97a" : "#ff9b5e";
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.arc(x, y, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = theme === "lagoon" ? "#e8ff9a" : "#ffe1a0";
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 5;
      ctx.beginPath();
      ctx.arc(x, y, theme === "lagoon" ? 1.2 : 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
