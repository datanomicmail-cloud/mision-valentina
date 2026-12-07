# Validación real — fix-movil-y-flujo · 2026-12-07

## Arranque y evidencia
- Stack estático completo: `python -m http.server 4183 --bind 127.0.0.1` → `http://127.0.0.1:4183`.
- Sin BD, backend, instalación ni build. `node --check` en todos los módulos y `git diff --check` sin errores.
- Chromium real (canal Chrome), escritorio 1280×720 y móvil táctil 844×390 DPR 2, mediante Playwright/CDP.
- Evidencia fuera de Git: `%TEMP%/mision-fix-movil/`: `dock-joystick.json` (corrección 1, servida en 4184), `report.json`, `persistence-boss.json`, `edges.json`, `reload.json`, `autoaim.json`, `autoaim-block.json` y capturas `desktop-*` / `mobile-*`.
- Se usa el único `game` de `src/main.js`, con pasos reales de 1/60 s acelerados en DevTools. No se añade suite, mocks ni motor alternativo.
- Cero excepciones JS y cero HTTP ≥400 en el origen local durante los recorridos. El rechazo nativo de fullscreen dentro de un iframe es esperado.

## Pantalla y controles
- START entra en fullscreen real (`document.fullscreenElement`); salir y pulsar ⛶ vuelve a entrar, en ambos tamaños.
- Dock: en partida, 844×390 → canvas 844×318 y `#controls` 844×72 en y=318..390; 667×375 → 667×303 + 72; 1280×720 → 1280×638 + 82. `controls.top ≥ canvas.bottom − 1` siempre: ningún botón tapa pies, agua ni cuevas.
- Buffer = alto CSS real × 3 (810 px de alto, ancho según aspecto; error <0,01). TITLE y FINALE ocultan el dock y el canvas recupera el 100 % del alto; la pausa no cambia el tamaño.
- Culling: Nivel 1 con `camera=160` en 844×390 (ancho lógico ≈717) dibuja la terraza x=700 y la patrulla x≈729 de la franja derecha; el mismo escenario en 1af743c omitía la terraza (`mobile-cull-before.png`). Capturas `mobile-cull-fixed.png` y `desktop-cull-fixed.png`.
- En un iframe de origen distinto sin permiso fullscreen, START deja el motor en PLAYING sin excepción; el helper tolera el rechazo de las APIs nativas.
- Joystick sin flechas ◀ ▶ (`mobile-joystick-left.png`): CDP desliza un dedo de +30 a −50 px en pasos de 5 mientras otro mantiene DISPARAR. El knob avanza monótono (+30 → −50 px), ±5 px es zona muerta (ni izquierda ni derecha), fuera del pad queda topado y al soltar vuelve a 0 conservando DISPARAR.
- CDP envía contactos táctiles reales: derecha → izquierda → derecha con el mismo dedo sin levantarlo. La dirección anterior desaparece al cruzar el centro.
- Deslizar fuera del pad y soltar, touchCancel y pérdida real de captura dejan Map vacío. También se ejercitan eventos up/cancel dirigidos solo a window para verificar la liberación global.
- Dos dedos reales: deslizar mientras DISPARAR sigue pulsado; soltar el pad conserva DISPARAR y soltar el segundo contacto limpia todo.
- Taps táctiles reales en PAC, AU PIED y BUSCA activan sus cooldowns; el indicador del pad cambia de lado. Flechas y A/D comprobadas con teclado real en escritorio.
- En móvil, joystick 156×62 (knob 46 px); órdenes 90–104×58, acciones 90×62, en una fila dentro del dock (`mobile-dock-clean.png`). Las cuatro pistas de teclado quedan ocultas.
- Reorientación 844×390 → 667×375 → 390×844 → 844×390: todos los controles dentro de pantalla y bajo el canvas; en vertical el canvas 16:9 queda a 15dvh con el dock en dos filas debajo.
- Chrome sin defaults de Playwright, pestaña realmente oculta: document.hidden=true, pausa y ambos Maps vacíos; volver mantiene la pausa hasta CONTINUAR.

## Autoapuntado asistido
- DISPARAR por tecla real en escritorio y contacto táctil real en móvil derriba dron, bombardero y tucán desde suelo, sin saltar, sin alterar HP ni IA; encuentros precolocados aislados en DevTools. Las bajas premian sus IDs reales.
- Capturas `desktop-aim-*` y `mobile-aim-*`: plasma y núcleo orientados hacia arriba según vx/vy; el disparo base conserva exactamente 340 px/s.
- Escenarios del motor real: objetivo detrás, muerto, a 281 px o fuera de −72°/+25° conserva tiro horizontal; ante dos blancos válidos se elige el más cercano y facing izquierdo apunta hacia arriba/izquierda.
- Bloque real `piedra-cocora`: autoapuntado desde x=690 rompe sus 2 HP; una vez roto deja de seleccionarse y el siguiente disparo vuelve a vy=0.
- Triple y SÚPER: tres rayos con el central hacia el blanco y ±0,18 rad de apertura; todos a 340 y 410 px/s respectivamente. El blanco se elige al disparar y los rayos siguen rectos, sin seguimiento.

## Recorridos, checkpoints y jefe
- 83 enemigos precolocados: 16/18/17/16/16 por nivel, con nueve arquetipos en total y hábitat acuático de anguilas conservado.
- Distancia horizontal mínima libre entre cuerpos de enemigos y checkpoints: 183/173/173/175/169 px por nivel, siempre ≥165 px.
- Recorridos completos desde el inicio hasta STAGE_CLEAR en niveles 1–4, y desde el inicio del nivel 5 hasta x≈2802 junto al Guardián, en ambos tamaños.
- Estos recorridos acelerados mantienen IA, disparos, órdenes y solver reales; se fija invulnerabilidad durante el avance para aislar transitabilidad, sin teletransportes ni eliminación de enemigos. Cero reintentos, cuatro salidas y todos los checkpoints alcanzados por posición.
- Continuar, guardar/cargar y respawn en los 20 checkpoints: stage/checkpoint/carga 17% conservados y posición correcta; enemigo más cercano ≥193 px entre centros.
- Pausa → guardar/salir → recarga → CONTINUAR conserva nivel 2/CP3, posición x=2000, caja, estrella, baja y carga 17%; constructor/recarga no cambian el JSON ni savedAt.
- Batalla separada desde el último checkpoint con equipo situado en x=2900: daño e invulnerabilidad normales, sin cajas ni SÚPER. AU PIED refleja, PAC abre coraza y BUSCA revela; fases 1→2→3, 18→0 HP en 586 pasos, dos corazones y cero reintentos, en ambos tamaños.
- Tras vencer, movimiento real hacia la Caja Maestra activa FINALE y borra localStorage; capturas de la victoria y final en ambos tamaños.
- Sin barreras verticales, marcadores de entrada, colas ni condiciones de oleadas en simulación, snapshot o renderer. Los bloques rompibles de secretos y el Guardián mantienen sus reglas.
- La clave de guardado no cambia. Un guardado que contenga IDs de encuentros retirados es inválido según la validación de IDs existentes; no hay migración de esos registros antiguos.

## Recorrido del revisor y límites
1. Arranca en 4183; pulsa START, prueba ⛶ y desliza el pad sin levantar el dedo mientras disparas con otro contacto.
2. Suelta fuera del pad, cancela un gesto y cambia de pestaña; ninguna dirección debe quedar pulsada y volver requiere CONTINUAR.
3. Avanza por el nivel 1 hasta SIGUIENTE MISIÓN; las banderas guardan por posición y se puede dejar enemigos atrás.
4. Comprueba los demás recorridos y las tres órdenes contra el Guardián; la Caja Maestra exige vencerlo.
- No se afirma una partida humana continua ni equilibrio de dificultad medido: los recorridos están acelerados y separan transitabilidad de daño; la batalla sí conserva daño normal.
- Móvil emulado en Chromium; dispositivos físicos y Safari/iOS quedan fuera de esta sesión. El fallback real se comprueba por permisos del navegador, no sustituyendo APIs.
- Audio y pirotecnia conservan sus módulos; su evidencia detallada anterior está en Git. No se realizan push, PR ni despliegue desde este worktree.
