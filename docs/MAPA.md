# MAPA de Arquitectura Viva — mision-valentina

## 1. Propósito y arranque real
- Regalo arcade mobile-first: Valentina y Aria superan tres niveles y un jefe para abrir una sorpresa editable.
- Stack: HTML/CSS + Canvas 2D + módulos ES + Web Audio. Sitio estático; no necesita BD ni backend.
- Arranque completo desde la raíz: `python -m http.server 4173 --bind 127.0.0.1`.
- URL local: `http://127.0.0.1:4173`. No abrir con `file://` (restricción de módulos ES).
- No hay instalación, compilación, librerías de runtime ni peticiones de audio local por defecto.

## 2. Módulos y piezas canónicas
- `index.html` / `styles.css`: shell, título sin spoilers, HUD, controles, pausa, orientación y pase final.
- `src/config.js`: textos del regalo, pase, canción/MP3, nombres, física y cooldowns; editar aquí.
- `src/assets.js`: única carga de los PNG/JPG, dibujo bottom-center con flip y fallback Canvas explícito.
- `src/physics.js`: AABB, centros/distancias, movimiento gravitatorio y transporte por plataformas. Reutilizar siempre.
- `src/input.js`: unión teclado + `Map<pointerId, action>`, flancos de pulsación y liberación independiente por fuente.
- `src/audio.js`: sintetizador Web Audio original, música/SFX, desbloqueo por gesto y mute persistente.
- `src/levels.js`: tres recorridos independientes de 3200 px: terrazas accesibles, azoteas con ascensores y pasarelas ascendentes; tres encuentros, tres checkpoints adicionales y seis cajas por nivel.
- `src/entities.js`: Valentina, Aria, poderes y cuatro arquetipos. Hopper reutiliza el sprite Patrol con efecto eléctrico.
- `src/boss.js`: Guardián con fases de reflejo, coraza y núcleo; solo usa las habilidades base.
- `src/game.js`: único mundo mutable, estados, oleadas, proyectiles, cajas idempotentes y restauración atómica de checkpoint.
- `src/renderer.js`: parallax sin costuras, sprites HD, efectos, plataformas y barra del jefe; buffer 1440×810 con `setTransform(3,0,0,3,0,0)` y suavizado de alta calidad. No modifica física.
- `src/finale.js`: convergencia de cajas, fuegos/confeti, dedicatoria, pase animado y reproductor tras gesto.
- `src/main.js`: integración DOM y bucle fijo 1/60 s; dt máximo 0,05 s y máximo cuatro pasos por frame.
- `assets/sprites/*.png` / `assets/bg/*.jpg`: 14 sprites transparentes HD nativos y tres fondos 1376×768, incluidos en Git; sin reducir a 64 px.

## 3. Índice de decisiones vigentes
- D-001: arcade estático, un mundo/solver, entrada por fuentes, checkpoints atómicos y audio por gesto -> docs/decisiones/001-arquitectura-arcade-estatico.md
- D-002: recorridos declarativos independientes, secretos y encuentros propios; alturas alcanzables con las habilidades base -> docs/decisiones/002-recorridos-independientes.md
- D-003: assets HD nativos, buffer 3× sobre el mundo lógico y suavizado de alta calidad -> docs/decisiones/003-renderizado-hd.md

## 4. Invariantes y verificación
- Mundo lógico 480×270 (`config`), buffer Canvas 1440×810; CSS `image-rendering: auto` en canvas y portada. Sprites anclados sin redondear para conservar movimiento subpíxel.
- Pausa manual, blur y pestaña oculta limpian entradas y reloj; reanudar requiere gesto explícito.
- 18 IDs de caja estables (seis por nivel, dos ocultas), Set persistente entre checkpoints; nueva partida lo limpia.
- Checkpoint restaura juntas Valentina, Aria, corazones, cooldowns, enemigos, plataformas, secretos y jefe; sin reotorgar cajas.
- Aria se recupera junto a Valentina si cae, queda atrás o fuera de cámara. PAC alcanza objetivos cercanos mediante AABB compartida.
- El Guardián es vencible sin cajas: AU PIED refleja; PAC abre coraza; BUSCA revela el núcleo durante siete segundos.
- Audio local solo si `localAudioUrl` está configurado. YouTube oficial `XdLmXLk5ItA` (Señor Herrero, ArdeBogotaVEVO), creado tras pulsar el botón del final.
- Verificación real y pasos reproducibles: `docs/VALIDACION.md`. Sin suites de mocks ni tests de textos.

## 5. Producción y despliegue
- Destino: GitHub Pages estático, raíz del proyecto. Todas las rutas son relativas; `.nojekyll` incluido.
- Publicación oficial: tras PR y merge en `main == origin/main`, Pages sirve la rama `main`, carpeta `/ (root)`.
- No hay comando de build. Esta entrega no ejecuta push ni publica; la URL de producción se registra al activar Pages.
