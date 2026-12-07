# MAPA de Arquitectura Viva — mision-valentina

## 1. Propósito y arranque real
- Regalo arcade mobile-first v3 Valencia: cinco mundos, 30 Cajas Mágicas, nueve enemigos y un Guardián con sorpresa final editable.
- Stack: HTML/CSS + Canvas 2D + módulos ES + Web Audio. Sitio estático; no necesita BD, backend, instalación ni build.
- Arranque completo desde la raíz: `python -m http.server 4173 --bind 127.0.0.1`.
- URL: `http://127.0.0.1:4173`; v3 comprobada en 4181 (`python -m http.server 4181 --bind 127.0.0.1`). No abrir mediante `file://`.

## 2. Módulos y piezas canónicas
- `index.html` / `styles.css`: portada sin spoilers, HUD, barra/botón SÚPER, controles, pausa, orientación y pase final.
- `src/config.js`: textos del regalo, pase, canción/MP3, nombres, física y cooldowns; editar aquí.
- `src/assets.js`: única carga de 23 PNG HD y seis JPG 1376×768, incluido CAC Valencia; sprites bottom-center, orientados a derecha y con flip.
- `src/physics.js`: AABB, distancias, único solver por ejes, agua, agarre, transporte, trampolines y temporizadores de plataformas.
- `activePlatform` es el único filtro de superficies: excluye bloques rotos, plataformas colapsadas y secretos sin revelar; se usa también en bordes y proyectiles.
- `src/input.js`: unión teclado + `Map<pointerId, action>`; SALTAR se consume una vez, SÚPER usa U/Shift o botón táctil.
- `src/audio.js`: único planificador Web Audio por pista nominal; summer F#m/97, lagoon B/81, colombia D/180 BPM, neon/stage/boss y fanfarria. MP3 solo con `config.stageAudioUrls`, gesto, pausa y mute.
- `src/levels.js`: cinco recorridos de 3200 px; seis cajas, dos ocultas y tres encuentros/checkpoints adicionales por mundo; entradas de suelo/agua/vuelo por puerta conectadas con la arena y `totalBoxes` derivado.
- `src/entities.js`: Valentina y Aria; precedencia agarre > nado > suelo/aire, PAC/BUSCA/AU PIED y persecución compartida Frenzy/Cometa.
- `src/enemies.js`: nueve arquetipos; única activación por cámara, luego IA continua. Refuerzos de puerta llevan homeX hacia la arena y bajan bordes. Eel nada en agua (charge/shock); toucan avisa y pica sin solver terrestre.
- `src/combat.js`: únicas reglas de daño, recompensas idempotentes, inmunidad y rotura de bloques.
- `src/projectiles.js`: plasma, gravedad de bombas, reflejo con gravedad cero, perforación con `hitIds` y colisión contra sólidos antes de objetivos.
- `src/collectibles.js`: estrellas/cajas idempotentes, poderes y `requiresBlockId`; BUSCA revela, pero no abre accesos cerrados.
- `src/boss.js`: Guardián y único filtro `hitBoss` de las fases reflejo/coraza/núcleo, también para Aria Cometa.
- `src/game.js`: único mundo mutable, progreso separado del snapshot, estados, oleadas con cola `gate.pending`, hitstop y restauración atómica; pausa permite guardar/salir o reiniciar.
- `src/save.js`: único acceso a `mision-valentina-save-v3`; valida tipos, rangos e IDs reales y devuelve éxito de escritura. Constructor y restauración no escriben.
- `src/effects.js`: partículas/anillos como datos de simulación; el renderer no modifica física ni temporizadores.
- `src/scenery.js`: ladrillos/toldos, muelles/pilotes/agua, balcones/buganvillas/cavernas, metal neón y trusses/focos; atmósfera temática.
- `src/renderer.js`: parallax, personajes, plasma, auras, partículas, jefe y avisos de entradas/refuerzos; buffer 1440×810, transformación 3× y suavizado high.
- `src/main.js`: integración DOM y bucle fijo 1/60 s; dt máximo 0,05 s y máximo cuatro pasos por frame.
- `src/finale.js`: convergencia de cajas, CAC nocturna, pase y reproductor tras gesto; `closeFinale()` retira pirotecnia/listeners/medios.
- `src/fireworks.js`: único castillo Nit del Foc (salvas, crisantemo/sauce/palmera/corazón, crackle, destellos y reflejos en estanques) con mezcla aditiva y dibujo agrupado.

## 3. Índice de decisiones vigentes
- D-001: arcade estático, un mundo/solver, entrada por fuentes, checkpoints atómicos y audio por gesto -> docs/decisiones/001-arquitectura-arcade-estatico.md
- D-002: recorridos declarativos independientes y alcanzables con habilidades base -> docs/decisiones/002-recorridos-independientes.md
- D-003: assets HD nativos, buffer 3× y suavizado de alta calidad -> docs/decisiones/003-renderizado-hd.md
- D-004: cinco mundos, progreso idempotente fuera del checkpoint, precedencia física y SÚPER sin saltarse las fases del jefe -> docs/decisiones/004-edicion-deluxe-5-mundos.md
- D-005: guardado validado, restauración completa, refuerzos telegrafiados y seguros, enemigos regionales, audio nominal y un canvas final -> docs/decisiones/005-guardado-spawns-y-final-cac.md

## 4. Invariantes y verificación
- Mundo lógico 480×270, Canvas 1440×810; suavizado high, CSS auto y anclaje subpíxel.
- Pausa manual, blur y pestaña oculta limpian entradas/reloj; reanudar exige gesto explícito.
- 30 IDs de caja y 232 IDs de estrella estables; bajas con IDs de nivel/oleada. Morir no permite duplicar recompensas.
- `Game.progress` conserva cajas, estrellas, bajas premiadas, `superMeter` y tiempo SÚPER; nueva partida lo limpia.
- Snapshot reemplaza personajes, corazones/cooldowns, enemigos, plataformas, secretos y jefe juntos; no contiene progreso ni repone carga gastada.
- Guardado solo al avanzar checkpoint/nivel o guardar/salir en pausa; aviso solo tras escritura OK. Nueva partida y final borran la partida; un fallo de escritura mantiene la pausa con aviso.
- Restaurar reconstruye nivel, hidrata Sets/carga, deja SÚPER inactivo, despeja puertas anteriores y coloca equipo/cámara antes del snapshot definitivo. Reiniciar checkpoint usa `respawn()`.
- Cada puerta conserva pendientes en su snapshot; aviso de 0,65 s y distancia horizontal entre centros ≥180 px tanto al elegir (la segura más cercana) como al materializar. Invadir una entrada obliga a reubicar y avisar de nuevo; pendientes bloquean nuevas oleadas y apertura.
- Continuar/reaparecer: invulnerabilidad y ningún enemigo a menos de 160 px del punto.
- Sólidos bloquean X/Y; el resto son superficies unidireccionales. Agua y cavernas están dentro de y=0..270, con fondo seguro y salida accesible.
- Agarre automático, salto con bloqueo de reenganche 0,25 s; nado con brazada, sin botón ABAJO táctil.
- Estrella +5%, baja +12%, tope 100%; SÚPER dura 10 s, con inmunidad, plasma perforante y Cometa. AU PIED/PAC/BUSCA tienen prioridad.
- Aria se recupera junto a Valentina si cae, queda atrás o fuera de cámara; nunca exige un segundo solver.
- Guardián vencible con 0% SÚPER y cero cajas: AU PIED refleja, PAC abre coraza y BUSCA revela núcleo.
- `level.isFinalStage`, `level.masterChest`, pistas por nombre y `totalBoxes` sustituyen los hardcodes de tres mundos/18 cajas.
- Audio local solo con URL explícita; YouTube oficial `XdLmXLk5ItA` se crea tras pulsar en el final.
- Pirotecnia con un único RAF y listener propio de visibilidad: ocultar cancela/vacía; volver reinicia el reloj; replay cancela, limpia y retira el listener.
- Evidencia real y límites en `docs/VALIDACION.md`; sin suites de mocks ni tests de textos.

## 5. Producción y despliegue
- Destino: GitHub Pages estático, raíz del proyecto; rutas relativas y `.nojekyll` incluidos.
- Publicación tras PR/merge en `main == origin/main`; Pages sirve `main`, carpeta `/ (root)`.
- Esta rama no hace push ni despliega. La revisión e integración corresponden al coordinador.
