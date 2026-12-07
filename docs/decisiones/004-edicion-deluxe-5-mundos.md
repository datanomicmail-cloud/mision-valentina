# D-004 — Edición Deluxe: cinco mundos y progreso persistente

- **Estado:** vigente (reenganche, «sin botón de descenso» y carga +5/+12 sustituidos por D-007; colisiones/agua por D-008; bloqueo de SÚPER en fases del jefe por D-011)
- **Fecha:** 2026-12-07

## 1. Problema / medida real
- v1 acoplaba jefe, pistas y contadores a tres mundos/18 cajas; no distinguía sólidos de plataformas atravesables.
- Nuevos secretos necesitan impedir premios tras muros cerrados; estrellas y carga no pueden explotarse al restaurar un checkpoint.
- Chromium confirmó salida nadando al muelle tras ajustar la brazada; un rayo perforante sobre un escudo reduce 5→2 HP una sola vez.

## 2. Decisión e invariantes
- Cinco recorridos propios en `levels.js`: Verano, Albufera, Colombia, Neón y Escenario; 30 cajas y estrellas con ID estable.
- Mantener un mundo y solver: superficies resueltas por ejes (D-008 elimina las unidireccionales); `activePlatform` también gobierna transporte, bordes y disparos.
- Una pulsación de salto por paso, con precedencia excluyente agarre > nado > suelo/aire; reenganche bloqueado 0,25 s y sin nuevo botón de descenso.
- Agua/cavernas dentro de 270 px, fondo seguro, muelles de cuatro caras y pozos sobre trampolines de salida (D-008); los muros se rompen con dos rayos o un PAC.
- `requiresBlockId` gobierna premios incluso cuando BUSCA ya reveló la caja.
- `Game.progress` queda fuera del snapshot: cajas, estrellas, bajas premiadas y carga/tiempo SÚPER nunca retroceden con una muerte; replay limpia todo.
- Bajas de enemigos precolocados tienen ID determinista; estrella +5, baja +12 y tope 100. SÚPER dura 10 s sin pausar su duración durante hitstop.
- Plasma perforante conserva un `Set hitIds` por proyectil; AU PIED elimina explícitamente la gravedad del mortero reflejado.
- Cometa reutiliza persecución de Aria y respeta órdenes manuales; `hitBoss` sigue filtrando todas las fases. Victoria base táctil verificada con dos corazones.
- `isFinalStage`, `masterChest`, `totalBoxes` y pistas nominales eliminan índices mágicos; `boss` no es una pista de nivel.
- 21 sprites y cinco fondos HD suministrados amplían el catálogo de D-003; buffer 3× adaptable (D-006) y smoothing high se conservan.
- Separar combate, IA, proyectiles, coleccionables y escenografía por dominio, sin despachadores paralelos. Hitstop solo se consume en `game.js`.

## 3. Qué se descartó y por qué
- Física alternativa para agua/Aria o controles nuevos: divergen del solver compartido y complican el mando móvil.
- Guardar carga en checkpoints o generar IDs por reintento: permite recuperar SÚPER gastado y farmear bajas.
- Solo revelar cajas tras muros o ignorar sólidos al disparar: permite premios sin abrir el acceso.
- Saltarse fases con Cometa/SÚPER o exigir mejoras para el jefe: rompe la victoria con habilidades base.
- Repetir geometría y cambiar fondos, conservar hardcodes o dibujar efectos mutando física: reintroduce los fallos de v1.
