# D-009 — Aria al talón, PAC y agarre por boca

- **Estado:** vigente; precisa seguimiento/ataques/agarre de Aria en D-008.
- **Fecha:** 2026-12-07

## 1. Problema / medida real
- AU PIED conservaba el salto pendiente y solo corría a 165 px/s; PAC duraba 0,7 s, ignoraba blancos apoyados elevados y vetaba ataques por colisiones posteriores al mordisco.
- Aria esperaba bajo barras sin poder acompañar a Valentina; cuatro enemigos nacían en pasillos cerrados, sobre huecos o pegados a muros.

## 2. Decisión e invariantes
- Un único movimiento con `moveBody`; AU PIED cancela el salto anterior, corrige el talón hasta 320 px/s, copia facing y acompaña el despegue sin impulsos verticales continuos.
- PAC dura 1,15 s como máximo y termina ~0,15 s después de morder una vez. Selección única de blancos visibles a ≤320 px de Valentina, priorizando enemigos delante; velocidad máxima 460 px/s y margen 14 px.
- Ataques balísticos contra cualquier blanco elevado con apoyo previsto; el solver resuelve los contactos con sólidos. Los blancos apoyados se interceptan preferentemente descendiendo para superar el borde de su plataforma.
- Aria reutiliza `canHang`/`hanging`/`regrabLock`: salta a barras alcanzables, acompaña el desplazamiento y salta a la siguiente liana; ABAJO deja caer. Estado plano clonable; sprite suministrado `aria_hang` balanceado por su boca, sin mutar física en el renderer.
- `clearArc` sigue filtrando navegación, recuperación y saltos hacia barras; se retira exclusivamente su veto del arco completo de ataque.

## 3. Qué se descartó y por qué
- Recolocar a Aria sobre Valentina o sostenerla con correcciones verticales por frame: atraviesa sólidos e inventa vuelo.
- Una física propia de cuerdas o un segundo despachador de blancos: duplica las piezas canónicas.
- Exigir aire libre hasta aterrizar al atacar: una plataforma o bloque del blanco cancela precisamente el salto que permite morderlo.

## 4. Verificación
- Chrome real escritorio/táctil: cinco lianas en ambos sentidos, barras de cuatro mundos, seguimiento, ataques elevados/bloques y 70 regresiones; evidencia y límites en `docs/VALIDACION.md`.
