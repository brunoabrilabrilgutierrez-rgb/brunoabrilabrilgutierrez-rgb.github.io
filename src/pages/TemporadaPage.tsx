import { useState } from "react";
import { useParams } from "react-router-dom";
import serie from "../data/serie.json";
import type { CatalogoSerie, EpisodioSerie } from "../data/serie";
import type { EpisodeProgress } from "../store/progreso";
import { getEpisodeTitle } from "../lib/i18n";
import { useLocale } from "../hooks/useLocale";
import { useProgress } from "../hooks/useProgress";
import {
  isValidSeenAt,
  markEpisode,
  markThroughEpisode,
} from "../lib/progreso";
import { useSeriesEdition } from "../hooks/useSeriesEdition";
import {
  getEditionEpisodes,
  getVisibleEpisodeCount,
} from "../lib/episodeEdition";
import { DisponibilidadTemporada } from "../components/DisponibilidadTemporada";

type Filter = "todos" | "vistos" | "pendientes";

export function TemporadaPage() {
  const { temporadaId } = useParams();
  const catalogo = serie as CatalogoSerie;
  const season = catalogo.temporadas.find((item) => item.id === temporadaId);
  const [progress, setProgress] = useProgress();
  const { locale } = useLocale();
  const { edition, setEdition } = useSeriesEdition();
  const [filter, setFilter] = useState<Filter>("todos");
  const [search, setSearch] = useState("");
  const [undo, setUndo] = useState<"season" | null>(null);
  const [before, setBefore] = useState(progress);
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<string | null>(
    null,
  );
  const seasonEpisodes = season
    ? getEditionEpisodes(season.numero, season.episodios, edition)
    : [];

  const episodes = season
    ? seasonEpisodes.filter((episode) => {
        const seen = isValidSeenAt(progress.episodes[episode.id]?.seenAt);
        const matchesFilter =
          filter === "todos" || (filter === "vistos" ? seen : !seen);
        const matchesSearch =
          !search ||
          getEpisodeTitle(episode, locale)
            .title.toLocaleLowerCase("es")
            .includes(search.toLocaleLowerCase("es"));
        return matchesFilter && matchesSearch;
      })
    : [];

  if (!season) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="text-2xl font-black">Temporada no encontrada</h1>
        <p className="mt-2 text-slate-500">
          Vuelve a la cronología y elige otra temporada.
        </p>
      </section>
    );
  }

  const nextEpisode = seasonEpisodes.find(
    (episode) => !isValidSeenAt(progress.episodes[episode.id]?.seenAt),
  );

  const markSeason = (seen: boolean) => {
    if (
      !seen &&
      seasonEpisodes.filter((episode) =>
        isValidSeenAt(progress.episodes[episode.id]?.seenAt),
      ).length > 3 &&
      !window.confirm(
        "¿Desmarcar todos los episodios vistos de esta temporada?",
      )
    ) {
      return;
    }
    setBefore(progress);
    const episodes = { ...progress.episodes };
    for (const episode of seasonEpisodes) {
      if (seen)
        episodes[episode.id] = {
          ...episodes[episode.id],
          seenAt: new Date().toISOString(),
        };
      else delete episodes[episode.id];
    }
    setProgress({ ...progress, episodes });
    setUndo("season");
    window.setTimeout(() => setUndo(null), 6000);
  };

  const updateEpisode = (
    episode: EpisodioSerie,
    patch: Partial<EpisodeProgress>,
  ) => {
    setProgress({
      ...progress,
      episodes: {
        ...progress.episodes,
        [episode.id]: { ...progress.episodes[episode.id], ...patch },
      },
    });
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <p className="text-sm font-bold text-rose-600">
        Temporada {season.numero} · {season.region}
      </p>
      <h1 className="mt-1 text-3xl font-black">{season.nombre}</h1>
      {season.pendiente && (
        <p className="mt-2 text-sm text-amber-700">dato pendiente de revisar</p>
      )}

      <DisponibilidadTemporada
        temporadaId={season.id}
        nombreTemporada={season.nombre}
        numeroTemporada={season.numero}
      />

      <div className="mt-5 flex flex-wrap gap-2">
        {(["todos", "pendientes", "vistos"] as Filter[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={`min-h-11 rounded-xl px-4 text-sm font-bold ${filter === item ? "bg-rose-600 text-white" : "border border-slate-300 dark:border-slate-700"}`}
          >
            {item[0].toUpperCase() + item.slice(1)}
          </button>
        ))}
        <button
          type="button"
          onClick={() => markSeason(true)}
          className="min-h-11 rounded-xl bg-slate-950 px-4 text-sm font-bold text-white dark:bg-slate-200 dark:text-slate-950"
        >
          Marcar temporada
        </button>
        <button
          type="button"
          onClick={() => markSeason(false)}
          className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-bold dark:border-slate-700"
        >
          Desmarcar temporada
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-sm font-bold text-slate-500">
          {getVisibleEpisodeCount(
            season.numero,
            season.episodios.length,
            edition,
          )}{" "}
          episodios
        </span>
        <select
          aria-label="Edición de episodios"
          value={edition}
          onChange={(event) => setEdition(event.target.value as typeof edition)}
          className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="occidental">Occidente</option>
          <option value="oriental">Oriente / Japón</option>
        </select>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
        <label className="sr-only" htmlFor="buscar-episodio">
          Buscar episodio
        </label>
        <input
          id="buscar-episodio"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar episodio"
          className="min-h-12 rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-900"
        />
        {nextEpisode && (
          <button
            type="button"
            onClick={() =>
              document
                .getElementById(nextEpisode.id)
                ?.scrollIntoView({ behavior: "smooth", block: "center" })
            }
            className="min-h-12 rounded-xl border border-rose-300 px-4 text-sm font-bold text-rose-700 dark:border-rose-800 dark:text-rose-300"
          >
            Ir al siguiente pendiente
          </button>
        )}
      </div>

      <div className="mt-5 grid grid-cols-6 gap-2 sm:grid-cols-9 lg:grid-cols-12">
        {episodes.map((episode) => {
          const entry = progress.episodes[episode.id];
          const seen = isValidSeenAt(entry?.seenAt);
          const localized = getEpisodeTitle(episode, locale);
          return (
            <button
              id={episode.id}
              key={episode.id}
              type="button"
              title={`${episode.numeroTemporada}. ${localized.title}`}
              aria-label={
                seen
                  ? `Desmarcar episodio ${episode.numeroTemporada}, ${localized.title}`
                  : `Marcar episodio ${episode.numeroTemporada}, ${localized.title}`
              }
              onClick={() => {
                setSelectedEpisodeId(episode.id);
                setProgress(markEpisode(progress, episode.id, !seen));
              }}
              onContextMenu={(event) => {
                event.preventDefault();
                setProgress(markThroughEpisode(catalogo, progress, episode.id));
              }}
              className={`flex aspect-square min-h-12 items-center justify-center rounded-xl border text-sm font-black transition ${seen ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-rose-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`}
            >
              {episode.numeroTemporada}
            </button>
          );
        })}
      </div>

      {selectedEpisodeId &&
        (() => {
          const episode = seasonEpisodes.find(
            (item) => item.id === selectedEpisodeId,
          );
          if (!episode) return null;
          const entry = progress.episodes[episode.id];
          const localized = getEpisodeTitle(episode, locale);
          return (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-bold text-slate-500">
                Episodio {episode.numeroTemporada} · {episode.duracion} min
              </p>
              <h2 className="mt-1 font-black">{localized.title}</h2>
              {localized.pending && (
                <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">
                  No hay un título verificado para este idioma; se muestra una
                  versión disponible.
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(entry?.favorite)}
                    onChange={(event) =>
                      updateEpisode(episode, {
                        favorite: event.target.checked,
                      })
                    }
                  />
                  Favorito
                </label>
                <label className="text-sm">
                  Valoración
                  <select
                    value={entry?.rating ?? 0}
                    onChange={(event) =>
                      updateEpisode(episode, {
                        rating: Number(event.target.value),
                      })
                    }
                    className="ml-2 rounded-lg border border-slate-300 bg-white px-2 py-2 dark:border-slate-700 dark:bg-slate-950"
                  >
                    {[0, 1, 2, 3, 4, 5].map((rating) => (
                      <option key={rating} value={rating}>
                        {rating === 0 ? "Sin valorar" : `${rating} estrellas`}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setProgress(
                      markThroughEpisode(catalogo, progress, episode.id),
                    )
                  }
                  className="min-h-11 rounded-xl border border-slate-300 px-3 text-sm font-bold dark:border-slate-700"
                >
                  Marcar todo hasta aquí
                </button>
              </div>
              <label className="mt-3 block text-sm">
                Nota personal
                <textarea
                  value={entry?.note ?? ""}
                  maxLength={280}
                  onChange={(event) =>
                    updateEpisode(episode, { note: event.target.value })
                  }
                  className="mt-1 min-h-24 w-full rounded-xl border border-slate-300 bg-white p-3 dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            </div>
          );
        })()}

      {undo && (
        <div className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-xl bg-slate-950 px-4 py-3 text-sm text-white shadow-xl md:bottom-6">
          Temporada actualizada
          <button
            type="button"
            onClick={() => {
              setProgress(before);
              setUndo(null);
            }}
            className="font-bold text-rose-300"
          >
            Deshacer
          </button>
        </div>
      )}
    </section>
  );
}
