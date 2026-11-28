import { useMemo, useState } from "react";
import serie from "../data/serie.json";
import type { CatalogoSerie } from "../data/serie";
import { useProgress } from "../hooks/useProgress";
import {
  formatDuration,
  getProgressPercentage,
  getRemainingMinutes,
  getSeenEpisodeCount,
  getStreak,
} from "../lib/progreso";
import { storage } from "../lib/storage";

export function ProgresoPage() {
  const catalogo = serie as CatalogoSerie;
  const [progress, setProgress] = useProgress();
  const [message, setMessage] = useState("");
  const seen = getSeenEpisodeCount(catalogo, progress);
  const percentage = getProgressPercentage(catalogo, progress);
  const remaining = getRemainingMinutes(catalogo, progress);
  const seenDates = useMemo(
    () =>
      Object.values(progress.episodes)
        .map((episode) => episode.seenAt)
        .filter((value): value is string => Boolean(value)),
    [progress],
  );
  const weeklySeen = useMemo(() => {
    const counts = new Map<string, number>();
    for (const date of seenDates) {
      const current = new Date(date);
      const day = current.getUTCDay();
      const monday = new Date(current);
      monday.setUTCDate(current.getUTCDate() - ((day + 6) % 7));
      const key = monday.toISOString().slice(0, 10);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-8)
      .map(([, count]) => count);
  }, [seenDates]);
  const streak = getStreak(seenDates);
  const viewedMinutes = useMemo(
    () =>
      catalogo.temporadas.reduce(
        (total, season) =>
          total +
          season.episodios.reduce(
            (minutes, episode) =>
              minutes +
              (progress.episodes[episode.id]?.seenAt
                ? episode.duracion || season.duracionMedia
                : 0),
            0,
          ),
        0,
      ),
    [catalogo, progress],
  );
  const completedSeasons = catalogo.temporadas.filter((season) =>
    season.episodios.every((episode) =>
      Boolean(progress.episodes[episode.id]?.seenAt),
    ),
  ).length;
  const marathonEpisodes = progress.dailyEpisodes;
  const estimatedDays =
    marathonEpisodes > 0
      ? Math.ceil(
          catalogo.temporadas.reduce(
            (count, season) =>
              count +
              season.episodios.filter(
                (episode) => !progress.episodes[episode.id]?.seenAt,
              ).length,
            0,
          ) / marathonEpisodes,
        )
      : 0;
  const estimatedDate = new Date();
  estimatedDate.setDate(estimatedDate.getDate() + estimatedDays);

  const exportBackup = () => {
    const blob = new Blob([storage.exportData()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `chronotrack-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = async (file?: File) => {
    if (!file) return;
    try {
      await storage.importData(await file.text());
      window.location.reload();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "No se pudo importar la copia.",
      );
    }
  };

  const toggleMovie = (id: string) => {
    const movies = { ...progress.movies };
    if (movies[id]) delete movies[id];
    else movies[id] = { seenAt: new Date().toISOString() };
    setProgress({ ...progress, movies });
  };

  const toggleSpecial = (id: string) => {
    const specials = { ...progress.specials };
    if (specials[id]) delete specials[id];
    else specials[id] = { seenAt: new Date().toISOString() };
    setProgress({ ...progress, specials });
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">Mi progreso</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Episodios vistos", seen],
          ["Porcentaje", `${percentage}%`],
          ["Horas vistas", formatDuration(viewedMinutes)],
          ["Temporadas", completedSeasons],
          ["Racha actual", `${streak.current} días`],
          ["Mejor racha", `${streak.best} días`],
          ["Tiempo restante", formatDuration(remaining)],
        ].map(([label, value]) => (
          <div
            key={String(label)}
            className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-1 text-xl font-black">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-black">Orden y contenido</h2>
          <label className="mt-4 block text-sm">
            Orden de visionado
            <select
              value={progress.viewingOrder}
              onChange={(event) =>
                setProgress({
                  ...progress,
                  viewingOrder: event.target
                    .value as typeof progress.viewingOrder,
                })
              }
              className="mt-1 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="emision">Orden de emisión</option>
              <option value="region">Orden por región/generación</option>
              <option value="peliculas">Películas intercaladas</option>
            </select>
          </label>
          <label className="mt-4 flex items-center justify-between gap-4 text-sm">
            Incluir películas en el progreso
            <input
              type="checkbox"
              checked={progress.includeMovies}
              onChange={(event) =>
                setProgress({
                  ...progress,
                  includeMovies: event.target.checked,
                })
              }
            />
          </label>
          <label className="mt-3 flex items-center justify-between gap-4 text-sm">
            Incluir especiales en el progreso
            <input
              type="checkbox"
              checked={progress.includeSpecials}
              onChange={(event) =>
                setProgress({
                  ...progress,
                  includeSpecials: event.target.checked,
                })
              }
            />
          </label>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-black">Ritmo de maratón</h2>
          <label className="mt-4 block text-sm">
            Episodios por día
            <input
              type="number"
              min={1}
              max={100}
              value={progress.dailyEpisodes}
              onChange={(event) =>
                setProgress({
                  ...progress,
                  dailyEpisodes: Math.max(1, Number(event.target.value) || 1),
                })
              }
              className="mt-1 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <p className="mt-3 text-sm text-slate-500">
            Fecha estimada de finalización:{" "}
            <strong className="text-slate-950 dark:text-white">
              {estimatedDays === 0
                ? "Serie completa"
                : estimatedDate.toLocaleDateString("es-ES")}
            </strong>
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-black">Episodios vistos por semana</h2>
          <svg
            role="img"
            aria-label="Gráfico de episodios vistos por semana"
            viewBox="0 0 300 110"
            className="mt-4 h-28 w-full"
          >
            {[0, 1, 2, 3, 4].map((item) => (
              <line
                key={item}
                x1="0"
                x2="300"
                y1={item * 25}
                y2={item * 25}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
              />
            ))}
            {weeklySeen.map((count, index) => (
              <rect
                key={index}
                x={index * 38 + 6}
                y={100 - Math.min(80, count * 8)}
                width="22"
                height={Math.min(80, count * 8)}
                rx="4"
                fill="#e11d48"
              />
            ))}
          </svg>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-black">Películas y especiales</h2>
        <p className="mt-1 text-sm text-slate-500">
          Marca contenido adicional sin modificar el contador principal de
          episodios.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {catalogo.peliculas.map((movie) => (
            <button
              key={movie.id}
              type="button"
              onClick={() => toggleMovie(movie.id)}
              className={`min-h-12 rounded-xl border px-4 text-left text-sm font-bold ${progress.movies[movie.id] ? "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30" : "border-slate-300 dark:border-slate-700"}`}
            >
              {progress.movies[movie.id] ? "✓ " : ""}
              {movie.titulo}
              {(movie.pendiente || movie.duracionPendiente) &&
                " · dato pendiente de revisar"}
            </button>
          ))}
          {catalogo.especiales.map((special) => (
            <button
              key={special.id}
              type="button"
              onClick={() => toggleSpecial(special.id)}
              className={`min-h-12 rounded-xl border px-4 text-left text-sm font-bold ${progress.specials[special.id] ? "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30" : "border-slate-300 dark:border-slate-700"}`}
            >
              {progress.specials[special.id] ? "✓ " : ""}
              {special.titulo}
              {special.pendiente && " · dato pendiente de revisar"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-black">Copia de seguridad</h2>
        <p className="mt-2 text-sm text-slate-500">
          Los datos solo se guardan en este dispositivo. Exporta una copia antes
          de cambiar de navegador o equipo.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={exportBackup}
            className="min-h-12 rounded-xl bg-rose-600 px-5 font-bold text-white"
          >
            Exportar progreso
          </button>
          <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-slate-300 px-5 font-bold dark:border-slate-700">
            Importar progreso
            <input
              type="file"
              accept="application/json"
              className="sr-only"
              onChange={(event) => void importBackup(event.target.files?.[0])}
            />
          </label>
        </div>
        {message && (
          <p role="alert" className="mt-3 text-sm text-rose-600">
            {message}
          </p>
        )}
      </div>
    </section>
  );
}
