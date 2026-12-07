# Progreso Reciente — mision-valentina (máx. 120 líneas · más reciente arriba)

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
