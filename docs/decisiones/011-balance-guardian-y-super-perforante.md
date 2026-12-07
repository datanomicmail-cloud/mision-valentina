# D-011 — Balance del Guardián (26 HP) y ★ SÚPER perforante

- **Estado:** vigente; sustituye el bloqueo de SÚPER en fases de D-004 y la tasa `bossHit = 8` de D-010 (calibrado al término medio tras playtest real).
- **Fecha:** 2026-12-07

## 1. Problema / medida real
- Con 30 HP y SÚPER bloqueado a 0 daño el combate era demasiado duro; con 18 HP y SÚPER de 2 HP cada 0,22 s caía en ~2 s.

## 2. Decisión e invariantes
- El Guardián queda en `26 HP` (fases por tercios) con `invulnerable = 0.35 s`, reflejo `AU PIED` de `2 HP`, `PAC` de `1 HP` (`exposed = 5 s`) y `BUSCA` de `7.5 s`; vencible con 0 % SÚPER y habilidades base.
- En `hitBoss`, los impactos con ★ SÚPER activo (`kind === "super"` o `superTimer > 0`, vía plasma perforante o Aria Cometa) atraviesan escudo, coraza y núcleo oculto infligiendo `1 HP` por impacto con `invulnerable = 0.85 s` (máx. ~10 HP / ~1 fase por activación de 10 s) sin recargar `superMeter`.
- `config.superGain.bossHit = 7` (reflejo +14 %, golpe fase 2/3 +7 % solo con `superTimer === 0`).

## 3. Qué se descartó y por qué
- Eliminar las fases o las órdenes de Aria: se conserva el combate táctico con 0 % SÚPER y el SÚPER actúa como ventaja de ~1 fase sin derretir al jefe de golpe.
- Permitir recarga de SÚPER durante Leyenda: provocaría bucle infinito de invencibilidad.
