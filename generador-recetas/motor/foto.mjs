// Fotos de prueba del episodio actual:  node motor/foto.mjs <carpeta> <seg1> <seg2> …
import path from "node:path";
import { fotos } from "./render.mjs";
const [carpeta, ...segs] = process.argv.slice(2);
const hechas = await fotos(segs.map(Number), path.resolve(carpeta));
console.log(hechas.join("\n"));
