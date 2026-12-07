# D-003 — Renderizado HD con coordenadas lógicas estables

- **Estado:** vigente
- **Fecha:** 2026-12-07

## 1. Problema / medida real
- Sprites reducidos a 64 px y buffer 480×270 perdían detalle al ampliar el juego; CSS pixelated deformaba los assets HD.
- Los reemplazos nativos incluyen Valentina 229×464, Aria 298×257 y tres fondos 1376×768.

## 2. Decisión e invariantes
- Un único buffer Canvas 1440×810; `renderScale = canvas.width / config.width` y `setTransform` al inicio de cada frame.
- Mundo lógico, física y niveles siguen en 480×270; la escala 3× afecta solo al renderizado, incluidos grano y HUD del jefe.
- Suavizado Canvas activo con calidad high; CSS auto en canvas/portada y anclaje de sprites sin redondeo.
- Conservar los 14 PNG transparentes HD y los JPG nativos sin reducirlos previamente.

## 3. Qué se descartó y por qué
- Ampliar el buffer sin transformar: encogería el mundo a un tercio de la pantalla.
- Cambiar config/física/niveles o acumular scale por frame: alteraría coordenadas y jugabilidad.
- Nearest-neighbor y redondeo de sprites: pierden detalle y producen saltos de posición innecesarios.
