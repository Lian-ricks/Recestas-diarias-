# Motor 3D (prueba)

Estilo todo en 3D, hecho con Three.js:
- un presentador 3D (modelo libre CC0 del kit «7X 3D Shorts») prepara la receta en una cocina realista, mientras suena la voz;
- en «en qué te ayuda», el cuerpo sale en rayos X con huesos y músculos.

- `escena/film.js`: la escena. `window.frame(t)` dibuja el segundo `t` y devuelve un JPEG.
- `escena/datos.json`: tiempos de la voz (`voz`, `pal`, `escenas`) y textos del guion, sacados de `proyectos/<id>/tiempos.json` y `guion.json`.
- `render.cjs`: render en paralelo con el Chromium del sistema, más subtítulos ASS centrados y la voz.

Voz clonada (`mi_voz`), con el mismo motor que Historias Militares: Qwen3-TTS en la CPU, unos 15 minutos por vídeo. Cada línea se comprueba con Whisper y se repite si no dice el texto.

```bash
bash herramientas/voz_clon_setup.sh
/opt/qwentts/bin/python voz/narrar_clon.py proyectos/<id>/guion.json proyectos/<id>/voz_clon
python3 voz/alinear.py proyectos/<id>/guion.json proyectos/<id>/voz_clon motor3d/escena/voz proyectos/<id>/tiempos_clon.json voz
```

Después hay que volver a generar `escena/datos.json` a partir de `tiempos_clon.json` y `guion.json`.

```bash
node motor3d/render.cjs motor3d/escena motor3d/escena/voz/completo.wav descargas/salida.mp4 4
```

Ahora mismo la escena está hecha a mano para el «Batido de plátano, avena y ajonjolí». Para que el lote diario la use, falta que cada receta genere sus propios pasos (utensilios, ingredientes y movimientos).

Créditos de los recursos: `CREDITOS-kit-7x.txt`.

## Reglas de las tomas

- Las manos agarran cada objeto por su borde (`agarra`): vaso y cartón por el lado, cuchara por el mango, bol por el borde.
- `fuera()` mide la punta real de los dedos y recoloca el brazo para que no entre en la jarra, los frascos, el bol ni la encimera.
- En reposo los brazos caen detrás de la encimera.
- Los pasos se ven en un plano medio, con la cámara alta y la cara dentro del cuadro; la cámara sigue a la mano que trabaja.
- El primer plano de la licuadora llega cuando ya está tapada.
- En el plano de ingredientes, cada etiqueta sale cuando la cámara pasa por su ingrediente.
