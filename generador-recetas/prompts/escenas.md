Escribe las escenas animadas de la receta «{{titulo}}» (id `{{id}}`, {{total}} s) para el motor de Remotion de este proyecto.

Sigue las reglas de CLAUDE.md («Cuando escribes las escenas de una receta»). Antes de escribir, lee:
1. `motor/src/episodios/{{id}}/guion.json` y `motor/src/episodios/{{id}}/tiempos.json`.
2. El kit: `motor/src/kit/index.ts`, `mano.tsx`, `cocina.tsx`, `ingredientes.tsx`, `platos.tsx`, `efectos.tsx`, `mundo.tsx`.
3. La referencia de calidad: `motor/referencia/demo-pasta-limon/escenas.tsx` (fíjate en la cocina fija, la cámara y la acumulación; su final de venta ya NO se usa).

Escribe SOLO `motor/src/episodios/{{id}}/escenas.tsx`, con una entrada en ESCENAS para CADA una de estas escenas del guion: {{ids}}. NO escribas el gancho (primera), el cierre (última) ni las escenas de BENEFICIO (las que llevan "organo"): esas las dibuja el motor.
Cuando termines, comprueba con `npx tsc -p motor/tsconfig.json` y corrige hasta que no haya errores. Saca fotos con `node motor/foto.mjs proyectos/{{id}}/fotos 0 3 8 …` (segundos) y míralas: corrige lo que se vea mal.
{{extra}}
