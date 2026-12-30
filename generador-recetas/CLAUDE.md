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

## LOTE DIARIO (5 vídeos al día en FORMATO B, en Google Drive)

Cuando te pidan «el lote diario» (lo lanza una tarea programada cada día), haz esto sin preguntas. Desde el 30-12-2026 TODOS los vídeos son
**Formato B** (el estilo nuevo, sin presentador: luz de color por paso, objetos sobre la mesa, subtítulos sobre la madera, etiquetas arriba y
la parte «en tu cuerpo» con anatomía en rayos X). Guía completa: `motor/src/formato/LEEME.md`. Referencias que copiar:
`motor/src/episodios/formato-b-sandia/escenas.tsx` y `formato-b-batido/escenas.tsx`. Ya no se usa `herramientas/video.mjs` ni DR. Salud.

1. **Fecha**: la de República Dominicana, `TZ=America/Santo_Domingo date +%F`. Si `registro-lotes.json` ya tiene un lote con esa fecha, termina diciendo que el de hoy ya estaba hecho.
2. **Los 5 del día** (sin repetir `titulos` del registro), uno de cada:
   1. **Comida** natural (desayuno, almuerzo o cena sana);
   2. **Remedio para el cuerpo**, rotando la parte cada día: pelo, uñas, piel, ojos, huesos y dientes, músculos, corazón, intestino, riñones, defensas, cerebro y concentración, energía, garganta, estómago, sueño;
   3. **Bebida** (jugo, agua fresca, batido, infusión, té);
   4. **Postre** natural;
   5. **Otro remedio para el cuerpo** con OTRA parte distinta del 2.
   Elige con la tabla `prompts/beneficios.md`: cada receta tiene que tener ingredientes que de verdad aporten el nutriente de la parte que se nombra.
3. **Por cada vídeo** (`<id>` = `fb-<fecha>-<n>-<palabra>`):
   1. Escribe `proyectos/<id>/guion.json` como el de `formato-b-sandia` (gancho con dato real, 4–6 pasos muy cortos, la escena «EN TU CUERPO» con 2 líneas que nombran cada órgano o parte y dicen POR QUÉ le ayuda, servir y cierre con «guárdala/compártelo» + pregunta de dos opciones). Entre 35 y 55 s. Honestidad de la tabla: nunca «cura, limpia, desintoxica, elimina enfermedades, hace crecer el pelo».
   2. `herramientas/formato_b.sh <id> voz` (voz clonada `mi_voz`; repite sola las líneas mal leídas).
   3. Escribe `motor/src/episodios/<id>/escenas.tsx` (ingredientes dibujados de perfil, un protagonista por paso, cada cosa pasa en la palabra que se dice con `W`, etiquetas `Chip` a `CY=190`, `COLORES`, `CORTE_SECO`, `SONIDOS`). La parte del cuerpo con `formato/anatomia.tsx`; si la parte no existe todavía (pelo, uñas, piel, ojos, huesos…), dibújala allí como un primer plano nuevo con el mismo estilo (fondo azul oscuro, translúcido, brillo y partículas que llegan) y documéntala en el LEEME.
   4. **Verifica siempre**: `herramientas/formato_b.sh <id> fotos <t…>` con un tiempo por paso y mira la hoja: objetos grandes y dentro de la pantalla, nada tapado por las etiquetas o los subtítulos, cada acción en su palabra. Corrige y repite.
   5. `herramientas/formato_b.sh <id> video` y mira `revision/hoja.jpg` y `revision/tira.jpg` (subtítulos limpios, sin restos ni letras cortadas). Si algo falla, corrige y vuelve a renderizar.
4. **Drive** (carpeta de salida «Remedios Caseros», id `1vz0bRAM1gwkF4XJFIJifyE02-2qpDR0d`; no escribas en la de material):
   1. crea (o reutiliza) la subcarpeta con la fecha;
   2. comprime cada vídeo con `herramientas/para_drive.sh <video.mp4> <video_drive.mp4>` y súbelo con `create_file` (`base64Content` = `sha256:<hash>:<ruta>`, `contentMimeType: video/mp4`, `disableConversionToGoogleType: true`), con el nombre `1 - Comida - <título>.mp4`, `2 - Remedio - …`, `3 - Bebida - …`, `4 - Postre - …`, `5 - Remedio - …`;
   3. crea en la misma subcarpeta la nota «Títulos y hashtags <fecha>» (`create_file` con `textContent`, `contentMimeType: text/plain`): por cada vídeo, su número y título de redes (máx. 70 caracteres, con gancho) y debajo exactamente **5 hashtags** en español.
5. **Registro**: añade los 5 títulos y el lote (fecha e id de la carpeta) a `registro-lotes.json`; haz commit de `proyectos/<id>`, `motor/src/episodios/<id>`, `motor/public/ep/<id>` y lo que cambies del kit, y push a la rama de trabajo. En Drive manda a la papelera la copia vieja de `registro-lotes.json` y sube la nueva.
6. **Resumen**: los 5 títulos, el enlace de la subcarpeta y cualquier fallo.
