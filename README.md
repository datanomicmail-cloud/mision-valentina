# Misión Secreta · Valentina & Aria

Arcade Deluxe de cinco mundos, 30 Cajas Mágicas y estrellas para regalar por enlace. HTML, Canvas 2D, módulos ES y Web Audio;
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
| Moverse                         | ← → / A D       | ◀ ▶               |
| Saltar / nadar / soltar barra   | Espacio / W / ↑ | SALTAR              |
| Disparar                        | J / X           | DISPARAR (mantener) |
| Morder / romper coraza          | K               | PAC                 |
| Defender / reflejar proyectiles | L               | AU PIED             |
| Revelar secretos / núcleo       | I               | BUSCA               |
| Modo Leyenda (10 s al 100%)     | U / Shift       | ★ SÚPER             |
| Pausar                          | P / Escape      | Ⅱ                   |

Las banderas recuperan los cuatro corazones. Caer o perderlos devuelve al último
checkpoint inmediatamente, con Aria y habilidades listas. Las cajas recogidas
no se pierden al reintentar; tampoco las estrellas ni la carga SÚPER. Cada estrella
suma 5% y cada baja nueva 12%; al 100%, activa 10 segundos de Modo Leyenda.
Las barras se agarran al saltar, el agua permite nadar y los muros se rompen con
dos rayos o un PAC de Aria. No hay límite de reintentos ni cuenta atrás.
Las tres zonas de guardianes de cada nivel se abren al completar sus oleadas.

## Personalización y publicación

Edita **`src/config.js`**: dedicatoria, firma, nombres, pase, fecha, ciudad y canción.
El MP3 es opcional: configura `finale.localAudioUrl` solo si has añadido ese archivo;
vacío usa YouTube y no pide ningún MP3. La canción se activa con un botón en el final.

En GitHub Pages, selecciona **Deploy from a branch → main → / (root)** tras integrar
el PR. `.nojekyll` permite servir todos los archivos tal cual. No hace falta workflow,
paquete npm, token ni build. Tanto `/` como la ruta de proyecto de Pages funcionan
porque todos los recursos son relativos. No se ha publicado desde esta rama.

Consulta `docs/MAPA.md` para los módulos e invariantes y `docs/VALIDACION.md` para
la comprobación realizada y el recorrido de revisión. La sorpresa vive únicamente
en el final: el título y los metadatos de compartir mantienen el misterio.
