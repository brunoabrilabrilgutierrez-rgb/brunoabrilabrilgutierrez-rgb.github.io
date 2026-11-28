import fs from "node:fs";
import type { CatalogoSerie } from "../src/data/serie.js";

const file = "src/data/serie.json";
const catalog = JSON.parse(fs.readFileSync(file, "utf8")) as CatalogoSerie;

for (const movie of catalog.peliculas) {
  movie.duracion = 0;
  movie.duracionPendiente = true;
  movie.pendiente = false;
}

fs.writeFileSync(file, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
console.log(
  `Marcadas ${catalog.peliculas.length} duraciones como pendientes de revisar`,
);
