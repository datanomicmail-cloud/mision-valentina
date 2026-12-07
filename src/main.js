import { config } from "./config.js";
import { loadAssets } from "./assets.js";
import { Audio } from "./audio.js";
import { Input } from "./input.js";
import { Game } from "./game.js";
import { Renderer } from "./renderer.js";
import { showFinale } from "./finale.js";
import { levels, totalBoxes } from "./levels.js";
import { loadSave } from "./save.js";

const $ = (id) => document.getElementById(id),
  audio = new Audio(),
  renderer = new Renderer($("game"));
const team = document.querySelector("h1 b");
team.replaceChildren(
  document.createTextNode(`${config.names.player.toUpperCase()} `),
);
const ampersand = document.createElement("i");
ampersand.textContent = "&";
team.append(
  ampersand,
  document.createTextNode(` ${config.names.dog.toUpperCase()}`),
);
let last = 0,
  accumulator = 0,
  toastUntil = 0,
  portraitAccepted = false;
const resetClock = () => {
  last = 0;
  accumulator = 0;
};
async function tryFullscreen() {
  // Ambas capacidades son opcionales: Safari/iOS puede rechazarlas o no ofrecerlas.
  try {
    const root = document.documentElement;
    if (!document.fullscreenElement && !document.webkitFullscreenElement)
      await (root.requestFullscreen?.() ?? root.webkitRequestFullscreen?.());
  } catch { /* La partida sigue en el viewport disponible. */ }
  try {
    await screen.orientation?.lock?.("landscape");
  } catch { /* La orientación manual sigue disponible. */ }
  window.scrollTo(0, 1);
}
const input = new Input(
  $("controls"),
  () => audio.unlock(),
  () => {
    game.togglePause();
    resetClock();
  },
);
function onEvent(type, value) {
  if (type === "message") {
    const [text, seconds = 3] = value;
    $("toast").textContent = text;
    toastUntil = performance.now() + seconds * 1000;
    $("toast").classList.add("visible");
  }
  if (type === "pause") {
    $("screen").classList.toggle("paused", value);
    $("pause-panel").hidden = !value;
    $("pause").textContent = "Ⅱ";
    $("pause").setAttribute("aria-label", value ? "Continuar" : "Pausar");
    resetClock();
  }
  if (type === "stage") {
    $("stage-name").textContent =
      `0${value + 1} · ${levels[value].name.toUpperCase()}`;
  }
  if (type === "state") {
    $("screen").classList.remove("paused");
    $("screen").classList.toggle("title-screen", value === "TITLE");
    const playing = ["PLAYING", "BOSS_DEFEAT"].includes(value);
    $("title").hidden = value !== "TITLE";
    $("hud").hidden = !playing;
    $("controls").hidden = !playing;
    // El dock aparece/desaparece bajo el canvas: re-medir antes del próximo dibujo.
    renderer.resize();
    $("transition").hidden = value !== "STAGE_CLEAR";
    $("tutorial-panel").hidden = true;
    $("pause-panel").hidden = true;
    $("pause").textContent = "Ⅱ";
    $("pause").setAttribute("aria-label", "Pausar");
    if (value === "TITLE") updateTitle();
    if (value === "STAGE_CLEAR") {
      $("transition-title").textContent = `${game.world.level.name} ✓`;
      $("transition-copy").textContent =
        `${game.collected.size}/${totalBoxes} cajas · Siguiente: ${levels[game.world.level.stage + 1].name}. Las dos estáis listas.`;
      audio.sfx("checkpoint");
    }
    if (value === "FINALE") {
      toastUntil = 0;
      showFinale(
        $("finale"),
        audio,
        () => {
          audio.unlock();
          game.start();
          resetClock();
        },
        game.collected.size,
      );
    }
    resetClock();
  }
}
// Exportación del motor real para inspección en DevTools; no hay otro estado de simulación.
export const game = new Game(audio, input, onEvent);
function updateTitle() {
  const save = loadSave();
  $("start").textContent = save
    ? `CONTINUAR MISIÓN (Nivel ${save.stage + 1} · CP ${save.checkpoint + 1}) →`
    : "PULSA START →";
  $("new-game").hidden = !save;
}
const updateMute = () => {
  $("mute").textContent = audio.muted ? "SONIDO OFF" : "SONIDO ON";
  $("mute").setAttribute("aria-pressed", String(audio.muted));
  $("mute").setAttribute(
    "aria-label",
    audio.muted ? "Activar sonido" : "Silenciar sonido",
  );
};
function openTutorial(mode = "start", showBack = false) {
  const helpOnly = mode === "help";
  $("tutorial-start").hidden = helpOnly;
  $("tutorial-close").hidden = !helpOnly && !showBack;
  $("tutorial-close").classList.toggle("primary", helpOnly);
  $("tutorial-close").textContent = helpOnly ? "ENTENDIDO ✓" : "VOLVER";
  $("tutorial-panel").hidden = false;
  $(helpOnly ? "tutorial-close" : "tutorial-start").focus();
}
function startNewMission() {
  $("tutorial-panel").hidden = true;
  void tryFullscreen();
  audio.unlock();
  game.start();
  resetClock();
}
$("start").addEventListener("click", () => {
  const save = loadSave();
  $("start").blur();
  if (save) {
    void tryFullscreen();
    audio.unlock();
    game.continueFromSave(save);
    resetClock();
  } else {
    void tryFullscreen();
    audio.unlock();
    openTutorial("start", false);
  }
});
$("new-game").addEventListener("click", (event) => {
  void tryFullscreen();
  event.currentTarget.blur();
  audio.unlock();
  openTutorial("start", true);
});
$("how-to-play").addEventListener("click", (event) => {
  event.currentTarget.blur();
  openTutorial("help");
});
$("tutorial-start").addEventListener("click", (event) => {
  event.currentTarget.blur();
  startNewMission();
});
$("tutorial-close").addEventListener("click", (event) => {
  event.currentTarget.blur();
  $("tutorial-panel").hidden = true;
});
$("save-exit").addEventListener("click", () => game.saveAndReturnToTitle());
$("restart-checkpoint").addEventListener("click", (event) => {
  event.currentTarget.blur();
  audio.unlock();
  game.restartCheckpoint();
});
$("restart-game").addEventListener("click", (event) => {
  event.currentTarget.blur();
  audio.unlock();
  game.start();
  resetClock();
});
$("pause").addEventListener("click", () => {
  game.togglePause();
  $("pause").blur();
});
$("resume").addEventListener("click", () => {
  void tryFullscreen();
  audio.unlock();
  game.togglePause(false);
  $("resume").blur();
});
$("next-stage").addEventListener("click", () => {
  void tryFullscreen();
  audio.unlock();
  game.nextStage();
  $("next-stage").blur();
});
$("fullscreen").addEventListener("click", (event) => {
  event.currentTarget.blur();
  void tryFullscreen();
});
$("mute").addEventListener("click", () => {
  audio.unlock();
  audio.toggle();
  updateMute();
  $("mute").blur();
});
updateMute();
window.addEventListener("blur", () => {
  game.togglePause(true);
  input.clear();
  resetClock();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    game.togglePause(true);
    input.clear();
    resetClock();
  }
});
function orientation() {
  renderer.resize();
  const portrait =
    matchMedia("(orientation: portrait)").matches &&
    matchMedia("(pointer: coarse)").matches;
  $("orientation").hidden = !portrait || portraitAccepted;
  if (portrait && !portraitAccepted) {
    game.togglePause(true);
    input.clear();
  }
  resetClock();
}
$("portrait-continue").addEventListener("click", () => {
  void tryFullscreen();
  portraitAccepted = true;
  $("orientation").hidden = true;
  audio.unlock();
  if (game.paused) game.togglePause(false);
  resetClock();
});
window.addEventListener("resize", orientation);
orientation();
document.addEventListener("gesturestart", (event) => event.preventDefault());
document.addEventListener("contextmenu", (event) => event.preventDefault());
function hud(now) {
  const p = game.world.player;
  $("hearts").textContent =
    "♥".repeat(Math.max(0, p.hearts)) + "♡".repeat(Math.max(0, 4 - p.hearts));
  $("hearts").setAttribute("aria-label", `${p.hearts} de 4 corazones`);
  $("box-count").textContent =
    `✦ ${String(game.collected.size).padStart(2, "0")}/${totalBoxes}`;
  $("toast").classList.toggle(
    "visible",
    now < toastUntil && game.state !== "FINALE",
  );
  // La carga conserva decimales internos; el HUD solo muestra su parte entera.
  const progress = game.progress,
    meter = Math.floor(progress.superMeter),
    ready = progress.superMeter === 100 && progress.superTimer === 0;
  $("super-fill").style.width =
    `${progress.superTimer > 0 ? progress.superTimer * 10 : progress.superMeter}%`;
  $("super-meter").setAttribute(
    "aria-valuenow",
    String(progress.superTimer > 0 ? Math.ceil(progress.superTimer * 10) : meter),
  );
  $("super-meter").setAttribute(
    "aria-valuetext",
    progress.superTimer > 0
      ? `${Math.ceil(progress.superTimer)} segundos de Leyenda`
      : `${meter}% de carga`,
  );
  $("super-label").textContent =
    progress.superTimer > 0
      ? `★ LEYENDA ${Math.ceil(progress.superTimer)}s`
      : `★ SÚPER ${meter}%`;
  $("super-button").classList.toggle("ready", ready);
  $("super-button").classList.toggle("legendary", progress.superTimer > 0);
  $("super-button").setAttribute("aria-disabled", String(!ready));
  $("super-status").textContent =
    progress.superTimer > 0
      ? `${Math.ceil(progress.superTimer)}s LEYENDA`
      : ready
        ? "¡ACTIVAR!"
        : `${meter}%`;
  const active = Object.entries(p.powers).filter(([, time]) => time > 0),
    names = { triple: "TRIPLE", turbo: "TURBO", frenzy: "ARIA FRENZY" };
  $("power-bars").replaceChildren(
    ...active.map(([power, time]) => {
      const row = document.createElement("div");
      row.className = "power";
      const text = document.createElement("span");
      text.textContent = `${names[power]} ${Math.ceil(time)}s`;
      const bar = document.createElement("i");
      bar.style.width = `${(time / config.powers[power]) * 100}%`;
      row.append(bar, text);
      return row;
    }),
  );
  if (p.heartShield) {
    const shield = document.createElement("div");
    shield.className = "power";
    shield.textContent = "♡ ESCUDO CORAZÓN";
    $("power-bars").append(shield);
  }
  for (const button of document.querySelectorAll(".commands button")) {
    const action = button.dataset.action,
      max = {
        pac: config.aria.pacCooldown,
        defend: config.aria.defendCooldown,
        search: config.aria.searchCooldown,
      }[action];
    const remaining = game.world.aria.cooldowns[action];
    button.querySelector(".cooldown").style.height =
      `${(remaining / max) * 100}%`;
    button.setAttribute(
      "aria-label",
      `${button.querySelector("b").textContent}: ${remaining > 0 ? `${remaining.toFixed(1)} segundos para recargar` : "disponible"}`,
    );
  }
}
let hudTime = 0;
function frame(now) {
  const dt = last
    ? Math.min(config.physics.maxDelta, Math.max(0, (now - last) / 1000))
    : 0;
  last = now;
  if (!game.paused) {
    accumulator += dt;
    let steps = 0;
    while (
      accumulator >= config.physics.step &&
      steps < config.physics.maxSteps
    ) {
      accumulator -= config.physics.step;
      steps++;
      game.update(config.physics.step);
    }
    if (steps === config.physics.maxSteps) accumulator = 0;
  } else accumulator = 0;
  renderer.draw(game);
  audio.update();
  if (now - hudTime > 80) {
    hud(now);
    hudTime = now;
  }
  requestAnimationFrame(frame);
}
try {
  const missing = await loadAssets();
  $("start").disabled = false;
  updateTitle();
  $("load-status").textContent = missing.length
    ? "Modo seguro de gráficos activo. La misión está lista."
    : `${totalBoxes} CAJAS · ${levels.length} MUNDOS · 1 GRAN SECRETO`;
  requestAnimationFrame(frame);
} catch (error) {
  console.error("No se pudo iniciar la misión", error);
  $("fatal").hidden = false;
  $("fatal-message").textContent =
    "Recarga la página para volver a preparar la misión.";
}
