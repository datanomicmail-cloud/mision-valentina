# Progreso Reciente — mision-valentina (máx. 120 líneas · más reciente arriba)

- 2026-12-08 · fix/jefe-siempre-danable · Eliminado cualquier bloqueo a 0 daño en el Guardián (las 3 fases siempre reciben daño al disparar; AU PIED/PAC/BUSCA aceleran y dan bonus, PAC rompe coraza incluso en invulnerabilidad, rango PAC/BUSCA cubre toda la arena y el jefe rebota al tocar palcos).
  Sustituidos los retornos mudos de `hitBoss` por daño reducido/cadencia `0.65 s` cuando está protegido y `0.30 s` cuando está expuesto.
  Verificado en Chrome real venciendo al Guardián de 26→0 HP solo disparando y con Aria/SÚPER (0 errores JS).

- 2026-12-07 · fix-punto-dulce-jefe · Calibrado el Guardián al término medio: 26 HP, invulnerabilidad 0,35 s normal / 0,85 s en SÚPER, reflejo 2 HP, PAC 1 HP (5 s expuesto), BUSCA 7,5 s, bossHit +7 % y ★ SÚPER perforante a 1 HP por golpe (~8-10 HP / ~1 fase por activación de 10 s).
  Ajustados los parámetros en `boss.js`, `projectiles.js`, `aria.js`, `config.js` y D-011 sin añadir rutas nuevas.
  Verificado en Chrome real (0 errores JS/HTTP).

- 2026-12-07 · feat-tutorial-inicio · Añadida pantalla modal compacta `Guía de Misión` (`#tutorial-panel`) antes de empezar una partida nueva y accesible desde `¿CÓMO JUGAR?` en portada, detallando controles de Valentina y los tres comandos/mecánicas de Aria (sin interrumpir `CONTINUAR MISIÓN`).
  Reutiliza `.overlay.modal` y `.panel` existentes con diseño responsive de 2 columnas sin scroll en móvil horizontal ni código duplicado.
  Verificado en Chrome real escritorio (1280×720) y móvil horizontal (844×390) con 0 overflow y 0 errores JS.

- 2026-12-07 · fix-balance-jefe-super · Guardián equilibrado a 18 HP (6 por fase, invulnerabilidad 0,22 s), reflejo AU PIED 3 HP, PAC 2 HP (6 s expuesto), BUSCA 9 s y bossHit +10 %/HP; ★ SÚPER (rayos perforantes y Cometa) atraviesa escudo, coraza y núcleo oculto infligiendo 2 HP por impacto.
  Eliminado el bloqueo que hacía 0 daño al activar ★ SÚPER contra el jefe; se reutiliza `hitBoss`/`gainSuper` sin rutas duplicadas.
  Verificado en Chrome real contra las 3 fases con y sin ★ SÚPER (0 errores JS/HTTP).

- 2026-12-07 · fix-super-jefe · El daño efectivo al Guardián carga +8 % por punto (+16 % por reflejo), solo fuera de Leyenda y tras validar escudo/coraza/núcleo; anguilas de La Albufera elevadas a agua libre, rocas sumergidas suavizadas y reintento único en carga de sprites.
  Reutilizados `hitBoss` y `gainSuper` con tope 100 %; retirados los roces de anguilas con el lecho/orilla y el aspecto de muro plano en rocas sumergidas.
  Chrome real escritorio/móvil emulado: combate al Guardián desde 0 % hasta 100 %, 11 anguilas visibles en agua libre y cero errores; D-010 y evidencia en VALIDACION.

- 2026-12-07 · fix-aria-y-enemigos (revisión) · Resortes y tablones frágiles se activan solo con Valentina; Aria solo se engancha a su barra y espera si aún no hay destino seguro al soltar.
  Retirados el acoplamiento bounce/crumble a canHang, la elección anticipada de lianas y el impulso ciego; se reutilizan los planificadores de salto y el solver únicos.
  Chrome escritorio/móvil emulado: 22 superficies, 15 barras y lianas 1–5 en ambos sentidos; sin rebotes de Aria, colapsos autónomos, agarres accidentales ni errores JS. Evidencia en VALIDACION.

- 2026-12-07 · fix-aria-y-enemigos · AU PIED al talón a 320 px/s, PAC visible/delante a 460 px/s con mordisco 14 px y agarre de boca HD con saltos entre lianas; cuatro enemigos recolocados sobre apoyos despejados.
  Retirados la selección duplicada de blancos, el salto restringido a voladores y el veto del arco completo de ataque; se reutilizan `moveBody`, agarre/bloqueo y daño únicos, sin teletransportes visibles.
  Chrome escritorio/táctil: lianas en ambos sentidos, comandos/ataques, 164 spawns y 70 regresiones sin penetraciones ni errores; deuda del hopper de Colombia documentada, detalles en VALIDACION y D-009.

- 2026-12-07 · fix-fisica-aria-y-audio (revisión) · Valentina camina agachada al 45 % y se levanta al salir; PAC/Frenzy/Cometa saltan hacia voladores con aterrizaje seguro; Aria supera nenúfares saltando o buceando.
  Retirados la velocidad cero agachada, el bloqueo de salida del agua ligado solo a Valentina y la inicialización duplicada de saltos; todo movimiento conserva `moveBody`, sin impulso vertical continuo.
  Chrome escritorio/táctil: 70 casos reales sin penetraciones ni errores, más teclado/joystick; detalles y evidencia en VALIDACION, D-008.

- 2026-12-07 · fix-fisica-aria-y-audio · Solver universal de cuatro caras, pozos de cuevas abiertos y Albufera nivelada; Aria navega/salta/nada físicamente, disparo colgada HD con cañón único y seis MP3 lineales 192 kbps con SFX suaves.
  Retirados `solid`, las tres láminas/diques, teletransportes visibles/persecución vertical de Aria, el ascensor que tapaba el backstage y los orígenes duplicados de disparo; IA de Aria separada de Valentina por dominio.
  Chrome escritorio/táctil: cinco mundos/checkpoints, cuatro salidas subterráneas, plataformas móviles, agua, pose/cañón, jefe y seis pistas; evidencia y límites en VALIDACION, D-008.

- 2026-12-07 · fix-bucles-y-dedicatoria · Sustituidos los cinco MP3 instrumentales por los archivos de audio-out-seamless para retirar silencios de los bucles; título final con ❤️, sin cambiar otros textos ni Señor Herrero.
  Reutilizados el reproductor y el bucle existentes, sin añadir código ni caminos alternativos; retiradas las cinco grabaciones anteriores.
  Chrome 1280×720 y móvil 844×390 DPR2 en puerto 4191: seis MP3 200 OK/decodificados, cinco bucles reiniciados y título con corazón visible, sin errores; node --check OK. Evidencia: %TEMP%/mision-fix-bucles-y-dedicatoria/.

- 2026-12-07 · v4-jugabilidad-pro · Cinco mundos ×2 (6100–6300 px, 7 checkpoints, 164 enemigos) en `src/levels/*.js`; joystick 2D con ABAJO (agacharse/bucear/soltar barra), nado en el solver, guardia láser, Guardián móvil de 4 acciones, SÚPER 1,5/4/6 y 6 MP3 reales con canción final automática.
  Retirados `exitX = width − 90`, hardcodes 3030/2780/242/3130 del jefe/meta, el clamp de barra, el resorte acuático, `Map<pointerId, action>`, los +5/+12 dispersos y la clave save-v3.
  Chromium 1280×720 y táctil 844×390 DPR2: recorridos completos, crouch esquiva láser, buceo 108 px con caja sumergida, jefe vencido sin SÚPER; D-007 y evidencia en VALIDACION.

- 2026-12-07 · fix-movil-y-flujo (corrección 1) · Culling de escenografía/plataformas/enemigos atado a `config.width` (en 844×390 ya se dibuja la terraza x=700); dock táctil en flujo bajo el canvas y joystick con knob.
  Retirados los límites fijos 495/530/540, el overlay absoluto de controles, el grid ≤740/≤480, la opacidad hover y las flechas ◀ ▶; la pausa ya no oculta el dock.
  Chromium 844×390 DPR2, 667×375, 390×844 y 1280×720: 0 px de solape, zona muerta y liberación con dos dedos; evidencia en VALIDACION.

- 2026-12-07 · fix-movil-y-flujo · Fullscreen por gesto, campo visible uniforme, pad deslizante con liberación global y autoapuntado aéreo sin botones extra; Aria 58 px y acciones 62 px.
  Retiradas barreras/oleadas/colas y el disparo solo horizontal; 83 enemigos con ≥165 px libres por checkpoint y un único plasma de velocidad constante.
  Chromium 1280×720 y táctil 844×390: cinco recorridos, 20 checkpoints, multitouch, bajas aéreas desde suelo y jefe sin SÚPER; evidencia en VALIDACION, decisión D-006.

- 2026-12-07 · v3-valencia-final-correccion-1 · Continuar/reaparecer seguro (1,6 s, nada a <160 px), pirotecnia Nit del Foc y fecha «Viernes 25 de junio de 2027».
  Retirados `bajada-arena` y el dibujo de un gradiente por chispa; fuegos extraídos de finale.js a fireworks.js.
  Chromium: 20 checkpoints sin daño, ocultación real por CDP y capturas del castillo.

- 2026-12-07 · v3-valencia-final · Pausa completa y guardado validado por checkpoint, anguila/tucán HD, tres arreglos instrumentales y final CAC con pirotecnia/reflejos.
  Retirados los motivos genéricos de los tres primeros mundos y los fuegos/confeti DOM/CSS; se reutilizan snapshot, respawn, combate y fanfarria.
  Chromium 1920×1080 y táctil 844×390: persistencia, 20 checkpoints, ataques, audio opcional y limpieza por visibilidad/replay; evidencia y límites en VALIDACION, decisión D-005.

- 2026-12-07 · v2-deluxe · Cinco mundos propios, 30 cajas, 232 estrellas, siete enemigos, agua/agarre, muros/cavernas, trampolines, plataformas frágiles y 10 s de Leyenda con assets HD suministrados.
  Progreso idempotente separado del checkpoint; retirados hardcodes de tres mundos/18 cajas, seriales de bajas y plataformas siempre unidireccionales. Combate, proyectiles y escenografía separados por dominio.
  Chromium 1920×1080 y táctil 844×390 sin errores JS/HTTP; 30 cajas, nado/salida, agarre, rotura, carga/reintento y jefe base táctil verificados; evidencia y límites en VALIDACION.

> Ventana deslizante de entregas recientes (`YYYY-MM-DD · <slug> · qué se hizo, por qué y qué se simplificó/borró`).
> Cuando supera 120 líneas, `f.py` rota automáticamente las entradas antiguas a `docs/historico/`.

- 2026-12-07 · fix-nitidez-hd · Sprites HD nativos y fondos 1376×768 con buffer Canvas 1440×810 y mundo lógico 480×270; suavizado de alta calidad en partida y escalado CSS automático en portada.
  Retirados el buffer 480×270, el nearest-neighbor de canvas/portada y el redondeo de anclajes de sprites para conservar detalle y movimiento subpíxel.
  Chromium real: portada/partida en 1280×720, 1920×1080 y móvil 844×390 DPR 2, con 17 assets y cero errores JS/HTTP; sintaxis de todos los módulos válida.
- 2026-12-07 · v1-arcade-correccion-1 · Tres recorridos propios con nuevas alturas, huecos, secretos, encuentros y checkpoints; canción corregida a Señor Herrero (`XdLmXLk5ItA`).
  Retirados la plantilla geométrica compartida y sus posiciones comunes; banderas y efectos usan la altura real del checkpoint. Saltos/cajas y jefe táctil comprobados en Chromium, sin añadir física ni tests alternativos.
- 2026-12-07 · v1-arcade · Arcade estático completo con assets reales, tres niveles, Aria, checkpoint atómico y final editable; comprobado en navegador desktop y móvil táctil.
  Un solo mundo/solver y entradas por fuente; sustituye los placeholders de arquitectura sin añadir backend, bundler ni caminos alternativos.
- 2026-12-06 · fundacion · Estructura inicial limpia del repositorio y sistema de memoria viva.
