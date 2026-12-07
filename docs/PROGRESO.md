# Progreso Reciente — mision-valentina (máx. 120 líneas · más reciente arriba)

- 2026-12-07 · v3-valencia-final-correccion-1 · Refuerzos de puerta siempre entran en cámara (entradas conectadas, la segura más cercana, homeX hacia la arena) y continuar/reaparecer es seguro (1,6 s, nada a <160 px); pirotecnia Nit del Foc y fecha «Viernes 25 de junio de 2027».
  Retiradas entradas lejanas aisladas por huecos, la correa fija a la entrada, el freno de bordes para refuerzos, `bajada-arena` y el dibujo de un gradiente por chispa; fuegos extraídos de finale.js a fireworks.js.
  Chromium: 15 puertas × 3 posiciones completadas (máx. 5,2 s hasta cámara, ≥181 px), 20 checkpoints sin daño, ocultación real por CDP y capturas del castillo.

- 2026-12-07 · v3-valencia-final · Pausa completa y guardado validado por checkpoint, refuerzos seguros con aviso, anguila/tucán HD, tres arreglos instrumentales y final CAC con pirotecnia/reflejos.
  Retirados los refuerzos instantáneos en y=60, el filtro de distancia al jugador, los motivos genéricos de los tres primeros mundos y los fuegos/confeti DOM/CSS; se reutilizan snapshot, respawn, combate y fanfarria.
  Chromium 1920×1080 y táctil 844×390: persistencia, 20 checkpoints, 15 puertas, ataques, audio opcional y limpieza por visibilidad/replay; evidencia y límites en VALIDACION, decisión D-005.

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
