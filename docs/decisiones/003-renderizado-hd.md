# D-003 — Renderizado HD con coordenadas lógicas estables

- **Estado:** vigente
- **Fecha:** 2026-12-07

## 1. Problema / medida real
- Sprites reducidos a 64 px y buffer 480×270 perdían detalle al ampliar el juego; CSS pixelated deformaba los assets HD.
- Los reemplazos nativos incluyen Valentina 229×464, Aria 298×257 y tres fondos 1376×768.

## 2. Decisión e invariantes
- Un único buffer Canvas de altura 810 y ancho visible 3× (1440 en 16:9, D-006); `renderScale = 3` y `setTransform` al inicio de cada frame.
- Altura lógica 270 y ancho de cámara adaptable (D-006); física y niveles estables; la escala 3× afecta solo al renderizado, incluidos grano y HUD del jefe.
- Suavizado Canvas activo con calidad high; CSS auto en canvas/portada y anclaje de sprites sin redondeo.
- Conservar los 14 PNG transparentes HD y los JPG nativos sin reducirlos previamente.

## 3. Qué se descartó y por qué
- Ampliar el buffer sin transformar: encogería el mundo a un tercio de la pantalla.
- Cambiar coordenadas de física/niveles o acumular scale por frame: alteraría coordenadas y jugabilidad.
- Nearest-neighbor y redondeo de sprites: pierden detalle y producen saltos de posición innecesarios.
