Escribe las escenas animadas de la receta «{{titulo}}» (id `{{id}}`, {{total}} s) para el motor de Remotion de este proyecto.

Sigue las reglas de CLAUDE.md («Cuando escribes las escenas de una receta»). Antes de escribir, lee:
1. `motor/src/episodios/{{id}}/guion.json` y `motor/src/episodios/{{id}}/tiempos.json`.
2. El kit del estilo FRENTE (cocina vista de frente): `motor/src/kit/frente.tsx`, y de `motor/src/kit/index.ts` lo que exporta. De `ingredientes.tsx` puedes usar `Ing` (ingredientes de pie sobre la encimera) y de `efectos.tsx` `Vapor`.
3. La referencia de calidad y de estilo: `motor/referencia/frente-batido/escenas.tsx` (un plano por paso centrado en un recipiente de pie en la encimera, acumulación, `Chip` de cantidad en su palabra y un plano de transición para lo que no es cocina). NO uses `Mundo`, `Mano` ni piezas vistas desde arriba.

Escribe SOLO `motor/src/episodios/{{id}}/escenas.tsx`, con una entrada en ESCENAS para CADA una de estas escenas del guion: {{ids}}. NO escribas el gancho (primera), el cierre (última) ni las escenas de BENEFICIO (las que llevan "organo"): esas las dibuja el motor.
Cuando termines, comprueba con `npx tsc -p motor/tsconfig.json` y corrige hasta que no haya errores. Saca fotos con `node motor/foto.mjs proyectos/{{id}}/fotos 0 3 8 …` (segundos) y míralas: corrige lo que se vea mal.
{{extra}}
