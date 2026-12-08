# D-011 — Balance del Guardián (26 HP siempre dañable) y ★ SÚPER perforante

- **Estado:** vigente; sustituye el bloqueo a 0 daño de fases de D-004/D-010 para impedir cualquier soft-lock en el combate final.
- **Fecha:** 2026-12-08

## 1. Problema / medida real
- En playtest móvil real, si el Guardián quedaba con coraza en Fase 2 o núcleo oculto en Fase 3 fuera de alcance de PAC/BUSCA (270–320 px en arena de 680 px), el retorno mudo a 0 daño bloqueaba al jugador a mitad de vida impidiendo terminar el juego.

## 2. Decisión e invariantes
- El Guardián (`26 HP` por tercios) **nunca bloquea el daño a 0**: disparar normal en cualquier fase siempre inflige al menos `1 HP` (cadencia `0.65 s` cuando está protegido, `0.30 s` cuando está expuesto).
- Las órdenes de Aria potencian y aceleran el combate cubriendo toda la arena: reflejo `AU PIED` (`3 HP`), `PAC` (`2 HP`, rango `680 px`, rompe coraza durante `6 s` incluso si `invulnerable > 0`) y `BUSCA` (`7.5 s`, rango `750 px`).
- En `hitBoss`, ★ SÚPER atraviesa defensas infligiendo `1 HP` cada `0.65 s` sin recargar `superMeter`; `config.superGain.bossHit = 7`. Al chocar contra palcos en `move`, invierte dirección.

## 3. Qué se descartó y por qué
- Mantener retornos mudos de 0 daño por fase: generaba bloqueos reales en móvil si fallaba PAC/BUSCA por distancia.
- Permitir recarga de SÚPER durante Leyenda: provocaría bucle infinito de invencibilidad.
