import serie from "../data/serie.json";
import type { CatalogoSerie } from "../data/serie";

export function InicioPage() {
  const catalogo = serie as CatalogoSerie;
  const episodios = catalogo.temporadas.reduce(
    (total, temporada) => total + temporada.episodios.length,
    0,
  );

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-8 dark:border-slate-800">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-600 dark:text-rose-400">
            Centro de mando
          </p>
          <h1 className="mt-2 text-3xl font-black text-slate-950 dark:text-white">
            Bienvenido, entrenador
          </h1>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            El progreso del anime es el corazón de ChronoTrack.
          </p>
        </div>

        <dl className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-800">
          <div className="px-3 py-6 text-center sm:px-6">
            <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Temporadas
            </dt>
            <dd className="mt-1 text-2xl font-black text-slate-950 dark:text-white">
              {catalogo.temporadas.length}
            </dd>
          </div>
          <div className="px-3 py-6 text-center sm:px-6">
            <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Episodios
            </dt>
            <dd className="mt-1 text-2xl font-black text-slate-950 dark:text-white">
              {episodios}
            </dd>
          </div>
          <div className="px-3 py-6 text-center sm:px-6">
            <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Películas
            </dt>
            <dd className="mt-1 text-2xl font-black text-slate-950 dark:text-white">
              {catalogo.peliculas.length}
            </dd>
          </div>
        </dl>

        <div className="border-t border-slate-200 px-6 py-5 text-sm text-amber-800 dark:border-slate-800 dark:text-amber-300">
          Los títulos todavía no están cargados. Importa un CSV cuando tengas
          datos comprobados.
        </div>
      </div>
    </section>
  );
}
