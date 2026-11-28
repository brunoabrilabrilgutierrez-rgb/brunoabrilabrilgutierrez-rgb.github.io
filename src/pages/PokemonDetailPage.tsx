import { useEffect, useState } from "react";
import { NavLink, useParams } from "react-router-dom";
import { usePokedexProgress } from "../hooks/usePokedex";
import { fetchPokemonDetail } from "../lib/pokeapi";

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
      <div className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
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
              {Object.entries(pokemon.stats).map(([name, value]) => (
                <div key={name}>
                  <div className="flex justify-between text-sm">
                    <span>{statNames[name] ?? name}</span>
                    <strong>{value}</strong>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-rose-500"
                      style={{
                        width: `${Math.min(100, (value / 180) * 100)}%`,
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
            <div>
              <h2 className="font-black">Línea evolutiva</h2>
              <p className="mt-2 text-slate-500">
                {pokemon.evolutionNames.join(" → ")}
              </p>
            </div>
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
              {pokemon.resistances.join(", ") || "Sin resistencias calculadas"}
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
    </section>
  );
}
