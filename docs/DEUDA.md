# Deuda Técnica Viva — mision-valentina (máx. 100 líneas)

> Inventario accionable de complejidad sobrante, duplicidades o parches pendientes de podar.
> Añade en dos líneas la deuda fuera de alcance y retírala al resolverla.

- `src/scenery.js`: las fachadas coloniales se detectan por `p.w > 300 && p.y === 164`; corte limpio: marcar `facade: true` en las pasarelas de `levels/colombia.js`.
- `src/scenery.js`: cuevas y barras se dibujan sin culling horizontal (con niveles ×2 son ~3–6 por mundo); aplicar el mismo `camera + config.width + margen`.
- Nado: el hitbox sigue vertical (17×34) aunque el sprite es horizontal; si se ajusta, hacerlo en `setCrouch`/un único helper de pose, no en el renderer.
- `levels/neon.js`: el mortero x=1310 (heredado de v3) nace sobre `ascensor-torre` y cae a él; recolocarlo sobre una superficie fija si molesta.
- Los límites del playtest (duración humana y dispositivos físicos) están documentados en `docs/VALIDACION.md`.
