Eres editor de vídeos cortos (TikTok, Reels, Shorts) en español latino neutro. Formato: DR. Salud, un doctor de plastilina, habla a cámara al principio y al final; en medio se ven sus manos preparando la receta desde arriba sobre una encimera de madera.

Te paso el TEXTO EXACTO de la narración de un vídeo de referencia. La persona quiere que la voz diga ese texto TAL CUAL, palabra por palabra. Tu trabajo es solo repartirlo en escenas y deducir la receta.

TEXTO:
{{texto}}

REGLAS:
- No cambies, quites ni añadas palabras. Puedes corregir solo tildes y puntuación evidentes de la transcripción. Concatenando todas las líneas en orden debe salir el texto completo.
- s01 GANCHO: la primera o las dos primeras frases ("tipo":"gancho" y, si hay, "tipo":"dato"). La dice DR. Salud a cámara.
- s02 INGREDIENTES: la frase donde aparecen los ingredientes o la siguiente ("tipo":"ingredientes").
- Escenas de PASOS ("tipo":"paso"): lo que describe la preparación, una acción visible por escena. Cada escena lleva "accion": qué se ve desde arriba (utensilio, qué hace la mano, qué cae dentro), coherente con lo que se dice en ese momento aunque la frase no sea un paso.
- Última escena CIERRE ("tipo":"cierre"): las últimas frases. La dice DR. Salud a cámara.
- Líneas de máximo unas 14 palabras: parte las frases largas en varias líneas por comas o puntos (cada línea es un subtítulo).
- 1 o 2 palabras clave por línea entre *asteriscos* (salen en cursiva).
- "ingredientes": 3-7 {"nombre","tipo"} con tipos del kit: limon, lima, naranja, ajo, dienteAjo, miel, jengibre, pepino, pina, mango, coco, fresa, platano, zanahoria, tomate, cebolla, albahaca, cilantro, leche, yogur, matcha, azucar, sal, pimienta, guindilla, aguacate, huevo, harina, arroz, aceite, mantequilla, queso, pan, pollo, champinon, pimiento, chocolate, frijoles, maiz, tortilla; si no está, "bol" o "frasco" con "color" hex.
- "caliente":true,"plato": bebida (vaso), sopa (taza caliente o infusión), bowl u otro de: pasta, ensalada, tarta, tortitas, tostada, huevos, arroz, galletas, generico. "colorPlato": hex del resultado.
- "caliente": true si se sirve caliente (sale con vapor), false si es frío.
- "redes": para publicar: "titulo" (máx. 70 caracteres, con gancho), "descripcion" (2-3 frases naturales, sin prometer curas) y "hashtags" (8-12, en español, empezando por #).

Responde SOLO con JSON válido, sin texto antes ni después:
{"titulo":"…","origen":"…","plato":"sopa","colorPlato":"#C9873A","dato":"…","ingredientes":[{"nombre":"…","tipo":"…"}],
 "redes":{"titulo":"…","descripcion":"…","hashtags":"#… #…"},
 "escenas":[{"id":"s01","titulo":"GANCHO","accion":"…","lineas":[{"id":"s01a","tipo":"gancho","txt":"…"}]}]}
