// Renderiza las pegatinas PNG del panel (panel/img/stk-*.png) con el kit del motor.  node motor/stickers.mjs
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderStill, selectComposition } from "@remotion/renderer";
import { NAV } from "./render.mjs";
import { empaquetar } from "./render.mjs";
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const TODOS = ["limon", "limonMitad", "ajo", "mantequilla", "queso", "tomate", "huevo", "aguacate", "fresa", "albahaca", "pimienta", "chocolate", "pasta", "champinon",
  "plato", "plato-tortitas", "plato-ensalada", "olla", "sarten", "planta", "rallador", "mano", "mano-senala",
  "plato-ramen", "plato-sushi", "plato-gyozas", "plato-tacos", "plato-curry", "plato-brochetas", "plato-arroz", "plato-sopa", "plato-tarta", "plato-huevos",
  "guindilla", "nori", "tofu", "gamba", "salmon", "mango", "pina", "coco", "kimchi", "maiz", "jengibre", "soja", "tortilla", "matcha", "fideos", "cilantro"];
// node motor/stickers.mjs guindilla plato-ramen  → solo esas
const CUALES = process.argv.length > 2 ? process.argv.slice(2) : TODOS;
const serveUrl = await empaquetar();
for (const cual of CUALES) {
  const comp = await selectComposition({ serveUrl, id: "Sticker", inputProps: { cual }, ...NAV });
  await renderStill({ composition: comp, serveUrl, frame: 0, output: path.join(AQUI, "..", "panel", "img", `stk-${cual}.png`), imageFormat: "png", inputProps: { cual }, ...NAV });
  console.log("stk-" + cual);
}
