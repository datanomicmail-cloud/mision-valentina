# D-007 — Mundos ×2, agacharse/joystick 2D, nado real, soltar barras, jefe móvil y SÚPER merecido

- **Estado:** vigente (agua, cuatro caras y origen del plasma actualizados por D-008)
- **Fecha:** 2026-12-07

## 1. Problema / medida real
- Playtest móvil/escritorio: recorridos de 3200 px cortos, sin forma de esquivar disparos altos, nado-resorte poco natural, barras que retenían al llegar al extremo, Guardián estático y SÚPER lleno demasiado pronto (+5/+12).

## 2. Decisión e invariantes
- Niveles en `src/levels/{verano,albufera,colombia,neon,escenario}.js`, reexportados por `levels.js` (`levels`, `createLevel`, `totalBoxes`). 6100–6300 px, 7 checkpoints, 31–34 enemigos (164), 6 cajas (30) y 536 estrellas; ≥165 px libres por checkpoint. Cada nivel declara `exitX`; el final declara `arena {x,y,w}` y `masterChest`.
- Todo dentro de y=0..270, sin cámara vertical: D-008 nivela la laguna a y=160 con fosa de 98 px, sin diques.
- Entrada: `pointers: Map<pointerId, Set<acción>>`; el mismo `.move-pad` (70 px) da izquierda/derecha + `down` por sector angular (dy > 38 % semialto y > 0,78·|dx|) con histéresis; teclado ↓/S. Sin botones nuevos.
- Precedencia única colgada > nado > suelo/aire. `setCrouch` es el único helper: h 34↔18 conservando pies, no se levanta con techo sólido y `aimY = y + 0,41·h` da el blanco enemigo; D-008 centraliza plasma/destello en `muzzlePos`.
- `p.dive` (ABAJO) lo lee el solver: bucear en el agua y no engancharse a barras. Única física acuática en `moveBody` (arrastre, flotación leve, vaivén); `entities` solo aplica la brazada (−300 en superficie, −170 en profundidad).
- Barra: ↓ suelta en seco (vy 35, bloqueo 0,35 s), SALTAR impulsa (−0,92·salto, bloqueo 0,35 s) y rebasar un extremo deja caer (0,30 s). Sustituye el reenganche 0,25 s y el «sin botón ABAJO» de D-004.
- Guardia blindado dispara un láser horizontal entre pies−31 y pies−25: se esquiva agachada o se refleja con AU PIED.
- Guardián: estado plano clonable, `action ∈ {move, leap, dash, stunned}` + `timer` (windup = primer tramo). `moveBody` + recorte a la arena (no es muro para Valentina). 30 HP por tercios: rayo alto + notas; saltos con onda sísmica de 8 px + embestida (PAC rompe coraza y, embistiendo, aturde); notas en arco y saltos a palcos con núcleo revelado 7 s por BUSCA. Vencible sin SÚPER ni cajas.
- `gainSuper(world, amount)` en combat.js con `config.superGain = {star:1.5, enemy:4, box:6}`; precisión decimal interna y un único `Math.floor` en el HUD. Sustituye «estrella +5, baja +12» de D-004.
- Guardado en la constante única `mision-valentina-save-v4`, sin migración (sustituye la clave de D-005/D-006).
- Banda sonora MP3 por `config.stageAudioUrls`; misma URL (escenario→jefe) continúa sin reiniciar. El final reproduce `finale.localAudioUrl` sin fanfarria ni YouTube; el botón alterna pausa y YouTube solo es respaldo.

## 3. Qué se descartó y por qué
- Cámara vertical o niveles altos: rompe la altura lógica 270 y el dock móvil.
- Física acuática en entities o un solver para el jefe: diverge del solver compartido.
- Flechas/botón ABAJO táctil o umbral solo vertical: más controles y agachadas accidentales al deslizar.
- Jefe con máquina de estados anidada u objetos/Sets en su estado: no clonable por `structuredClone` en el checkpoint.
- Hardcodes 3030/2780/y=242/3130 o `exitX = width − 90`: se sustituyen por datos del nivel.
- PAC aturdiendo siempre en fase 2: dejaba al Guardián inmóvil casi toda la fase.
