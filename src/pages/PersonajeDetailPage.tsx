import { NavLink, useParams } from "react-router-dom";
import characters from "../data/personajes.json";
import type { CharacterData } from "../data/personajes";

export function PersonajeDetailPage() {
  const { id } = useParams();
  const character = (characters as CharacterData[]).find(
    (item) => item.id === id,
  );

  if (!character) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-2xl font-black">Personaje no encontrado</h1>
        <NavLink to="/personajes" className="mt-3 inline-block text-rose-600">
          Volver a personajes
        </NavLink>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <NavLink to="/personajes" className="text-sm font-bold text-rose-600">
        ← Volver a personajes
      </NavLink>
      <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-5">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-rose-100 text-4xl font-black text-rose-700 dark:bg-rose-950 dark:text-rose-300">
            {character.name.charAt(0)}
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-600">
              {character.role}
            </p>
            <h1 className="mt-1 text-3xl font-black">{character.name}</h1>
            <p className="mt-1 text-slate-500">{character.region}</p>
          </div>
        </div>
        {character.pending && (
          <p className="mt-5 text-sm text-amber-700">
            dato pendiente de revisar
          </p>
        )}
        <p className="mt-5 text-slate-600 dark:text-slate-300">
          {character.description}
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
            <h2 className="font-black">Pokémon principales</h2>
            <p className="mt-2 text-sm text-slate-500">
              {character.pokemon.join(", ") || "Sin Pokémon registrados"}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
            <h2 className="font-black">Temporadas</h2>
            <p className="mt-2 text-sm text-slate-500">
              {character.seasons.length
                ? character.seasons
                    .map((item) => `Temporada ${item}`)
                    .join(", ")
                : "Sin temporadas registradas"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
