# Reglas de Ingeniería de este Repositorio (Fábrica)

Este repositorio se gobierna bajo la Fábrica: ningún commit ni push entra directo en `main`; todo cambio va en su rama `tarea/<slug>`, se valida en uso real (BD + Backend + Frontend) y entra por PR manteniendo `local == GitHub == producción`.

## Antes de tocar una sola línea de código
1. Lee `docs/MAPA.md`: contiene la arquitectura actual, las piezas canónicas que **debes reutilizar** y el **Índice de Decisiones Vigentes**.
2. Si vas a tocar un área cubierta por una decisión vigente (`D-NNN`), abre `docs/decisiones/NNN-*.md` para conocer **por qué se diseñó así y qué enfoque descartado no debes reintroducir**.
3. Revisa `docs/DEUDA.md` por si la zona que tocas tiene deuda registrada que puedas limpiar de raíz o no empeorar.

## Principios obligatorios al construir
- **Simplificar y reutilizar antes que añadir:** Prohibido apilar capas, adaptadores, flags de compatibilidad o segundos despachadores sobre algo que no funciona. Si sustituyes un camino, borra el viejo en el mismo commit.
- **Higiene radical de tests:** Prohibido añadir tests con mocks, `SimpleNamespace`, `inspect.getsource` o `assert` de textos/prompts. Si tropiezas con tests heredados desactualizados o acoplados a código retirado, **elimínalos**. La validación real es probar el flujo completo levantando la aplicación.

## Antes de cerrar tu entrega en `tarea/<slug>`
1. **Progreso:** Añade arriba en `docs/PROGRESO.md` 1-3 líneas con qué hiciste, por qué y qué código viejo simplificaste o retiraste.
2. **Decisiones (anti-regresión):** Si tomaste o cambiaste una decisión arquitectónica/de negocio, crea su ficha corta en `docs/decisiones/NNN-*.md` (≤ 40 líneas) y actualiza el índice vigente en `docs/MAPA.md`.
3. **Deuda técnica:** Si limpiaste deuda existente, bórrala de `docs/DEUDA.md`. Si detectaste deuda fuera del alcance de tu tarea, apúntala en 2 líneas en `docs/DEUDA.md` en vez de meter un parche oculto.
