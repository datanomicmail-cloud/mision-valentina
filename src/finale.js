import { config } from "./config.js";
import { totalBoxes } from "./levels.js";
function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

export function showFinale(container, audio, onReplay, collected) {
  const c = config.finale;
  container.replaceChildren();
  container.hidden = false;
  const confetti = node("div", null, "celebration");
  confetti.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 55; i++) {
    const piece = node("i", null, "confetti");
    piece.style.cssText = `left:${Math.random() * 100}%;background:${["#ffcf6a", "#83ead1", "#ff8baa", "#fff3db"][i % 4]};animation-duration:${3 + Math.random() * 4}s;animation-delay:${-Math.random() * 7}s`;
    confetti.append(piece);
  }
  for (let fire = 0; fire < 4; fire++) {
    const burst = node("div", null, "firework");
    burst.style.cssText = `left:${15 + fire * 23}%;top:${20 + (fire % 2) * 28}%;--delay:${fire * 0.8}s`;
    for (let ray = 0; ray < 14; ray++) {
      const spark = node("i");
      const angle = (ray / 14) * Math.PI * 2;
      spark.style.cssText = `--dx:${Math.cos(angle) * 70}px;--dy:${Math.sin(angle) * 70}px;background:${fire % 2 ? "#83ead1" : "#ffcf6a"}`;
      burst.append(spark);
    }
    confetti.append(burst);
  }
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
      container.replaceChildren();
      container.hidden = true;
      onReplay();
    },
    { once: true },
  );
  content.append(replay);
  container.append(confetti, opening, content);
  container.scrollTop = 0;
}
