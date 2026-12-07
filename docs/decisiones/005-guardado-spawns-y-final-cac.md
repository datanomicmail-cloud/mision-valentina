# D-005 — Checkpoints persistentes, entradas seguras y final CAC

- **Estado:** vigente
- **Fecha:** 2026-12-07

## 1. Problema / medida real
- Deluxe perdía la partida al recargar, materializaba oleadas en y=60 y usaba fuegos DOM sin ciclo de vida único.
- Chromium confirmó restauración de los 20 checkpoints, colas/avisos en 15 puertas y limpieza real al ocultar/cerrar el final.

## 2. Decisión e invariantes
- `save.js` valida stage/checkpoint, IDs reales, arrays y carga finita sobre `mision-valentina-save-v3`; los fallos de almacenamiento se comunican sin éxito ficticio.
- Solo avanzar checkpoint/nivel o guardar/salir escribe; nunca constructor/restauración. Nueva partida y victoria borran el guardado.
- Restaurar reconstruye nivel, hidrata progreso, pone superTimer=0, despeja puertas anteriores y coloca equipo/cámara antes de capturar el snapshot. Reiniciar checkpoint reutiliza respawn sin recuperar carga.
- Cada puerta declara entradas accesibles por medio y conserva su cola pending en el snapshot. Pendientes cuentan como oleada viva.
- Entrada elegida y materialización exigen ≥180 px horizontales entre centros; aviso 0,65 s. Si Valentina invade, se elige el otro extremo y vuelve a avisar.
- La IA activa una sola vez por cámara; eel permanece en waterZone y toucan recorre un arco continuo, ambos fuera del solver terrestre. Daño/recompensas siguen en combat.
- Un planificador Audio.update usa level.track: summer F#m/97, lagoon B/81 y colombia D/180; conserva neon/stage/boss y Audio.fanfare. MP3 explícito comparte gesto, mute y pausa.
- Finale conserva un solo canvas/RAF/listener de visibilidad sobre CAC; ocultar vacía y detiene, volver reinicia reloj y closeFinale cancela/retira todo.

## 3. Qué se descartó y por qué
- Guardar desde loadStage/constructor: sobrescribe partidas antes de poder continuarlas. Guardar snapshots físicos o tiempo SÚPER permite retroceder premios/carga.
- Restituir solo posición: deja puertas cerradas detrás del checkpoint y captura un snapshot incoherente.
- Refuerzos en y=60, temporizadores globales o comprobar distancia solo al avisar: causan apariciones injustas, dobles oleadas y pérdida de colas al morir.
- Duplicar filtros de activación o físicas para agua/vuelo: produce saltos y divergencias.
- Bucles musicales por escenario, sondeos MP3 y fuegos DOM/CSS paralelos: duplican estado, peticiones y animaciones que sobreviven al replay.
