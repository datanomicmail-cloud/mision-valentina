import { config } from "./config.js";
import { createLevel } from "./levels.js";
import { center, clamp, overlap, updatePlatforms } from "./physics.js";
import {
  createAria,
  createEnemy,
  createPlayer,
  burst,
  hitEnemy,
  hurtPlayer,
  updateAria,
  updateEnemies,
  updatePlayer,
} from "./entities.js";
import { createBoss, hitBoss, updateBoss } from "./boss.js";

export class Game {
  constructor(audio, input, onEvent) {
    this.audio = audio;
    this.input = input;
    this.onEvent = onEvent;
    this.state = "TITLE";
    this.paused = false;
    this.collected = new Set();
    this.retryCount = 0;
    this.serial = 0;
    this.loadStage(0);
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
      enemies: enemies.map((e) =>
        createEnemy(e.type, e.x, e.y, `enemy-${this.serial++}`),
      ),
      gates,
      tutorials,
      boss: index === 2 ? createBoss() : null,
      bossStarted: false,
      bullets: [],
      particles: [],
      time: 0,
      camera: 0,
      shake: 0,
      respawning: false,
      checkpoint: 0,
      collected: this.collected,
      audio: this.audio,
      message: (...args) => this.onEvent("message", args),
      biteBoss: () => hitBoss(this.world, "pac", 1),
    };
    this.captureCheckpoint(0);
    this.audio.setTrack(index);
    this.onEvent("stage", index);
  }
  start() {
    this.collected.clear();
    this.retryCount = 0;
    this.loadStage(0);
    this.state = "PLAYING";
    this.paused = false;
    this.input.enabled = true;
    this.input.clear();
    this.onEvent("state", this.state);
    this.onEvent("message", [
      "Una misión secreta, dieciocho cajas y tu mejor compañera.",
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
      respawning: false,
      shake: 0,
    });
    this.world.player.invulnerable = 2;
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
    w.time += dt;
    w.shake = Math.max(0, w.shake - dt);
    updatePlatforms(w, dt);
    updatePlayer(w, this.input, dt);
    updateAria(w, this.input, dt);
    updateEnemies(w, dt);
    this.updateGates(dt);
    updateBoss(w, dt);
    this.updateBullets(dt);
    this.updateBoxes();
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
      particle.vy += 180 * dt;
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
      this.audio.setTrack(-1);
      this.onEvent("state", this.state);
    }
    if (p.x > 3110 && w.gates.every((g) => g.cleared)) {
      if (w.level.stage < 2) {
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
          const types =
            w.level.stage === 0
              ? gate.wave === 1
                ? ["patrol", "hopper"]
                : ["shield", "drone", gate.wave % 2 ? "hopper" : "patrol"]
              : ["shield", "drone", "shield", "hopper"];
          types.forEach((type, i) => {
            const e = createEnemy(
              type,
              gate.x - 115 + i * 42,
              // Los refuerzos caen sobre el suelo/azotea usando el solver compartido.
              type === "drone" ? 118 : 60,
              `enemy-${this.serial++}`,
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
  updateBullets(dt) {
    const w = this.world,
      p = w.player;
    for (const b of w.bullets) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.owner === "enemy") {
        const aura = { x: center(p) - 33, y: p.y - 9, w: 66, h: p.h + 20 };
        if (w.aria.mode === "defend" && overlap(b, aura)) {
          b.owner = "player";
          b.reflected = true;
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
        } else if (overlap(b, p)) {
          hurtPlayer(w);
          b.life = 0;
        }
      } else {
        for (const e of w.enemies)
          if (!e.dead && overlap(b, e)) {
            hitEnemy(
              w,
              e,
              b.reflected ? 3 : 1,
              b.reflected ? "reflected" : "shot",
              Math.sign(b.vx),
            );
            b.life = 0;
            break;
          }
        if (b.life > 0 && w.boss && !w.boss.dead && overlap(b, w.boss)) {
          hitBoss(w, b.reflected ? "reflected" : "shot", b.reflected ? 2 : 1);
          b.life = 0;
        }
        if (b.life > 0)
          for (const box of w.boxes)
            if (
              (!box.hidden || box.revealed) &&
              !this.collected.has(box.id) &&
              overlap(b, box)
            ) {
              this.openBox(box);
              b.life = 0;
              break;
            }
      }
      if (b.y > 300 || b.y < 0 || b.x < w.camera - 120 || b.x > w.camera + 650)
        b.life = 0;
    }
    w.bullets = w.bullets.filter((b) => b.life > 0);
  }
  updateBoxes() {
    for (const box of this.world.boxes)
      if (
        !this.collected.has(box.id) &&
        (!box.hidden || box.revealed) &&
        overlap(this.world.player, box)
      )
        this.openBox(box);
  }
  openBox(box) {
    if (this.collected.has(box.id)) return;
    this.collected.add(box.id);
    const w = this.world,
      p = w.player;
    if (box.power === "heart") {
      p.hearts = Math.min(4, p.hearts + 1);
      p.heartShield = true;
    } else p.powers[box.power] = config.powers[box.power];
    const names = {
      triple: "Disparo Triple · 10 s de chispas",
      turbo: "Súper Salto / Turbo · 10 s",
      frenzy: "Aria Frenzy · 8 s de energía pura",
      heart: "Escudo Corazón · +1 corazón y un golpe protegido",
    };
    w.message(`✦ ${this.collected.size}/18 · ${names[box.power]}`);
    burst(w, box.x + 11, box.y, "#ffda78", 22);
    this.audio.sfx("box");
  }
}
