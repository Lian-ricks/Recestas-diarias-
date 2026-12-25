# Panel «Remedios naturales»: reglas para Claude

Este proyecto hace vídeos verticales (1080×1920, 30 fps, de 20 a 60 s) de **recetas naturales**: remedios caseros (jugos, infusiones, tés, caldos, batidos), comidas y postres sanos, con DR. Salud hablando a cámara y la preparación vista desde arriba. Es solo contenido de recetas: **sin marcas, academias, ventas ni llamadas a la acción**.
1. **Gancho**: DR. Salud habla a cámara en su cocina (plano frontal con profundidad) con el remedio en la encimera; al final la cámara entra al vaso.
2. **Ingredientes**: «Solo necesitas esto», con etiquetas verdes.
3. **Pasos**: 3 a 6 pasos muy cortos, vistos desde arriba, con las manos de plastilina del DR. Salud que preparan sobre una encimera de madera.
4. **En qué te ayuda** (2 o 3 escenas de BENEFICIO, las dibuja el motor con `kit/cuerpo.tsx` al estilo de los canales de ciencia animada): el cuerpo en rayos X, el órgano se enciende, la cámara entra, el nutriente viaja del alimento al órgano y este pasa de preocupado a feliz, con etiquetas que saltan en su palabra. Solo con beneficios de `prompts/beneficios.md`.
5. **Cierre**: DR. Salud otra vez a cámara con la receta terminada, el remate y una pregunta para que comenten («¿Lo tomarías?»).

**Honestidad en salud (en los guiones que escribes tú):** solo beneficios con respaldo general y prudente («hidrata», «aporta vitamina C», «tiene potasio»); los usos populares se cuentan como tradición («en México se toma para…»). Nunca digas que cura, previene enfermedades, desintoxica, «limpia» órganos, quema grasa o sustituye al médico, ni en el guion ni en textos dibujados. Nada de ganchos tramposos («solo ven mis vídeos quienes dan me gusta»).

**DR. Salud (personaje fijo):** el presentador de plastilina de todos los vídeos. La **primera escena (gancho) y la última (cierre) las pone el motor** (`kit/estudio.tsx`): DR. Salud hablando a cámara en su cocina, moviendo la boca con la voz. **No escribas esas dos escenas ni las de BENEFICIO** (las que llevan `organo`); escribe solo ingredientes y pasos, vistos desde arriba. En ellas solo se ven sus manos: las `Mano` del kit ya son sus manos de plastilina con la manga de la bata.

**Guion del audio:** si la persona da un guion o un audio de referencia, la voz dice ese texto **tal cual**, palabra por palabra; solo se reparte en escenas. Se le añaden al final 1 o 2 escenas de BENEFICIO y el cierre (líneas marcadas `"añadida": true`), solo con la tabla de beneficios.

**Motor de retención:** los guiones que escribes tú siguen el MOTOR DE RETENCIÓN de `prompts/guion.md`: apertura por fricción, escritura inversa (primero el remate), apuestas tempranas, 3 o 4 giros cada 10–15 s, cierre con payoff y autochequeo de gancho, cronómetro y densidad. Si el tema no da para giros reales, propón descartarlo en vez de estirarlo.

**Remedios en el kit:** el «plato» suele ser `bebida` (usa `Vaso` con `color`, `hielo` y `rodaja`) o `sopa` (taza o cuenco caliente con `Vapor`). Lo que no está en el kit (licuadora, tetera, taza, colador, rodaja de sandía…) dibújalo tú en `escenas.tsx` como SVG simple con la paleta `C`, visto desde arriba.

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
- **Lo que ya pone el motor; no lo dibujes:** el gancho y el cierre con DR. Salud, los subtítulos cinéticos centrados (con las *palabras clave* en cursiva) y la música.
- **Nunca** dibujes logos, nombres de marca, de canal o de academia, flechas de «toca aquí» ni nada de venta.
- **Cocina del plato**: ambienta con objetos de su cocina dibujados por código (palillos, wok con `Sarten`, cuenco de soja, esterilla de bambú, tortillas…). Si algo no está en el kit, dibújalo tú en el mismo `escenas.tsx` como SVG simple con la paleta `C` (formas planas, sombra suave con `Sombra`), con el mismo estilo cenital.
- Tus escenas deben ser **funciones puras del tiempo `t`**: lo que dibujas en `t` depende solo de `t`, sin estados ni azar no fijado (usa `rnd(semilla)`).
- El **primer fotograma de tu primera escena** viene justo después de que la cámara entra al vaso del doctor: empieza con un plano cercano y lleno (nunca vacío).
- `t` está en **segundos absolutos** del vídeo. Nunca escribas segundos a mano. Usa:
  - `V("s03a").s` y `V("s03a").e`: inicio y fin de una línea de voz;
  - `esc("s03").s` y `esc("s03").e`: inicio y fin de una escena;
  - `en("s03a", 0.6)`: el 60 % de una línea, por ejemplo cuando se dice la palabra «ajo» al final de la frase.

### Contrato del archivo

```tsx
import React from "react";
import { Mundo, Cam, Sombra, camara, golpeZoom, deriva, Mano, Fogon, Olla, Sarten, Salsa, Espagueti, Trocitos, Tabla, Cuchillo, Rallador, Planta, Trapo,
  Cuchara, Pinzas, Tenedor, Bol, Vaso, Ing, Plato, Vapor, Chorro, Cae, Destello, Etiqueta, C, GUION, V, esc, en, k, io, outC, lerp, pop, anima, remolino, vaiven, rnd } from "../../kit";
import type { Sfx } from "../../Video";

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01 /* …una por escena de la receta */ };
export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [{ s: "chisporroteo", t: en("s03a", 0.2) }];
```

- Cada escena devuelve `<Mundo cam={…}>…</Mundo>`: un SVG de 1080×1920 visto desde arriba, con la encimera de madera ya puesta. Las coordenadas del mundo coinciden con la pantalla cuando la cámara es `{ cx: 540, cy: 960, z: 1 }`.
- **Una cocina fija y la cámara se mueve por ella** (como en la referencia). Define una vez `const Cocina = ({t}) => …` con el fogón, la olla, la sartén, la tabla y la planta en posiciones fijas. Su contenido sale de funciones puras de `t`, por ejemplo `EnSarten` y `EnOlla`: lo que ya se echó se queda dentro. Cada escena:
  1. dibuja `<Cocina t={t} />`;
  2. encima, las manos y el utensilio de esa acción;
  3. y elige su plano.
- **Cámara**:
  - `camara(t, [{ t, cx, cy, z }, …])` hace un movimiento suave entre claves;
  - `golpeZoom(cam, t, [cortes])` da un golpe de zoom en cada corte;
  - `deriva(cam, t, a, b, dz)` hace un zoom lento.
  - Usa primeros planos de la sartén (`z` de 1.5 a 1.8) para rallar, exprimir, remover y salpimentar, y planos medios (`z` de 1.1 a 1.3) para pasar cosas de un recipiente a otro.
- **Movimiento de manos**:
  - `anima(t, [{ t, x, y, rot }, …])` mueve entre posiciones;
  - `vaiven(t, porSeg)` va de −1 a 1, para rallar o batir;
  - `remolino(t, radio, vueltas)` da `[dx, dy]` para remover.
  - Las manos entran desde abajo: la derecha por abajo a la derecha (`rot` de −20 a −50) y la izquierda (`lado="izq"`) por abajo a la izquierda (`rot` de 20 a 50). Nunca se quedan quietas: respiran (`Math.sin(t*2)*6`).
- **Composición**: los subtítulos van centrados a media altura (de 1180 a 1400 en pantalla). El sujeto principal (licuadora, vaso, olla) va en la mitad de arriba, entre 450 y 1150, para que el texto quede justo debajo.

### El kit (`motor/src/kit`)

- **`mano.tsx`: `Mano`**, vista desde arriba: mano de plastilina del DR. Salud, dedos gorditos sin uñas y manga de bata blanca con puño lima.
  - `x` e `y` son el centro de la palma. Con `rot=0` los dedos apuntan arriba.
  - Props: `s` (tamaño), `lado` ("der" o "izq"), `cierra` (0 abierta, 1 agarra), `indice` (cierre solo del índice; para señalar, `cierra={0.9} indice={0}`), `pulgar`, `abre` y `manga`.
  - Lo que sostiene se dibuja DESPUÉS de la mano, cerca de las yemas (unos 180 px por delante del centro de la palma, en la dirección de `rot`).
  - `puntaIndice(m)` da dónde queda la punta del índice.
- **`cocina.tsx`**:
  - `Fogon`: `fuegos` son los anillos `[x, y, r]` relativos al centro; `on` va de 0 a 1 por fuego.
  - `Olla` (`t`, `r`, `agua`, `hierve`; children = contenido recortado) y `Sarten` (`r`, `mango` en grados; children recortado).
  - `Salsa`: líquido que cubre el fondo, con `nivel`, `color` y `t`.
  - `Espagueti`: `cocido` < 0.5 = abanico crudo; `giro` = grados al remover.
  - `Trocitos`: picado, ralladura o pimienta ya dentro. Props: `n`, `u` (cuántos ya cayeron), `color`, `tam` y `forma` (punto, tira u hoja).
  - Utensilios: `Tabla`, `Cuchillo`, `Rallador`, `Planta`, `Trapo`, `Bol` (children), `Cuchara` (`acero` = cucharón), `Pinzas` (`abre`), `Tenedor` y `Vaso` (`color`, `hielo`, `rodaja`).
- **`ingredientes.tsx`: `<Ing tipo x y s rot color />`**. Tipos: limon, limonMitad, lima, naranja, ajo, dienteAjo, mantequilla, pasta, queso, pimienta (molinillo), sal, azucar, harina, arroz, aceite, miel, frasco, huevo, tomate, cebolla, albahaca, leche, nata, chocolate, fresa, platano, aguacate, pan, pollo, zanahoria, champinon, pimiento; de cocinas del mundo: soja (cuenco de salsa; `color` para otras salsas), nori, tofu, guindilla, jengibre, sesamo, cebolleta, cilantro, fideos, gamba, salmon, carne, tortilla, maiz, coco, kimchi, curry, pepino, mango, pina, frijoles, yogur y matcha; y bol (bol con `color`, para lo que no está en el catálogo).
- **`platos.tsx`: `<Plato comida x y s color giro />`**. `comida`: pasta, sopa, ensalada, tarta, tortitas, tostada, huevos, arroz, bowl, galletas o generico. También ramen, sushi, gyozas, tacos, curry y brochetas. Usa `GUION.plato` y `GUION.colorPlato` en el gancho y el cierre.
- **`efectos.tsx`**, dentro del Mundo:
  - `Vapor`;
  - `Chorro`: de (x1,y1) a (x2,y2) mientras `u` va de 0 a 1;
  - `Cae`: lluvia de trocitos entre los segundos `a` y `b`, para rallar, salpimentar o echar picado;
  - `Destello`: brillo cuando algo queda perfecto;
  - `Etiqueta`: la etiqueta verde manuscrita con línea para los ingredientes.
- **`util.ts`**:
  - la paleta `C`;
  - `k(t, a, b)`: progreso de 0 a 1;
  - `pop(t, at)`: aparición con rebote;
  - `io` y `outC`: curvas;
  - `lerp`;
  - `rnd(seed)()`: azar fijo.

### Sonidos (`SONIDOS`)

Pon solo los de tu receta: plato, pop (cada ingrediente o etiqueta), hervor, chisporroteo (algo cae en la sartén caliente), corte, rallar, chorrito, remover, molinillo, whoosh, ding (en «listo»), click y tic. El motor los deja ≥12 dB por debajo de la voz; no subas `v` por encima de 1,3.

### Calidad mínima (mira la referencia)

- **Escena de ingredientes**:
  - salen de `GUION.ingredientes`, repartidos en 2 columnas, cada uno con su `Etiqueta`;
  - aparecen uno tras otro con `pop`, con un sonido pop cada uno.
- **Cada paso se VE**: lo que dice la frase pasa en pantalla en ese momento. Cae la mantequilla y se derrite, el ajo cae en trocitos, la ralladura llueve, el chorrito cae y la pasta entra.
- **Acumulación**: lo que se echó se queda en la sartén hasta el final. Al remover, todo gira junto (`giro`).
- **Cámara viva**: cambia de plano en cada escena, con un golpe de zoom en los cortes y una deriva lenta. Vapor sobre la olla mientras hierve.
- **Último paso**: «… y listo» con `Destello` y un ding.
- **Escena de ingredientes**: en su primer fotograma ya se ven los 2 primeros ingredientes (empieza los `pop` 0,3 s antes de `esc("s02").s`); los demás van saliendo detrás.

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
