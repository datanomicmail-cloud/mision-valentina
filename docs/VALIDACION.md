# Comprobación real — v1 arcade

Fechas: 2026-12-06 / 07. Servidor estático real en Windows:
`python -m http.server 4173 --bind 127.0.0.1` → `http://127.0.0.1:4173`.
No existen BD/backend ni build en esta arquitectura.

## Ejecutado
- `node --check` sobre los doce módulos ES: sintaxis válida.
- Chromium real mediante Playwright, escritorio 1280×720/800 y móvil táctil 844×390 (DPR 2), además de 390×844 vertical.
- Carga del sitio y los 17 assets: sin errores de aplicación, consola ni respuestas HTTP fallidas.
- Movimiento, disparo mantenido, doble salto; inspección del motor real confirmó coyote, rechazo de tercer salto y buffer al aterrizar.
- Plataforma móvil transportó a Valentina 32,28 px en 30 pasos; los pies conservaron exactamente la altura de la plataforma.
- Dos/cuatro contactos simultáneos reales vía protocolo táctil de Chromium: correr, disparar, saltar y PAC, con pointerId distintos.
- Teclado + toque en la misma acción: cancelar el toque conserva la tecla; soltar la tecla libera la acción.
- Blur limpia ambas fuentes y pausa; reanudar no deja movimiento retenido. Aviso vertical y continuar sin scroll/zoom de página.
- BUSCA reveló caja/plataforma secreta; recoger y volver a abrir el mismo ID mantuvo el contador en 1.
- Los cuatro poderes activaron sus tiempos (10/10/8 s), barras de HUD y protección de un golpe/+1 corazón.
- Caída con un corazón y Aria fuera del mundo: retorno a x=1030 con cuatro corazones, Aria cercana y cooldowns en cero; caja recogida conservada.
- Disparos frontales bloquearon un guardia sin quitar salud; PAC retiró coraza, causó daño y dejó aturdimiento visible.
- Pisotón eliminó un Patrol sin perder corazones y provocó rebote; Frenzy eliminó un Shield; Escudo Corazón absorbió el primer golpe y el siguiente sí restó salud.
- Recorridos con teclado por plataformas, huecos, oleadas y transiciones entre niveles; se comprobó también muerte/reintento durante encuentros.
- Conteo de datos en el navegador: tres recorridos de 3200 px; seis cajas y dos ocultas por nivel; 18 IDs únicos; inicio + tres checkpoints cada uno.
- Guardián completo en navegador móvil usando solo J/K/L/I, sin cajas, poderes ni corazones extra: fases 1→2→3→derrota, dos corazones restantes y cero reintentos.
- Apertura de Caja Maestra al caminar a ella, convergencia, 55 confetis/56 chispas de fuegos, pase y dedicatoria visibles en móvil y escritorio.
- Antes de activar la celebración: cero iframe/audio local. Tras pulsar, iframe oficial `WO5R0arTKXA`; ninguna petición MP3 ni error HTTP/consola.
- Rejugar elimina el iframe y limpia las cajas; mute se conserva al recargar la página.

Las posiciones cercanas a cajas/checkpoints y al jefe se prepararon con DevTools
sobre `Game.world`; las habilidades, física y transiciones usaron el motor y los
controles reales. No se añadieron tests, mocks ni un modo alternativo de simulación.

## Recorrido del revisor
1. Pulsa Start; mantén derecha + disparar, salta dos veces y prueba PAC contra guardias.
2. Usa BUSCA cerca de los destellos turquesa; salta a la plataforma revelada y abre su caja.
3. En los drones, pulsa AU PIED cuando se acerquen las notas; observa su rebote al emisor.
4. Cruza una bandera y déjate caer: Aria, corazones y órdenes deben recuperarse juntos.
5. Completa las tres zonas de oleadas, avanza y repite en Neón/backstage.
6. Jefe: refleja tres notas; rompe coraza con PAC y dispara; revela núcleo con BUSCA y dispara.
7. Camina hasta la Caja Maestra, activa la canción y comprueba pase, dedicatoria y rejugar.

## Límites
- Emulación táctil de Chromium, no dispositivo físico iOS/Safari. La reproducción real del vídeo depende de YouTube y de la conexión del destinatario.
- La duración de 8–10 min es orientativa según exploración y reintentos; no se ha cronometrado una primera partida humana en móvil.
- Pages aún no publicado: corresponde al PR/merge del coordinador, sin push desde este worktree.
