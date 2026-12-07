# Comprobación real — nitidez HD y corrección 1 de v1 arcade

## Nitidez HD · 2026-12-07

- Servidor real: `python -m http.server 4173 --bind 127.0.0.1`; sin BD, backend ni build.
- Chromium real mediante Playwright: escritorio 1280×720 y 1920×1080; móvil táctil 844×390 con DPR 2.
- Portada y partida capturadas en los tres tamaños, con inspección visual; también se cargaron los tres temas desde `Game.loadStage` del motor real.
- Confirmados en ejecución buffer 1440×810, config 480×270, transformación `[3,0,0,3,0,0]`, suavizado activo/high y CSS auto en canvas y personajes de portada.
- 17 assets cargados en cada contexto, cero errores/avisos de consola, excepciones JS, peticiones fallidas o respuestas HTTP ≥400.
- Movimiento real por teclado (con salto/disparo) y por contacto táctil CDP; los personajes avanzan con el motor existente.
- Confirmadas dimensiones nativas y transparencia de los 14 PNG; tres JPG 1376×768. `node --check` válido en todos los módulos ES y `git diff --check` sin errores.
- Evidencia local fuera del repo: `%TEMP%/mision-nitidez-hd/` (12 capturas y `report.json`). Es emulación Chromium Retina; no se ha probado un iPhone físico.

## Corrección 1 de v1 arcade

Fecha: 2026-12-07. Servidor estático real en Windows:
`python -m http.server 4173 --bind 127.0.0.1` → `http://127.0.0.1:4173`.
No existen BD/backend, instalación ni build en esta arquitectura.

## Recorridos comprobados

Datos inspeccionados desde los módulos que carga Chromium; cada nivel declara
sus propias plataformas, cajas, enemigos, puertas y checkpoints en `levels.js`.
Las coordenadas de las cajas son su esquina superior izquierda.

| Nivel | Plataformas / móviles | Cajas ocultas (x, y) | Puertas (x) | Checkpoints adicionales (x, y) |
| --- | --- | --- | --- | --- |
| Tarde de Verano | 16 / 0 | (500, 118), (1370, 104) | 835, 1760, 2650 | (960, 208), (1980, 208), (2785, 208) |
| Noche de Neón | 21 / 3 | (830, 64), (2075, 70) | 1060, 1990, 2560 | (1100, 186), (2220, 162), (2870, 208) |
| Camino al Escenario | 23 / 3 | (1180, 88), (2050, 52) | 735, 1630, 2530 | (940, 170), (1960, 132), (2770, 208) |

- Verano: suelo amplio, huecos de 50/60 px, terrazas accesibles y secretos inicial/medio; tutorial reposicionado junto a sus mecánicas.
- Neón: azoteas a distintas cotas, huecos de 80–120 px, puente horizontal, dos ascensores y secretos sobre rótulos/cabina DJ. Peldaño intermedio hacia la antena del cine para evitar un salto vertical al límite.
- Backstage: pasarelas principales a y=242/224/204/184/166/146, dos elevadores y un puente móvil; descenso a una arena llana desde x=2680.
- 3200 px por nivel, seis cajas y dos ocultas en cada uno; 18 IDs únicos conservados. Distribuciones de enemigos propias: 7/8/9 enemigos iniciales.

## Ejecutado en navegador real

- `node --check` sobre los doce módulos ES: sintaxis válida.
- Chromium mediante Playwright: escritorio 1280×720 y móvil táctil 844×390 (DPR 2); carga del sitio y sus 17 assets sin errores de aplicación ni respuestas HTTP fallidas.
- Cruzados los 15 huecos principales mediante teclado y salto/doble salto base, sin poderes, caídas ni reintentos. En backstage también se comprobó la conexión mediante puente móvil y bajada a la arena.
- Alcanzadas las 42 plataformas adicionales desde superficies previas del propio nivel con salto/doble salto; los secretos se revelaron con BUSCA. El peldaño del cine admite un salto simple.
- Abiertas individualmente las 18 cajas por contacto después de saltar desde una superficie previa, incluidas las seis ocultas reveladas con BUSCA; ningún salto requirió Turbo.
- Las seis plataformas móviles transportan a Valentina manteniendo sus pies exactamente en la superficie. En un segundo, puente Neón: +36,36 px horizontales; ascensor torre: +28,69 px verticales; elevador cables: +23,30 px verticales; puente de escena: +25,82 px horizontales. También se comprobaron ascensor club y elevador tramoya.
- Activados al caminar los nueve checkpoints adicionales y provocada una caída en cada uno: retorno a las coordenadas de la tabla, cuatro corazones, Aria cercana y cooldowns en cero. Las banderas y su efecto respetan también la altura de cada superficie.
- Inspección visual de los tres temas, secretos altos y checkpoints; sin errores de consola.

Las posiciones de partida de cada salto/caja y los accesos a checkpoints se
prepararon mediante DevTools sobre `Game.world`; para aislar la accesibilidad se
retiraron los enemigos y se despejaron las puertas de esos tramos. Movimiento,
colisiones, revelado, premios y reaparición se ejecutaron con el motor y las
entradas reales. El reloj del navegador se adelantó ejecutando todos sus frames;
no se añadieron tests, mocks, otra física ni modos de juego de validación.

## Jefe y canción

- Arena preparada desde el checkpoint final; combate íntegro con contactos táctiles simultáneos reales vía CDP (DISPARAR sostenido + AU PIED/PAC/BUSCA).
- Victoria pasando por las tres fases, sin cajas, poderes ni corazones extra, con dos corazones restantes y cero reintentos.
- Fase 2: una mordida PAC abrió la coraza y el disparo sostenido agotó sus seis puntos de fase dentro de los 4,5 s de apertura. Se mantuvo la cadencia existente de una nota cada 1,75 s, sin ráfagas; no fue necesario modificar el jefe ni añadir excepciones defensivas.
- Caminata hasta la Caja Maestra y final visible en móvil; antes del gesto de celebración, cero iframes. Tras pulsar, iframe `https://www.youtube-nocookie.com/embed/XdLmXLk5ItA?playsinline=1&rel=0`, sin petición MP3.
- Verificación HTTP directa del [oEmbed oficial de YouTube](https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=XdLmXLk5ItA&format=json): título «Arde Bogotá - Señor Herrero (Lyric Video)», autor `ArdeBogotaVEVO`. `src/config.js` sigue siendo la única fuente editable del vídeo.

## Recorrido del revisor

1. Arranca el servidor y pulsa Start; corre, dispara y prueba el doble salto por las terrazas de Verano.
2. Usa BUSCA cerca de (500, 118) y (1370, 104), sube y abre las cajas; completa las tres puertas.
3. En Neón, cruza las azoteas y prueba puente/ascensores; busca sobre el rótulo (830, 64) y junto al club (2075, 70).
4. En backstage, sigue las pasarelas ascendentes, busca en (1180, 88) y (2050, 52) y baja a la arena. Déjate caer tras una bandera elevada para comprobar su reaparición.
5. En móvil horizontal, mantén DISPARAR: refleja notas con AU PIED, rompe coraza con PAC y revela núcleo con BUSCA. Abre la Caja Maestra y activa la celebración para comprobar la canción.

## Límites

- Emulación táctil de Chromium, no dispositivo físico iOS/Safari. La reproducción del vídeo depende de YouTube y de la conexión del destinatario.
- Los recorridos nuevos se verificaron por tramos, no en una partida humana continua con todas las oleadas; un recorrido automático de combate no completó Neón. No se ha cronometrado una primera partida móvil de 8–10 min.
- Pages aún no publicado: corresponde al PR/merge del coordinador, sin push desde este worktree.
