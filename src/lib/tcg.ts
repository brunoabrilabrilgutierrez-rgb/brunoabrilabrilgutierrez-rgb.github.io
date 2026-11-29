import { storage } from "./storage";

const API_BASE = "https://api.tcgdex.net/v2";
const IMPORT_KEY = "chronotrack.tcg.catalog.import";

export const TCG_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
  { code: "it", label: "Italiano" },
  { code: "pt", label: "Português" },
  { code: "nl", label: "Nederlands" },
  { code: "pl", label: "Polski" },
  { code: "ru", label: "Русский" },
  { code: "id", label: "Bahasa Indonesia" },
  { code: "th", label: "ไทย" },
] as const;

export type TcgLanguage = (typeof TCG_LANGUAGES)[number]["code"];

export interface TcgSet {
  id: string;
  name: string;
  series?: string;
  releaseDate?: string;
  printedTotal: number;
  total: number;
  images?: {
    logo?: string;
    symbol?: string;
  };
  masterSetComplete?: boolean;
}

export interface TcgCardVariant {
  id: string;
  label: string;
  language?: string;
  verified: boolean;
  source: string;
}

export interface TcgCard {
  id: string;
  name: string;
  set: TcgSet;
  number: string;
  rarity?: string;
  supertype?: string;
  subtypes: string[];
  types: string[];
  nationalPokedexNumbers: number[];
  language: string;
  images: {
    small: string;
    large: string;
  };
  variants: TcgCardVariant[];
  catalogType?: "base" | "secret" | "promo" | "unknown";
  relatedSetIds?: string[];
  imported?: boolean;
}

export interface TcgPage<T> {
  data: T[];
  page: number;
  pageSize: number;
  count: number;
  hasMore: boolean;
}

export interface TcgCatalogImport {
  format: "chronotrack-tcg";
  version: 1;
  sets: TcgSet[];
  cards: TcgCard[];
}

interface ApiCardCount {
  firstEd?: number;
  holo?: number;
  normal?: number;
  official?: number;
  reverse?: number;
  total?: number;
}

interface ApiSet {
  id: string;
  name: string;
  logo?: string;
  symbol?: string;
  cardCount?: ApiCardCount;
  releaseDate?: string;
  serie?: { id: string; name: string };
  cards?: ApiCardBrief[];
}

interface ApiSeriesBrief {
  id: string;
  name: string;
}

interface ApiCardBrief {
  id: string;
  localId: string | number;
  name: string;
  image?: string;
}

interface ApiCardVariantDetail {
  type?: string;
  subtype?: string;
  size?: string;
  stamp?: string[];
  variantId?: string;
}

interface ApiCard {
  id: string;
  localId: string | number;
  name: string;
  image?: string;
  rarity?: string;
  category?: string;
  set: ApiSet;
  variants?: {
    normal?: boolean;
    holo?: boolean;
    reverse?: boolean;
    firstEdition?: boolean;
    wPromo?: boolean;
  };
  variants_detailed?: ApiCardVariantDetail[];
  dexId?: number[];
  types?: string[];
}

const setDetailCache = new Map<string, Promise<ApiSet>>();
const seriesCache = new Map<string, Promise<ApiSeriesBrief[]>>();

function assetUrl(url: string | undefined, suffix: string) {
  if (!url) return "";
  const cleanUrl = url.replace(/\/+$/, "");
  return cleanUrl.endsWith(".webp") || cleanUrl.endsWith(".png")
    ? cleanUrl
    : `${cleanUrl}${suffix}`;
}

function normalizeSet(set: ApiSet): TcgSet {
  return {
    id: set.id,
    name: set.name,
    series: set.serie?.name,
    releaseDate: set.releaseDate,
    printedTotal: set.cardCount?.official ?? 0,
    total: set.cardCount?.total ?? set.cardCount?.official ?? 0,
    images: {
      logo: assetUrl(set.logo, ".webp"),
      symbol: assetUrl(set.symbol, ".webp"),
    },
  };
}

function normalizeVariant(
  variant: ApiCardVariantDetail,
  language: string,
): TcgCardVariant {
  const parts = [
    variant.type,
    variant.subtype,
    variant.size,
    ...(variant.stamp ?? []),
  ].filter((part): part is string => Boolean(part));
  const label = parts.length > 0 ? parts.join(" · ") : "Variante";
  return {
    id: variant.variantId || parts.join("-").toLocaleLowerCase() || "variant",
    label,
    language,
    verified: true,
    source: "TCGdex: variants_detailed",
  };
}

function getVariants(card: ApiCard, language: string): TcgCardVariant[] {
  if (card.variants_detailed && card.variants_detailed.length > 0) {
    return card.variants_detailed.map((variant) =>
      normalizeVariant(variant, language),
    );
  }
  const flags = [
    ["normal", "Normal"],
    ["holo", "Holo"],
    ["reverse", "Reverse holo"],
    ["firstEdition", "Primera edición"],
    ["wPromo", "Sello promocional"],
  ] as const;
  return flags
    .filter(([key]) => card.variants?.[key] === true)
    .map(([id, label]) => ({
      id: `tcgdex:${id}`,
      label,
      language,
      verified: true,
      source: "TCGdex: card.variants",
    }));
}

function normalizeCard(card: ApiCard, language: string): TcgCard {
  const set = normalizeSet(card.set);
  const number = String(card.localId);
  const numericNumber = /^\d+$/.test(number) ? Number(number) : null;
  const imageBase = card.image?.replace(/\/+$/, "") ?? "";
  return {
    id: card.id,
    name: card.name,
    set,
    number,
    rarity: card.rarity,
    supertype: card.category,
    subtypes: [],
    types: card.types ?? [],
    nationalPokedexNumbers: card.dexId ?? [],
    language,
    images: {
      small: imageBase ? `${imageBase}/low.webp` : "",
      large: imageBase ? `${imageBase}/high.webp` : "",
    },
    variants: getVariants(card, language),
    catalogType:
      numericNumber === null
        ? "unknown"
        : numericNumber <= set.printedTotal
          ? "base"
          : "secret",
  };
}

async function requestJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { signal });
  if (!response.ok) {
    if (response.status === 404) {
      const language = path.split("/")[1];
      throw new Error(
        language && language !== "en"
          ? `TCGdex no tiene este recurso disponible en ${language}; no se mostrarán cartas de otro idioma como sustituto.`
          : "TCGdex no encontró este recurso.",
      );
    }
    if (response.status === 429) {
      throw new Error(
        "Se alcanzó el límite temporal de TCGdex. Inténtalo de nuevo más tarde.",
      );
    }
    throw new Error(`TCGdex respondió con ${response.status}.`);
  }
  return (await response.json()) as T;
}

export function getImportedTcgCatalog(): TcgCatalogImport | null {
  const imported = storage.read<TcgCatalogImport>(IMPORT_KEY);
  return isTcgCatalogImport(imported) ? imported : null;
}

export function isTcgCatalogImport(value: unknown): value is TcgCatalogImport {
  if (!value || typeof value !== "object") return false;
  const catalog = value as Partial<TcgCatalogImport>;
  if (
    catalog.format !== "chronotrack-tcg" ||
    catalog.version !== 1 ||
    !Array.isArray(catalog.sets) ||
    !Array.isArray(catalog.cards) ||
    !catalog.sets.every(isImportedSet) ||
    !catalog.cards.every(isImportedCard)
  ) {
    return false;
  }
  const setIds = catalog.sets.map((set) => set.id);
  const knownSets = new Set(setIds);
  const cardIds = catalog.cards.map((card) => `${card.id}:${card.language}`);
  return (
    new Set(setIds).size === setIds.length &&
    new Set(cardIds).size === cardIds.length &&
    catalog.cards.every(
      (card) =>
        knownSets.has(card.set.id) &&
        (card.relatedSetIds ?? []).every((id) => knownSets.has(id)),
    )
  );
}

function isImportedSet(value: unknown): value is TcgSet {
  if (!value || typeof value !== "object") return false;
  const set = value as Partial<TcgSet>;
  return (
    typeof set.id === "string" &&
    set.id.trim().length > 0 &&
    typeof set.name === "string" &&
    set.name.trim().length > 0 &&
    typeof set.printedTotal === "number" &&
    Number.isInteger(set.printedTotal) &&
    set.printedTotal >= 0 &&
    typeof set.total === "number" &&
    Number.isInteger(set.total) &&
    set.total >= 0 &&
    (set.series === undefined || typeof set.series === "string") &&
    (set.releaseDate === undefined || typeof set.releaseDate === "string") &&
    (set.masterSetComplete === undefined ||
      typeof set.masterSetComplete === "boolean") &&
    (set.images === undefined ||
      (typeof set.images === "object" &&
        set.images !== null &&
        (set.images.logo === undefined ||
          typeof set.images.logo === "string") &&
        (set.images.symbol === undefined ||
          typeof set.images.symbol === "string")))
  );
}

function isImportedCard(value: unknown): value is TcgCard {
  if (!value || typeof value !== "object") return false;
  const card = value as Partial<TcgCard>;
  return (
    typeof card.id === "string" &&
    card.id.trim().length > 0 &&
    typeof card.name === "string" &&
    card.name.trim().length > 0 &&
    isImportedSet(card.set) &&
    typeof card.number === "string" &&
    typeof card.language === "string" &&
    card.language.trim().length > 0 &&
    (card.rarity === undefined || typeof card.rarity === "string") &&
    (card.supertype === undefined || typeof card.supertype === "string") &&
    Array.isArray(card.subtypes) &&
    card.subtypes.every((item) => typeof item === "string") &&
    Array.isArray(card.types) &&
    card.types.every((item) => typeof item === "string") &&
    Array.isArray(card.nationalPokedexNumbers) &&
    card.nationalPokedexNumbers.every(
      (item) => Number.isInteger(item) && item > 0,
    ) &&
    typeof card.images === "object" &&
    card.images !== null &&
    typeof card.images.small === "string" &&
    typeof card.images.large === "string" &&
    Array.isArray(card.variants) &&
    card.variants.every(
      (variant) =>
        typeof variant.id === "string" &&
        typeof variant.label === "string" &&
        typeof variant.verified === "boolean" &&
        typeof variant.source === "string" &&
        variant.source.trim().length > 0 &&
        (variant.language === undefined ||
          typeof variant.language === "string"),
    ) &&
    new Set(card.variants.map((variant) => variant.id)).size ===
      card.variants.length &&
    (card.catalogType === undefined ||
      ["base", "secret", "promo", "unknown"].includes(card.catalogType)) &&
    (card.imported === undefined || typeof card.imported === "boolean") &&
    (card.relatedSetIds === undefined ||
      (Array.isArray(card.relatedSetIds) &&
        card.relatedSetIds.every((item) => typeof item === "string")))
  );
}

export function saveImportedTcgCatalog(value: unknown): TcgCatalogImport {
  if (!isTcgCatalogImport(value)) {
    throw new Error(
      "El archivo no es un catálogo TCG válido de ChronoTrack (formato chronotrack-tcg, versión 1).",
    );
  }
  storage.write(IMPORT_KEY, value);
  return value;
}

async function getSetDetail(language: string, setId: string): Promise<ApiSet> {
  const key = `${language}:${setId}`;
  let detail = setDetailCache.get(key);
  if (!detail) {
    detail = requestJson<ApiSet>(
      `/${language}/sets/${encodeURIComponent(setId)}`,
    );
    setDetailCache.set(key, detail);
    detail.catch(() => setDetailCache.delete(key));
  }
  return detail;
}

function paginationQuery(page: number, pageSize: number) {
  const query = new URLSearchParams({
    "pagination:page": String(page),
    "pagination:itemsPerPage": String(Math.min(pageSize, 250)),
  });
  return query.toString();
}

async function hasNextSetPage(
  language: string,
  page: number,
  pageSize: number,
  signal?: AbortSignal,
) {
  const next = await requestJson<ApiSet[]>(
    `/${language}/sets?${paginationQuery(page * pageSize + 1, 1)}`,
    signal,
  );
  return next.length > 0;
}

async function hasNextCardPage(
  language: string,
  filters: Record<string, string>,
  page: number,
  pageSize: number,
  signal?: AbortSignal,
) {
  const next = await fetchCardBriefPage(
    language,
    filters,
    page * pageSize + 1,
    1,
    signal,
  );
  return next.length > 0;
}

function seriesForSet(setId: string, series: ApiSeriesBrief[]) {
  return [...series]
    .sort((a, b) => b.id.length - a.id.length)
    .find((item) => setId.startsWith(item.id))?.name;
}

export async function fetchTcgSets(
  page = 1,
  pageSize = 100,
  language = "en",
  signal?: AbortSignal,
): Promise<TcgPage<TcgSet>> {
  const imported = getImportedTcgCatalog()?.sets ?? [];
  const effectivePageSize = Math.min(pageSize, 250);
  let seriesRequest = seriesCache.get(language);
  if (!seriesRequest) {
    seriesRequest = requestJson<ApiSeriesBrief[]>(`/${language}/series`);
    seriesCache.set(language, seriesRequest);
    seriesRequest.catch(() => seriesCache.delete(language));
  }
  let results: ApiSet[];
  let series: ApiSeriesBrief[];
  try {
    [results, series] = await Promise.all([
      requestJson<ApiSet[]>(
        `/${language}/sets?${paginationQuery(page, pageSize)}`,
        signal,
      ),
      seriesRequest,
    ]);
  } catch (error) {
    if (signal?.aborted || imported.length === 0) throw error;
    const data = imported.slice(
      (page - 1) * effectivePageSize,
      page * effectivePageSize,
    );
    return {
      data,
      page,
      pageSize,
      count: data.length,
      hasMore: page * effectivePageSize < imported.length,
    };
  }
  const importedPage = imported.slice(
    (page - 1) * effectivePageSize,
    page * effectivePageSize,
  );
  const normalized = results.map((item) => ({
    ...normalizeSet(item),
    series: seriesForSet(item.id, series),
  }));
  const byId = new Map(
    [...normalized, ...importedPage].map((set) => [set.id, set]),
  );
  const data = [...byId.values()];
  const hasMore =
    imported.length > page * effectivePageSize ||
    (results.length === effectivePageSize &&
      (await hasNextSetPage(language, page, effectivePageSize, signal)));
  return {
    data,
    page,
    pageSize,
    count: data.length,
    hasMore,
  };
}

export async function fetchTcgSetById(
  setId: string,
  language = "en",
): Promise<TcgSet> {
  try {
    const set = await getSetDetail(language, setId);
    return {
      ...normalizeSet(set),
      ...getImportedTcgCatalog()?.sets.find((item) => item.id === setId),
    };
  } catch (error) {
    const imported = getImportedTcgCatalog()?.sets.find(
      (item) => item.id === setId,
    );
    if (imported) return imported;
    throw error;
  }
}

async function fetchCardDetail(
  id: string,
  language: string,
  signal?: AbortSignal,
): Promise<TcgCard> {
  const imported = getImportedTcgCatalog()?.cards.find(
    (card) => card.id === id && card.language === language,
  );
  try {
    const card = await requestJson<ApiCard>(
      `/${language}/cards/${encodeURIComponent(id)}`,
      signal,
    );
    return imported ?? normalizeCard(card, language);
  } catch (error) {
    if (imported) return imported;
    throw error;
  }
}

async function fetchCardDetails(
  briefs: ApiCardBrief[],
  language: string,
  signal?: AbortSignal,
): Promise<TcgCard[]> {
  return Promise.all(
    briefs.map((brief) => fetchCardDetail(brief.id, language, signal)),
  );
}

function addImportedRelatedCards(
  cards: TcgCard[],
  setId: string,
  language: string,
): TcgCard[] {
  const imported = getImportedTcgCatalog()?.cards ?? [];
  const existing = new Set(cards.map(cardKey));
  const related = imported.filter(
    (card) =>
      card.language === language &&
      card.catalogType === "promo" &&
      card.relatedSetIds?.includes(setId) === true &&
      !existing.has(cardKey(card)),
  );
  return [...cards, ...related];
}

export async function fetchTcgSetCards(
  setId: string,
  page = 1,
  pageSize = 12,
  language = "en",
  signal?: AbortSignal,
): Promise<TcgPage<TcgCard>> {
  let set: ApiSet;
  try {
    set = await getSetDetail(language, setId);
  } catch (error) {
    const imported = getImportedTcgCatalog()?.cards.filter(
      (card) =>
        card.language === language &&
        (card.set.id === setId || card.relatedSetIds?.includes(setId)),
    );
    if (!imported?.length) throw error;
    return getImportedCardsPage(imported, page, pageSize);
  }
  const briefs = set.cards ?? [];
  if (briefs.length === 0) {
    const imported = getImportedTcgCatalog()?.cards.filter(
      (card) =>
        card.language === language &&
        (card.set.id === setId || card.relatedSetIds?.includes(setId)),
    );
    if (imported?.length) return getImportedCardsPage(imported, page, pageSize);
  }
  const start = (page - 1) * pageSize;
  const pageCards = await fetchCardDetails(
    briefs.slice(start, start + pageSize),
    language,
    signal,
  );
  const cards = addImportedRelatedCards(pageCards, setId, language);
  return {
    data: cards,
    page,
    pageSize,
    count: cards.length,
    hasMore: start + pageSize < briefs.length,
  };
}

function getImportedCardsPage(
  cards: TcgCard[],
  page: number,
  pageSize: number,
): TcgPage<TcgCard> {
  const start = (page - 1) * pageSize;
  const data = cards.slice(start, start + pageSize);
  return {
    data,
    page,
    pageSize,
    count: data.length,
    hasMore: start + pageSize < cards.length,
  };
}

async function fetchCardBriefPage(
  language: string,
  filters: Record<string, string>,
  page: number,
  pageSize: number,
  signal?: AbortSignal,
): Promise<ApiCardBrief[]> {
  const query = new URLSearchParams({
    ...filters,
    "pagination:page": String(page),
    "pagination:itemsPerPage": String(Math.min(pageSize, 250)),
  });
  return requestJson<ApiCard[]>(`/${language}/cards?${query}`, signal).then(
    (cards) =>
      cards.map((card) => ({
        id: card.id,
        localId: card.localId,
        name: card.name,
        image: card.image,
      })),
  );
}

export async function fetchTcgPokemonCards(
  pokemonId: number,
  page = 1,
  pageSize = 12,
  signal?: AbortSignal,
  language = "en",
): Promise<TcgPage<TcgCard>> {
  const imported = (getImportedTcgCatalog()?.cards ?? []).filter(
    (card) =>
      card.language === language &&
      card.nationalPokedexNumbers.includes(pokemonId),
  );
  let briefs: ApiCardBrief[];
  try {
    briefs = await fetchCardBriefPage(
      language,
      { dexId: String(pokemonId) },
      page,
      pageSize,
      signal,
    );
  } catch (error) {
    if (signal?.aborted || imported.length === 0) throw error;
    return getImportedCardsPage(imported, page, pageSize);
  }
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  const cards = await fetchCardDetails(briefs, language, signal);
  const importedPage = imported.slice((page - 1) * pageSize, page * pageSize);
  const byId = new Map(
    [...cards, ...importedPage].map((card) => [cardKey(card), card]),
  );
  const hasMore =
    imported.length > page * pageSize ||
    (briefs.length === Math.min(pageSize, 250) &&
      (await hasNextCardPage(
        language,
        { dexId: String(pokemonId) },
        page,
        Math.min(pageSize, 250),
        signal,
      )));
  return {
    data: [...byId.values()],
    page,
    pageSize,
    count: byId.size,
    hasMore,
  };
}

export async function searchTcgCards(
  queryText: string,
  filters: {
    setId?: string;
    rarity?: string;
    supertype?: string;
    pokemonId?: number;
  },
  page = 1,
  pageSize = 12,
  language = "en",
  signal?: AbortSignal,
): Promise<TcgPage<TcgCard>> {
  const term = queryText.trim();
  const apiFilters: Record<string, string> = {};
  if (term) {
    apiFilters[isCardNumber(term) ? "localId" : "name"] = term;
  }
  if (filters.setId) apiFilters["set.id"] = filters.setId;
  if (filters.rarity) apiFilters.rarity = filters.rarity;
  if (filters.supertype) apiFilters.category = filters.supertype;
  if (filters.pokemonId) apiFilters.dexId = String(filters.pokemonId);

  const imported = getImportedSearchMatches(term, filters, language);
  let briefs: ApiCardBrief[];
  try {
    briefs = await fetchCardBriefPage(
      language,
      apiFilters,
      page,
      pageSize,
      signal,
    );
  } catch (error) {
    if (signal?.aborted || imported.length === 0) throw error;
    return getImportedCardsPage(imported, page, pageSize);
  }
  const apiCards = await fetchCardDetails(briefs, language, signal);
  const importedPage = imported.slice((page - 1) * pageSize, page * pageSize);
  const byId = new Map(
    [...apiCards, ...importedPage].map((card) => [cardKey(card), card]),
  );
  const hasMore =
    imported.length > page * pageSize ||
    (briefs.length === Math.min(pageSize, 250) &&
      (await hasNextCardPage(
        language,
        apiFilters,
        page,
        Math.min(pageSize, 250),
        signal,
      )));
  return {
    data: [...byId.values()],
    page,
    pageSize,
    count: byId.size,
    hasMore,
  };
}

function cardKey(card: TcgCard) {
  return `${card.id}:${card.language}`;
}

function getImportedSearchMatches(
  term: string,
  filters: {
    setId?: string;
    rarity?: string;
    supertype?: string;
    pokemonId?: number;
  },
  language: string,
) {
  return (getImportedTcgCatalog()?.cards ?? []).filter((card) => {
    const matchesText =
      !term ||
      (isCardNumber(term)
        ? card.number.toLocaleLowerCase() === term.toLocaleLowerCase()
        : card.name.toLocaleLowerCase().includes(term.toLocaleLowerCase()));
    return (
      card.language === language &&
      matchesText &&
      (!filters.setId || card.set.id === filters.setId) &&
      (!filters.rarity || card.rarity === filters.rarity) &&
      (!filters.supertype || card.supertype === filters.supertype) &&
      (!filters.pokemonId ||
        card.nationalPokedexNumbers.includes(filters.pokemonId))
    );
  });
}

function isCardNumber(value: string) {
  return /^(?:[a-z]*\d+|\d+)(?:\/\d+)?$/i.test(value);
}

export function getCardCatalogType(
  card: TcgCard,
): NonNullable<TcgCard["catalogType"]> {
  if (card.catalogType) return card.catalogType;
  if (!/^\d+$/.test(card.number)) return "unknown";
  return Number(card.number) <= card.set.printedTotal ? "base" : "secret";
}
