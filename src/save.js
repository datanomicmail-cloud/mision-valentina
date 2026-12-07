import { createLevel, levels } from "./levels.js";

const key = "mision-valentina-save-v3";
const boxIds = new Set(
  levels.flatMap((level) => level.boxes.map((box) => box.id)),
);
const starIds = new Set(
  levels.flatMap((_, stage) => createLevel(stage).stars.map((star) => star.id)),
);
const enemyIds = new Set(
  levels.flatMap((level, stage) => [
    ...level.enemies.map((_, i) => `stage-${stage}-enemy-${i}`),
    ...level.gates.flatMap((gate) =>
      Array.from({ length: gate.waves }, (_, wave) =>
        Array.from(
          { length: 3 },
          (_, i) => `${gate.id}-wave-${wave + 1}-enemy-${i}`,
        ),
      ).flat(),
    ),
  ]),
);

export function loadSave() {
  try {
    const save = JSON.parse(localStorage.getItem(key));
    if (
      !save ||
      !Number.isInteger(save.stage) ||
      !levels[save.stage] ||
      !Number.isInteger(save.checkpoint) ||
      !levels[save.stage].checkpoints[save.checkpoint] ||
      !Number.isFinite(save.superMeter) ||
      save.superMeter < 0 ||
      save.superMeter > 100 ||
      !Number.isFinite(save.savedAt) ||
      save.savedAt <= 0
    )
      return null;
    for (const [field, ids] of [
      ["collectedBoxes", boxIds],
      ["collectedStars", starIds],
      ["rewardedEnemies", enemyIds],
    ]) {
      const values = save[field];
      if (
        !Array.isArray(values) ||
        values.length > ids.size ||
        values.some((id) => typeof id !== "string" || !ids.has(id)) ||
        new Set(values).size !== values.length
      )
        return null;
    }
    return save;
  } catch (error) {
    console.warn("No se pudo leer la partida guardada.", error);
    return null;
  }
}

export function writeSave(game) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        stage: game.world.level.stage,
        checkpoint: game.world.checkpoint,
        collectedBoxes: [...game.progress.collected],
        collectedStars: [...game.progress.collectedStars],
        rewardedEnemies: [...game.progress.rewardedEnemies],
        superMeter: game.progress.superMeter,
        savedAt: Date.now(),
      }),
    );
    return true;
  } catch (error) {
    console.warn("No se pudo guardar la partida.", error);
    return false;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.warn("No se pudo borrar la partida guardada.", error);
    return false;
  }
}
