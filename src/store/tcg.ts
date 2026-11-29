import type { TcgCard } from "../lib/tcg";

export interface TcgInventoryEntry {
  cardId: string;
  setId: string;
  relatedSetIds: string[];
  language: string;
  variantId: string;
  variantVerified: boolean;
  quantity: number;
  cardName: string;
  cardNumber: string;
  catalogType: "base" | "secret" | "promo" | "unknown";
  updatedAt: string;
}

export interface TcgWishlistEntry {
  card: TcgCard;
  variantId: string;
  language: string;
  addedAt: string;
}

export interface TcgProgress {
  inventory: Record<string, TcgInventoryEntry>;
  wishlist: Record<string, TcgWishlistEntry>;
}

export const emptyTcgProgress = (): TcgProgress => ({
  inventory: {},
  wishlist: {},
});

export function setTcgWishlistEntry(
  progress: TcgProgress,
  printingId: string,
  entry: TcgWishlistEntry | null,
): TcgProgress {
  const wishlist = { ...progress.wishlist };
  if (entry) {
    wishlist[printingId] = entry;
  } else {
    delete wishlist[printingId];
  }
  return { ...progress, wishlist };
}

export function getTcgPrintingId(
  cardId: string,
  variantId = "catalog",
  language = "en",
): string {
  return `${cardId}:${variantId}:${language}`;
}

export function countTcgCopies(progress: TcgProgress): number {
  return Object.values(progress.inventory).reduce(
    (total, entry) => total + entry.quantity,
    0,
  );
}

export function getOwnedTcgPrintings(progress: TcgProgress): number {
  return Object.values(progress.inventory).filter((entry) => entry.quantity > 0)
    .length;
}

export function getTcgCollectionStats(progress: TcgProgress) {
  const entries = Object.values(progress.inventory).filter(
    (entry) => entry.quantity > 0,
  );
  const initiatedSets = new Set(
    entries.flatMap((entry) => [entry.setId, ...entry.relatedSetIds]),
  );
  const latestCards = [...entries]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);

  return {
    totalCopies: countTcgCopies(progress),
    distinctCards: getOwnedTcgPrintings(progress),
    initiatedSets: initiatedSets.size,
    latestCards,
  };
}
