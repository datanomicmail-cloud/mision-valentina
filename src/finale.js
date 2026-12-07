import { config } from "./config.js";
import { totalBoxes } from "./levels.js";
import { startFireworks } from "./fireworks.js";
let disposeFinale = null;

export function closeFinale() {
  disposeFinale?.();
  disposeFinale = null;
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
  // Respaldo sin MP3 local (o si falla su carga): el vídeo oficial se crea solo tras pulsar.
  const embedYoutube = () => {
    const frame = node("iframe");
    frame.title = `${c.artist} — ${c.songTitle} (YouTube oficial)`;
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(c.youtubeVideoId)}?playsinline=1&rel=0`;
    frame.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allowFullscreen = true;
    player.replaceChildren(frame);
    activate.hidden = true;
  };
  let song = null;
  if (c.localAudioUrl) {
    // La canción suena sola al abrir el final (el gesto de la partida ya desbloqueó el audio);
    // el botón alterna reproducir/pausa y sirve de respaldo si el navegador bloquea el autoplay.
    song = node("audio");
    song.controls = true;
    song.preload = "auto";
    song.muted = audio.muted;
    song.src = c.localAudioUrl;
    const label = () => {
      activate.textContent = song.paused ? c.musicButton : c.pauseButton;
    };
    song.addEventListener("play", label);
    song.addEventListener("pause", label);
    song.addEventListener("error", () => {
      console.warn("No se pudo cargar el MP3 del final; se ofrece YouTube.");
      caption.textContent = "El audio local no está disponible. Pulsa para abrir la canción.";
      song = null;
      player.replaceChildren();
      activate.textContent = c.musicButton;
    });
    player.append(song);
    song.play().catch((error) => {
      if (error.name !== "AbortError")
        console.warn("El navegador espera un toque para la canción.", error);
    });
  } else audio.fanfare();
  activate.addEventListener("click", async () => {
    await audio.unlock();
    if (container.hidden || !content.isConnected) return;
    if (!song) embedYoutube();
    else if (song.paused)
      song.play().catch((error) => console.warn("No se pudo reproducir la canción.", error));
    else song.pause();
  });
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
  // Ocultar la pestaña pausa la canción; al volver, el botón la reanuda.
  const onVisibility = () => {
    if (document.hidden) song?.pause();
  };
  document.addEventListener("visibilitychange", onVisibility);
  disposeFinale = () => {
    stopFireworks();
    document.removeEventListener("visibilitychange", onVisibility);
    for (const media of container.querySelectorAll("audio")) media.pause();
    container.replaceChildren();
    container.hidden = true;
  };
  container.scrollTop = 0;
}
