# D-010 — Carga SÚPER por daño efectivo al Guardián

- **Estado:** parcialmente sustituida por D-011 (`bossHit` pasa a 10 y SÚPER atraviesa defensas con 2 HP; se conserva `hitBoss`/`gainSuper` solo con `superTimer === 0`).
- **Fecha:** 2026-12-07

## 1. Problema / medida real
- El combate final no recargaba SÚPER al dañar al Guardián; la carga dependía de recompensas del recorrido.
- Chrome real en escritorio y móvil emulado confirma reflejos de 2 HP y golpes efectivos de 1 HP en fases 2/3.

## 2. Decisión e invariante
- `config.superGain.bossHit = 8`; `hitBoss` llama a `gainSuper(world, config.superGain.bossHit * damage)` inmediatamente después de restar vida y solo si `world.progress.superTimer === 0`.
- Se conservan todos los retornos previos por jefe ausente/muerto/invulnerable, escudo, coraza o núcleo oculto; ningún impacto rechazado carga.
- Reflejo de 2 HP: +16 %; golpe efectivo de 1 HP: +8 %; `gainSuper` conserva el único tope de 100 %.
- Leyenda sigue respetando las fases y sus golpes no recuperan carga mientras dura el modo.

## 3. Qué se descartó y por qué
- Premiar al disparar o colisionar antes de `hitBoss`: permitiría cargar sobre defensas cerradas o durante invulnerabilidad.
- Añadir otro cálculo de carga, despachador o barra para el jefe: duplicaría `gainSuper` y su límite.
- Cargar durante Leyenda: concedería recuperación gratuita del recurso gastado.
