import { NavLink } from "react-router-dom";
import { useTcgCollection } from "../hooks/useTcgCollection";
import { setTcgWishlistEntry } from "../store/tcg";

const languageNames: Record<string, string> = {
  en: "Inglés",
  es: "Español",
  fr: "Francés",
  de: "Alemán",
  it: "Italiano",
  pt: "Portugués",
  nl: "Neerlandés",
  pl: "Polaco",
  ru: "Ruso",
  id: "Indonesio",
  th: "Tailandés",
};

export function ListaDeseosPage() {
  const [progress, setProgress] = useTcgCollection();
  const entries = Object.entries(progress.wishlist).sort(
    ([, first], [, second]) => second.addedAt.localeCompare(first.addedAt),
  );

  const removeFromWishlist = (printingId: string) => {
    setProgress((current) => setTcgWishlistEntry(current, printingId, null));
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="rounded-3xl border border-violet-900/60 bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 p-6 text-white shadow-xl sm:p-8">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-violet-300">
          Pokémon TCG
        </p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">
          Mi lista de deseos
        </h1>
        <p className="mt-3 text-sm text-slate-300">
          Guarda las cartas y versiones que quieres conseguir. La lista se
          conserva en este dispositivo y se incluye en tus copias de seguridad.
        </p>
        <p className="mt-4 text-sm font-bold text-violet-200">
          {entries.length}{" "}
          {entries.length === 1 ? "versión guardada" : "versiones guardadas"}
        </p>
      </header>

      {entries.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
          <p className="font-bold">Todavía no has guardado cartas.</p>
          <p className="mt-2 text-sm text-slate-500">
            Añade cartas a tu lista de deseos desde la Pokédex o las
            colecciones.
          </p>
          <NavLink
            to="/colecciones"
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-cyan-600 px-5 font-bold text-slate-950"
          >
            Explorar cartas
          </NavLink>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {entries.map(([printingId, entry]) => {
            const { card } = entry;
            const variant = card.variants.find(
              (item) => item.id === entry.variantId,
            );
            return (
              <article
                key={printingId}
                className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-lg"
              >
                {card.images.large || card.images.small ? (
                  <a
                    href={card.images.large || card.images.small}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Ver imagen de ${card.name}`}
                  >
                    <img
                      src={card.images.large || card.images.small}
                      alt={`${card.name}, carta Pokémon TCG`}
                      loading="lazy"
                      className="aspect-[2.5/3.5] w-full bg-slate-950 object-contain"
                    />
                  </a>
                ) : (
                  <div className="flex aspect-[2.5/3.5] items-center justify-center bg-slate-950 p-4 text-center text-sm text-slate-500">
                    Imagen no disponible
                  </div>
                )}
                <div className="space-y-2 p-3 text-white">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-bold">{card.name}</h2>
                    <span className="shrink-0 rounded-lg bg-cyan-950 px-2 py-1 text-xs font-bold text-cyan-200">
                      {card.number}/{card.set.total || "?"}
                    </span>
                  </div>
                  <p className="truncate text-xs text-slate-400">
                    {card.set.name}
                  </p>
                  <p className="text-xs text-slate-400">
                    {variant?.label ?? "Impresión del catálogo"} ·{" "}
                    {languageNames[entry.language] ??
                      entry.language.toUpperCase()}
                  </p>
                  <NavLink
                    to={`/colecciones/${encodeURIComponent(card.set.id)}`}
                    className="block rounded-lg border border-cyan-800 px-3 py-2 text-center text-sm font-bold text-cyan-200 hover:bg-cyan-950"
                  >
                    Abrir colección
                  </NavLink>
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(printingId)}
                    className="min-h-10 w-full rounded-lg border border-rose-900 px-3 text-sm font-bold text-rose-200 hover:bg-rose-950"
                  >
                    Quitar de deseos
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
