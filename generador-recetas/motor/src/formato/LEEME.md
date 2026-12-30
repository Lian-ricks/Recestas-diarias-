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
