# D-006 — Móvil, apuntado y recorrido continuo

- **Estado:** vigente
- **Fecha:** 2026-12-07

## 1. Problema / medida real
- En móvil físico el marco 16:9 reducía el juego, los botones eran pequeños y dos flechas separadas podían retener dirección.
- Las barreras verticales obligaban a resolver oleadas y parecían obstáculos imposibles de saltar.

## 2. Decisión e invariantes
- START/CONTINUAR y ⛶ solicitan fullscreen nativo y orientación horizontal; el rechazo deja jugar en el viewport disponible.
- Pantalla horizontal táctil o de altura ≤540 ocupa 100vw×100dvh. Altura lógica 270 y buffer 3×; el ancho visible se adapta, sin estirar personajes ni recortar el suelo.
- Cámara, activación de enemigos, proyectiles y escenografía usan el mismo config.width visible. Física y niveles mantienen sus coordenadas.
- Un pad captura cada pointerId y cambia izquierda/derecha al cruzar el centro. Liberación local/global, cancelación, pérdida de captura, blur y ocultación limpian entradas.
- Se conserva unión teclado/pointers y liberación independiente al disparar y deslizar a la vez. Órdenes ≥58 px y acciones ≥62 px en táctil; pistas de teclado solo en PC.
- Al disparar se busca el blanco vivo más cercano (enemigo, jefe o bloque rompible activo) a ≤280 px del origen del plasma, con dx*facing≥−12 y ángulo entre −72°/+25°.
- Un único vector apunta al centro del blanco; sin blanco, centro horizontal. Triple/SÚPER suman ±0,18 rad al mismo ángulo, manteniendo velocidades 340/410 px/s y sus colisiones/fases. Estela y núcleo siguen vx/vy reales.
- Los cinco niveles declaran 83 enemigos de los nueve arquetipos; al colocarlos queda un hueco horizontal ≥165 px entre sus cuerpos y cada checkpoint.
- Checkpoint y salida dependen de la posición; solo el Guardián protege la Caja Maestra. No quedan barreras, oleadas, entradas ni colas en estado/snapshot/renderer.
- Guardado conserva su clave y valida únicamente IDs existentes. Partidas antiguas que incluyan bajas de encuentros retirados se rechazan; no hay migración ni validador paralelo.

## 3. Qué se descartó y por qué
- Estirar el canvas 16:9 deforma el arte; encajarlo introduce bandas y reduce personajes. Se amplía la cámara a escala uniforme.
- Dos flechas, cancelación solo local o cambiar dirección solo en pointerdown retienen gestos al deslizar o abandonar el control.
- Añadir botones para apuntar, proyectiles que persiguen blancos o abanicos con distinta rapidez por ángulo: complica móvil y cambia colisiones; solo se orienta el disparo al nacer.
- Abrir barreras automáticamente o dejar colas inactivas mantiene un segundo camino muerto; se eliminan por completo.
- D-006 sustituye las reglas de encuentros de D-002/D-005; siguen vigentes su geometría independiente, guardado, enemigos regionales, audio y final.
