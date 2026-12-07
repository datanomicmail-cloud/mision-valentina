# MAPA de Arquitectura Viva — mision-valentina

## 1. Propósito y arranque real
- Regalo arcade mobile-first v4: cinco mundos de ~6200 px, 30 Cajas Mágicas, nueve enemigos, Guardián móvil y sorpresa final editable con banda sonora MP3.
- Stack: HTML/CSS + Canvas 2D + módulos ES + Web Audio. Sitio estático; no necesita BD, backend, instalación ni build.
- Arranque completo desde la raíz: `python -m http.server 4173 --bind 127.0.0.1`.
- URL: `http://127.0.0.1:4173`; esta entrega comprobada en 4190 (`python -m http.server 4190 --bind 127.0.0.1`). No abrir mediante `file://`.

## 2. Módulos y piezas canónicas
- `index.html` / `styles.css`: portada sin spoilers, HUD, barra/botón SÚPER, pausa, orientación y pase final. En partida `#screen` es columna flex: canvas arriba y dock `#controls` (72 px en móvil) debajo, nunca encima del suelo.
- `src/config.js`: textos del regalo, pase, MP3 por pista y del final, nombres, física, cooldowns y `superGain`; editar aquí.
- `src/assets.js`: única carga de 26 PNG HD (incluye `valentina_crouch`, `valentina_swim`, `aria_swim`) y seis JPG 1376×768, incluido CAC Valencia; sprites bottom-center, orientados a derecha y con flip.
- `src/physics.js`: AABB, distancias, `aimY`, único solver por ejes, única física acuática (arrastre, flotación, buceo con `dive`), agarre (salvo `dive`), transporte, trampolines y plataformas.
- `activePlatform` es el único filtro de superficies: excluye bloques rotos, plataformas colapsadas y secretos sin revelar; se usa también en bordes y proyectiles.
- `src/input.js`: unión teclado + `Map<pointerId, Set<acción>>`; joystick 2D sin flechas (knob `--knob-x/--knob-y`, zona muerta ±4 %, ABAJO por sector angular con histéresis) y ↓/S; captura y liberación global; SALTAR se consume una vez, SÚPER usa U/Shift o botón táctil.
- `src/audio.js`: única pista por nombre: MP3 de `config.stageAudioUrls` (`assets/audio/`, bucle, misma URL continúa) con gesto, pausa y mute; si falla, sintetizador (summer/lagoon/colombia/neon/stage/boss) y fanfarria.
- `src/levels.js`: reexporta `levels`, `createLevel` y `totalBoxes` de `src/levels/{verano,albufera,colombia,neon,escenario}.js`: 6100–6300 px en tres actos, 7 checkpoints, 31–34 enemigos, seis cajas (dos ocultas), `exitX` declarado y `arena` en el final.
- `src/entities.js`: Valentina y Aria; precedencia agarre > nado > suelo/aire, único `setCrouch` (h 18, techo sólido), soltar barras, brazada, PAC/BUSCA/AU PIED, autoapuntado y Frenzy/Cometa.
- `src/enemies.js`: nueve arquetipos; única activación por campo visible, luego IA continua; patrullas conservan su superficie. Eel nada en agua (charge/shock); toucan avisa y pica sin solver terrestre; el guardia blindado dispara láser alto.
- `src/combat.js`: únicas reglas de daño, recompensas idempotentes, `gainSuper`, inmunidad y rotura de bloques.
- `src/projectiles.js`: plasma, gravedad de bombas, reflejo con gravedad cero, perforación con `hitIds` y colisión contra sólidos antes de objetivos.
- `src/collectibles.js`: estrellas/cajas idempotentes, poderes y `requiresBlockId`; BUSCA revela, pero no abre accesos cerrados.
- `src/boss.js`: Guardián móvil (`move/leap/dash/stunned` + `timer`, recortado a `level.arena`) y único filtro `hitBoss` de las fases reflejo/coraza/núcleo, también para Aria Cometa.
- `src/game.js`: único mundo mutable, progreso separado del snapshot, estados, avance continuo por posición, hitstop y restauración atómica; pausa permite guardar/salir o reiniciar.
- `src/save.js`: único acceso a `mision-valentina-save-v4` (`SAVE_KEY`); valida tipos, rangos e IDs reales y devuelve éxito de escritura. Constructor y restauración no escriben.
- `src/effects.js`: partículas/anillos como datos de simulación; el renderer no modifica física ni temporizadores.
- `src/scenery.js`: ladrillos/toldos, muelles/pilotes/agua, balcones/buganvillas/cavernas, metal neón y trusses/focos; atmósfera temática.
- `src/renderer.js`: parallax, personajes, plasma, auras, partículas, jefe y campo visible adaptable; `resize()` mide `clientWidth×clientHeight` del canvas en cada cambio de estado/viewport; buffer de 810 px de alto, transformación 3× y suavizado high.
- `src/main.js`: integración DOM, fullscreen/orientación por gesto con fallback nativo y bucle fijo 1/60 s; dt máximo 0,05 s y máximo cuatro pasos por frame.
- `src/finale.js`: convergencia de cajas, CAC nocturna, pase y canción local automática (botón reproducir/pausa, YouTube de respaldo); `closeFinale()` retira pirotecnia/listeners/medios.
- `src/fireworks.js`: único castillo Nit del Foc (salvas, crisantemo/sauce/palmera/corazón, crackle, destellos y reflejos en estanques) con mezcla aditiva y dibujo agrupado.

## 3. Índice de decisiones vigentes
- D-001: arcade estático, un mundo/solver, entrada por fuentes, checkpoints atómicos y audio por gesto -> docs/decisiones/001-arquitectura-arcade-estatico.md
- D-002: recorridos declarativos independientes y alcanzables con habilidades base -> docs/decisiones/002-recorridos-independientes.md
- D-003: assets HD nativos, buffer 3× y suavizado de alta calidad -> docs/decisiones/003-renderizado-hd.md
- D-004: cinco mundos, progreso idempotente fuera del checkpoint, precedencia física y SÚPER sin saltarse las fases del jefe -> docs/decisiones/004-edicion-deluxe-5-mundos.md
- D-005: guardado validado, restauración completa, reaparición segura, enemigos regionales, audio nominal y un canvas final -> docs/decisiones/005-guardado-spawns-y-final-cac.md
- D-006: fullscreen uniforme, dock táctil bajo el canvas, joystick continuo, autoapuntado asistido y recorridos sin barreras artificiales -> docs/decisiones/006-movil-y-recorrido-continuo.md
- D-007: mundos ×2 en módulos, joystick 2D/agacharse, nado en el solver, soltar barras, jefe móvil por arena, SÚPER 1,5/4/6 y guardado v4 -> docs/decisiones/007-niveles-largos-crouch-nado-y-jefe-movil.md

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
- Sólidos bloquean X/Y; el resto son superficies unidireccionales. Agua y cavernas están dentro de y=0..270, con fondo seguro y salida accesible.
- Agarre automático salvo con ABAJO; ABAJO suelta en seco y SALTAR impulsa (bloqueo 0,35 s), rebasar el extremo deja caer (0,30 s). Nado: brazada y buceo con ABAJO, sin botones extra.
- Estrella +1,5 %, baja +4 %, caja +6 % (`gainSuper`), tope 100 % y HUD entero; SÚPER dura 10 s, con inmunidad, plasma perforante y Cometa. AU PIED/PAC/BUSCA tienen prioridad.
- Plasma selecciona el blanco vivo más cercano a ≤280 px, delante y entre −72°/+25°; Triple/SÚPER centran su abanico en él con velocidad constante, sin alterar colisiones ni fases.
- Aria se recupera junto a Valentina si cae, queda atrás o fuera de cámara; nunca exige un segundo solver.
- Guardián (30 HP por tercios) vencible con 0% SÚPER y cero cajas: agacharse/AU PIED, saltar ondas/PAC y BUSCA revela núcleo.
- `level.isFinalStage`, `level.exitX`, `level.arena`, `level.masterChest`, pistas por nombre y `totalBoxes` sustituyen los hardcodes de posición/meta.
- Audio local solo con URL explícita; YouTube oficial `XdLmXLk5ItA` se crea tras pulsar en el final.
- Pirotecnia con un único RAF y listener propio de visibilidad: ocultar cancela/vacía; volver reinicia el reloj; replay cancela, limpia y retira el listener.
- Evidencia real y límites en `docs/VALIDACION.md`; sin suites de mocks ni tests de textos.

## 5. Producción y despliegue
- Destino: GitHub Pages estático, raíz del proyecto; rutas relativas y `.nojekyll` incluidos.
- Publicación tras PR/merge en `main == origin/main`; Pages sirve `main`, carpeta `/ (root)`.
- Esta rama no hace push ni despliega. La revisión e integración corresponden al coordinador.
