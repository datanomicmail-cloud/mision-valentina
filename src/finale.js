import { config } from "./config.js";
import { totalBoxes } from "./levels.js";
let disposeFinale = null;

export function closeFinale() {
  disposeFinale?.();
  disposeFinale = null;
}

function startFireworks(canvas) {
  const ctx = canvas.getContext("2d"),
    sparks = [],
    rockets = [];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf = 0,
    last = 0,
    launch = 0,
    width = 0,
    height = 0,
    stopped = false;
  const resize = () => {
    const ratio = Math.min(2, devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  function trail(particle, alpha, lineWidth) {
    const horizon = height * 0.68;
    ctx.strokeStyle = particle.color;
    ctx.shadowColor = particle.color;
    ctx.shadowBlur = 5;
    ctx.lineWidth = lineWidth;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(particle.px, particle.py);
    ctx.lineTo(particle.x, particle.y);
    ctx.stroke();
    if (particle.y < horizon) {
      ctx.shadowBlur = 0;
      ctx.globalAlpha = alpha * 0.23;
      const ripple = Math.sin(particle.y * 0.12 + last * 0.002) * 3;
      ctx.beginPath();
      ctx.moveTo(
        particle.px + ripple,
        horizon + (horizon - particle.py) * 0.42,
      );
      ctx.lineTo(
        particle.x + ripple + 2,
        horizon + (horizon - particle.y) * 0.42,
      );
      ctx.stroke();
    }
  }
  function explode(rocket) {
    const kind = Math.floor(Math.random() * 3),
      count = reduced ? 40 : 100;
    const hue = Math.random() * 360,
      scale = height / 540;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2,
        speed = 35 + Math.random() * 95;
      let vx = Math.cos(angle) * speed,
        vy = Math.sin(angle) * speed;
      if (kind === 2) {
        vx = 16 * Math.sin(angle) ** 3 * 7;
        vy =
          -(
            13 * Math.cos(angle) -
            5 * Math.cos(2 * angle) -
            2 * Math.cos(3 * angle) -
            Math.cos(4 * angle)
          ) * 7;
      }
      const life = kind === 1 ? 3.2 : 1.8 + Math.random();
      sparks.push({
        x: rocket.x,
        y: rocket.y,
        px: rocket.x,
        py: rocket.y,
        vx: vx * scale,
        vy: vy * scale,
        life,
        maxLife: life,
        gravity: (kind === 1 ? 38 : 28) * scale,
        color: kind === 1 ? "#ffd475" : `hsl(${hue + (i % 5) * 18} 100% 78%)`,
      });
    }
  }
  function frame(now) {
    raf = 0;
    if (stopped || document.hidden) return;
    const dt = last ? Math.min(0.04, (now - last) / 1000) : 0;
    last = now;
    ctx.clearRect(0, 0, width, height);
    launch -= dt;
    if (launch <= 0) {
      rockets.push({
        x: width * (0.1 + Math.random() * 0.8),
        y: height * 0.74,
        vx: (Math.random() - 0.5) * 35,
        vy: -height * 0.52,
        target: height * (0.08 + Math.random() * 0.28),
        color: "#fff1c1",
      });
      launch = reduced ? 2 : 0.5 + Math.random() * 0.5;
    }
    for (let i = rockets.length - 1; i >= 0; i--) {
      const rocket = rockets[i];
      rocket.px = rocket.x;
      rocket.py = rocket.y + height * 0.028;
      rocket.x += rocket.vx * dt;
      rocket.y += rocket.vy * dt;
      trail(rocket, 0.95, 2);
      if (rocket.y <= rocket.target) {
        explode(rocket);
        rockets.splice(i, 1);
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const spark = sparks[i];
      spark.life -= dt;
      if (spark.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      spark.px = spark.x - spark.vx * 0.045;
      spark.py = spark.y - spark.vy * 0.045;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      spark.vx *= Math.exp(-dt * 0.7);
      spark.vy += spark.gravity * dt;
      const flicker = spark.life < 0.7 ? 0.6 + Math.random() * 0.4 : 1;
      trail(spark, (spark.life / spark.maxLife) * flicker, 2.2);
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    raf = requestAnimationFrame(frame);
  }
  const visibility = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    if (document.hidden) {
      rockets.length = sparks.length = 0;
      ctx.clearRect(0, 0, width, height);
    } else if (!stopped) raf = requestAnimationFrame(frame);
  };
  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", visibility);
  if (!document.hidden) raf = requestAnimationFrame(frame);
  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("resize", resize);
    rockets.length = sparks.length = 0;
    ctx.clearRect(0, 0, width, height);
  };
}
function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

export function showFinale(container, audio, onReplay, collected) {
  closeFinale();
  const c = config.finale;
  container.replaceChildren();
  container.hidden = false;
  const fireworks = node("canvas", null, "fireworks-canvas");
  fireworks.setAttribute("aria-hidden", "true");
  const opening = node("div", null, "chest-opening");
  opening.setAttribute("aria-hidden", "true");
  for (let i = 0; i < collected; i++) {
    const box = node("img");
    box.src = "assets/sprites/magic_box.png";
    box.style.cssText = `--angle:${(i / collected) * 360}deg;--delay:${i * 0.035}s`;
    opening.append(box);
  }
  const chest = node("img", null, "opening-chest");
  chest.src = "assets/sprites/master_chest.png";
  opening.append(chest);
  const content = node("div", null, "finale-content");
  content.append(
    node("p", c.eyebrow, "eyebrow"),
    node("h2", c.title),
    node("p", c.dedication, "dedication"),
  );
  const grid = node("div", null, "finale-grid"),
    pass = node("article", null, "vip");
  pass.append(
    node("small", c.passLabel),
    node("h3", c.artist),
    node("p", `${c.date} · ${c.city}`),
    node("div", c.passFooter, "ticket-code"),
  );
  const music = node("div", null, "music"),
    activate = node("button", c.musicButton, "primary");
  activate.type = "button";
  const caption = node("p", `${c.songTitle} · ${c.musicSubtitle}`),
    player = node("div");
  // El iframe y el MP3 se crean únicamente tras el gesto. No hay peticiones de audio especulativas.
  activate.addEventListener(
    "click",
    async () => {
      activate.disabled = true;
      await audio.unlock();
      if (container.hidden || !content.isConnected) return;
      audio.fanfare();
      if (c.localAudioUrl) {
        const local = node("audio");
        local.controls = true;
        local.preload = "none";
        local.src = c.localAudioUrl;
        local.addEventListener("error", () => {
          caption.textContent =
            "El audio local no está disponible. Puedes abrir la canción en YouTube.";
          console.warn("No se pudo reproducir el MP3 configurado.");
        });
        player.append(local);
        local.play().catch((error) => {
          console.warn("Reproducción manual necesaria.", error);
          caption.textContent = "Pulsa reproducir en el control de audio.";
        });
      } else {
        const frame = node("iframe");
        frame.title = `${c.artist} — ${c.songTitle} (YouTube oficial)`;
        frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(c.youtubeVideoId)}?playsinline=1&rel=0`;
        frame.allow =
          "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        frame.allowFullscreen = true;
        player.append(frame);
      }
      activate.hidden = true;
    },
    { once: true },
  );
  const link = node("a", `Abrir ${c.songTitle} en YouTube ↗`);
  link.href = `https://www.youtube.com/watch?v=${encodeURIComponent(c.youtubeVideoId)}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  const linkLine = node("p");
  linkLine.append(link);
  music.append(caption, activate, player, linkLine);
  grid.append(pass, music);
  content.append(
    grid,
    node("p", c.signature, "signature"),
    node(
      "p",
      c.collectionSubtitle
        .replace("{count}", collected)
        .replace("{total}", totalBoxes),
      "keys",
    ),
  );
  const replay = node("button", c.replayButton, "primary");
  replay.addEventListener(
    "click",
    () => {
      closeFinale();
      onReplay();
    },
    { once: true },
  );
  content.append(replay);
  container.append(fireworks, opening, content);
  const stopFireworks = startFireworks(fireworks);
  disposeFinale = () => {
    stopFireworks();
    for (const media of container.querySelectorAll("audio")) media.pause();
    container.replaceChildren();
    container.hidden = true;
  };
  container.scrollTop = 0;
}
