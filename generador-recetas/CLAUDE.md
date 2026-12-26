# Panel «Remedios naturales»: reglas para Claude

Este proyecto hace vídeos verticales (1080×1920, 30 fps, de 20 a 60 s) de **recetas naturales**: remedios caseros (jugos, infusiones, tés, caldos, batidos), comidas y postres sanos, con DR. Salud hablando a cámara y la preparación en una cocina vista de frente. Es solo contenido de recetas: **sin marcas, academias ni ventas**; la única llamada a la acción es la del cierre (guardar, compartir y comentar).
1. **Gancho**: DR. Salud habla a cámara en su cocina (plano frontal con profundidad) con el remedio en la encimera; al final la cámara entra al vaso.
2. **Ingredientes**: «Solo necesitas esto», con etiquetas verdes.
3. **Pasos**: 3 a 6 pasos muy cortos en la cocina vista de frente (pared de azulejos oscuros, encimera de madera), con etiquetas de cantidad.
4. **En qué te ayuda** (2 o 3 escenas de BENEFICIO, las dibuja el motor con `kit/cuerpo.tsx` al estilo de los canales de ciencia animada): el cuerpo en rayos X, el órgano se enciende, la cámara entra, el nutriente viaja del alimento al órgano y este pasa de preocupado a feliz, con etiquetas que saltan en su palabra. Solo con beneficios de `prompts/beneficios.md`.
5. **Cierre**: DR. Salud otra vez a cámara con la receta terminada: el remate, una línea para guardar o compartir con un motivo concreto (salen sus iconos) y una pregunta de dos opciones («¿Fría o caliente?», salen como botones).

**Honestidad en salud (en los guiones que escribes tú):** solo beneficios con respaldo general y prudente («hidrata», «aporta vitamina C», «tiene potasio»); los usos populares se cuentan como tradición («en México se toma para…»). Nunca digas que cura, previene enfermedades, desintoxica, «limpia» órganos, quema grasa o sustituye al médico, ni en el guion ni en textos dibujados. Nada de ganchos tramposos («solo ven mis vídeos quienes dan me gusta»).

**DR. Salud (personaje fijo):** el presentador de plastilina de todos los vídeos. La **primera escena (gancho) y la última (cierre) las pone el motor** (`kit/estudio.tsx`): DR. Salud hablando a cámara en su cocina, moviendo la boca con la voz. **No escribas esas dos escenas ni las de BENEFICIO** (las que llevan `organo`); escribe solo ingredientes y pasos, en la cocina vista de frente.

**Guion del audio:** si la persona da un guion o un audio de referencia, la voz dice ese texto **tal cual**, palabra por palabra; solo se reparte en escenas. Se le añaden al final 1 o 2 escenas de BENEFICIO y el cierre (líneas marcadas `"añadida": true`), solo con la tabla de beneficios.

**Motor de retención:** los guiones que escribes tú siguen el MOTOR DE RETENCIÓN de `prompts/guion.md`: apertura por fricción, escritura inversa (primero el remate), apuestas tempranas, 3 o 4 giros cada 10–15 s, cierre con payoff y autochequeo de gancho, cronómetro y densidad. Si el tema no da para giros reales, propón descartarlo en vez de estirarlo.

**Remedios en el kit:** el «plato» suele ser `bebida` (`VasoAlto` con `color`, `hielo` y `pajita`) o `sopa` (`TazaF` o `Cuenco` con `Vapor`). Lo que no está en `kit/frente.tsx` (tetera, rodaja de sandía…) dibújalo tú en `escenas.tsx` como SVG simple, de perfil y apoyado en la encimera.

Todo se dibuja con código: no hay fotos, ni IA de imagen o vídeo, ni emojis.

El panel (`servidor.mjs`) te llama con `claude -p` en cuatro momentos:
- para dar 6 remedios;
- para escribir el guion;
- para poner las emociones de ElevenLabs;
- para escribir el código de las escenas de la receta.

Responde **solo** lo que pide cada prompt.

## Cuando la persona te escribe en el chat «instalar», «abrir» o «iniciar»

Esto aplica solo en una conversación normal con la persona, nunca cuando te llama el panel.
- **instalar**:
  1. Revisa que haya Node.js 20 o más nuevo y Python 3.10 o más nuevo. Si falta alguno, instálalo con winget.
  2. Ejecuta `npm install --no-fund --no-audit`.
  3. Instala los paquetes de Python: `python -m pip install faster-whisper soundfile numpy scipy pyloudnorm kokoro-onnx==0.6.1 "av<15"`.
  4. Si faltan los efectos, genéralos con `python herramientas/sfx_cocina.py`.
- **abrir**:
  1. Arranca `node servidor.mjs` en segundo plano.
  2. Cuando diga «listo en http://localhost:4555», abre esa dirección.
  3. Explica el uso en 3 líneas:
     - en «Categoría», elige la categoría, la variante, el tono (clásico, curioso o sorprendente) y la duración;
     - elige uno de los 6 remedios;
     - revisa el guion, sube la voz de ElevenLabs (o usa Kokoro) y pulsa «Crear el vídeo». El MP4 se copia solo a Descargas.

## Cuando escribes las escenas de una receta

- Escribe **un solo archivo**: `motor/src/episodios/<id>/escenas.tsx`. No toques:
  - `motor/src/kit/`, `Video.tsx`, `final.tsx`, `capas.tsx`;
  - `ep.ts`, `actual.ts` ni los JSON.
- Escribe las escenas del medio del guion (ingredientes y pasos). La primera y la última las pone el motor con DR. Salud a cámara, y las de BENEFICIO (con `organo`) las pone `kit/cuerpo.tsx`; no las escribas.
- **Lo que ya pone el motor; no lo dibujes:** el gancho y el cierre con DR. Salud (con los iconos del CTA), los subtítulos cinéticos centrados (con las *palabras clave* en cursiva) y la música.
- **Nunca** dibujes logos, nombres de marca, de canal o de academia, flechas de «toca aquí» ni nada de venta.
- **ESTILO «FRENTE»** (el de todos los vídeos): la cocina se ve **de frente**, como un escaparate. Pared de azulejos azul oscuro con flores, encimera de madera a la altura `TOPE` (1060) y los recipientes **de pie sobre ella**, vistos de lado: bol de vidrio, licuadora, olla de barro con ventana para ver dentro, sartén en la hornilla, vaso alto, taza, plato. Lo del kit `frente.tsx` ya tiene ese estilo; lo que falte dibújalo tú igual (formas planas, de perfil, apoyadas en `TOPE`, con `Apoyo` para la sombra). **No** uses `Mundo`, `Mano` ni las piezas vistas desde arriba de `cocina.tsx`.
- **Referencia obligatoria:** `motor/referencia/frente-batido/escenas.tsx`. Copia su forma de trabajar: un plano por paso centrado en UN recipiente, lo que cae se queda dentro (acumulación), etiquetas de cantidad (`Chip`) en la palabra exacta y un plano de transición cuando la frase no es de cocina (calendario, reloj, ventana con el sol, mapa sencillo).
- Tus escenas deben ser **funciones puras del tiempo `t`**: lo que dibujas en `t` depende solo de `t`, sin estados ni azar no fijado (usa `rnd(semilla)`).
- El **primer fotograma de tu primera escena** viene justo después de que la cámara entra al vaso del doctor: empieza con un plano lleno (nunca vacío).
- `t` está en **segundos absolutos** del vídeo. Nunca escribas segundos a mano. Usa:
  - `V("s03a").s` y `V("s03a").e`: inicio y fin de una línea de voz;
  - `esc("s03").s` y `esc("s03").e`: inicio y fin de una escena;
  - `en("s03a", 0.6)`: el 60 % de una línea, por ejemplo cuando se dice la palabra «ajo» al final de la frase. Si `tiempos.json` trae `pal` (tiempos por palabra), puedes usar `palabras("s03a")[i][0]`.

### Contrato del archivo

```tsx
import React from "react";
import { Frente, Chip, BolVidrio, Cuenco, Licuadora, LIC_FONDO, LIC_BOCA, VasoAlto, Jarra, ChorroF, CaeF, Cucharita, Hornilla, OllaF, SartenF,
  TablaF, CuchilloF, Colador, TazaF, PlatoF, PasaF, Listo, Apoyo, Vapor, Ing, F, TOPE, mezcla,
  C, FONT_SANS, GUION, V, esc, en, k, io, outC, lerp, pop, anima, vaiven, rnd, clamp } from "../../kit";
import type { Sfx } from "../../Video";

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02 /* …una por escena de la receta */ };
export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [{ s: "chorrito", t: en("s03a", 0.2) }];
```

- Cada escena devuelve `<Frente t={t} id="s03" cx={540} base={1.3} encima={<Chip … />}>…</Frente>`: un SVG de 1080×1920 con el fondo ya puesto. Dentro van los recipientes en coordenadas de pantalla con la base en `y = TOPE`. `base` es el zoom (1 = tamaño real; 1.25 para la licuadora; 1.45 para un bol o un vaso), anclado en la encimera; `z` es el acercamiento lento durante la escena; `cx` la x que queda en el centro. `encima` es la capa sin zoom: los `Chip`.
- **Composición**: el recipiente principal va centrado, de pie en la encimera (entre y 450 y 1060 en pantalla). Los subtítulos van debajo (1180 a 1400) y los `Chip` a `y = 1500` (o arriba, `y = 230`, para tiempos con `barra`). Nada importante por debajo de 1600.
- **Lo que cae desde arriba** entra desde fuera de la pantalla (y negativa) y se queda dentro del recipiente. Los líquidos se vierten con `Jarra` (inclinada con `giro`) y `ChorroF`.

### El kit de frente (`motor/src/kit/frente.tsx`)

- `Frente` (lienzo y plano), `FondoFrente`, `TOPE`, la paleta `F` y `mezcla(a, b, u)` para cambiar de color al cocinar o licuar.
- `Chip t at texto [x y barra hasta]`: etiqueta de cantidad o tiempo («½ TAZA DE PASAS», «10 MIN» con `barra` de 0 a 1). Una por paso, en la palabra de la cantidad. Textos en MAYÚSCULAS, máx. 22 caracteres.
- Recipientes (todos con `x` y base en `TOPE`; children = contenido, con la base del recipiente en `y=0` y arriba negativo):
  - `BolVidrio` (`ancho`, `nivel`, `color`, `id`), `Cuenco` de cerámica (`color`, `lleno` = montículo que asoma), `VasoAlto` (`nivel`, `color`, `espuma`, `pajita`, `hielo`), `TazaF` (`liquido`, `vapor`, `t`), `PlatoF` (`color` del montículo);
  - `Licuadora` (`nivel`, `color`, `licua` 0..1 sacude, `tapa` 0..1); su fondo está en `LIC_FONDO` y la boca en `LIC_BOCA`;
  - `Hornilla` (fuego de gas, `on`) con `OllaF` encima (`nivel`, `color`, `hierve` 0..1 hace burbujas; tiene una ventana para ver dentro; ponle `Vapor` encima) o `SartenF` (`capa`, `color`, `chisporrotea`);
  - `TablaF` (children encima, superficie en y=-40) con `CuchilloF` (`corta` 0..1) para picar.
- Acciones: `Jarra` (vaso o jarra que vierte, `giro` hasta ~105), `ChorroF`, `CaeF` (trozos que caen y se quedan: `forma` pasa, grano, cubo, rodaja u hoja), `Cucharita` (entra, se inclina y vacía en `at`), `Colador`, `Listo` (anillo y brillo en «listo»).
- De los demás archivos del kit sirven: `Ing` (ingredientes enteros puestos de pie sobre la encimera, p. ej. un limón o un ajo junto al recipiente), `Vapor`, las curvas y `rnd`.

### Sonidos (`SONIDOS`)

Pon solo los de tu receta: plato, pop (cada ingrediente o etiqueta), hervor, chisporroteo (algo cae en la sartén caliente), corte, rallar, chorrito, remover, molinillo, whoosh, ding (en «listo»), click y tic. El motor los deja ≥12 dB por debajo de la voz; no subas `v` por encima de 1,3.

### Calidad mínima (mira la referencia)

- **Escena de ingredientes**: los de `GUION.ingredientes` de pie sobre la encimera (con `Ing` o dibujados), **GRANDES**: que llenen el ancho de la pantalla (cada uno de unos 220–300 px de alto en pantalla; usa `base` 1.6 o más, o `Ing` con `s` alto). Máximo 3 o 4 a la vez: si son más, entran en 2 tandas (los primeros salen por un lado y entran los siguientes). Entran uno tras otro con `pop` (empieza 0,3 s antes de `esc("s02").s`), con un pop cada uno y UN solo `Chip` con el nombre del último que entró.
- **Cada paso se VE**: lo que dice la frase pasa en pantalla en ese momento, con su `Chip` de cantidad o tiempo.
- **Acumulación**: lo que se echó se queda dentro hasta el final; al licuar o cocinar cambia de color con `mezcla`.
- **Cámara viva**: cada escena es un plano nuevo (otro recipiente u otro `cx`/`base`), con acercamiento lento (`z`).
- **Último paso**: «… y listo» con `Listo` y un ding.

## LOTE DIARIO (5 vídeos al día en Google Drive)

Cuando te pidan «el lote diario» (lo lanza una tarea programada cada noche), haz esto. Sin preguntas: es automático.

1. **Preparar**: en `generador-recetas/`, si falta `node_modules`, `voz/modelo` o el modelo de Whisper, instala como en «instalar». Arranca el panel en segundo plano (el motor usa solo el Chromium de `/opt/pw-browsers`): `node servidor.mjs &` y espera a «listo».
2. **Fecha**: la de República Dominicana, `TZ=America/Santo_Domingo date +%F` (AAAA-MM-DD). Si `registro-lotes.json` ya tiene un lote con esa fecha, no hagas otro (son 5 vídeos al día, no más): termina diciendo que el de hoy ya estaba hecho.
3. **Drive**: hay dos carpetas «Remedios Caseros», una dentro de la otra:
   - **Salida** (la de fuera, id `1vz0bRAM1gwkF4XJFIJifyE02-2qpDR0d`): aquí van las subcarpetas con fecha y `registro-lotes.json`.
   - **Material** (la de dentro, id `1ffGlkf90awG1nCwjtJJwzT6i0HVUN_nY`): los reels de referencia, en pares `….720p.mp4` (imagen) y `….audio.mp4` (voz). No escribas nada aquí.
   El registro está en el repositorio: `generador-recetas/registro-lotes.json`, con `audiosUsados` (ids de Drive), `titulos` (recetas ya hechas) y `lotes`. Hay una copia en la carpeta de salida de Drive, pero el conector no puede editar su contenido: manda la del repositorio.
4. **Vídeos 1 y 2 · remedios**: busca en la carpeta de material con `parentId = '1ffGlkf90awG1nCwjtJJwzT6i0HVUN_nY' and title contains 'audio'` 2 audios que no estén en `audiosUsados`, descárgalos (el conector los guarda en archivos) y ejecuta `node herramientas/video.mjs audio <archivo>` con cada uno. La voz dice su texto tal cual y se le añade la parte «en qué te ayuda». Si ya no quedan audios sin usar, haz esos remedios con `idea "Remedios de la abuela"` (u otra categoría de remedios) y dilo en el resumen.
5. **Vídeos 3 y 4 · comidas**: 2 veces `EVITAR="<titulos separados por | >" node herramientas/video.mjs idea "Comidas naturales" "<variante>"`, con 2 variantes distintas, rotando (Desayunos, Almuerzos rápidos, Cenas ligeras, Con legumbres, Bowls y ensaladas, Sopas y cremas).
6. **Vídeo 5 · postre**: igual con `"Postres naturales"` (Sin azúcar añadida, Con fruta, Sin horno, Con avena, Con cacao, Helados naturales).
   Cada comando imprime en su última línea un JSON con `id`, `titulo`, `video` (ruta del MP4 de 1080×1920) y `redes` (`titulo`, `descripcion`, `hashtags`). Si uno falla, reinténtalo una vez; si vuelve a fallar, sigue con los demás y dilo en el resumen.
7. **Revisar subtítulos antes de subir**: de cada vídeo saca una tira con dos fotogramas por segundo de la zona de subtítulos (`ffmpeg -i video.mp4 -vf "fps=2,crop=1080:420:0:1100,scale=360:-1,tile=4x30" -frames:v 1 tira.jpg`) y mírala. Cada trozo debe leerse limpio: sin restos de la frase anterior debajo, sin letras cortadas, sin palabras que no estén en el guion y sin tapar etiquetas. Si un vídeo falla, vuelve a renderizarlo con `node motor/_rerender.mjs <id>` (conserva escenas y voz) y revisa otra vez; si sigue mal, no lo subas y dilo en el resumen.
8. **Subir**: crea (o reutiliza si ya existe) la subcarpeta con la fecha dentro de la carpeta de salida. El conector solo acepta archivos de hasta ~7 MB: comprime antes cada vídeo con `herramientas/para_drive.sh <video.mp4> <video_drive.mp4>` (sigue en 1080×1920) y sube el `video_drive.mp4` con `create_file` (`base64Content` = referencia `sha256:<hash>:<ruta>`, `contentMimeType: video/mp4`, `disableConversionToGoogleType: true`), con el nombre `1 - Remedio - <titulo>.mp4`, `2 - Remedio - …`, `3 - Comida - …`, `4 - Comida - …`, `5 - Postre - …`.
9. **Hoja para redes**: en la misma subcarpeta crea la hoja «Publicaciones <fecha>» con `create_file` (`textContent` en CSV, `contentMimeType: text/csv`; se convierte en Hoja de cálculo de Google). Columnas: `N.º, Tipo, Archivo, Título, Descripción, Hashtags`. Si `redes` falta, escríbelos tú: título de máx. 70 caracteres con gancho, descripción de 2-3 frases naturales y 8-12 hashtags en español.
10. **Registro**: añade los ids de los audios usados, los 5 títulos y el lote (fecha e id de la carpeta) a `generador-recetas/registro-lotes.json` y haz commit. En Drive, manda a la papelera la copia vieja (`trash_file`, busca `title = 'registro-lotes.json'` en la carpeta de salida) y sube la nueva con `create_file`.
11. **Resumen**: termina con los 5 títulos, el enlace de la subcarpeta y cualquier fallo.
