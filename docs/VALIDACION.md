# Validación real — v4-jugabilidad-pro · 2026-12-07

## Arranque y evidencia
- Stack estático completo: `python -m http.server 4190 --bind 127.0.0.1` → `http://127.0.0.1:4190`. Sin BD, backend, instalación ni build.
- `node --check` en todos los módulos (incluido `src/levels/*.js`) sin errores.
- Chromium real (canal Chrome) vía Playwright/CDP: escritorio 1280×720 y móvil táctil 844×390 DPR 2. Se usa el único `game` de `src/main.js` con pasos reales de 1/60 s acelerados.
- Evidencia fuera de Git en `%TEMP%/mision-v4-jugabilidad/`: `validate.mjs` (geometría), `bot.js` + `run_routes.py` (recorridos), `mechanics.py` → `mechanics.json`, `persist.py` y capturas `shots/{desktop,mobile}-*`.
- Cero excepciones JS, cero `console.error` y cero HTTP ≥400 (incluidos los 6 MP3 y los 3 sprites nuevos) en todos los scripts.

## Geometría de los mundos (`validate.mjs`)
- Anchos 6100/6200/6200/6200/6300 px; 7 checkpoints por mundo (35), 33/34/33/33/31 enemigos (164), 6 cajas con 2 ocultas (30) y 536 estrellas con ID estable.
- Hueco mínimo enemigo–checkpoint 173/173/183/183/169 px (≥165). Checkpoints y caminantes apoyados en superficie; anguilas dentro de su lámina; ningún enemigo dentro de sólidos ni de la Gran Arena (5500–6180).
- Única excepción conocida: el mortero heredado de Neón x=1310 nace sobre un ascensor (apuntado en DEUDA).

## Recorridos (bot con → + DISPARAR, saltos por visión local, invulnerable para aislar transitabilidad)
- Ambos tamaños: niveles 1–4 hasta STAGE_CLEAR (x≈6012/6111/6112/6111) y nivel 5 hasta la arena (x≈5380); todos los checkpoints por posición, 0 caídas.
- Ejercita cables de Verano (≈270 pasos colgada), lianas encadenadas de Colombia, la torre de Neón (ascensores/rótulos hasta y=70) y cables de bajada.

## Mecánicas (`mechanics.py`, ambos tamaños)
- Teclado ↓ y S activan/sueltan `down`. Joystick táctil por CDP: derecha sola; diagonal suave sin agacharse; abajo claro → `right+down`; abajo-derecha conserva ambas; histéresis suelta `down` al volver; knob topado a 30/11 px; soltar deja el Map vacío (`mobile-joystick-down.png`).
- Agacharse: ante el guardia láser real de Verano (x=1650) de pie pierde corazones; agachada conserva 4/4 con h=18 y mismos pies; al soltar vuelve a h=34. Bajo un techo sólido no se levanta; fuera sí. Disparo agachada nace 9 px más bajo (`*-crouch-shoot.png`).
- Barras: se engancha saltando; ↓ suelta en seco (vy 47, bloqueo 0,35 s) y con ↓ mantenido no se reengancha; SALTAR suelta con vy −231 y vx 100 (0,35 s); rebasar el extremo deja caer (0,30 s) (`*-hang.png`).
- Laguna profunda: flota en la superficie (±1 px), bucea hasta el fondo (108 px), recoge la caja sumergida `stage-2-box-4` y estrellas del fondo; brazada −165 con burbujas y vuelve a flotar. Aria nada con `aria_swim`; salir al muelle desde el agua funciona (`*-dive.png`).
- SÚPER: estrella 1,5 → baja 5,5 → caja 11,5; HUD «★ SÚPER 11%».
- Guardián desde el último checkpoint, 0 % SÚPER y 0 cajas, daño normal: fases 1→2→3, acciones move/leap/dash, x 5504–6066 dentro de la arena; vencido en ~1740 pasos (≈29 s) con 2 corazones y 0 reintentos; piloto agachado ante 34 rayos (`*-boss-end.png`).
- Victoria → Caja Maestra → FINALE: guardado v4 borrado, música de escenario detenida, `senor-herrero.mp3` sonando sola (sin iframe), botón «PAUSAR…» pausa y vuelve a reanudar; enlace a YouTube presente.

## Audio y guardado (`persist.py`)
- START reproduce `los-perros-inst.mp3` (volumen 0,6); pausa la detiene y reanudar la recupera; mute la pausa. Nivel 5 → arena: la misma grabación `olivos-inst.mp3` continúa (mismo elemento) al pasar a la pista `boss`.
- Continuar/guardar/respawn en los 35 checkpoints: stage/checkpoint/carga 17,5 conservados, posición correcta y ningún enemigo a <160 px. Solo existe la clave `mision-valentina-save-v4`; un checkpoint 7 inexistente se rechaza.

## Recorrido del revisor y límites
1. Arranca en 4190; START. Mantén ↓ (o joystick abajo) frente al primer guardia (x≈1650): el láser pasa por encima.
2. En los cables de Verano prueba ↓ (caída en seco) y SALTAR (impulso). En La Albufera bucea con ↓ bajo los puentes hasta la caja sumergida.
3. Atraviesa Colombia (lianas, doble cámara, puente frágil) y Neón (torre); en el nivel 5 vence al Guardián sin SÚPER y abre la Caja Maestra: la canción suena sola.
- No se afirma una partida humana continua ni equilibrio medido: recorridos acelerados e invulnerables; la batalla sí conserva daño normal. Móvil emulado en Chromium; Safari/iOS y dispositivos físicos fuera de esta sesión. Sin push, PR ni despliegue desde este worktree.
