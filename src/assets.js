const spriteNames = [
  "valentina_idle",
  "valentina_run",
  "valentina_jump",
  "valentina_shoot",
  "aria_run",
  "aria_pac",
  "aria_aupied",
  "aria_busca",
  "enemy_patrol",
  "enemy_shield",
  "enemy_drone",
  "boss_guardian",
  "magic_box",
  "master_chest",
  "valentina_hang",
  "valentina_hang_shoot",
  "aria_comet",
  "enemy_mortar",
  "enemy_aquatic",
  "enemy_bomber",
  "enemy_eel",
  "enemy_toucan",
  "star_coin",
  "breakable_block",
  "valentina_crouch",
  "valentina_swim",
  "aria_swim",
  "aria_hang",
];
const images = new Map();
export async function loadAssets() {
  const missing = [];
  await Promise.all(
    [
      ...spriteNames.map((name) => [name, `assets/sprites/${name}.png`]),
      ...[
        "tarde",
        "albufera",
        "colombia",
        "neon",
        "escenario",
        "cac_valencia",
      ].map((name) => [name, `assets/bg/bg_${name}.jpg`]),
    ].map(
      ([name, url]) =>
        new Promise((resolve) => {
          const base = new URL(`../${url}`, import.meta.url).href;
          let retried = false;
          const img = new Image();
          img.onload = () => {
            images.set(name, img);
            resolve();
          };
          img.onerror = () => {
            if (!retried) {
              retried = true;
              img.src = `${base}?r=${Date.now()}`;
              return;
            }
            missing.push(url);
            console.warn(`Asset no disponible; se usa dibujo seguro: ${url}`);
            resolve();
          };
          img.src = base;
        }),
    ),
  );
  return missing;
}
export function getImage(name) {
  return images.get(name);
}
// Los sprites miran a la derecha y se anclan por el centro inferior.
export function drawSprite(
  ctx,
  name,
  x,
  bottom,
  height,
  facing = 1,
  squash = 1,
) {
  const img = images.get(name);
  ctx.save();
  ctx.translate(x, bottom);
  ctx.scale(facing / squash, squash);
  if (img)
    ctx.drawImage(
      img,
      (-height * img.width) / img.height / 2,
      -height,
      (height * img.width) / img.height,
      height,
    );
  else {
    ctx.fillStyle = name.startsWith("aria") ? "#b88455" : "#f5bc69";
    ctx.fillRect(-height / 4, -height, height / 2, height);
    ctx.fillStyle = "#141322";
    ctx.fillRect(1, -height + 5, 3, 3);
  }
  ctx.restore();
}
