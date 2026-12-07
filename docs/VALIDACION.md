# Validación real — mision-valentina

## fix-super-jefe · 2026-12-07
- Stack estático completo: `python -m http.server 4196 --bind 127.0.0.1`; Chrome instalado vía Playwright (`channel=chrome`), escritorio 1280×720 y móvil táctil emulado 844×390 DPR 2; sin BD/backend/build.
- Ocho casos por tamaño con disparos y `Game.update` reales: escudo/coraza/núcleo oculto conservan HP y carga 0; fase 2 expuesta suma 4×8 % y fase 3 revelada 3×8 %; Leyenda en fases 2/3 daña sin cargar; desde 96 % llega a 100 % y no lo supera. HUD confirma 100.
- Combate completo por tamaño, desde checkpoint 6 y carga 0, sin activar SÚPER: Guardián vencido en 1938 pasos, tres fases, cero reintentos; cinco reflejos dan 5×16 % y los siguientes golpes +8/+8/+4 % hasta 100 %, conservado hasta la victoria.
- Cero excepciones JS, console.error/warnings o HTTP ≥400; `node --check` de todos los módulos y `git diff --check` correctos. Evidencia fuera de Git: `%TEMP%/mision-fix-super-jefe/` (`review.py`, `review.json` y capturas escritorio/móvil de barra 100 % y victoria).
- Límites: casos con posiciones/fases iniciales preparadas e invulnerabilidad para aislar impactos, combate mediante piloto y simulación acelerada; móvil emulado, sin afirmar partida humana continua ni dispositivo físico.

## fix-aria-y-enemigos · efectos secundarios de canHang · 2026-12-07
- Stack estático completo: `python -m http.server 4195 --bind 127.0.0.1`; Chrome instalado vía Playwright (`channel=chrome`), escritorio 1280×720 y móvil táctil emulado 844×390 DPR 2, sin BD/backend/build.
- Contactos con las 22 superficies bounce/crumble reales de los cinco mundos: 120 pasos por entidad/superficie/tamaño con `moveBody`/`updatePlatforms`. Aria permanece apoyada sin impulso, compresión ni colapso; Valentina conserva los siete resortes y los quince colapsos. Cero penetraciones de Aria.
- Motor completo `Game.update`: Aria 240 pasos sobre `toldo` con Valentina debajo y otros 240 sobre `tablon-oeste-0` con Valentina en `calle-real`; cero rebotes/compresión, tablones activados o penetraciones. Sin reapariciones.
- Aproximación de Aria a las 15 barras sin Valentina colgada: cero agarres/saltos accidentales. Comprobaciones adicionales del solver: rechaza otra barra y respeta bloqueo/ABAJO; acepta la barra de Valentina. Sin destino seguro Aria espera; ABAJO cae sin impulso. Al soltar hacia suelo, dos saltos planificados aterrizan en `balcon-azul`/`plaza-colonial`, sin penetraciones ni reapariciones.
- Lianas 1→5 y 5→1 con `Game.update` en ambos tamaños: Aria visita las cinco colgada con la boca, 412/427 pasos, cero penetraciones/reapariciones; AU PIED conserva agarre y facing. Retirar la anticipación aumenta la separación temporal (máximo 166,11 px en sentido inverso). PAC mantiene prioridad delante/descarte fuera de cámara y duración de 69 pasos sin blanco.
- Cero excepciones JS, console.error/warnings o HTTP ≥400; `node --check` de todos los módulos y `git diff --check`. Capturas inspeccionadas de Aria sobre toldo y colgada por la boca. Evidencia fuera de Git: `%TEMP%/mision-aria-review-fix/` (`review.py`, `focus.js`, `review.json`, `extra.py/json`, capturas y logs).
- Límites: posiciones iniciales preparadas e invulnerabilidad para aislar contactos; simulación acelerada y móvil emulado, sin afirmar partida humana continua ni dispositivo físico. Se mantiene la deuda previamente registrada, fuera del alcance de esta revisión.

## fix-aria-y-enemigos · 2026-12-07
- Stack estático completo sin BD/backend: `python -m http.server 4194 --bind 127.0.0.1`. Chrome instalado (`channel='chrome'`, Playwright), escritorio 1280×720 y móvil táctil emulado 844×390 DPR 2, motor real `Game.update` a 1/60 s.
- AU PIED: persecución a ambos lados hasta 320 px/s, cancelación del salto anterior, facing de Valentina y acompañamiento del salto; error horizontal final respecto al talón ≤1,67 px, cero penetraciones. Teclado real y dos dedos (joystick + AU PIED/SALTAR) a velocidad normal confirman el flujo.
- PAC: timer inicial 1,15 s (69 pasos sin blanco); bomber/drone/toucan, shield, patrulla sobre macetas y trampilla alcanzados en 5–32 pasos; escudo 5→2 HP una sola vez y bloque roto. Máximo horizontal observado 460 px/s, margen 14 y salida tras el tramo corto del mordisco (el hitstop pausa simulación). Prioridad al enemigo delante y descarte del blanco fuera de cámara comprobados.
- Agarre físico desde apoyos de Verano, Colombia, Neón y Escenario (incluida barra a y=70 desde suelo y=242); acompaña colgada, salta al soltar y cae con ABAJO. Cinco lianas consecutivas en ambos sentidos, 387–401 pasos, separación máxima 28,96 px, cero reapariciones/penetraciones. AU PIED conserva el agarre y facing.
- Recolocados Verano shield #17 (2960,167) y patrol #30 (5700,151), Neón mortar #6 (1450,167) y shield #20 (3920,213). Auditoría de los 164 spawns en cinco mundos: sin intersección inicial ni terrestre sin apoyo fijo; sin dos barreras a ≤100 px de ambos lados del cuerpo. Cuatro segundos de IA por enemigo, activado individualmente, sin penetraciones terrestres.
- Hallazgo fuera de las recolocaciones: hopper de Colombia #12 puede saltar fuera de su repisa al perseguir hacia un borde; cae, no nace flotando ni encerrado. Registrado en DEUDA; no se modifica la IA general de enemigos en este fix.
- Regresión: 70 casos reales de la entrega anterior (12 salidas agachada, 18 ataques PAC/Frenzy/Cometa contra voladores y 40 cruces de nenúfares), todos completados, aterrizajes de ataque y cero penetraciones. Sprite `aria_hang` cargado sin errores y capturas revisadas.
- Cero excepciones JS, console.error/warnings o HTTP ≥400 en las pasadas de ambos tamaños; `node --check` en todos los módulos y `git diff --check`. Evidencia fuera de Git en `%TEMP%/mision-aria-enemigos/`: `review.py`, `cases.js`, `more.js`, `review.json`, `input.py/json`, `regression.py/json`, capturas y logs del servidor.
- Límites: posiciones iniciales preparadas e invulnerabilidad para aislar los defectos; simulación acelerada salvo comprobación de entrada, móvil emulado, sin afirmar partida humana continua ni dispositivo físico.

## Corrección de los tres puntos del revisor
- Arranque de esta revisión: `python -m http.server 4193 --bind 127.0.0.1`; Chrome real (`channel=chrome`, Playwright), escritorio 1280×720 y móvil táctil emulado 844×390 DPR 2, motor completo `Game.update` a 1/60 s.
- Por tamaño: seis salidas agachada (izquierda/derecha bajo `macetas`, `flightcase`, `balcon-azul`); conserva h=18 al soltar ABAJO bajo el techo, avanza y recupera h=34 al salir. Cero solapamientos.
- Teclado real y joystick por eventos táctiles de Chrome, a velocidad normal: x=270→≈311 con h=18 bajo macetas; al soltar ABAJO y seguir avanzando se levanta en x=341,5, con h=34.
- Por tamaño: nueve ataques PAC/Frenzy/Cometa × bomber/drone/toucan de los niveles reales. Bajas por Aria entre 10–30 pasos, parábola sin impulso vertical continuo, aterrizaje posterior, cero reapariciones y cero solapamientos con plataformas activas; Valentina apunta en sentido contrario para aislar el ataque.
- Por tamaño: 20 cruces de los cinco nenúfares (incluido el secreto revelado), ambas direcciones y empezando a 22 px o pegada al lateral. Con margen salta si hay arco; pegada bucea; cruza en 30–75 pasos sin penetraciones y vuelve a superficie.
- Total: 70 casos con la aplicación real, más las dos comprobaciones de entrada; cero excepciones JS, console.error o HTTP ≥400. Sin mocks ni suites añadidas al repositorio; escenarios posicionados al inicio e invulnerabilidad para aislar los defectos, móvil emulado, sin afirmar partida humana continua ni dispositivo físico.
- Evidencia fuera de Git en `%TEMP%/mision-tres-correcciones/`: `review.py`, `cases.js`, `review.json`, `input.py`, `input.json` y capturas `desktop/mobile-{crouch,air,lily}.png`; comprobaciones estáticas `node --check` y `git diff --check`.

## Arranque y evidencia
- Stack estático completo, sin BD ni backend: `python -m http.server 4192 --bind 127.0.0.1` → `http://127.0.0.1:4192`.
- `node --check` en todos los módulos ES, `git diff --check` y decodificación completa FFmpeg de los seis MP3 sin errores.
- Chrome real (`channel=chrome`, Playwright), escritorio 1280×720 y móvil táctil emulado 844×390 DPR 2. Simulación real de `src/main.js`/`Game.update` a 1/60 s, acelerada; no se incorporan suites de tests ni mocks.
- Evidencia reproducible fuera de Git en `%TEMP%/mision-fisica/`: `review.py`, `review.json`, `bot-observe.js`, `probe.py`, `probes.js`, `probes.json`, `boss.py`, `boss.json` y capturas `shots/`.
- Cero excepciones JS, `console.error` y HTTP ≥400 en las tres comprobaciones de ambos tamaños.

## Recorridos, checkpoints y cuevas
- Ambos tamaños: Verano x≈6012, Albufera/Colombia/Neón x≈6112 → STAGE_CLEAR; Escenario x≈5382 → checkpoint previo a la arena. Los siete checkpoints de cada mundo avanzan por posición; cero muertes del piloto y cero caídas de Aria en estos recorridos.
- El piloto mantiene dirección/disparo, decide saltos por geometría local, espera el encuentro de plataformas rápidas y sube por los apoyos reales de la torre de Neón. Usa invulnerabilidad para aislar transitabilidad; no altera posiciones durante el recorrido.
- Cero fotogramas de solapamiento con plataformas activas tanto de Valentina como de Aria durante los cinco recorridos.
- Continuar/guardar/reaparecer: los 35 checkpoints conservan su índice, posición y carga 17,5; ningún spawn dentro de una plataforma activa.
- Entrada por bloque roto, paseo bajo el techo y salida por resorte comprobados en sótano de Verano, Cocora, doble cámara colombiana y cámara del backstage; cero reintentos y regreso al exterior en ambos tamaños.
- Los cuatro pozos quedan abiertos sobre sus resortes; camino de Palmas prolongado para recibir el salto, foco del backstage apartado y ascensor de su entrada eliminado. Ascensores A/D de Neón mantienen espacio inferior para estar de pie.
- Se conservan 30 cajas y 536 estrellas con sus IDs; seis cajas de Albufera siguen siendo `stage-2-box-1..6`.

## Colisiones universales y transporte
- 584 aproximaciones a caras libres de plataformas reales por tamaño, con el solver del juego y las superficies activas de los cinco mundos: cero penetraciones finales. Se incluyen laterales, suelo y techo; se omiten aproximaciones que ya empiezan dentro de otra superficie.
- Las 18 plataformas móviles/barcas se ejercitan 240 pasos cada una: cero penetraciones. El transporte conserva dx/dy mientras hay apoyo libre; los contactos con superficies vecinas permiten desembarcar o desplazan hacia espacio libre.
- Bajo el banco real de Verano, Valentina conserva h=18 al soltar ABAJO y vuelve a h=34 al salir; ya no depende de un flag solid.
- Plasma real contra `macetas` (antes atravesable): nace un proyectil y desaparece al tocar su lateral.
- Desplazamiento colgada contra el rótulo real de Neón: x se detiene en 698 (=715−17), continúa en la barra y no penetra el rótulo.

## Aria y Albufera
- Una zona de agua `{x:280,y:160,w:5620,h:100}`, orillas a 152, fondo somero a 216 y fosa a 258, con escalones continuos. Muelles, barcas, nenúfares, siete checkpoints y seis cajas recolocados.
- Nado en hueco real entre plataformas: Valentina y Aria flotan, Aria mantiene cabeza/orejas fuera del agua con cabeceo, espuma de patas y estela (`*-swim.png`). Buceo de Valentina hasta y=224 (pies a 258), Aria acompaña hasta y≈206 y ambas resurgen.
- Once anguilas activas durante 900 pasos: cero solapamientos con el lecho/rocas/muelles.
- Valentina suspendida sobre el hueco de Verano: Aria espera apoyada en el borde (x≈2585, y=184) durante 360 pasos, sin caer ni aparecer junto a ella.
- Recuperación iniciada completamente fuera de cámara: entrada por el borde con vy negativa, ápice, descenso y aterrizaje sobre tejado en y=174; nueve muestras de trayectoria en `review.json`.
- AU PIED frente al muro de Neón: máximo desplazamiento lateral de Aria 2,75 px/paso, cero penetraciones; la orden no sobrescribe su posición sobre Valentina.
- Reflejos/ondas recortados al rectángulo de agua con clip; plataformas sumergidas dibujadas sobre el relleno, barcas sin pilotes.

## Disparo colgada y final
- Sprite suministrado 427×618 RGBA copiado byte a byte; altura lógica 38. Capturas `*-hang-shoot-1.png` y `*-hang-shoot--1.png` muestran una mano en la barra y la otra apuntando.
- Pose mantenida 0,35 s. Cañón/destello en centro+12*facing, y+7; bala observada un paso después a x=cañón+340*facing/60 e idéntica y=151 en ambas orientaciones.
- Guardián con daño normal, cero cajas y cero SÚPER: fases 1→2→3, move/leap/dash, vencido en 1968 pasos (~32,8 s), tres corazones y cero reintentos, en ambos tamaños. Su x queda entre 5505 y 6060, dentro de la arena.
- Salida de arena → Caja Maestra → FINALE: guardado borrado, música de escenario retirada y Señor Herrero sonando sola; botón pausa/reanuda, sin iframe ni pista duplicada (`*-boss-end.png`, `*-finale.png`).

## Audio
- Los seis archivos coinciden byte a byte con `scratch/audio-out-192k/`: FFprobe confirma 192000 bit/s, estéreo 44100 Hz; decodificación completa sin errores. Señor Herrero dura 65,697 s y no presenta silencio ≥0,1 s a −45 dB en sus primeros ocho segundos.
- Los cinco instrumentales y Señor Herrero cargan, avanzan y reinician su bucle en Chrome; preload auto en las pistas del juego. Pausa/reanudación OK y escenario→jefe conserva el mismo elemento.
- Disparo/PAC/chapoteo mezclados durante reproducción real: bus lowpass 2800 Hz y compresor ratio 3 activos. Ganancia del tono arranca en 0,0001, sube en 5 ms y decae antes de parar.
- Cero eventos waiting durante los tramos normales medidos; el salto deliberado al final del archivo genera los eventos de seek esperables y el bucle vuelve a reproducir.

## Recorrido del revisor y límites
1. START en 4192; saltar sobre plataformas, probar sus caras inferiores/laterales, agacharse bajo el banco y desplazarse colgada contra el rótulo del hotel de Neón.
2. Abrir trampillas/bloques y recorrer los cuatro subterráneos hasta sus resortes; en Cocora usar el impulso adicional para alcanzar el camino de Palmas.
3. En Albufera nadar entre muelles, bucear hasta la caja profunda y observar Aria/anguilas; en barras de Verano disparar a ambos lados y dejar a Aria esperando el borde.
4. Recorrer Neón usando ascensores y esperando el encuentro de las plataformas rápidas; llegar a la arena y vencer al Guardián con las órdenes de Aria.
- Recorridos automatizados acelerados y móviles emulados; no se afirma una partida humana continua, prueba de Safari/iOS, dispositivos/altavoces físicos ni evaluación auditiva perceptual. La batalla conserva daño normal; el recorrido usa invulnerabilidad.
- Sin push, PR ni despliegue desde este worktree; revisión e integración corresponden al coordinador.
