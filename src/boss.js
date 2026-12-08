import { config } from "./config.js";
import { activePlatform, aimY, center, clamp, moveBody, overlap } from "./physics.js";
import { gainSuper, hurtPlayer } from "./combat.js";
import { burst, impact } from "./effects.js";

// Tiempos de cada acción: el primer tramo del temporizador es el aviso (windup).
const LEAP_TIME = 1.9,
  LEAP_LAUNCH = 1.25,
  DASH_TIME = 1.35,
  DASH_GO = 0.6,
  STUN_TIME = 1.8;

// Estado plano (números, cadenas y booleanos): structuredClone lo copia en cada checkpoint.
export function createBoss(level) {
  const { arena } = level;
  return {
    id: "guardian",
    x: arena.x + arena.w * 0.7,
    y: arena.y - 82,
    w: 70,
    h: 82,
    vx: 0,
    vy: 0,
    grounded: false,
    platformId: null,
    facing: -1,
    dir: -1,
    action: "move",
    timer: 2,
    step: 0,
    shots: 0,
    targetX: 0,
    targetY: 0,
    hp: 26,
    maxHp: 26,
    phase: 1,
    armor: true,
    exposed: 0,
    revealed: 0,
    fire: 1.2,
    flash: 0,
    invulnerable: 0,
    dead: false,
  };
}
export function hitBoss(world, kind, damage = 1) {
  const b = world.boss;
  if (!b || b.dead) return;
  const legendary = kind === "super" || world.progress.superTimer > 0;
  // PAC rompe la coraza en Fase 2 incluso si acaba de recibir un golpe.
  if (b.phase === 2 && kind === "pac" && b.armor) {
    b.armor = false;
    b.exposed = 6;
    if (b.action === "dash") {
      b.action = "stunned";
      b.timer = STUN_TIME;
      b.vx = 0;
    }
    world.message("¡Coraza rota! Dispara al Guardián.");
  }
  if (b.invulnerable > 0) return;
  const guarded =
    !legendary &&
    ((b.phase === 1 && kind !== "reflected") ||
      (b.phase === 2 && b.armor) ||
      (b.phase === 3 && b.revealed <= 0));
  if (guarded) {
    burst(world, center(b), b.y + 30, b.phase === 2 ? "#ffce69" : "#83ead1", 4);
    if (b.phase === 2 && Math.random() < 0.35)
      world.message("¡Coraza dura! Usa PAC para romperla más rápido.");
    else if (b.phase === 3 && Math.random() < 0.35)
      world.message("¡Usa BUSCA para revelar su núcleo y hacer más daño!");
  }
  // Nunca bloquear el daño a 0: protegido entra 1 HP más lento; con táctica de Aria entra rápido/bonus.
  const hitDamage = legendary ? 1 : kind === "reflected" ? 3 : kind === "pac" ? 2 : Math.max(1, damage);
  b.hp = Math.max(0, b.hp - hitDamage);
  if (world.progress.superTimer === 0)
    gainSuper(world, config.superGain.bossHit * hitDamage);
  b.flash = 0.15;
  b.invulnerable = legendary ? 0.65 : guarded ? 0.65 : 0.3;
  world.shake = 0.15;
  impact(world, center(b), b.y + 30, "#ffce69", true);
  world.audio.sfx("hit");
  const phase = b.hp > (b.maxHp * 2) / 3 ? 1 : b.hp > b.maxHp / 3 ? 2 : 3;
  if (phase !== b.phase) {
    b.phase = phase;
    b.armor = true;
    b.exposed = 0;
    b.revealed = 0;
    b.action = "move";
    b.timer = 1.2;
    b.step = 0;
    world.message(
      phase === 2
        ? "FASE 2 · Salta sus ondas sísmicas. ¡PAC rompe la coraza!"
        : "FASE 3 · El núcleo se esconde. ¡BUSCA y dispara!",
      5,
    );
  }
  if (b.hp === 0) {
    b.dead = true;
    b.vx = 0;
    burst(world, center(b), b.y + 30, "#ffca65", 55);
    world.audio.sfx("boom");
    world.message("¡Lo habéis conseguido! Abre la Caja Maestra →", 6);
  }
}
const note = (b, vx, vy, gravity = 0) => ({
  x: center(b) - 4,
  y: b.y + 29,
  w: 8,
  h: 7,
  vx,
  vy,
  gravity,
  owner: "enemy",
  sourceId: b.id,
  life: 7,
  music: true,
});
// Destino del salto: el suelo del lado opuesto; en fase 3, desde el suelo, alterna los palcos.
function planLeap(world, b) {
  const arena = world.level.arena,
    leftSide = center(b) > arena.x + arena.w / 2,
    ledges = world.platforms.filter(
      (s) =>
        activePlatform(s) &&
        s.x >= arena.x &&
        s.x + s.w <= arena.x + arena.w &&
        s.y < arena.y - 20,
    );
  if (b.phase === 3 && b.y + b.h >= arena.y - 1 && ledges.length) {
    const ledge = ledges[(b.step >> 1) % ledges.length];
    b.targetX = center(ledge) - b.w / 2;
    b.targetY = ledge.y;
  } else {
    b.targetX = leftSide ? arena.x + arena.w * 0.22 : arena.x + arena.w * 0.78 - b.w;
    b.targetY = arena.y;
  }
  b.action = "leap";
  b.timer = LEAP_TIME;
}
function nextAction(world, b) {
  b.step++;
  if (b.phase === 1 || b.step % 2) {
    b.action = "move";
    b.timer = b.phase === 1 ? 2.4 : b.phase === 2 ? 1.4 : 1.7;
  } else if (b.phase === 2 && b.step % 4 === 0) {
    b.action = "dash";
    b.timer = DASH_TIME;
  } else planLeap(world, b);
}
function fire(world, b) {
  const p = world.player,
    arena = world.level.arena;
  b.facing = center(p) > center(b) ? 1 : -1;
  b.shots++;
  if (b.phase === 1 && b.shots % 2) {
    // Rayo alto a la altura del pecho sobre el suelo de la arena: se esquiva agachada o saltando.
    world.bullets.push({
      x: center(b) + b.facing * 30 - 9,
      y: arena.y - 31,
      w: 18,
      h: 6,
      vx: b.facing * 150,
      vy: 0,
      laser: true,
      owner: "enemy",
      sourceId: b.id,
      life: 5,
    });
    b.fire = 1.35;
  } else if (b.phase === 3) {
    // Ráfaga de tres notas en arco con huecos claros; AU PIED las devuelve.
    for (const speed of [55, 105, 155])
      world.bullets.push(note(b, b.facing * speed, -175, 230));
    b.fire = 1.7;
  } else {
    const angle = Math.atan2(aimY(p) - (b.y + 29), center(p) - center(b));
    world.bullets.push(note(b, Math.cos(angle) * 88, Math.sin(angle) * 88));
    b.fire = b.phase === 1 ? 1.35 : 1.9;
  }
}
export function updateBoss(world, dt) {
  const b = world.boss,
    p = world.player,
    arena = world.level.arena;
  if (!b || b.dead) return;
  if (!world.bossStarted) {
    if (p.x < arena.x) return;
    world.bossStarted = true;
    world.audio.setTrack("boss");
    world.message("EL GUARDIÁN · FASE 1: agáchate ante su rayo y refleja sus notas con AU PIED.", 6);
  }
  for (const key of ["exposed", "revealed", "flash", "invulnerable"])
    b[key] = Math.max(0, b[key] - dt);
  if (b.phase === 2 && b.exposed === 0) b.armor = true;
  const before = b.timer;
  b.timer = Math.max(0, b.timer - dt);
  const crossed = (mark) => before > mark && b.timer <= mark;
  if (b.action === "move") {
    if (b.x <= arena.x + 2) b.dir = 1;
    else if (b.x + b.w >= arena.x + arena.w - 2) b.dir = -1;
    b.vx = b.dir * (b.phase === 1 ? 38 : b.phase === 2 ? 55 : 82);
    b.facing = center(p) > center(b) ? 1 : -1;
    b.fire -= dt;
    if (b.fire <= 0) fire(world, b);
    if (b.timer === 0) nextAction(world, b);
  } else if (b.action === "leap") {
    if (b.timer > LEAP_LAUNCH) {
      b.vx = 0;
      b.facing = b.targetX > b.x ? 1 : -1;
    } else if (crossed(LEAP_LAUNCH)) {
      // Parábola calculada con la gravedad del solver para aterrizar en el destino.
      const t = 0.95,
        g = config.physics.gravity;
      b.vx = (b.targetX - b.x) / t;
      b.vy = (b.targetY - (b.y + b.h) - 0.5 * g * t * t) / t;
      b.grounded = false;
      b.platformId = null;
      world.audio.sfx("jump");
    } else if (b.grounded || b.timer === 0) {
      b.vx = 0;
      world.shake = 0.25;
      burst(world, center(b), b.y + b.h, "#ffce69", 16);
      world.audio.sfx("boom");
      if (b.phase === 2 && b.y + b.h >= arena.y - 1)
        // Onda sísmica rasante (8 px de alto) en ambos sentidos: se salta.
        for (const dir of [-1, 1])
          world.bullets.push({
            x: center(b) + dir * 30 - 10,
            y: arena.y - 9,
            w: 20,
            h: 8,
            vx: dir * 150,
            vy: 0,
            wave: true,
            owner: "enemy",
            sourceId: b.id,
            life: 3.2,
          });
      nextAction(world, b);
    }
  } else if (b.action === "dash") {
    if (b.timer > DASH_GO) {
      b.vx = 0;
      b.facing = center(p) > center(b) ? 1 : -1;
    } else if (crossed(DASH_GO)) b.vx = b.facing * 260;
    if (b.timer === 0) nextAction(world, b);
  } else {
    b.vx = 0;
    if (b.timer === 0) nextAction(world, b);
  }
  moveBody(b, world, dt);
  if (b.action === "move" && Math.abs(b.vx) < 1) b.dir *= -1;
  // La arena limita solo al Guardián; Valentina entra y sale libremente.
  const x = clamp(b.x, arena.x, arena.x + arena.w - b.w);
  if (x !== b.x) {
    b.x = x;
    if (b.action === "dash" && b.timer < DASH_GO) b.timer = 0;
    if (b.action !== "leap") b.vx = 0;
  }
  if (overlap(p, b)) hurtPlayer(world);
}
