# Validación real — Edición Deluxe · 2026-12-07

## Arranque y alcance
- Stack estático completo: `python -m http.server 4175 --bind 127.0.0.1` → `http://127.0.0.1:4175`.
- 4173 estaba ocupado por otro servidor; también puede usarse el comando canónico del MAPA con un puerto libre. No existen BD, backend, dependencias de runtime ni build.
- Chromium real mediante Playwright, canal Chrome: escritorio 1920×1080 y móvil táctil 844×390 DPR 2.
- Evidencia local fuera de Git: `%TEMP%/mision-v2-deluxe/`; JSON `smoke`, `mechanics`, `combat`, `collection` e `input`, más capturas de los cinco mundos y mecánicas.
- Se usa el motor exportado por `src/main.js`. DevTools prepara posiciones/tramos y adelanta pasos de 1/60 s del mismo `Game.update`; teclado y contactos CDP llegan al Input real.
- En las comprobaciones aisladas de geometría/colección se retiran enemigos y se despejan puertas. No se ha añadido otro motor, modo de validación ni suite de mocks al repositorio.

## Recorridos, renderizado y colección
| Mundo | Cajas / ocultas | Estrellas | Mecánicas propias |
| --- | --- | --- | --- |
| Tarde de Verano | 6 / 2 | 40 | Terrazas, toldos elásticos, tutorial |
| Atardecer en La Albufera | 6 / 2 | 48 | Agua, muelles atravesables, barca móvil, nenúfares, barra |
| Magia de Colombia | 6 / 2 | 48 | Balcones, lianas, dos muros y cavernas con salida elástica |
| Noche de Neón | 6 / 2 | 48 | Ascensores, cable, plataformas frágiles |
| Camino al Escenario | 6 / 2 | 48 | Trusses, atajo subterráneo, ascensos y jefe |

- 30 IDs de caja y 232 IDs de estrella únicos; recrear el nivel produce exactamente los mismos IDs.
- Abiertas las 30 cajas mediante movimiento/contacto real, tras preparar el tramo de cada una sobre una superficie existente o en el agua. Las tres cámaras se abrieron con PAC antes de entrar; BUSCA reveló los diez secretos.
- La caja de Verano sobre el segundo toldo se alcanzó saltando desde la plaza. No se activaron mejoras para acceder a las cajas; los poderes recibidos proceden de su apertura.
- Capturados los cinco mundos en ambos tamaños; escenarios con arquitectura temática, agua/reflejos, mariposas, luciérnagas, neón y focos, plasma con estelas/anillos y sprites HD.
- Buffer 1440×810 y mundo lógico 480×270, transformación 3×, suavizado high y sprites bottom-center conservados.

## Física y secretos
- Agua: Valentina estabiliza en y≈190,23 y Aria nada junto a ella; cuatro corazones. SALTAR da brazada y permite salir a `muelle-entrada`: y=154, grounded y pies en y=188.
- La brazada inicial resultó insuficiente para el muelle; se corrigió el impulso/límite vertical y se volvió a comprobar la salida. Caja oculta bajo el muelle accesible nadando a y≈190.
- Barra: salto real engancha `barra-muelle` en y=111; desplazamiento lateral ≈45 px; SALTAR suelta con `regrabLock=0.25`, una sola carga de salto y velocidad ascendente.
- Muro sólido: bloquea X exactamente en x=843 (borde derecho 860) y también la subida desde abajo (cara inferior y=178).
- Dos disparos separados: HP 2→1→0; un PAC deja HP=0 y abre el acceso. BUSCA revela una caja cerrada sin recogerla; solo tras romper se obtiene el premio.
- Trampolín de cueva: desde y=218 impulsa hasta y≈147 con velocidad aún ascendente; salida a la superficie dentro del mundo visible.
- Plataforma frágil: inicia shake=0,75 s, colapsa quitando el soporte, emite chispas y vuelve tras 3 s.
- Transporte móvil: en 1 s Valentina y puente Neón avanzan los mismos 37,87 px; pies exactamente en y=224. Movimiento, bordes y transporte comparten el filtro de plataformas activas.

## Progreso, SÚPER y enemigos
- Una estrella real suma 5%; reintentar y tocar su mismo ID mantiene 5% y una sola estrella recogida.
- Veinte estrellas reales producen 100% y botón táctil pulsante; pulsarlo gasta la barra y activa exactamente 10 s: quedan 5 s tras 300 pasos y 0 tras otros 301.
- Morir a mitad de Leyenda conserva el tiempo restante y no recupera la carga gastada; las cajas/estrellas recogidas no se reotorgan. Replay limpia cajas, estrellas, bajas premiadas, carga y tiempo.
- Una baja suma 12%; restaurar checkpoint y volver a derrotar el mismo enemigo mantiene 12% y un único ID premiado.
- Un único rayo perforante atraviesa un escudo durante varios pasos: HP 5→2, con un único ID en su Set, sin impactos duplicados. Contacto enemigo con invulnerabilidad normal=0 conserva cuatro corazones en Leyenda.
- Cometa comparte persecución con Frenzy y respeta AU PIED/PAC/BUSCA; contra el jefe todos los golpes pasan por `hitBoss`.
- Mortero real: proyectil con gravity=350 y velocidad ascendente parabólica; AU PIED lo refleja como player/reflected y gravity=0 explícito.
- Anfibio real: salto y onda de 160 px/s, sin gravedad y a ras del suelo/superficie; dron bombardero: bomba vertical vx=0, gravity=125 y nota musical.
- Patrol, shield, hopper y drone mantienen sus comportamientos; las oleadas usan IDs estables por puerta/oleada/posición.

## Jefe, pase y controles móviles
- Arena del quinto mundo preparada en DevTools; combate íntegro con contactos táctiles CDP reales simultáneos (DISPARAR sostenido + AU PIED/PAC/BUSCA).
- Victoria pasando por fases 1→2→3, con cero cajas, cero SÚPER, cero reintentos y dos corazones restantes. Sin modificar HP, fases ni aplicar daño desde DevTools.
- Caminata táctil hasta la Caja Maestra abre FINALE; pase Arde Bogotá, 25 / 26 de junio de 2027, Valencia y contador 0/30 correcto.
- Antes del gesto de celebración: cero iframes. Tras pulsar: `https://www.youtube-nocookie.com/embed/XdLmXLk5ItA?playsinline=1&rel=0`; `localAudioUrl` vacío no solicita MP3.
- Unión de fuentes: soltar D mantiene derecha mientras su contacto táctil siga activo; touchCancel libera el pointer sin movimiento atascado.
- Blur limpia teclado/pointers y pausa; CONTINUAR reactiva la entrada por gesto. Se conserva el manejador de visibilitychange y el reloj fijo original.
- Cero excepciones JS, avisos/errores de consola y respuestas HTTP ≥400 en las comprobaciones documentadas.
- `node --check` sobre todos los módulos y `git diff --check`: sin errores.

## Recorrido del revisor y límites
1. Arranca el servidor, juega Verano y prueba ambos toldos; recoge estrellas y activa ★ SÚPER con U/Shift o el botón.
2. En Albufera entra al agua, da brazadas hasta el muelle y usa BUSCA bajo el primero; salta hacia la barra y suéltate con SALTAR.
3. En Colombia rompe los muros de x=860/2060 con dos rayos o PAC; baja, BUSCA, recoge el tesoro y usa el trampolín de salida.
4. En Neón pisa el rótulo x=715 o cabina x=1880 para comprobar colapso/retorno; prueba puente, ascensores y cables.
5. En Escenario abre el atajo x=450 y llega a la arena; refleja, muerde y busca con la barra vacía. Abre la Caja Maestra y activa la celebración.
- La colección se verificó por tramos preparados, no como una partida humana continua con todas las oleadas. El objetivo de 12–15 minutos requiere cronometraje de una primera partida humana; no se afirma haberlo medido.
- Emulación táctil de Chromium, sin dispositivo iOS/Safari físico. La reproducción externa depende de YouTube y de la conexión del destinatario.
- No se ejecutan push, PR ni despliegue desde este worktree.
