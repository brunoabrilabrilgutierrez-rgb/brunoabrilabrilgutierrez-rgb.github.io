import { NavLink, useParams } from "react-router-dom";
import regions from "../data/regiones.json";
import serie from "../data/serie.json";
import type { RegionData } from "../data/regiones";
import type { CatalogoSerie } from "../data/serie";
import { useProgress } from "../hooks/useProgress";
import { isValidSeenAt } from "../lib/progreso";

export function RegionDetailPage() {
  const { id } = useParams();
  const region = (regions as RegionData[]).find((item) => item.id === id);
  const catalog = serie as CatalogoSerie;
  const [progress] = useProgress();

  if (!region) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="text-2xl font-black">Región no encontrada</h1>
        <NavLink to="/regiones" className="mt-3 inline-block text-rose-600">
          Volver a regiones
        </NavLink>
      </section>
    );
  }

  const seasons = catalog.temporadas.filter((season) =>
    region.seasonIds.includes(season.numero),
  );
  const seen = seasons.reduce(
    (sum, season) =>
      sum +
      season.episodios.filter((episode) =>
        isValidSeenAt(progress.episodes[episode.id]?.seenAt),
      ).length,
    0,
  );
  const total = seasons.reduce(
    (sum, season) => sum + season.episodios.length,
    0,
  );
  const percentage = total === 0 ? 0 : Math.round((seen / total) * 100);

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <NavLink to="/regiones" className="text-sm font-bold text-rose-600">
        ← Volver a regiones
      </NavLink>
      <h1 className="mt-4 text-4xl font-black" style={{ color: region.color }}>
        {region.name}
      </h1>
      {region.pending && (
        <p className="mt-2 text-sm text-amber-700">dato pendiente de revisar</p>
      )}
      <p className="mt-4 text-slate-500">
        Progreso del anime: {seen}/{total} episodios · {percentage}%
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-black">Juegos</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-500">
            {region.games.map((game) => (
              <li key={game}>{game}</li>
            ))}
          </ul>
          <h2 className="mt-5 font-black">Gimnasios</h2>
          <p className="mt-2 text-sm text-slate-500">
            {region.gyms.join(", ") || "Sin gimnasios registrados"}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-black">Alto Mando</h2>
          <p className="mt-2 text-sm text-slate-500">
            {region.eliteFour.join(", ") || "Sin Alto Mando registrado"}
          </p>
          <h2 className="mt-5 font-black">Campeón</h2>
          <p className="mt-2 text-sm text-slate-500">{region.champion}</p>
        </div>
      </div>
    </section>
  );
}
