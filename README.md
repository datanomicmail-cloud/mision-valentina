# Misión Secreta · Valentina & Aria

Arcade Deluxe de cinco mundos largos, 30 Cajas Mágicas y estrellas para regalar por enlace. HTML, Canvas 2D, módulos ES y Web Audio;
sin instalación, servidor de aplicación, base de datos ni compilación.

Desde la raíz del repositorio:

```sh
python -m http.server 4173 --bind 127.0.0.1
```

Abre **http://127.0.0.1:4173**. Se necesita HTTP: abrir `index.html` con `file://`
no permite cargar módulos ES en los navegadores. En móvil, usa horizontal;
el aviso también permite continuar en vertical.

| Acción                          | Teclado         | Táctil              |
| ------------------------------- | --------------- | ------------------- |
| Moverse                         | ← → / A D       | Joystick ← →        |
| Agacharse / bucear / soltarse   | ↓ / S           | Joystick abajo      |
| Saltar / brazada / impulso      | Espacio / W / ↑ | SALTAR              |
| Disparar                        | J / X           | DISPARAR (mantener) |
| Morder / romper coraza          | K               | PAC                 |
| Defender / reflejar proyectiles | L               | AU PIED             |
| Revelar secretos / núcleo       | I               | BUSCA               |
| Modo Leyenda (10 s al 100%)     | U / Shift       | ★ SÚPER             |
| Pausar                          | P / Escape      | Ⅱ                   |

Las banderas recuperan los cuatro corazones. Caer o perderlos devuelve al último
checkpoint inmediatamente, con Aria y habilidades listas. Las cajas recogidas
no se pierden al reintentar; tampoco las estrellas ni la carga SÚPER. Cada estrella
suma 1,5 %, cada baja nueva 4 % y cada caja 6 %; al 100 %, activa 10 segundos de Modo Leyenda.
Agacharse esquiva láseres altos. Las barras se agarran al saltar (abajo suelta, SALTAR
impulsa), en el agua se nada y se bucea hacia abajo, y los muros se rompen con dos rayos
o un PAC de Aria. No hay límite de reintentos ni cuenta atrás.

## Personalización y publicación

Edita **`src/config.js`**: dedicatoria, firma, nombres, pase, fecha, ciudad y canción.
La banda sonora vive en `assets/audio/` y se asigna en `stageAudioUrls`; la canción del final
(`finale.localAudioUrl`) suena sola al abrir la Caja Maestra y el botón la pausa o reanuda.
Si se vacía esa URL, el botón abre el vídeo oficial de YouTube.

En GitHub Pages, selecciona **Deploy from a branch → main → / (root)** tras integrar
el PR. `.nojekyll` permite servir todos los archivos tal cual. No hace falta workflow,
paquete npm, token ni build. Tanto `/` como la ruta de proyecto de Pages funcionan
porque todos los recursos son relativos. No se ha publicado desde esta rama.

Consulta `docs/MAPA.md` para los módulos e invariantes y `docs/VALIDACION.md` para
la comprobación realizada y el recorrido de revisión. La sorpresa vive únicamente
en el final: el título y los metadatos de compartir mantienen el misterio.
