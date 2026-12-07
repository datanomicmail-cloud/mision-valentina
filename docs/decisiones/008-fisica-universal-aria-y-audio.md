# D-008 — Física universal, Albufera nivelada, Aria y audio limpio

- **Estado:** vigente; actualiza física/agua de D-004/D-007 y anguilas de D-005; agarre/ataques de Aria precisados por D-009.
- **Fecha:** 2026-12-07

## 1. Problema / medida real
- Las superficies unidireccionales permitían atravesar techos/muelles; hacerlas sólidas cerraba cuatro salidas subterráneas. El ascensor del backstage tapaba su propia entrada y dos ascensores de Neón comprimían al equipo contra el suelo.
- Aria sobrescribía posición en AU PIED/recuperación y velocidad vertical en PAC/Frenzy; perseguía a Valentina sobre vacíos sin aterrizaje. Tres aguas entre diques daban profundidades incoherentes.
- El destello y el plasma tenían orígenes distintos; el oscilador arrancaba con ganancia no nula y los MP3 usaban preload none.

## 2. Decisión e invariantes
- `activePlatform` gobierna las cuatro caras de todas las superficies: solver, postura, agarre lateral y plasma. No existe `solid`. `moveBody` conserva transporte relativo, subdivide el movimiento y resuelve contactos simultáneos hacia espacio libre sin expulsar bajo el suelo.
- Pozos abiertos sobre cada resorte; camino de Palmas prolongado como recepción, foco fuera del pozo del backstage y ascensores A/D de Neón con espacio inferior para la postura de pie. Se retira el ascensor redundante de la entrada del backstage.
- Albufera: una zona `{x:280,y:160,w:5620,h:100}`, orillas a 152; fondos 216→230→244→258→244→230→216. Contenido recolocado, mismos IDs de cajas/estrellas; anguilas usan el solver y agua/reflejos usan clip rectangular.
- `aria.js` contiene estado/órdenes y planificación de apoyos por parábola y movimiento futuro; `entities.js` queda para Valentina. Un único `moveBody` ejecuta todos los modos. Sin apoyo alcanzable, Aria frena; una recuperación solo comienza completamente fuera de pantalla y aterriza en un sólido seguro, nunca en Valentina colgada.
- Aria transmite `dive` al solver al acompañar un buceo; sprite de superficie con cabeza fuera, cabeceo, espuma en patas y estela. El renderer no muta física.
- Revisión: agachada camina al 45 % para salir de techos bajos y `setCrouch` la levanta al quedar libre. PAC/Frenzy/Cometa interceptan blancos elevados con un impulso balístico inicial y apoyo previsto; D-009 retira exigir el arco completo libre en ataque, conservando `platformAfter`/`moveBody`.
- Ante obstáculos nadando, Aria busca salto aunque Valentina siga en el agua; sin arco libre bucea debajo. Un salto ascendente no se cancela por seguir tocando agua y todos los despegues se inicializan en un único punto.
- `muzzlePos` centraliza bala y destello; colgada usa dx=12*facing, y+7 y `valentina_hang_shoot` a altura 38 durante 0,35 s.
- Se copian los seis MP3 lineales suministrados a 192 kbps (Señor Herrero sin los 4,72 s iniciales). Preload auto; SFX/synth con ataque 5 ms y cola 0,0001, bus master→lowpass 2800 Hz→compresor→salida. Los MP3 conservan su reproductor único.

## 3. Qué se descartó y por qué
- Flags solid, techos atravesables, solver especial para Aria y teletransportes visibles: divergen de las colisiones reales.
- Impulsar Aria continuamente hacia el objetivo o hacia Valentina colgada: inventa vuelo sin apoyos; los saltos se planifican y conservan su parábola.
- Diques y láminas a varias alturas, plataformas dibujadas como agua profunda o reflejos sin clip: contradicen la geometría.
- Loudnorm dinámico, MP3 recompresos desde los anteriores y un segundo origen del cañón: degradan sonido y alineación. Se reutilizan las exportaciones verificadas y el sprite HD suministrados.

## 4. Verificación
- Chrome real desktop y táctil emulado, motor/medios reales: recorridos, 35 checkpoints, cuatro salidas, contactos/móviles, nado/buceo, cañón y jefe/final. Evidencia y límites en `docs/VALIDACION.md`.
- Revisión: salida agachada a ambos lados de tres techos, nueve ataques modo×volador y cinco nenúfares a ambos lados desde aproximación/contacto, en ambos tamaños; sin penetraciones ni errores.
