import serie from "../data/serie.json";
import { getMovieTitle, type CatalogoSerie } from "../data/serie";
import { useProgress } from "../hooks/useProgress";
import { isValidSeenAt } from "../lib/progreso";

export function PeliculasPage() {
  const catalog = serie as CatalogoSerie;
  const [progress, setProgress] = useProgress();
  const groups = [
    {
      key: "principal",
      title: "Continuidad principal",
      description:
        "Películas asociadas a la serie, colocadas después de su temporada recomendada; es una guía, no un orden diegético exacto.",
    },
    {
      key: "alternativa",
      title: "Historias de continuidad alternativa",
      description:
        "Historias independientes de la cronología principal, ordenadas por estreno.",
    },
    {
      key: "remake",
      title: "Remakes",
      description:
        "Reversiones de películas anteriores, separadas del orden de la serie.",
    },
    {
      key: "accion-real",
      title: "Acción real",
      description:
        "Película independiente de acción real, separada de la continuidad del anime.",
    },
  ] as const;

  const toggleMovie = (id: string) => {
    if (
      isValidSeenAt(progress.movies[id]?.seenAt) &&
      !window.confirm("¿Desmarcar esta película como vista?")
    ) {
      return;
    }
    const movies = { ...progress.movies };
    if (isValidSeenAt(movies[id]?.seenAt)) delete movies[id];
    else movies[id] = { seenAt: new Date().toISOString() };
    setProgress({ ...progress, movies });
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">Películas</h1>
      <p className="mt-2 text-slate-500">
        Películas con títulos, duración, ambientación y orden de visionado.
      </p>
      <p className="mt-2 text-xs text-slate-500">
        Títulos, estrenos y duraciones contrastados con el{" "}
        <a
          href="https://es.wikipedia.org/wiki/Anexo:Pel%C3%ADculas_de_Pok%C3%A9mon"
          target="_blank"
          rel="noreferrer"
          className="text-violet-600 underline"
        >
          listado en español
        </a>{" "}
        y las{" "}
        <a
          href="https://en.wikipedia.org/wiki/List_of_Pok%C3%A9mon_films"
          target="_blank"
          rel="noreferrer"
          className="text-violet-600 underline"
        >
          fichas y lista en inglés
        </a>
        . Las sinopsis son resúmenes breves. No se incluyen carteles hasta
        contar con imágenes de uso autorizado.
      </p>
      <div className="mt-6 space-y-10">
        {groups.map((group) => {
          const movies = catalog.peliculas.filter(
            (movie) => movie.continuidad === group.key,
          );
          if (movies.length === 0) return null;

          return (
            <section key={group.key}>
              <h2 className="text-xl font-black">{group.title}</h2>
              <p className="mt-1 text-sm text-slate-500">{group.description}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {movies.map((movie) => {
                  const seen = isValidSeenAt(progress.movies[movie.id]?.seenAt);
                  const title = getMovieTitle(movie);
                  const filmNumber = /^pelicula-(\d+)$/.exec(movie.id)?.[1];
                  return (
                    <article
                      key={movie.id}
                      className={`rounded-2xl border p-5 ${seen ? "border-emerald-400 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30" : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"}`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-bold text-violet-600">
                            {filmNumber
                              ? `Película ${filmNumber}`
                              : "Película independiente"}{" "}
                            · {movie.ano}
                          </p>
                          <h3 className="mt-1 text-lg font-black">{title}</h3>
                        </div>
                        <button
                          type="button"
                          aria-label={
                            seen
                              ? `Desmarcar ${title}`
                              : `Marcar ${title} como vista`
                          }
                          onClick={() => toggleMovie(movie.id)}
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 text-lg font-black ${seen ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 dark:border-slate-700"}`}
                        >
                          {seen ? "✓" : ""}
                        </button>
                      </div>
                      {movie.posterUrl ? (
                        <img
                          src={movie.posterUrl}
                          alt={`Cartel de ${title}`}
                          loading="lazy"
                          className="mt-4 max-h-80 rounded-xl object-contain"
                        />
                      ) : (
                        <p className="mt-3 text-xs text-slate-500">
                          Cartel no disponible
                        </p>
                      )}
                      <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                        {movie.sinopsis}
                      </p>
                      <dl className="mt-3 grid gap-1 text-xs text-slate-500">
                        <div>
                          <dt className="inline font-bold">Ambientación: </dt>
                          <dd className="inline">{movie.region}</dd>
                        </div>
                        <div>
                          <dt className="inline font-bold">Orden: </dt>
                          <dd className="inline">
                            {movie.posicionRecomendada}
                          </dd>
                        </div>
                        <div>
                          <dt className="inline font-bold">Duración: </dt>
                          <dd className="inline">
                            {movie.duracion > 0
                              ? (movie.duracionNota ?? `${movie.duracion} min`)
                              : "pendiente de verificar"}
                          </dd>
                        </div>
                      </dl>
                      {movie.pendiente && !movie.posterUrl && (
                        <p className="mt-3 text-xs text-amber-700 dark:text-amber-300">
                          Cartel oficial pendiente de una fuente con licencia
                          disponible.
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
