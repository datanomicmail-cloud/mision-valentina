import { config } from "./config.js";
import { createLevel } from "./levels.js";
import { center, clamp, overlap, updatePlatforms } from "./physics.js";
import {
  createAria,
  createPlayer,
  updateAria,
  updatePlayer,
} from "./entities.js";
import { createEnemy, updateEnemies } from "./enemies.js";
import { burst, impact } from "./effects.js";
import { updateBullets } from "./projectiles.js";
import { updateCollectibles } from "./collectibles.js";
import { createBoss, updateBoss } from "./boss.js";

export class Game {
  constructor(audio, input, onEvent) {
    this.audio = audio;
    this.input = input;
    this.onEvent = onEvent;
    this.state = "TITLE";
    this.paused = false;
    this.progress = {
      collected: new Set(),
      collectedStars: new Set(),
      rewardedEnemies: new Set(),
      superMeter: 0,
      superTimer: 0,
    };
    this.retryCount = 0;
    this.loadStage(0);
  }
  get collected() {
    return this.progress.collected;
  }
  loadStage(index) {
    const { platforms, boxes, enemies, gates, tutorials, ...level } =
        createLevel(index),
      player = createPlayer(level.spawn);
    this.world = {
      level,
      player,
      aria: createAria(player),
      platforms,
      boxes,
      enemies: enemies.map((e, i) =>
        createEnemy(e.type, e.x, e.y, `stage-${index}-enemy-${i}`),
      ),
      gates,
      tutorials,
      boss: level.isFinalStage ? createBoss() : null,
      bossStarted: false,
      bullets: [],
      particles: [],
      rings: [],
      hitstop: 0,
      time: 0,
      camera: 0,
      shake: 0,
      respawning: false,
      checkpoint: 0,
      progress: this.progress,
      audio: this.audio,
      message: (...args) => this.onEvent("message", args),
    };
    this.captureCheckpoint(0);
    this.audio.setTrack(level.track);
    this.onEvent("stage", index);
  }
  start() {
    this.collected.clear();
    this.progress.collectedStars.clear();
    this.progress.rewardedEnemies.clear();
    this.progress.superMeter = 0;
    this.progress.superTimer = 0;
    this.audio.legendary = false;
    this.audio.setPaused(false);
    this.retryCount = 0;
    this.loadStage(0);
    this.state = "PLAYING";
    this.paused = false;
    this.input.enabled = true;
    this.input.clear();
    this.onEvent("state", this.state);
    this.onEvent("message", [
      "Una misión secreta, treinta cajas y tu mejor compañera.",
      4,
    ]);
  }
  togglePause(force) {
    if (!["PLAYING", "BOSS_DEFEAT"].includes(this.state)) return;
    this.paused = force ?? !this.paused;
    this.input.enabled = !this.paused;
    this.input.clear();
    this.audio.setPaused(this.paused);
    this.onEvent("pause", this.paused);
  }
  nextStage() {
    if (this.state !== "STAGE_CLEAR") return;
    this.loadStage(this.world.level.stage + 1);
    this.state = "PLAYING";
    this.input.enabled = true;
    this.input.clear();
    this.onEvent("state", this.state);
    this.world.message(this.world.level.subtitle, 4);
  }
  captureCheckpoint(index) {
    const w = this.world,
      spawn = w.level.checkpoints[index],
      player = createPlayer(spawn);
    w.checkpoint = index;
    this.checkpoint = structuredClone({
      player,
      aria: createAria(player),
      enemies: w.enemies,
      gates: w.gates,
      platforms: w.platforms,
      boxes: w.boxes,
      boss: w.boss,
      bossStarted: w.bossStarted,
      time: w.time,
      checkpoint: index,
    });
    if (index > 0) {
      w.player.hearts = 4;
      w.audio.sfx("checkpoint");
      burst(w, spawn.x, spawn.y + player.h - 12, "#83ead1", 18);
      this.onEvent("message", ["Checkpoint · 4 corazones. ¡Juntas otra vez!"]);
    }
  }
  respawn() {
    // Un reemplazo sin estados intermedios; las cajas recogidas sobreviven por ID.
    const saved = structuredClone(this.checkpoint);
    Object.assign(this.world, saved, {
      bullets: [],
      particles: [],
      rings: [],
      hitstop: 0,
      respawning: false,
      shake: 0,
    });
    this.world.player.invulnerable = 2;
    this.audio.setTrack(
      this.world.bossStarted ? "boss" : this.world.level.track,
    );
    this.world.camera = clamp(
      this.world.player.x - 135,
      0,
      this.world.level.width - config.width,
    );
    this.input.clear();
    this.retryCount++;
    this.onEvent("message", [
      "Reintento instantáneo · ningún límite. Aria está contigo.",
    ]);
  }
  update(dt) {
    if (this.paused || !["PLAYING", "BOSS_DEFEAT"].includes(this.state)) return;
    const w = this.world,
      p = w.player;
    this.progress.superTimer = Math.max(0, this.progress.superTimer - dt);
    // Hitstop pertenece a la simulación; no acumula entradas ni altera el renderizador.
    if (w.hitstop > 0) {
      w.hitstop = Math.max(0, w.hitstop - dt);
      return;
    }
    if (
      this.input.consume("super") &&
      this.progress.superMeter === 100 &&
      this.progress.superTimer === 0
    ) {
      this.progress.superMeter = 0;
      this.progress.superTimer = 10;
      this.audio.sfx("super");
      w.message("★ MODO LEYENDA · ¡Valentina y Aria, imparables!", 3);
      impact(w, center(p), p.y + 17, "#ffb4db", true);
    }
    this.audio.legendary = this.progress.superTimer > 0;
    w.time += dt;
    w.shake = Math.max(0, w.shake - dt);
    updatePlatforms(w, dt);
    updatePlayer(w, this.input, dt);
    updateAria(w, this.input, dt);
    updateEnemies(w, dt);
    this.updateGates(dt);
    updateBoss(w, dt);
    updateBullets(w, dt);
    updateCollectibles(w);
    for (const ring of w.rings) ring.life -= dt;
    w.rings = w.rings.filter((r) => r.life > 0);
    if (w.respawning) {
      this.respawn();
      return;
    }
    for (let i = w.checkpoint + 1; i < w.level.checkpoints.length; i++)
      if (
        p.x >= w.level.checkpoints[i].x &&
        w.gates
          .filter((g) => g.x < w.level.checkpoints[i].x)
          .every((g) => g.cleared)
      )
        this.captureCheckpoint(i);
    for (const hint of w.tutorials)
      if (!hint.seen && p.x >= hint.x) {
        hint.seen = true;
        w.message(hint.text, 5);
      }
    for (const particle of w.particles) {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      if (particle.kind !== "bubble") particle.vy += 180 * dt;
    }
    w.particles = w.particles.filter((p) => p.life > 0).slice(-350);
    w.enemies = w.enemies.filter((e) => !e.dead);
    w.camera +=
      (clamp(center(p) - 165, 0, w.level.width - config.width) - w.camera) *
      Math.min(1, dt * 6);
    if (w.boss?.dead && this.state === "PLAYING") {
      this.state = "BOSS_DEFEAT";
      w.bullets = [];
      w.enemies = [];
      this.audio.setTrack(null);
      this.onEvent("state", this.state);
    }
    if (p.x > w.level.exitX && w.gates.every((g) => g.cleared)) {
      if (!w.level.isFinalStage) {
        this.state = "STAGE_CLEAR";
        this.input.enabled = false;
        this.input.clear();
        this.onEvent("state", this.state);
      } else if (w.boss.dead && overlap(p, w.level.masterChest)) {
        this.state = "FINALE";
        this.input.enabled = false;
        this.input.clear();
        this.audio.fanfare();
        this.onEvent("state", this.state);
      }
    }
  }
  updateGates(dt) {
    const w = this.world,
      p = w.player;
    for (const gate of w.gates) {
      if (gate.cleared) continue;
      if (p.x > gate.x - 235 && !gate.active) {
        gate.active = true;
        gate.wait = 0.3;
        w.message("Zona de guardianes · PAC rompe escudos. ¡A por ellos!");
      }
      p.x = Math.min(p.x, gate.x - p.w - 3);
      if (!gate.active) break;
      const alive = w.enemies.some((e) => !e.dead && e.gateId === gate.id);
      if (!alive) {
        gate.wait -= dt;
        if (gate.wait <= 0) {
          if (gate.wave >= gate.waves) {
            gate.cleared = true;
            burst(w, gate.x, 150, "#83ead1", 25);
            w.audio.sfx("checkpoint");
            w.message("¡Paso despejado! El equipo no se detiene.");
            continue;
          }
          gate.wave++;
          gate.wait = 1.2;
          const types = w.level.waveTypes.slice(
            gate.wave % 2,
            (gate.wave % 2) + 3,
          );
          types.forEach((type, i) => {
            const e = createEnemy(
              type,
              gate.x - 115 + i * 42,
              // Los refuerzos caen sobre el suelo/azotea usando el solver compartido.
              ["drone", "bomber"].includes(type) ? 70 : 60,
              `${gate.id}-wave-${gate.wave}-enemy-${i}`,
            );
            e.gateId = gate.id;
            w.enemies.push(e);
            burst(w, e.x, e.y, "#9b8cb1", 5);
          });
        }
      }
      break;
    }
  }
}
