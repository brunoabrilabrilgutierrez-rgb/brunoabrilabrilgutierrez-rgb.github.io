import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { NavLink, useParams } from "react-router-dom";
import { usePokedexProgress } from "../hooks/usePokedex";
import { fetchPokemonDetail } from "../lib/pokeapi";
import type { TcgCard } from "../lib/tcg";

const TcgCardGrid = lazy(() =>
  import("../components/TcgCardGrid").then((module) => ({
    default: module.TcgCardGrid,
  })),
);

const statNames: Record<string, string> = {
  hp: "PS",
  attack: "Ataque",
  defense: "Defensa",
  "special-attack": "At. especial",
  "special-defense": "Def. especial",
  speed: "Velocidad",
};

export function PokemonDetailPage() {
  const { id } = useParams();
  const pokemonId = Number(id);
  const [pokemon, setPokemon] = useState<Awaited<
    ReturnType<typeof fetchPokemonDetail>
  > | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [progress, setProgress] = usePokedexProgress();
  const [activeTab, setActiveTab] = useState<"info" | "cards">("info");

  useEffect(() => {
    if (!Number.isInteger(pokemonId) || pokemonId < 1) {
      return;
    }
    let active = true;
    fetchPokemonDetail(pokemonId)
      .then((item) => {
        if (active) setPokemon(item);
      })
      .catch((reason) =>
        setError(
          reason instanceof Error
            ? `${reason.message}. Comprueba tu conexión e inténtalo de nuevo.`
            : "No se pudo cargar el Pokémon.",
        ),
      )
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [pokemonId]);

  if (!Number.isInteger(pokemonId) || pokemonId < 1) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10">
        <div
          role="alert"
          className="rounded-2xl border border-rose-300 bg-rose-50 p-5 text-rose-800"
        >
          El número de Pokémon no es válido.
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10 text-center text-slate-500">
        Cargando ficha…
      </section>
    );
  }

  if (error || !pokemon) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10">
        <div
          role="alert"
          className="rounded-2xl border border-rose-300 bg-rose-50 p-5 text-rose-800 dark:bg-rose-950/30 dark:text-rose-200"
        >
          {error || "No se pudo cargar el Pokémon."}
        </div>
        <NavLink
          to="/pokedex"
          className="mt-4 inline-block font-bold text-rose-600"
        >
          Volver a la Pokédex
        </NavLink>
      </section>
    );
  }

  const seen = Boolean(progress.seen[pokemon.id]);
  const favorite = Boolean(progress.favorites[pokemon.id]);

  return (
    <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <NavLink to="/pokedex" className="text-sm font-bold text-rose-600">
        ← Volver a la Pokédex
      </NavLink>
      <div
        role="tablist"
        aria-label={`Secciones de ${pokemon.spanishName}`}
        className="mt-4 flex gap-2 border-b border-slate-200 dark:border-slate-800"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "info"}
          onClick={() => setActiveTab("info")}
          className={`min-h-11 border-b-2 px-4 text-sm font-bold ${activeTab === "info" ? "border-rose-500 text-rose-600" : "border-transparent text-slate-500"}`}
        >
          Ficha Pokémon
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "cards"}
          onClick={() => setActiveTab("cards")}
          className={`min-h-11 border-b-2 px-4 text-sm font-bold ${activeTab === "cards" ? "border-cyan-500 text-cyan-700 dark:text-cyan-300" : "border-transparent text-slate-500"}`}
        >
          Cartas TCG
        </button>
      </div>
      {activeTab === "cards" ? (
        <section
          role="tabpanel"
          className="mt-4 overflow-hidden rounded-3xl border border-cyan-900/60 bg-slate-950 p-5 text-white sm:p-7"
        >
          <Suspense
            fallback={<p className="text-slate-400">Cargando cartas…</p>}
          >
            <PokemonTcgCards
              key={pokemon.id}
              pokemonId={pokemon.id}
              pokemonName={pokemon.spanishName}
            />
          </Suspense>
        </section>
      ) : (
        <div
          role="tabpanel"
          className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="grid gap-6 p-6 sm:grid-cols-[280px_1fr]">
            <div>
              {pokemon.sprite ? (
                <img
                  src={pokemon.sprite}
                  alt={pokemon.spanishName}
                  loading="lazy"
                  className="mx-auto h-64 w-64 object-contain"
                />
              ) : (
                <div className="mx-auto h-64 w-64 rounded-full bg-slate-100 dark:bg-slate-800" />
              )}
              <p className="text-center text-sm font-bold text-slate-500">
                N.º {String(pokemon.id).padStart(4, "0")} · Generación{" "}
                {pokemon.generation}
              </p>
            </div>
            <div>
              <h1 className="text-3xl font-black">{pokemon.spanishName}</h1>
              <p className="mt-1 text-slate-500">{pokemon.region}</p>
              <div className="mt-3 flex gap-2">
                {pokemon.types.map((type) => (
                  <span
                    key={type}
                    className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold dark:bg-slate-800"
                  >
                    {type}
                  </span>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setProgress({
                      ...progress,
                      seen: { ...progress.seen, [pokemon.id]: !seen },
                    })
                  }
                  className={`min-h-12 rounded-xl px-4 text-sm font-bold ${seen ? "bg-emerald-600 text-white" : "border border-slate-300 dark:border-slate-700"}`}
                >
                  {seen ? "✓ Visto en el anime" : "Marcar visto en el anime"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setProgress({
                      ...progress,
                      favorites: {
                        ...progress.favorites,
                        [pokemon.id]: !favorite,
                      },
                    })
                  }
                  className="min-h-12 rounded-xl border border-slate-300 px-4 text-sm font-bold dark:border-slate-700"
                >
                  {favorite ? "★ Favorito" : "☆ Añadir favorito"}
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-6 border-t border-slate-200 p-6 sm:grid-cols-2 dark:border-slate-800">
            <div>
              <h2 className="font-black">Estadísticas base</h2>
              <div className="mt-3 space-y-3">
                {Object.entries(pokemon.stats).map(([name, value], index) => (
                  <div key={name}>
                    <div className="flex justify-between text-sm">
                      <span>{statNames[name] ?? name}</span>
                      <strong>{value}</strong>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="stat-bar-fill h-full rounded-full bg-rose-500"
                        style={{
                          width: `${Math.min(100, (value / 180) * 100)}%`,
                          animationDelay: `${index * 90}ms`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <h2 className="font-black">Medidas</h2>
                <p className="mt-2 text-slate-500">
                  Altura: {(pokemon.height / 10).toLocaleString("es-ES")} m
                </p>
                <p className="text-slate-500">
                  Peso: {(pokemon.weight / 10).toLocaleString("es-ES")} kg
                </p>
              </div>
              <div>
                <h2 className="font-black">Habilidades</h2>
                <p className="mt-2 text-slate-500">
                  {pokemon.abilities
                    .map((ability) => ability.replaceAll("-", " "))
                    .join(", ")}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 p-6 dark:border-slate-800">
            <h2 className="font-black">Línea evolutiva</h2>
            <div
              aria-label="Etapas de la línea evolutiva"
              className="mt-4 flex items-stretch gap-3 overflow-x-auto pb-2"
            >
              {pokemon.evolutionStages.map((stage, index) => (
                <div key={index} className="flex shrink-0 items-center gap-3">
                  {index > 0 && (
                    <span
                      aria-hidden="true"
                      className="text-xl font-black text-rose-500"
                    >
                      →
                    </span>
                  )}
                  <div className="flex min-w-28 flex-col items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Etapa {index + 1}
                    </span>
                    <div className="flex flex-wrap justify-center gap-2">
                      {stage.map((evolution) => (
                        <NavLink
                          key={evolution.id}
                          to={`/pokedex/${evolution.id}`}
                          aria-current={
                            evolution.id === pokemon.id ? "page" : undefined
                          }
                          className={`group flex w-28 flex-col items-center rounded-2xl border p-2 text-center transition duration-200 hover:-translate-y-1 hover:border-rose-400 hover:shadow-md ${
                            evolution.id === pokemon.id
                              ? "border-rose-400 bg-rose-50 dark:bg-rose-950/30"
                              : "border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          <img
                            src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${evolution.id}.png`}
                            alt=""
                            loading="lazy"
                            className="h-20 w-20 object-contain transition-transform duration-200 group-hover:scale-110"
                          />
                          <span className="text-sm font-bold">
                            {evolution.name}
                          </span>
                          <span className="text-xs text-slate-500">
                            N.º {String(evolution.id).padStart(4, "0")}
                          </span>
                        </NavLink>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-6 border-t border-slate-200 p-6 sm:grid-cols-2 dark:border-slate-800">
            <div>
              <h2 className="font-black">Debilidades</h2>
              <p className="mt-2 text-sm text-slate-500">
                {pokemon.weaknesses.join(", ") || "Sin debilidades calculadas"}
              </p>
            </div>
            <div>
              <h2 className="font-black">Resistencias e inmunidades</h2>
              <p className="mt-2 text-sm text-slate-500">
                {pokemon.resistances.join(", ") ||
                  "Sin resistencias calculadas"}
              </p>
            </div>
          </div>

          {pokemon.forms.length > 0 && (
            <div className="border-t border-slate-200 p-6 dark:border-slate-800">
              <h2 className="font-black">Formas alternativas</h2>
              <p className="mt-2 text-sm text-slate-500">
                {pokemon.forms.join(", ")}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function PokemonTcgCards({
  pokemonId,
  pokemonName,
}: {
  pokemonId: number;
  pokemonName: string;
}) {
  const [cards, setCards] = useState<TcgCard[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [language, setLanguage] = useState("en");
  const [languages, setLanguages] = useState<{ code: string; label: string }[]>(
    [{ code: "en", label: "English" }],
  );
  const loadMoreController = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    import("../lib/tcg")
      .then(({ fetchTcgPokemonCards, TCG_LANGUAGES }) => {
        setLanguages([...TCG_LANGUAGES]);
        return fetchTcgPokemonCards(
          pokemonId,
          1,
          12,
          controller.signal,
          language,
        );
      })
      .then((response) => {
        if (!active) return;
        setCards(response.data);
        setHasMore(response.hasMore);
      })
      .catch((reason) => {
        if (active && reason instanceof Error && reason.name !== "AbortError") {
          setError(reason.message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
      loadMoreController.current?.abort();
      loadMoreController.current = null;
    };
  }, [language, pokemonId]);

  const loadMore = async () => {
    setLoading(true);
    setError("");
    const controller = new AbortController();
    loadMoreController.current = controller;
    try {
      const { fetchTcgPokemonCards } = await import("../lib/tcg");
      const response = await fetchTcgPokemonCards(
        pokemonId,
        page + 1,
        12,
        controller.signal,
        language,
      );
      if (controller.signal.aborted) return;
      setCards((current) => [
        ...new Map(
          [...current, ...response.data].map((card) => [
            `${card.id}:${card.language}`,
            card,
          ]),
        ).values(),
      ]);
      setHasMore(response.hasMore);
      setPage((current) => current + 1);
    } catch (reason) {
      if (controller.signal.aborted) return;
      setError(
        reason instanceof Error ? reason.message : "No se cargaron más cartas.",
      );
    } finally {
      if (loadMoreController.current === controller) {
        loadMoreController.current = null;
        setLoading(false);
      }
    }
  };

  return (
    <>
      <h2 className="text-2xl font-black">Cartas de {pokemonName}</h2>
      <p className="mt-2 text-sm text-slate-400">
        Resultados relacionados por número de Pokédex. Las variantes e idiomas
        que no figuran en la fuente no se inventan.
      </p>
      <label className="mt-4 block max-w-xs text-sm font-bold text-slate-200">
        Idioma de las cartas
        <select
          aria-label="Idioma de las cartas"
          value={language}
          onChange={(event) => {
            loadMoreController.current?.abort();
            loadMoreController.current = null;
            setLanguage(event.target.value);
            setCards([]);
            setPage(1);
            setHasMore(false);
            setLoading(true);
            setError("");
          }}
          className="mt-1 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3"
        >
          {languages.map((item) => (
            <option key={item.code} value={item.code}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      {!loading && cards.length === 0 && !error && (
        <p className="mt-5 rounded-xl border border-slate-800 p-5 text-slate-300">
          No hay cartas de este Pokémon en el catálogo consultado.
        </p>
      )}
      <TcgCardGrid
        cards={cards}
        hasMore={hasMore}
        loading={loading}
        error={error}
        onLoadMore={() => void loadMore()}
        showCollectionFilter
      />
    </>
  );
}
