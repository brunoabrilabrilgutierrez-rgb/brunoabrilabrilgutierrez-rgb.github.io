import { useMemo, useState } from "react";
import {
  getTcgPrintingId,
  setTcgWishlistEntry,
  type TcgInventoryEntry,
} from "../store/tcg";
import { getCardCatalogType, type TcgCard } from "../lib/tcg";
import { useTcgCollection } from "../hooks/useTcgCollection";

interface TcgCardGridProps {
  cards: TcgCard[];
  hasMore: boolean;
  loading: boolean;
  error: string;
  onLoadMore: () => void;
  collectionLabel?: string;
  showCollectionFilter?: boolean;
}

const languages: Record<string, string> = {
  en: "Inglés",
  es: "Español",
  pt: "Portugués",
  fr: "Francés",
  de: "Alemán",
  it: "Italiano",
  nl: "Neerlandés",
  pl: "Polaco",
  ru: "Ruso",
  id: "Indonesio",
  th: "Tailandés",
};

const selectClass =
  "min-h-11 rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100";

export function TcgCardGrid({
  cards,
  hasMore,
  loading,
  error,
  onLoadMore,
  collectionLabel,
  showCollectionFilter = false,
}: TcgCardGridProps) {
  const [progress, setProgress] = useTcgCollection();
  const [search, setSearch] = useState("");
  const [rarity, setRarity] = useState("");
  const [language, setLanguage] = useState("");
  const [supertype, setSupertype] = useState("");
  const [ownership, setOwnership] = useState("all");
  const [collection, setCollection] = useState("");
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, string>
  >({});

  const rarities = [
    ...new Set(cards.map((card) => card.rarity).filter(Boolean)),
  ].sort((a, b) => a!.localeCompare(b!));
  const availableLanguages = [
    ...new Set(cards.map((card) => card.language).filter(Boolean)),
  ];
  const supertypes = [
    ...new Set(cards.map((card) => card.supertype).filter(Boolean)),
  ];
  const collections = [
    ...new Map(cards.map((card) => [card.set.id, card.set.name])).entries(),
  ];

  const filteredCards = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return cards.filter((card) => {
      const cardKey = `${card.id}:${card.language}`;
      const currentVariant =
        selectedVariants[cardKey] ?? card.variants[0]?.id ?? "catalog";
      const currentLanguage =
        card.variants.find((variant) => variant.id === currentVariant)
          ?.language ?? card.language;
      const ownedKey = getTcgPrintingId(
        card.id,
        currentVariant,
        currentLanguage,
      );
      const owned = progress.inventory[ownedKey]?.quantity ?? 0;
      const matchesSearch =
        !term ||
        card.name.toLocaleLowerCase().includes(term) ||
        card.number.toLocaleLowerCase().includes(term) ||
        card.set.name.toLocaleLowerCase().includes(term);
      return (
        matchesSearch &&
        (!rarity || card.rarity === rarity) &&
        (!language || card.language === language) &&
        (!supertype || card.supertype === supertype) &&
        (!collection || card.set.id === collection) &&
        (ownership === "all" ||
          (ownership === "owned" && owned === 1) ||
          (ownership === "missing" && owned === 0) ||
          (ownership === "duplicate" && owned > 1) ||
          (ownership === "wishlist" && Boolean(progress.wishlist[ownedKey])))
      );
    });
  }, [
    cards,
    collection,
    language,
    ownership,
    progress.inventory,
    progress.wishlist,
    rarity,
    search,
    selectedVariants,
    supertype,
  ]);

  const updateQuantity = (
    card: TcgCard,
    variantId: string,
    language: string,
    quantity: number,
  ) => {
    const key = getTcgPrintingId(card.id, variantId, language);
    setProgress((current) => {
      const inventory = { ...current.inventory };
      if (quantity <= 0) {
        delete inventory[key];
      } else {
        const entry: TcgInventoryEntry = {
          cardId: card.id,
          setId: card.set.id,
          relatedSetIds: card.relatedSetIds ?? [],
          language,
          variantId,
          variantVerified:
            card.variants.find((variant) => variant.id === variantId)
              ?.verified === true,
          quantity,
          cardName: card.name,
          cardNumber: card.number,
          catalogType: getCardCatalogType(card),
          updatedAt: new Date().toISOString(),
        };
        inventory[key] = entry;
      }
      return { ...current, inventory };
    });
  };

  return (
    <div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <label className="sr-only" htmlFor="tcg-buscar">
          Buscar carta, Pokémon, colección o número
        </label>
        <input
          id="tcg-buscar"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Nombre, Pokémon, número o colección"
          className={selectClass}
        />
        <select
          aria-label="Rareza"
          value={rarity}
          onChange={(event) => setRarity(event.target.value)}
          className={selectClass}
        >
          <option value="">Todas las rarezas</option>
          {rarities.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          aria-label="Idioma"
          value={language}
          onChange={(event) => setLanguage(event.target.value)}
          className={selectClass}
        >
          <option value="">Todos los idiomas</option>
          {availableLanguages.map((item) => (
            <option key={item} value={item}>
              {languages[item] ?? item.toUpperCase()}
            </option>
          ))}
        </select>
        <select
          aria-label="Tipo de carta"
          value={supertype}
          onChange={(event) => setSupertype(event.target.value)}
          className={selectClass}
        >
          <option value="">Todos los tipos de carta</option>
          {supertypes.map((item) => (
            <option key={item} value={item}>
              {item === "Pokemon" ? "Pokémon" : item}
            </option>
          ))}
        </select>
        {showCollectionFilter && (
          <select
            aria-label="Colección"
            value={collection}
            onChange={(event) => setCollection(event.target.value)}
            className={selectClass}
          >
            <option value="">Todas las colecciones</option>
            {collections.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        )}
        <select
          aria-label="Posesión"
          value={ownership}
          onChange={(event) => setOwnership(event.target.value)}
          className={selectClass}
        >
          <option value="all">Tengo y me faltan</option>
          <option value="owned">Las tengo</option>
          <option value="missing">Me faltan</option>
          <option value="duplicate">Repetidas</option>
          <option value="wishlist">Lista de deseos</option>
        </select>
      </div>

      {collectionLabel && (
        <p className="mt-3 text-sm text-slate-400">{collectionLabel}</p>
      )}
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-rose-400/40 bg-rose-950/50 p-3 text-sm text-rose-200"
        >
          {error}
        </p>
      )}

      {filteredCards.length === 0 && !loading && (
        <p className="mt-6 rounded-xl border border-slate-800 p-6 text-center text-slate-400">
          No hay cartas en esta página que coincidan con los filtros.
        </p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {filteredCards.map((card) => {
          const cardKey = `${card.id}:${card.language}`;
          const variantId =
            selectedVariants[cardKey] ?? card.variants[0]?.id ?? "catalog";
          const selectedVariant = card.variants.find(
            (variant) => variant.id === variantId,
          );
          const language = selectedVariant?.language ?? card.language;
          const printingKey = getTcgPrintingId(card.id, variantId, language);
          const quantity = progress.inventory[printingKey]?.quantity ?? 0;
          const variants =
            card.variants.length > 0
              ? card.variants
              : [
                  {
                    id: "catalog",
                    label: "Impresión del catálogo",
                    verified: false,
                    source: "Sin variante documentada por la fuente",
                  },
                ];
          const listedVariant = card.variants.find(
            (variant) => variant.id === variantId,
          );
          const isWishlisted = Boolean(progress.wishlist[printingKey]);

          return (
            <article
              key={`${card.id}:${card.language}`}
              className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-lg shadow-slate-950/30"
            >
              {card.images.large ? (
                <a
                  href={card.images.large}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Ver imagen grande de ${card.name}`}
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
              <div className="space-y-2 p-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-white">{card.name}</h3>
                  <span className="shrink-0 rounded-lg bg-cyan-950 px-2 py-1 text-xs font-bold text-cyan-200">
                    {card.number}/{card.set.total || "?"}
                  </span>
                </div>
                <p className="truncate text-xs text-slate-400">
                  {card.set.name}
                </p>
                <p className="text-xs text-slate-400">
                  {card.rarity ?? "Rareza no indicada"} ·{" "}
                  {languages[card.language] ?? card.language.toUpperCase()}
                </p>
                <p className="text-xs font-semibold text-violet-200">
                  {getCardCatalogType(card) === "promo"
                    ? "Promocional relacionada"
                    : getCardCatalogType(card) === "secret"
                      ? "Carta secreta"
                      : getCardCatalogType(card) === "base"
                        ? "Set principal"
                        : "Clasificación no disponible"}
                </p>
                {variants.length > 1 && (
                  <select
                    aria-label={`Variante de ${card.name}`}
                    value={variantId}
                    onChange={(event) =>
                      setSelectedVariants((current) => ({
                        ...current,
                        [cardKey]: event.target.value,
                      }))
                    }
                    className="min-h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 text-xs text-slate-200"
                  >
                    {variants.map((variant) => (
                      <option key={variant.id} value={variant.id}>
                        {variant.label}
                      </option>
                    ))}
                  </select>
                )}
                {listedVariant && !listedVariant.verified && (
                  <p className="text-xs text-amber-300">
                    Variante sin verificación de fuente
                  </p>
                )}
                <label className="block text-xs font-semibold text-slate-300">
                  Estado de posesión
                  <select
                    aria-label={`Posesión de ${card.name}`}
                    value={quantity}
                    onChange={(event) =>
                      updateQuantity(
                        card,
                        variantId,
                        language,
                        Number(event.target.value),
                      )
                    }
                    className="mt-1 min-h-10 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 text-sm text-white"
                  >
                    <option value={0}>No la tengo</option>
                    <option value={1}>La tengo</option>
                    <option value={2}>La tengo repetida (2 o más)</option>
                  </select>
                </label>
                {quantity >= 2 && (
                  <label className="block text-xs font-semibold text-slate-300">
                    Número de copias
                    <input
                      type="number"
                      min={2}
                      max={999}
                      value={quantity}
                      onChange={(event) =>
                        updateQuantity(
                          card,
                          variantId,
                          language,
                          Math.min(
                            999,
                            Math.max(2, Number(event.target.value) || 2),
                          ),
                        )
                      }
                      className="mt-1 min-h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 text-sm text-white"
                    />
                  </label>
                )}
                {listedVariant && (
                  <p
                    title={listedVariant.source}
                    className="truncate text-[11px] text-slate-500"
                  >
                    Fuente de variante: {listedVariant.source}
                  </p>
                )}
                <button
                  type="button"
                  aria-pressed={isWishlisted}
                  onClick={() => {
                    const entry = {
                      card,
                      variantId,
                      language,
                      addedAt: new Date().toISOString(),
                    };
                    setProgress((current) =>
                      setTcgWishlistEntry(
                        current,
                        printingKey,
                        current.wishlist[printingKey] ? null : entry,
                      ),
                    );
                  }}
                  className={`min-h-10 w-full rounded-lg border px-2 text-sm font-bold transition ${isWishlisted ? "border-violet-400 bg-violet-950 text-violet-200" : "border-slate-700 text-slate-300 hover:border-violet-500 hover:text-violet-200"}`}
                >
                  {isWishlisted
                    ? "♥ En mi lista de deseos"
                    : "♡ Añadir a lista de deseos"}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-5 flex flex-col items-center gap-2">
        <p className="text-center text-xs text-slate-400">
          {cards.length} cartas cargadas
          {hasMore ? " · hay más resultados disponibles." : "."}
        </p>
        {hasMore && (
          <button
            type="button"
            disabled={loading}
            onClick={onLoadMore}
            className="min-h-11 rounded-xl bg-cyan-600 px-5 font-bold text-slate-950 transition hover:bg-cyan-500 disabled:opacity-50"
          >
            {loading ? "Cargando cartas…" : "Cargar más cartas"}
          </button>
        )}
      </div>
    </div>
  );
}
