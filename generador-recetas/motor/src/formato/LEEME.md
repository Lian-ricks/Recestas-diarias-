# Formato B (sin presentador)

Copia el formato de los reels de recetas ilustradas: un objeto protagonista por paso, apoyado SOBRE la mesa de madera
(en perspectiva), la pared de azulejos teñida con una luz de color distinta en cada paso, subtítulos sobre la madera (a ~1450) palabra
a palabra (la que se dice va en una píldora verde), barridos con desenfoque entre pasos y un final que vuelve al
primer plano para que el vídeo se repita en bucle. Las etiquetas van arriba, en la pared de color justo encima de los azulejos (CY = 190 dentro del plano).

- Composición `Formato` (`src/FormatoB.tsx`); utilidades en `src/formato/base.tsx`: `W(id, "palabra")` (segundo en que se
  dice), `cae` (cae y rebota), `salto` (saltito de énfasis), `Apoyado`, `Cam`, `Destellos`, `Halo`, `DY`.
- El episodio escribe TODAS las escenas (también gancho y cierre) y exporta `ESCENAS`, `SONIDOS`, `COLORES` (un color
  por escena) y `CORTE_SECO` (escenas que siguen en el mismo plano: sin barrido, se mueve la cámara).
- El primer plano en t = 0 debe estar lleno: el final vuelve a él.
- Ejemplo completo: `src/episodios/formato-b-batido/escenas.tsx`.

Hacer un vídeo:
1. Voz: `/opt/qwentts/bin/python voz/narrar_clon.py proyectos/<id>/guion.json proyectos/<id>/voz`
2. Tiempos: `python3 voz/alinear.py proyectos/<id>/guion.json proyectos/<id>/voz motor/public/ep/<id>/voz proyectos/<id>/tiempos.json ep/<id>/voz`
   y deja 1,3 s de cola después de la última línea (`total` y el fin de la última escena).
3. Copia `guion.json` y `tiempos.json` a `motor/src/episodios/<id>/`, apunta `src/ep.ts` y `src/actual.ts` a `<id>`.
4. Fotos: `node motor/_formato.mjs fotos <carpeta> 0 1 2 …`  ·  vídeo: `node motor/_formato.mjs video <salida.mp4>`
5. Volumen a −14 LUFS con `herramientas/master.py` (igual que el servidor).

## «En qué te ayuda» dentro del cuerpo (`src/formato/anatomia.tsx`)

Como las partes finales de los reels de salud: cuerpo translúcido en rayos X, esqueleto tenue y órganos con volumen
(estómago, intestinos, hígado, corazón con aorta, riñones). `camara(t, claves)` mueve la cámara de órgano en órgano,
`activo` enciende cada sistema y `dig`/`cor` hacen viajar el nutriente por el tubo digestivo o por la sangre.
La voz nombra cada órgano y dice POR QUÉ le ayuda, solo con beneficios de `prompts/beneficios.md`
(«la fibra ayuda a que tu intestino funcione con normalidad»); la cámara entra al órgano en la palabra que lo nombra.
Nada de «limpia», «desintoxica» ni «elimina enfermedades». Ejemplo: escena s08 de `episodios/formato-b-batido`.

## Primeros planos de partes del cuerpo (`formato/partes.tsx`)

Para remedios de una parte que no está en la anatomía: `Pelo`, `Piel`, `Unas`, `Ojo` (prop `iris`), `Hueso` y `Dientes`.
Todos con `{ t, u, at, color, z, o }`: `u` = encendido 0..1 (brillo y salud), `at` = segundo en que empiezan a llegar las
partículas del nutriente, `color` de las partículas, `z` zoom extra y `o` opacidad (para fundir de uno a otro).
Se dibujan en coordenadas de pantalla dentro de `<g transform={`translate(0 ${-DY})`}>` y dejan libre la franja de los
subtítulos. Ejemplos: `episodios/fb-2026-12-30-2-pelo` (pelo → uñas → pelo), `-3-naranja` (ojo → piel), `-4-yogur` (hueso → dientes).

## Cierre común (`formato/cierre.tsx`)

Desde el 31-12-2026 el cierre se escribe con `<Cierre t s e cta={{ at, tipo: "guardar" | "compartir" }} preg op1 op2 plato lados />`:
el pedestal con el `plato` (dibujado con la base en `y = TOPE - 56`), el botón GUÁRDALA o COMPÁRTELO en la palabra del CTA,
y las dos píldoras de la pregunta con la «o» en medio. `lados` son cosas apoyadas en la encimera que saltan en su palabra.
Ejemplos: `episodios/fb-2026-12-31-*`. `Pildora` también se exporta.
