# D-001 — Arcade estático y un único mundo

- **Estado:** vigente
- **Fecha:** 2026-12-06

## 1. Problema / medida real
- El regalo debe abrir desde WhatsApp en móvil, con multitouch y sin instalar ni mantener servicios.
- Los assets existentes son PNG transparentes orientados a la derecha y tres fondos JPG; se comprobaron en Chromium real.
- El navegador debe conservar el control tras cancelaciones, pausas, caídas y reintentos sin perder el regalo.

## 2. Decisión e invariantes
- HTML + Canvas de altura lógica 270 (ancho adaptable y buffer 3× según D-006), módulos ES y Web Audio; Pages sirve directamente los archivos.
- Un solo mundo en `Game.world`; solver de gravedad/plataformas y AABB compartidos en `physics.js`.
- Acumulador 1/60 s, delta ≤0,05 y maxSteps=4; pausa en blur/visibilitychange limpiando reloj y entradas.
- Entrada = unión de teclas físicas y Map de pointers; cada fuente se libera independientemente.
- Cada caja tiene ID estable y un Set evita dobles premios, también después de morir.
- El checkpoint reemplaza atómicamente personajes, corazones/cooldowns y entidades; el Set recogido permanece.
- Aria se recupera automáticamente; el jefe exige reflejo, mordida y búsqueda sin depender de poderes.
- Textos finales en config; MP3 solo explícito y YouTube oficial tras gesto. Mute guardado localmente.
- Sprites bottom-center con flip horizontal; carga fallida usa dibujo seguro y aviso explícito.

## 3. Alternativas descartadas
- Frameworks, bundlers, backend y BD: no aportan al juego estático y complican Pages.
- Física separada para perro/enemigos, estados paralelos de prueba o despachadores de compatibilidad: producen divergencias.
- Sondeo automático de MP3, autoplay de medios externos o nombre del concierto en metadatos: errores de red/spoilers evitables.
- Mocks, snapshots y tests de código como texto: se valida jugando el motor real en navegador.
