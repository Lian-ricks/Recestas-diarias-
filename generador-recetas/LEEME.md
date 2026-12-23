# Panel «Recetas del mundo»

Hace vídeos verticales de **recetas raras de cocinas del mundo**, vistas desde arriba, con manos de uñas verde lima que cocinan sobre mármol. Es solo contenido de cocina: no lleva marcas, academias ni ventas.

Estructura de cada vídeo:
1. **Gancho**: el plato terminado, su nombre y un dato curioso.
2. **Ingredientes**: «Solo necesitas esto».
3. **Pasos**: de 4 a 6, muy cortos.
4. **Cierre**: el plato otra vez y una pregunta para que comenten («¿La probarías?»).

## Instalar (solo la primera vez)
- Doble clic en `instalar.bat`: instala Node.js, Python, Remotion, Whisper y la voz gratis.
- Necesitas la app de Claude con tu cuenta (pestaña Code).

## Abrirlo
- Doble clic en `iniciar.bat`, o en Claude escribe «abrir».
- Entra en http://localhost:4555.

## Cómo se usa
1. **Cocina**:
   - Elige la cocina (japonesa, coreana, china, sudeste asiático, India, mexicana, latinoamericana, italiana, europea, Medio Oriente, africana, callejera, postres, virales o «sorpréndeme») y su variante.
   - Elige qué tan rara la quieres: curiosa, rara o rarísima. Siempre son platos reales.
   - Si quieres, escribe un plato concreto.
   - Elige la duración (de 20 a 60 s).
2. **Recetas**: Claude propone 6, cada una con su país, la rareza, el dato curioso, los ingredientes, los pasos y el momento «wow». Elige una.
3. **Guion y voz**:
   - Corrige lo que quieras.
   - Pulsa «Copiar narración con emociones», pégala en ElevenLabs v3 y sube el mp3. Para probar, usa Kokoro.
4. **Vídeo**: Claude dibuja todas las escenas y Remotion renderiza el vídeo. El MP4 se copia solo a **Descargas**.

Debajo tienes **el recetario**, con todas las recetas hechas. Puedes minimizar un vídeo y empezar otro; los que siguen en marcha salen en «En el fuego».

## Carpetas
- `proyectos/<id>/`: el guion, la voz, los tiempos y el vídeo de cada receta.
- `motor/`: Remotion.
  - El kit de cocina está en `motor/src/kit`: manos, fogón, olla, sartén, unos 55 ingredientes y platos del mundo (ramen, sushi, gyozas, tacos, curry, brochetas…).
- `prompts/`: lo que se le pide a Claude en cada paso.
- `panel/`: la web. Las pegatinas se regeneran con `node motor/stickers.mjs`.
