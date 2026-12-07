# D-011 — Balance del Guardián (18 HP) y ★ SÚPER perforante

- **Estado:** vigente; sustituye el bloqueo de SÚPER en fases de D-004 y la tasa `bossHit = 8` de D-010.
- **Fecha:** 2026-12-07

## 1. Problema / medida real
- En playtest móvil real, el Guardián con 30 HP y defensas que anulaban a 0 el daño de ★ SÚPER (rayos perforantes y Cometa) hacía el combate final frustrante y deslucía el superpoder.

## 2. Decisión e invariantes
- El Guardián pasa a `18 HP` (6 HP por fase) con `invulnerable = 0.22 s`, reflejo `AU PIED` de `3 HP`, `PAC` de `2 HP` (`exposed = 6 s`) y `BUSCA` de `9 s`; sigue siendo vencible con 0 % SÚPER y habilidades base.
- En `hitBoss`, los impactos con ★ SÚPER activo (`kind === "super"` o `superTimer > 0`, vía plasma perforante o Aria Cometa) atraviesan escudo, coraza y núcleo oculto infligiendo `2 HP` por golpe sin recargar `superMeter`.
- `config.superGain.bossHit = 10` (reflejo +30 %, PAC +20 %, disparo +10 % solo con `superTimer === 0`).

## 3. Qué se descartó y por qué
- Eliminar las fases o las órdenes de Aria: se conserva el combate táctico con 0 % SÚPER y el SÚPER actúa como recompensa perforante.
- Permitir recarga de SÚPER durante Leyenda: provocaría bucle infinito de invencibilidad.
