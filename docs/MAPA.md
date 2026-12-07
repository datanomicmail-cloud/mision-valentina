# MAPA de Arquitectura Viva — mision-valentina

## 1. Propósito y arranque real
- Regalo arcade mobile-first v4: cinco mundos de ~6200 px, 30 Cajas Mágicas, nueve enemigos, Guardián móvil y sorpresa final editable con banda sonora MP3.
- Stack: HTML/CSS + Canvas 2D + módulos ES + Web Audio. Sitio estático; no necesita BD, backend, instalación ni build.
- Arranque completo desde la raíz: `python -m http.server 4173 --bind 127.0.0.1`.
- URL: `http://127.0.0.1:4173`; esta entrega comprobada en 4196 (`python -m http.server 4196 --bind 127.0.0.1`). No abrir mediante `file://`.

## 2. Módulos y piezas canónicas
- `index.html` / `styles.css`: portada sin spoilers con guía modal de controles (`#tutorial-panel` antes de partida nueva o desde `¿CÓMO JUGAR?`), HUD, barra/botón SÚPER, pausa, orientación y pase final. En partida `#screen` es columna flex: canvas arriba y dock `#controls` (72 px en móvil) debajo, nunca encima del suelo.
- `src/config.js`: textos del regalo, pase, MP3 por pista y del final, nombres, física, cooldowns y `superGain`; editar aquí.
- `src/assets.js`: única carga de 28 PNG HD (incluye `valentina_hang_shoot`, `valentina_crouch`, `valentina_swim`, `aria_swim`, `aria_hang`) y seis JPG 1376×768, incluido CAC Valencia; sprites bottom-center, orientados a derecha y con flip.
- `src/physics.js`: AABB, distancias, `aimY` para blancos y `muzzlePos` único para plasma/destello; solver por ejes de cuatro caras con movimiento relativo/subpasos y contactos simultáneos, única física acuática (arrastre, flotación, buceo con `dive`), agarre (salvo `dive`), transporte, trampolines y plataformas.
- `activePlatform` es el único filtro de superficies: excluye bloques rotos, plataformas colapsadas y secretos sin revelar; se usa también en bordes y proyectiles.
- `src/input.js`: unión teclado + `Map<pointerId, Set<acción>>`; joystick 2D sin flechas (knob `--knob-x/--knob-y`, zona muerta ±4 %, ABAJO por sector angular con histéresis) y ↓/S; captura y liberación global; SALTAR se consume una vez, SÚPER usa U/Shift o botón táctil.
- `src/audio.js`: única pista por nombre: MP3 lineales 192 kbps de `config.stageAudioUrls` (`assets/audio/`, preload auto, bucle, misma URL continúa) con gesto, pausa y mute; si falla, sintetizador (summer/lagoon/colombia/neon/stage/boss) y fanfarria. SFX/synth: ataque 5 ms → master → lowpass 2800 Hz → compresor.
- `src/levels.js`: reexporta `levels`, `createLevel` y `totalBoxes` de `src/levels/{verano,albufera,colombia,neon,escenario}.js`: 6100–6300 px en tres actos, 7 checkpoints, 31–34 enemigos, seis cajas (dos ocultas), `exitX` declarado y `arena` en el final.
- `src/entities.js`: Valentina; precedencia agarre > nado > suelo/aire, único `setCrouch` (h 18, techo sólido, caminar al 45 % y levantarse al quedar libre), soltar barras, brazada, autoapuntado y disparo colgada (pose 0,35 s).
- `src/aria.js`: estado clonable y órdenes PAC/BUSCA/AU PIED; apoyos móviles, recuperación fuera de cámara, nado/buceo y agarre por boca con salto entre barras. AU PIED acompasa talón/facing/salto a 320 px/s; PAC prioriza blancos visibles a ≤320 px de Valentina, embiste hasta 460 px/s y muerde con margen 14. Todo movimiento ejecuta `moveBody`; PAC/Frenzy/Cometa comparten salto balístico con apoyo previsto.
- `src/enemies.js`: nueve arquetipos; única activación por campo visible, luego IA continua; patrullas conservan su superficie. Eel nada en agua con `moveBody` contra el lecho (charge/shock); toucan avisa y pica sin solver terrestre; el guardia blindado dispara láser alto.
- `src/combat.js`: únicas reglas de daño, recompensas idempotentes, `gainSuper`, inmunidad y rotura de bloques.
- `src/projectiles.js`: plasma, gravedad de bombas, reflejo con gravedad cero, perforación con `hitIds` y colisión contra todas las plataformas activas antes de objetivos.
- `src/collectibles.js`: estrellas/cajas idempotentes, poderes y `requiresBlockId`; BUSCA revela, pero no abre accesos cerrados.
- `src/boss.js`: Guardián móvil (`move/leap/dash/stunned` + `timer`, recortado a `level.arena`) y único filtro `hitBoss` de las fases reflejo/coraza/núcleo, también para Aria Cometa; daño efectivo carga SÚPER mediante `gainSuper` solo fuera de Leyenda.
- `src/game.js`: único mundo mutable, progreso separado del snapshot, estados, avance continuo por posición, hitstop y restauración atómica; pausa permite guardar/salir o reiniciar.
- `src/save.js`: único acceso a `mision-valentina-save-v4` (`SAVE_KEY`); valida tipos, rangos e IDs reales y devuelve éxito de escritura. Constructor y restauración no escriben.
- `src/effects.js`: partículas/anillos como datos de simulación; el renderer no modifica física ni temporizadores.
- `src/scenery.js`: ladrillos/toldos, muelles/pilotes/agua, balcones/buganvillas/cavernas, metal neón y trusses/focos; atmósfera temática; agua/reflejos recortados al rectángulo de la zona.
- `src/renderer.js`: parallax, personajes, plasma, auras, partículas, jefe y campo visible adaptable; `resize()` mide `clientWidth×clientHeight` del canvas en cada cambio de estado/viewport; buffer de 810 px de alto, transformación 3× y suavizado high.
- `src/main.js`: integración DOM, fullscreen/orientación por gesto con fallback nativo y bucle fijo 1/60 s; dt máximo 0,05 s y máximo cuatro pasos por frame.
- `src/finale.js`: convergencia de cajas, CAC nocturna, pase y canción local automática (botón reproducir/pausa, YouTube de respaldo); `closeFinale()` retira pirotecnia/listeners/medios.
- `src/fireworks.js`: único castillo Nit del Foc (salvas, crisantemo/sauce/palmera/corazón, crackle, destellos y reflejos en estanques) con mezcla aditiva y dibujo agrupado.

## 3. Índice de decisiones vigentes
- D-001: arcade estático, un mundo/solver, entrada por fuentes, checkpoints atómicos y audio por gesto -> docs/decisiones/001-arquitectura-arcade-estatico.md
- D-002: recorridos declarativos independientes y alcanzables con habilidades base -> docs/decisiones/002-recorridos-independientes.md
- D-003: assets HD nativos, buffer 3× y suavizado de alta calidad -> docs/decisiones/003-renderizado-hd.md
- D-004: cinco mundos, progreso idempotente fuera del checkpoint y precedencia física (SÚPER ante el jefe sustituido por D-011) -> docs/decisiones/004-edicion-deluxe-5-mundos.md
- D-005: guardado validado, restauración completa, reaparición segura, enemigos regionales, audio nominal y un canvas final -> docs/decisiones/005-guardado-spawns-y-final-cac.md
- D-006: fullscreen uniforme, dock táctil bajo el canvas, joystick continuo, autoapuntado asistido y recorridos sin barreras artificiales -> docs/decisiones/006-movil-y-recorrido-continuo.md
- D-007: mundos ×2 en módulos, joystick 2D/agacharse, nado en el solver, soltar barras, jefe móvil por arena, SÚPER 1,5/4/6 y guardado v4 -> docs/decisiones/007-niveles-largos-crouch-nado-y-jefe-movil.md
- D-008: superficies universales de cuatro caras, Albufera nivelada, Aria física, cañón compartido y MP3 lineal/SFX sin clic -> docs/decisiones/008-fisica-universal-aria-y-audio.md
- D-009: Aria se agarra con el solver compartido; seguimiento de talón y PAC con contactos reales sin veto del arco completo -> docs/decisiones/009-aria-talon-pac-y-barras.md
- D-010: daño efectivo al Guardián carga SÚPER solo con SÚPER inactivo (tasa y perforación actualizadas en D-011) -> docs/decisiones/010-super-por-dano-al-guardian.md
- D-011: Guardián 26 HP (reflejo 2, PAC 1/5 s, BUSCA 7,5 s, invulnerabilidad 0,35 s), bossHit +7 % y ★ SÚPER perforante (1 HP) -> docs/decisiones/011-balance-guardian-y-super-perforante.md

## 4. Invariantes y verificación
- Altura lógica 270 y ancho visible adaptado al aspecto del canvas; buffer 810 px de alto. Fullscreen móvil horizontal ocupa 100vw×100dvh sin deformar; suavizado high y anclaje subpíxel.
- Todo culling horizontal (escenografía, plataformas, enemigos, proyectiles) usa `w.camera + config.width + margen`; prohibidos límites fijos tipo 480/540.
- Pausa manual, blur y pestaña oculta limpian entradas/reloj; reanudar exige gesto explícito.
- 30 IDs de caja y 536 IDs de estrella estables; bajas con IDs de nivel/enemigo. Morir no permite duplicar recompensas.
- `Game.progress` conserva cajas, estrellas, bajas premiadas, `superMeter` y tiempo SÚPER; nueva partida lo limpia.
- Snapshot reemplaza personajes, corazones/cooldowns, enemigos, plataformas, secretos y jefe juntos; no contiene progreso ni repone carga gastada.
- Guardado solo al avanzar checkpoint/nivel o guardar/salir en pausa; aviso solo tras escritura OK. Nueva partida y final borran la partida; un fallo de escritura mantiene la pausa con aviso.
- Restaurar reconstruye nivel, hidrata Sets/carga, deja SÚPER inactivo y coloca equipo/cámara antes del snapshot definitivo. Reiniciar checkpoint usa `respawn()`.
- Continuar/reaparecer: invulnerabilidad y ningún enemigo a menos de 160 px del punto.
- Toda plataforma activa bloquea las cuatro caras (incluye postura agachada, desplazamiento colgada y plasma); no existe `solid`. Cuevas/sótano tienen pozos abiertos sobre sus resortes, sin ascensor tapando la entrada del backstage.
- Albufera: una lámina x=280..5900 a y=160, orillas a y=152 y lecho continuo somero y=216 / profundo y=258. Muelles, barcas, nenúfares, checkpoints y tesoros comparten esas cotas.
- Agarre automático salvo con ABAJO; ABAJO suelta en seco y SALTAR impulsa (bloqueo 0,35 s), rebasar el extremo deja caer (0,30 s). Nado: brazada y buceo con ABAJO, sin botones extra.
- Estrella +1,5 %, baja +4 %, caja +6 % y Guardián +7 % × daño (`gainSuper`), tope 100 % y HUD entero; reflejo +14 %, golpe fase 2/3 +7 %, sin carga del jefe por impactos bloqueados ni con `superTimer > 0`. SÚPER dura 10 s, con inmunidad, plasma perforante y Cometa que atraviesan defensas del Guardián (1 HP/golpe cada 0,85 s ≈ 1 fase). AU PIED/PAC/BUSCA tienen prioridad.
- Plasma selecciona el blanco vivo más cercano a ≤280 px, delante y entre −72°/+25°; Triple/SÚPER centran su abanico en él con velocidad constante, sin alterar colisiones ni fases.
- Aria solo se engancha a la barra de Valentina; planifica saltos entre apoyos y barras y espera sin destino seguro, sin impulsos ciegos al soltar. Colgada usa `hanging`/`regrabLock` del solver; el renderer balancea `aria_hang` desde la boca. Solo Valentina activa resortes y tablones frágiles. Recuperación exclusivamente fuera de pantalla con parábola hacia suelo libre; nunca sobre Valentina suspendida.
- Guardián (26 HP por tercios, invulnerabilidad 0,35 s normal / 0,85 s en SÚPER) vencible con 0% SÚPER y cero cajas: agacharse/AU PIED (2 HP), saltar ondas/PAC (1 HP, 5 s) y BUSCA revela núcleo (7,5 s); con ★ SÚPER atraviesa cualquier fase (1 HP).
- `level.isFinalStage`, `level.exitX`, `level.arena`, `level.masterChest`, pistas por nombre y `totalBoxes` sustituyen los hardcodes de posición/meta.
- Audio local solo con URL explícita; YouTube oficial `XdLmXLk5ItA` se crea tras pulsar en el final.
- Pirotecnia con un único RAF y listener propio de visibilidad: ocultar cancela/vacía; volver reinicia el reloj; replay cancela, limpia y retira el listener.
- Evidencia real y límites en `docs/VALIDACION.md`; sin suites de mocks ni tests de textos.

## 5. Producción y despliegue
- Destino: GitHub Pages estático, raíz del proyecto; rutas relativas y `.nojekyll` incluidos.
- Publicación tras PR/merge en `main == origin/main`; Pages sirve `main`, carpeta `/ (root)`.
- Esta rama no hace push ni despliega. La revisión e integración corresponden al coordinador.
