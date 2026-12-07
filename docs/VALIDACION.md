# Validación real — v3 Valencia · 2026-12-07 (corrección 1 incluida)

## Arranque y alcance
- Stack estático completo: `python -m http.server 4181 --bind 127.0.0.1` → `http://127.0.0.1:4181`.
- No necesita BD, backend, instalación ni build. `node --check` sobre todos los módulos y `git diff --check` sin errores.
- Chromium real, canal Chrome, con Playwright: escritorio 1920×1080 y móvil táctil 844×390 DPR 2.
- Corrección 1: `%TEMP%/mision-v3-valencia/r1/` (`review-r1.json`, capturas `gate-*`, `finale-*`, `nitdelfoc-*`).
- Evidencia local fuera de Git: `%TEMP%/mision-v3-valencia/`; JSON `smoke`, `flows`, `gates`, `enemies`, `audio-save`, `lifecycle`, `review`, `geometry` y capturas de mundos, pausa, portada, enemigos y final.
- Se usa el único motor exportado por `src/main.js`; DevTools prepara tramos/posiciones y llama a las reglas reales o adelanta pasos de 1/60 s. No hay otro mundo, mocks ni suite de tests añadida al repo.
- Cero excepciones JS y respuestas HTTP ≥400 en el origen local. Los escenarios de almacenamiento deshabilitado generan los avisos explícitos esperados.
- El embed oficial se creó sin errores HTTP/JS; Chrome emitió un aviso WebGPU de powerPreference en Windows al cargar el reproductor externo.

## Pausa y persistencia
- Constructor con almacenamiento vacío no crea partida; recargar una partida guardada conserva exactamente su JSON y savedAt hasta la siguiente escritura autorizada.
- Recogidas una caja y una estrella reales y derrotado un enemigo con combat: carga 17%, tres Sets con un ID cada uno; primer checkpoint posterior guardado automáticamente.
- Pausa → GUARDAR Y SALIR → recargar → CONTINUAR conserva nivel, checkpoint, caja, estrella, baja y 17% de carga; superTimer=0. Comprobado en ambos tamaños.
- Reconstrucción de los 20 checkpoints en ambos tamaños: personajes en el punto declarado, puertas anteriores despejadas y snapshot reutilizable mediante respawn.
- Reiniciar checkpoint tras gastar la carga conserva 0% y el tiempo Leyenda restante (~4,43–4,45 s); mantiene la caja, sin recargar SÚPER.
- Corrección 1 · CONTINUAR en los 20 checkpoints: invulnerabilidad 1,6 s, enemigo más cercano ≥166 px (antes 29–61 px en Colombia CP2/Escenario CP3), 0 corazones perdidos en 1,6 s sin moverse; respawn conserva ≥166 px. Guardar muestra «✦ Checkpoint guardado».
- Reiniciar desde nivel 1 y NUEVA PARTIDA limpian Sets, carga, tiempo y localStorage. La transición real al segundo nivel guarda stage=1/checkpoint=0.
- P/Esc pausan y continúan incluso con un botón enfocado; pausa limpia entradas. Taps reales en los botones nuevos y contacto táctil sostenido mueven a Valentina ~35 px sin atascar la entrada.
- 15 guardados inválidos rechazados: tipos/rangos, IDs desconocidos/duplicados, arrays nulos, carga no numérica/fuera de rango y fecha inválida; formato válido aceptado.
- Chrome con `--disable-local-storage` (sin sustituir métodos): la misión arranca, guardar falla de forma explícita y mantiene la pausa; nunca anuncia éxito.
- La Caja Maestra elimina el guardado al entrar en FINALE; replay empieza desde nivel 1 sin volver a ofrecer el final.

## Refuerzos y enemigos
- Ejercitadas las 15 puertas, 81 oleadas y 243 materializaciones con Game.updateGates y daño real de combat para avanzar por oleadas.
- Corrección 1: cada puerta con Valentina quieta pegada a la puerta, en el centro y en el punto de activación (45 recorridos). Cada refuerzo entra en cámara por sí solo (máx. 5,2 s: escudos de Colombia desde la izquierda), se derrota con combat al verse y las 45 puertas se completan en ≤39 s; 0 refuerzos sin ver; distancia mínima al materializar 181 px.
- Entradas lejanas sustituidas por superficies conectadas (más allá de la puerta o fondo del lago); Neón estación y tres pasarelas de Escenario se prolongan hasta su vecina y se retira `bajada-arena`. Script geométrico: todas las entradas terrestres con soporte y alguna segura para cada posición de activación (paso 0,5 px).
- Antes, el mortero de Albufera-orilla flotaba hasta un nenúfar y el freno de bordes lo dejaba fuera de cámara; los refuerzos ya no se frenan en bordes.
- Antes de 0,65 s no aparecen refuerzos. Pendientes impiden incrementar wave/abrir puerta; enemigos vivos también. Cada oleada conserva tres IDs únicos deterministas.
- Invadida una entrada en cada puerta: se reubica al otro extremo y su temporizador vuelve a 0,65 s. Todas las materializaciones observadas mantienen ≥180 px horizontales entre centros.
- Captura y respawn con pendientes conservan IDs, posiciones y temporizadores de la cola de cada puerta.
- Marcadores visibles en la entrada o borde de cámara; retirado el spawn y=60. Las entradas de suelo corresponden a superficies existentes y las de agua/vuelo a su medio.
- Corregidos dos precolocados: patrulla de Escenario sobre la pasarela (antes quedaba debajo) y mortero de Colombia separado del último checkpoint (antes solapaba la reaparición).
- Barrido de selección cada 0,5 px en las 15 arenas: siempre existe entrada segura; con la regla «segura más cercana» la mínima observada es 181 px. Las 30 entradas terrestres y 23 precolocados terrestres tienen soporte; ningún enemigo solapa los 20 puntos de reaparición.
- Enemigo fuera del rango permanece en su coordenada declarada; entra en IA al alcanzar camera+520 y permanece activo para poder completar la arena aunque se aleje de cámara.
- Eel: patrulla senoidal entre y≈223–237 dentro del agua de Albufera; charge 0,70 s y shock ≈0,45 s (resolución 1/60 s). Sobre el halo no daña; dentro baja 4→3 corazones.
- Dos colisiones reales de plasma derrotan la anguila y premian su ID; el tucán cae ante una orden PAC ejecutada por Aria.
- Toucan: desplazamiento inicial 0,54 px, aviso 0,55 s, arco rasante hasta y≈135 y remonte en 1,25 s; vuelve a patrulla sin salto de posición.
- Sprites regionales, halo/chispas y aviso de picado capturados en escritorio y móvil; ambos evitan el solver terrestre.

## Audio
- Audio.update medido con AudioContext real: summer 97 BPM (paso 0,309278 s), lagoon 81 (0,370370 s), colombia 180 (0,166667 s); neon/stage 120 y boss 158 conservan sus motivos.
- Tonalidades/arreglos: F#m con riff grave sincopado, B mayor con B–G#m–E–F# y arpegio cálido, D mayor con D–A7–G–Bm–A7, punteo y bajo alterno.
- Por defecto stageAudioUrls={} no solicita audio ni genera 404; victoria reutiliza Audio.fanfare.
- Slot opcional comprobado con audio WAV real generado temporalmente y URL explícita: reproduce por gesto, pausa detiene currentTime, continuar reanuda, mute silencia/detiene y cambiar pista libera el medio anterior.
- No se incluyen grabaciones comerciales; la personalización MP3 acepta el archivo que configure el usuario.

## Final CAC y ciclo de vida
- Apertura por el flujo real de la Caja Maestra con la arena preparada como vencida; no se repite aquí la batalla integral del Guardián ya documentada en Deluxe.
- Fondo CAC 1376×768 cargado, pase ARDE BOGOTÁ · Viernes 25 de junio de 2027 · Valencia, dedicatoria de config y enlace oficial XdLmXLk5ItA conservados.
- Corrección 1 · Nit del Foc (`src/fireworks.js`): salva inicial de 5 carcasas y ráfagas de 2–3 cada 0,35–0,65 s; mezcla `lighter`; crisantemos de 110–150 filamentos con estela de 8 puntos (cola tenue, tramo intenso y núcleo blanco), sauces dorados con purpurina en cascada, palmeras bicolor, corazones, crackle, destello radial y reflejo ondulado recortado a los estanques reales del fondo (línea de agua proyectada desde la imagen cover).
- Rendimiento headless (raster software): 57 fps en 1920×1080 y 60 en 844×390 en régimen normal; picos de 34/40 fps con el cielo lleno tras agrupar el dibujo por color/opacidad (antes 13,8/20 con un gradiente por chispa). `prefers-reduced-motion`: 1 cohete cada 2,2 s, 40 filamentos, sin crackle.
- Sin iframe antes del gesto; activar la celebración crea `https://www.youtube-nocookie.com/embed/XdLmXLk5ItA?playsinline=1&rel=0`.
- Visibilidad real comprobada conectando por CDP con no_defaults=True: Playwright normal fuerza foco/visibilidad y no sirve para comprobar ocultación real.
- Corrección 1: CDP puro desde Node sobre Chrome con ventana: oculta → document.hidden=true y canvas sin píxeles; visible → la salva se relanza (1.017 → 245.464 píxeles en 1,4 s); Volver a jugar deja 0 canvas y #finale oculto.
- Cambiar a otra pestaña produce document.hidden=true y canvas completamente transparente; volver reanuda la animación con reloj reiniciado.
- DOMDebugger registra 3 listeners visibilitychange durante el final y 2 tras replay (los del motor/input). Canvas retenido queda transparente e invariable tras cerrar: RAF cancelado y listener retirado.

## Recorrido del revisor y límites
1. Arranca en 4181, recoge caja/estrellas, supera la primera puerta y alcanza la bandera; pausa, guarda/sal, recarga y continúa.
2. Desde pausa prueba ambos reinicios; el de checkpoint conserva carga gastada y el de nivel 1 borra el progreso.
3. En Albufera busca la primera anguila en x≈480; espera el destello cian/dorado y esquiva el halo por arriba. En Colombia el primer tucán patrulla en x≈540.
4. Activa una puerta y muévete hacia el marcador: debe cambiar de extremo y volver a avisar; nunca abrir antes de resolver pendientes/enemigos.
5. Escucha las tres primeras pistas y prueba mute/pausa; en el final observa CAC/reflejos, cambia de pestaña y usa Volver a jugar.
- No se afirma una partida humana continua ni se ha medido su duración. Oleadas, restauraciones y enemigos se validaron por tramos preparados con las reglas reales.
- La base Deluxe (física, secretos y jefe táctil sin SÚPER) conserva su evidencia en la versión anterior de este documento en Git; v3 añade los flujos detallados arriba.
- Móvil emulado en Chromium; quedan fuera dispositivos físicos y Safari/iOS. MP3 de producción requiere configurar un archivo real; la reproducción de YouTube depende de su servicio/conexión.
- No se ejecutan push, PR ni despliegue desde este worktree.
