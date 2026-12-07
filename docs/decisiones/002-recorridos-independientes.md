# D-002 — Recorridos con identidad propia

- **Estado:** vigente
- **Fecha:** 2026-12-07

## 1. Problema / medida real
- En 5a94dea los tres niveles copiaban plataformas, cajas, enemigos, puertas y checkpoints; cambiar el fondo no cambiaba la experiencia.
- Las nuevas azoteas y pasarelas tienen checkpoints elevados: sus banderas deben coincidir con la superficie de reaparición.

## 2. Decisión e invariantes
- Cada nivel declara su propio recorrido completo en `levels.js`; solo `createLevel` inicializa los campos de ejecución comunes.
- Verano ofrece terrazas y huecos cortos; Neón, azoteas separadas y movimientos horizontales/verticales; backstage, pasarelas ascendentes y elevadores hasta una arena llana.
- Se conservan 3200 px, seis cajas con IDs estables (dos ocultas), encuentros orgánicos (D-006) y tres checkpoints adicionales por nivel.
- Cajas, plataformas y huecos se alcanzan con salto/doble salto base; los poderes no son llaves obligatorias.
- Las alturas de checkpoint definen también la posición de bandera y efecto, usando el mismo mundo y solver.

## 3. Qué se descartó y por qué
- Mapear una geometría común con otro tema o añadir solo un par de plataformas móviles: repetía el mismo recorrido.
- Resolver saltos con poderes obligatorios, teletransportes de progreso o una segunda física: permite bloqueos y rompe D-001.
- Detalles y límites de la comprobación real en `docs/VALIDACION.md`.
