# D-005 — Checkpoints persistentes, enemigos regionales y final CAC

- **Estado:** vigente
- **Fecha:** 2026-12-07

## 1. Problema / medida real
- Deluxe perdía la partida al recargar, usaba fuegos DOM sin ciclo de vida único.
- Chromium confirmó restauración de los 20 checkpoints y limpieza real al ocultar/cerrar el final; D-006 sustituye los encuentros bloqueantes.

## 2. Decisión e invariantes
- `save.js` valida stage/checkpoint, IDs reales, arrays y carga finita sobre `mision-valentina-save-v3`; los fallos de almacenamiento se comunican sin éxito ficticio.
- Solo avanzar checkpoint/nivel o guardar/salir escribe; nunca constructor/restauración. Nueva partida y victoria borran el guardado.
- Restaurar reconstruye nivel, hidrata progreso, pone superTimer=0 y coloca equipo/cámara antes de capturar el snapshot. Reiniciar checkpoint reutiliza respawn sin recuperar carga.
- Continuar y reaparecer dan invulnerabilidad (1,6 s / 2 s) y retiran enemigos a menos de 160 px del punto; el aviso dice «Checkpoint guardado».
- La IA activa una sola vez por cámara; eel permanece en waterZone y usa el solver contra el lecho (D-008); toucan recorre un arco continuo fuera del solver terrestre. Daño/recompensas siguen en combat.
- Un planificador Audio.update usa level.track: summer F#m/97, lagoon B/81 y colombia D/180; conserva neon/stage/boss y Audio.fanfare. MP3 explícito comparte gesto, mute y pausa.
- `fireworks.js` es el único canvas/RAF/listener de visibilidad sobre CAC: mezcla aditiva, salvas y reflejos proyectados sobre la línea de agua real; ocultar vacía y detiene, volver relanza la salva y closeFinale cancela/retira todo.

## 3. Qué se descartó y por qué
- Guardar desde loadStage/constructor: sobrescribe partidas antes de poder continuarlas. Guardar snapshots físicos o tiempo SÚPER permite retroceder premios/carga.
- Un gradiente/stroke por chispa: hundía el frame a 13–20 fps; los filamentos se dibujan agrupados por color y opacidad.
- Duplicar filtros de activación o físicas para agua/vuelo: produce saltos y divergencias.
- Bucles musicales por escenario, sondeos MP3 y fuegos DOM/CSS paralelos: duplican estado, peticiones y animaciones que sobreviven al replay.
