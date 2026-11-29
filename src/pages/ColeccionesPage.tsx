import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useParams } from "react-router-dom";
import { TcgCardGrid } from "../components/TcgCardGrid";
import { useTcgCollection } from "../hooks/useTcgCollection";
import {
  fetchTcgSetById,
  fetchTcgSetCards,
  fetchTcgSets,
  getImportedTcgCatalog,
  searchTcgCards,
  TCG_LANGUAGES,
  type TcgCard,
  type TcgSet,
} from "../lib/tcg";
import { getTcgPrintingId, getTcgCollectionStats } from "../store/tcg";

const pageSize = 12;

export function ColeccionesPage() {
  const [progress] = useTcgCollection();
  const [sets, setSets] = useState<TcgSet[]>([]);
  const [setsPage, setSetsPage] = useState(1);
  const [setsLoading, setSetsLoading] = useState(true);
  const [setsError, setSetsError] = useState("");
  const [setSearch, setSetSearch] = useState("");
  const [language, setLanguage] = useState("en");
  const [setsHasMore, setSetsHasMore] = useState(false);

  const [query, setQuery] = useState("");
  const [pokemonNumber, setPokemonNumber] = useState("");
  const [setId, setSetId] = useState("");
  const [rarity, setRarity] = useState("");
  const [supertype, setSupertype] = useState("");
  const [searchResults, setSearchResults] = useState<TcgCard[]>([]);
  const [searchPage, setSearchPage] = useState(0);
  const [searchHasMore, setSearchHasMore] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searchSubmitted, setSearchSubmitted] = useState(false);
  const searchController = useRef<AbortController | null>(null);
  const stats = getTcgCollectionStats(progress);
  const totalSetCards = sets.reduce((sum, set) => sum + set.printedTotal, 0);
  const ownedSetCards = new Set(
    Object.values(progress.inventory)
      .filter(
        (entry) =>
          entry.catalogType === "base" &&
          sets.some((set) => set.id === entry.setId),
      )
      .map((entry) => `${entry.setId}:${entry.cardId}`),
  ).size;
  const completedCollections = sets.filter((set) => {
    const owned = new Set(
      Object.values(progress.inventory)
        .filter(
          (entry) => entry.setId === set.id && entry.catalogType === "base",
        )
        .map((entry) => entry.cardId),
    ).size;
    return set.printedTotal > 0 && owned >= set.printedTotal;
  }).length;
  const importedCards = getImportedTcgCatalog()?.cards ?? [];
  const completedMasterSets = sets.filter((set) => {
    if (!set.masterSetComplete) return false;
    const required = getKnownMasterPrintingIds(importedCards, set.id);
    return (
      required.size > 0 &&
      [...required].every((id) => (progress.inventory[id]?.quantity ?? 0) > 0)
    );
  }).length;
  const globalPercent =
    totalSetCards > 0
      ? Math.min(100, Math.round((ownedSetCards / totalSetCards) * 100))
      : 0;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    fetchTcgSets(setsPage, 250, language, controller.signal)
      .then((response) => {
        if (!active) return;
        setSets((current) =>
          setsPage === 1
            ? response.data
            : [
                ...new Map(
                  [...current, ...response.data].map((set) => [set.id, set]),
                ).values(),
              ],
        );
        setSetsHasMore(response.hasMore);
      })
      .catch((reason) => {
        if (active && reason instanceof Error && reason.name !== "AbortError") {
          setSetsError(reason.message);
        }
      })
      .finally(() => {
        if (active) setSetsLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [language, setsPage]);

  useEffect(() => () => searchController.current?.abort(), []);

  const visibleSets = useMemo(() => {
    const term = setSearch.trim().toLocaleLowerCase();
    return sets.filter(
      (set) =>
        !term ||
        set.name.toLocaleLowerCase().includes(term) ||
        set.series?.toLocaleLowerCase().includes(term),
    );
  }, [setSearch, sets]);

  const resetSearch = () => {
    searchController.current?.abort();
    searchController.current = null;
    setSearchResults([]);
    setSearchPage(0);
    setSearchHasMore(false);
    setSearchLoading(false);
    setSearchError("");
    setSearchSubmitted(false);
  };

  const submitSearch = async (page = 1) => {
    const parsedPokemonId = pokemonNumber.trim()
      ? Number(pokemonNumber)
      : undefined;
    if (
      parsedPokemonId !== undefined &&
      (!Number.isInteger(parsedPokemonId) ||
        parsedPokemonId < 1 ||
        parsedPokemonId > 1025)
    ) {
      setSearchResults([]);
      setSearchHasMore(false);
      setSearchSubmitted(false);
      setSearchError("El número de Pokédex debe estar entre 1 y 1025.");
      return;
    }
    const hasFilter =
      query.trim() || pokemonNumber.trim() || setId || rarity || supertype;
    if (!hasFilter) {
      setSearchResults([]);
      setSearchHasMore(false);
      setSearchSubmitted(false);
      setSearchError("Escribe un nombre/número o selecciona algún filtro.");
      return;
    }

    setSearchLoading(true);
    setSearchError("");
    setSearchSubmitted(true);
    searchController.current?.abort();
    const controller = new AbortController();
    searchController.current = controller;
    if (page === 1) {
      setSearchResults([]);
      setSearchHasMore(false);
    }
    try {
      const response = await searchTcgCards(
        query,
        {
          setId: setId || undefined,
          rarity: rarity || undefined,
          supertype: supertype || undefined,
          pokemonId: parsedPokemonId,
        },
        page,
        pageSize,
        language,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      setSearchResults((current) =>
        page === 1
          ? response.data
          : [
              ...new Map(
                [...current, ...response.data].map((card) => [
                  `${card.id}:${card.language}`,
                  card,
                ]),
              ).values(),
            ],
      );
      setSearchHasMore(response.hasMore);
      setSearchPage(page);
    } catch (reason) {
      if (controller.signal.aborted) return;
      setSearchError(
        reason instanceof Error
          ? reason.message
          : "No se pudieron buscar cartas.",
      );
    } finally {
      if (searchController.current === controller) {
        searchController.current = null;
        setSearchLoading(false);
      }
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="rounded-3xl border border-cyan-900/60 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-6 text-white shadow-xl shadow-indigo-950/30 sm:p-8">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-cyan-300">
          Pokémon Trading Card Game
        </p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">
          Colecciones TCG
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-slate-300">
          Explora expansiones, lleva el registro de tus cartas y consulta el
          progreso de cada set. Catálogo e imágenes proporcionados por TCGdex.
        </p>
        <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-950/30 p-3 text-xs text-amber-100">
          Tu progreso se guarda en este dispositivo. Para sincronizarlo entre
          dispositivos haría falta activar cuentas y una base de datos.
        </p>
        <NavLink
          to="/lista-deseos"
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-violet-400/40 bg-violet-400/10 px-4 text-sm font-bold text-violet-100 hover:bg-violet-400/20"
        >
          Ver lista de deseos
          <span className="rounded-full bg-violet-300/20 px-2 py-0.5">
            {Object.keys(progress.wishlist).length}
          </span>
        </NavLink>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <StatTile label="Cartas conseguidas" value={stats.totalCopies} />
          <StatTile label="Versiones distintas" value={stats.distinctCards} />
          <StatTile label="Colecciones iniciadas" value={stats.initiatedSets} />
          <StatTile
            label={
              setsHasMore ? "Sets completados (cargados)" : "Sets completados"
            }
            value={completedCollections}
          />
          <StatTile
            label={
              setsHasMore ? "Progreso de sets cargados" : "Progreso global"
            }
            value={`${globalPercent}%`}
          />
          <StatTile
            label="Master Sets completados"
            value={completedMasterSets}
          />
        </div>
        {stats.latestCards.length > 0 && (
          <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <h2 className="font-bold text-white">Últimas cartas añadidas</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {stats.latestCards.map((card) => (
                <NavLink
                  key={`${card.cardId}:${card.variantId}:${card.language}`}
                  to={`/colecciones/${encodeURIComponent(card.setId)}`}
                  className="rounded-xl border border-cyan-900 bg-slate-950 px-3 py-2 text-sm text-cyan-100 hover:border-cyan-500"
                >
                  {card.cardName} · {card.cardNumber} ×{card.quantity}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </header>

      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black">Expansiones</h2>
            <p className="mt-1 text-sm text-slate-500">
              {sets.length} colecciones cargadas
              {setsHasMore ? " · hay más disponibles." : " disponibles."}
            </p>
          </div>
          <label className="sr-only" htmlFor="buscar-expansion">
            Buscar expansión
          </label>
          <input
            id="buscar-expansion"
            value={setSearch}
            onChange={(event) => setSetSearch(event.target.value)}
            placeholder="Buscar expansión o serie"
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-4 sm:w-72 dark:border-slate-700 dark:bg-slate-900"
          />
          <label className="text-sm font-bold">
            Idioma del catálogo
            <select
              aria-label="Idioma del catálogo TCG"
              value={language}
              onChange={(event) => {
                searchController.current?.abort();
                searchController.current = null;
                setLanguage(event.target.value);
                setSets([]);
                setSetsPage(1);
                setSetsLoading(true);
                setSetsError("");
                setSearchResults([]);
                setSearchHasMore(false);
                setSearchPage(0);
                setSearchError("");
                setSearchSubmitted(false);
                setSearchLoading(false);
              }}
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900"
            >
              {TCG_LANGUAGES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {setsError && (
          <p role="alert" className="mt-4 text-rose-500">
            {setsError}
          </p>
        )}
        {setsLoading && sets.length === 0 && (
          <p className="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
            Cargando expansiones…
          </p>
        )}
        {!setsLoading && sets.length === 0 && !setsError && (
          <p className="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
            No hay expansiones disponibles.
          </p>
        )}
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleSets.map((set) => {
            const ownedBasic = Object.values(progress.inventory).filter(
              (entry) => entry.setId === set.id && entry.catalogType === "base",
            );
            const owned = new Set(ownedBasic.map((entry) => entry.cardId)).size;
            const percent =
              set.printedTotal > 0
                ? Math.min(100, Math.round((owned / set.printedTotal) * 100))
                : 0;
            return (
              <NavLink
                key={set.id}
                to={`/colecciones/${encodeURIComponent(set.id)}`}
                className="group flex min-h-56 flex-col overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-950 to-indigo-950 p-4 text-white shadow-lg transition duration-200 hover:-translate-y-1 hover:border-cyan-600 hover:shadow-cyan-950/40"
              >
                <div className="flex h-24 items-center justify-center">
                  {set.images?.logo ? (
                    <img
                      src={set.images.logo}
                      alt=""
                      loading="lazy"
                      className="max-h-20 max-w-full object-contain"
                    />
                  ) : set.images?.symbol ? (
                    <img
                      src={set.images.symbol}
                      alt=""
                      loading="lazy"
                      className="h-16 w-16 object-contain"
                    />
                  ) : (
                    <span className="text-4xl font-black text-cyan-300">✦</span>
                  )}
                </div>
                <h3 className="mt-2 font-black group-hover:text-cyan-200">
                  {set.name}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  {set.series ?? "Serie no indicada"}
                  {set.releaseDate ? ` · ${set.releaseDate}` : ""}
                </p>
                <p className="mt-3 text-xs text-slate-300">
                  {owned}/{set.printedTotal} cartas del set principal
                </p>
                <div
                  role="progressbar"
                  aria-label={`Progreso de ${set.name}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent}
                  className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 transition-[width]"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="mt-auto pt-2 text-xs font-bold text-cyan-200">
                  {percent}% · {set.total} cartas listadas
                </p>
              </NavLink>
            );
          })}
        </div>
        {setsHasMore && (
          <button
            type="button"
            disabled={setsLoading}
            onClick={() => {
              setSetsLoading(true);
              setSetsPage((page) => page + 1);
            }}
            className="mx-auto mt-5 flex min-h-11 items-center rounded-xl border border-slate-300 px-5 font-bold disabled:opacity-50 dark:border-slate-700"
          >
            {setsLoading ? "Cargando…" : "Cargar más colecciones"}
          </button>
        )}
      </section>

      <section className="mt-12 rounded-3xl border border-slate-800 bg-slate-950 p-5 text-white sm:p-7">
        <h2 className="text-2xl font-black">Buscar cartas</h2>
        <p className="mt-2 text-sm text-slate-400">
          La búsqueda se pagina para evitar cargar miles de cartas a la vez.
        </p>
        <form
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          onSubmit={(event) => {
            event.preventDefault();
            void submitSearch(1);
          }}
        >
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              resetSearch();
            }}
            placeholder="Nombre o número de carta"
            className="min-h-11 rounded-xl border border-slate-700 bg-slate-900 px-3"
          />
          <input
            type="number"
            min={1}
            max={1025}
            value={pokemonNumber}
            onChange={(event) => {
              setPokemonNumber(event.target.value);
              resetSearch();
            }}
            placeholder="N.º de Pokémon (opcional)"
            aria-label="Número de Pokédex"
            className="min-h-11 rounded-xl border border-slate-700 bg-slate-900 px-3"
          />
          <select
            aria-label="Colección"
            value={setId}
            onChange={(event) => {
              setSetId(event.target.value);
              resetSearch();
            }}
            className="min-h-11 rounded-xl border border-slate-700 bg-slate-900 px-3"
          >
            <option value="">Todas las colecciones</option>
            {sets.map((set) => (
              <option key={set.id} value={set.id}>
                {set.name}
              </option>
            ))}
          </select>
          <input
            value={rarity}
            onChange={(event) => {
              setRarity(event.target.value);
              resetSearch();
            }}
            placeholder="Rareza exacta (opcional)"
            className="min-h-11 rounded-xl border border-slate-700 bg-slate-900 px-3"
          />
          <select
            aria-label="Tipo de carta"
            value={supertype}
            onChange={(event) => {
              setSupertype(event.target.value);
              resetSearch();
            }}
            className="min-h-11 rounded-xl border border-slate-700 bg-slate-900 px-3"
          >
            <option value="">Todos los tipos</option>
            <option value="Pokemon">Pokémon</option>
            <option value="Trainer">Entrenador</option>
            <option value="Energy">Energía</option>
          </select>
          <button
            type="submit"
            disabled={searchLoading}
            className="min-h-11 rounded-xl bg-cyan-500 px-4 font-black text-slate-950 disabled:opacity-50"
          >
            {searchLoading ? "Buscando…" : "Buscar cartas"}
          </button>
        </form>
        {searchResults.length > 0 && (
          <TcgCardGrid
            cards={searchResults}
            hasMore={searchHasMore}
            loading={searchLoading}
            error={searchError}
            showCollectionFilter
            onLoadMore={() => void submitSearch(searchPage + 1)}
          />
        )}
        {searchSubmitted &&
          !searchLoading &&
          !searchError &&
          searchResults.length === 0 && (
            <p className="mt-4 rounded-xl border border-slate-800 p-4 text-sm text-slate-400">
              No se encontraron cartas para esos criterios en el idioma
              seleccionado.
            </p>
          )}
        {searchError && searchResults.length === 0 && (
          <p role="alert" className="mt-4 text-sm text-rose-300">
            {searchError}
          </p>
        )}
      </section>

      <p className="mt-6 text-xs text-slate-500">
        Los datos se consultan en TCGdex en el idioma seleccionado. La
        disponibilidad de cartas traducidas varía por expansión; no se
        sustituyen automáticamente por cartas en otro idioma.
      </p>
    </section>
  );
}

export function ColeccionDetailPage() {
  const { setId = "" } = useParams();
  return <ColeccionDetailContent key={setId} setId={setId} />;
}

function ColeccionDetailContent({ setId }: { setId: string }) {
  const [progress] = useTcgCollection();
  const [set, setSet] = useState<TcgSet | null>(null);
  const [cards, setCards] = useState<TcgCard[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [language, setLanguage] = useState("en");
  const loadMoreController = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    Promise.all([
      fetchTcgSetById(setId, language),
      fetchTcgSetCards(setId, 1, pageSize, language, controller.signal),
    ])
      .then(([setData, response]) => {
        if (!active) return;
        setSet(setData);
        setCards(response.data);
        setHasMore(response.hasMore);
        setPage(1);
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
  }, [language, setId]);

  const ownedBasic = useMemo(() => {
    if (!set) return 0;
    const ids = new Set(
      Object.values(progress.inventory)
        .filter(
          (entry) => entry.setId === set.id && entry.catalogType === "base",
        )
        .map((entry) => entry.cardId),
    );
    return ids.size;
  }, [progress.inventory, set]);

  const importedSetCards = (getImportedTcgCatalog()?.cards ?? []).filter(
    (card) =>
      card.language === language &&
      (card.set.id === set?.id ||
        card.relatedSetIds?.includes(set?.id ?? "") === true),
  );
  const masterPrintingIds = set
    ? getKnownMasterPrintingIds([...cards, ...importedSetCards], set.id)
    : new Set<string>();
  const knownMasterSize = masterPrintingIds.size;
  const ownedMaster = [...masterPrintingIds].filter(
    (id) => (progress.inventory[id]?.quantity ?? 0) > 0,
  ).length;
  const masterPercent =
    knownMasterSize > 0
      ? Math.min(100, Math.round((ownedMaster / knownMasterSize) * 100))
      : 0;
  const basicPercent =
    set && set.printedTotal > 0
      ? Math.min(100, Math.round((ownedBasic / set.printedTotal) * 100))
      : 0;

  const loadMore = async () => {
    const nextPage = page + 1;
    setLoading(true);
    setError("");
    const controller = new AbortController();
    loadMoreController.current = controller;
    try {
      const response = await fetchTcgSetCards(
        setId,
        nextPage,
        pageSize,
        language,
        controller.signal,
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
      setPage(nextPage);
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

  if (error && !set) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-8">
        <NavLink to="/colecciones" className="font-bold text-cyan-700">
          ← Volver a Colecciones
        </NavLink>
        <p
          role="alert"
          className="mt-4 rounded-xl bg-rose-100 p-4 text-rose-800"
        >
          {error}
        </p>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <NavLink to="/colecciones" className="text-sm font-bold text-cyan-700">
        ← Volver a Colecciones
      </NavLink>
      {set ? (
        <header className="mt-4 rounded-3xl border border-cyan-900/60 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center gap-5">
            {set.images?.logo && (
              <img
                src={set.images.logo}
                alt=""
                className="max-h-20 max-w-48 object-contain"
              />
            )}
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-cyan-300">
                {set.series ?? "Pokémon TCG"}
              </p>
              <h1 className="mt-1 text-3xl font-black">{set.name}</h1>
              <p className="mt-1 text-sm text-slate-400">
                {set.releaseDate ?? "Fecha no disponible"} · {set.total} cartas
                listadas
              </p>
            </div>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-white/5 p-4">
              <p className="text-sm text-slate-400">Set principal</p>
              <p className="mt-1 text-xl font-black">
                {ownedBasic}/{set.printedTotal}
              </p>
              <p className="text-xs text-cyan-200">
                {basicPercent}% completado
              </p>
            </div>
            <div className="rounded-xl bg-white/5 p-4">
              <p className="text-sm text-slate-400">
                Master Set · versiones verificadas cargadas
              </p>
              <p className="mt-1 text-xl font-black">
                {knownMasterSize > 0
                  ? `${ownedMaster}/${knownMasterSize}`
                  : "Sin catálogo verificado"}
              </p>
              <p className="text-xs text-cyan-200">
                {knownMasterSize > 0
                  ? `${masterPercent}% del catálogo conocido`
                  : "No se puede calcular el progreso Master"}
              </p>
              <p className="text-xs text-amber-200">
                {set.masterSetComplete
                  ? "El archivo importado declara completo el catálogo de versiones verificadas"
                  : "Progreso parcial: solo se cuentan versiones verificadas cargadas o importadas"}
              </p>
            </div>
            <div className="rounded-xl bg-white/5 p-4">
              <p className="text-sm text-slate-400">
                Cartas cargadas · {set.total} en el set según TCGdex
              </p>
              <p className="mt-1 text-xl font-black">{cards.length}</p>
              <p className="text-xs text-slate-400">
                Master Set solo cuenta versiones verificadas disponibles. El
                progreso es parcial mientras no haya un listado completo.
              </p>
            </div>
          </div>
        </header>
      ) : (
        <p className="mt-4 text-slate-500">Cargando colección…</p>
      )}
      {set && (
        <label className="mt-5 block max-w-xs text-sm font-bold">
          Idioma de las cartas
          <select
            aria-label="Idioma de las cartas"
            value={language}
            onChange={(event) => {
              loadMoreController.current?.abort();
              loadMoreController.current = null;
              setLanguage(event.target.value);
              setCards([]);
              setPage(0);
              setHasMore(false);
              setLoading(true);
              setError("");
            }}
            className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900"
          >
            {TCG_LANGUAGES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      )}
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-rose-100 p-4 text-rose-800"
        >
          {error}
        </p>
      )}
      {set && (
        <section className="mt-7">
          <h2 className="text-2xl font-black">Checklist de cartas</h2>
          <p className="mt-1 text-sm text-slate-500">
            Cada carta de catálogo y cada variante verificada se registra por
            separado. Los registros sin fuente verificada no cuentan como
            elementos del Master Set.
          </p>
          {cards.length === 0 && !loading ? (
            <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-950/30 p-4 text-sm text-amber-100">
              TCGdex no ofrece fichas individuales de esta expansión en{" "}
              {TCG_LANGUAGES.find((item) => item.code === language)?.label ??
                language}
              . Prueba otro idioma o importa un catálogo con datos verificables.
            </p>
          ) : (
            <TcgCardGrid
              cards={cards}
              hasMore={hasMore}
              loading={loading}
              error=""
              collectionLabel={`Colección: ${set.name}`}
              onLoadMore={() => void loadMore()}
            />
          )}
        </section>
      )}
    </section>
  );
}

function getKnownMasterPrintingIds(cards: TcgCard[], setId: string) {
  const ids = new Set<string>();
  for (const card of cards) {
    if (card.set.id !== setId && card.relatedSetIds?.includes(setId) !== true) {
      continue;
    }
    for (const variant of card.variants) {
      if (!variant.verified) continue;
      ids.add(
        getTcgPrintingId(
          card.id,
          variant.id,
          variant.language ?? card.language,
        ),
      );
    }
  }
  return ids;
}

function StatTile({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 text-xl font-black text-cyan-200">{value}</p>
    </div>
  );
}
