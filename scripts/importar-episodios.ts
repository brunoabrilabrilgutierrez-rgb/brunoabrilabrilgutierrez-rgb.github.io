import fs from "node:fs";
import path from "node:path";
import type { CatalogoSerie } from "../src/data/serie.js";

const [, , csvArg = "episodios.csv", jsonArg = "src/data/serie.json"] =
  process.argv;
const csvPath = path.resolve(csvArg);
const jsonPath = path.resolve(jsonArg);

function parseCsv(content: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < content.length; index += 1) {
    const char = content[index];
    const next = content[index + 1];
    if (char === '"' && quoted && next === '"') {
      field += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if ((char === "," || char === ";") && !quoted) {
      row.push(field);
      field = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(field);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  row.push(field);
  if (row.some((value) => value.trim())) rows.push(row);
  return rows;
}

if (!fs.existsSync(csvPath)) {
  console.error(`No se encontró el CSV: ${csvPath}`);
  process.exit(1);
}

const catalogo = JSON.parse(fs.readFileSync(jsonPath, "utf8")) as CatalogoSerie;
const rows = parseCsv(fs.readFileSync(csvPath, "utf8"));
const headers = rows.shift()?.map((header) => header.trim().toLowerCase());
const required = ["temporada", "numero", "duracion"];
if (!headers || required.some((header) => !headers.includes(header))) {
  console.error(
    "El CSV debe incluir las columnas: temporada, numero, titulo, duracion",
  );
  process.exit(1);
}

let updated = 0;
for (const row of rows) {
  const record = Object.fromEntries(
    headers.map((header, index) => [header, row[index]?.trim() ?? ""]),
  );
  const seasonNumber = Number(record.temporada);
  const episodeNumber = Number(record.numero);
  const duration = Number(record.duracion);
  const titleEs = record.titulo_es ?? record.titulo ?? "";
  const titleLatin = record.titulo_latino ?? "";
  const titleEn = record.titulo_en ?? "";
  const title = titleEs || titleLatin || titleEn;

  if (
    !Number.isInteger(seasonNumber) ||
    !Number.isInteger(episodeNumber) ||
    !title
  ) {
    console.warn("Fila ignorada por datos incompletos:", record);
    continue;
  }

  const season = catalogo.temporadas.find(
    (item) => item.numero === seasonNumber,
  );
  const episode = season?.episodios.find(
    (item) => item.numeroTemporada === episodeNumber,
  );
  if (!season || !episode) {
    console.warn(
      `No existe la temporada ${seasonNumber}, episodio ${episodeNumber}`,
    );
    continue;
  }

  if (titleEs) episode.tituloEs = titleEs;
  if (titleLatin) episode.tituloLatino = titleLatin;
  if (titleEn) episode.tituloEn = titleEn;
  episode.titulo = titleEs || titleLatin || titleEn || episode.titulo;
  episode.pendiente =
    title === `Episodio ${episodeNumber}` ||
    title.toLowerCase().startsWith("pendiente");
  if (Number.isFinite(duration) && duration > 0) episode.duracion = duration;
  updated += 1;
}

fs.writeFileSync(jsonPath, `${JSON.stringify(catalogo, null, 2)}\n`, "utf8");
console.log(`Actualizados ${updated} episodios en ${jsonPath}`);
