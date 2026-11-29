import { describe, expect, it } from "vitest";
import {
  countTcgCopies,
  emptyTcgProgress,
  getOwnedTcgPrintings,
  getTcgCollectionStats,
  getTcgPrintingId,
  setTcgWishlistEntry,
  type TcgProgress,
} from "./tcg";

describe("progreso de cartas TCG", () => {
  it("mantiene impresiones, variantes e idiomas como registros distintos", () => {
    const baseEnglish = getTcgPrintingId("sv3-1");
    const reverseEnglish = getTcgPrintingId("sv3-1", "reverse-holo");
    const baseSpanish = getTcgPrintingId("sv3-1", "catalog", "es");

    expect(new Set([baseEnglish, reverseEnglish, baseSpanish]).size).toBe(3);
  });

  it("calcula copias, cartas distintas, colecciones y recientes", () => {
    const progress: TcgProgress = {
      inventory: {
        first: {
          cardId: "sv3-1",
          setId: "sv3",
          relatedSetIds: [],
          language: "en",
          variantId: "catalog",
          variantVerified: true,
          quantity: 2,
          cardName: "Pikachu",
          cardNumber: "1",
          catalogType: "base",
          updatedAt: "2026-01-01T00:00:00.000Z",
        },
        second: {
          cardId: "base1-1",
          setId: "base1",
          relatedSetIds: ["sv3"],
          language: "en",
          variantId: "reverse-holo",
          variantVerified: true,
          quantity: 1,
          cardName: "Pikachu",
          cardNumber: "1",
          catalogType: "promo",
          updatedAt: "2026-02-01T00:00:00.000Z",
        },
      },
      wishlist: {},
    };

    expect(countTcgCopies(progress)).toBe(3);
    expect(getOwnedTcgPrintings(progress)).toBe(2);
    expect(getTcgCollectionStats(progress)).toMatchObject({
      totalCopies: 3,
      distinctCards: 2,
      initiatedSets: 2,
      latestCards: [{ cardId: "base1-1" }, { cardId: "sv3-1" }],
    });
    expect(getTcgCollectionStats(emptyTcgProgress()).initiatedSets).toBe(0);
    expect(emptyTcgProgress().wishlist).toEqual({});
  });

  it("añade y elimina una versión de la lista sin alterar el inventario", () => {
    const progress = emptyTcgProgress();
    const entry = {
      card: {
        id: "sv3-1",
        name: "Pikachu",
        set: {
          id: "sv3",
          name: "Obsidian Flames",
          printedTotal: 1,
          total: 1,
        },
        number: "1",
        subtypes: [],
        types: ["Lightning"],
        nationalPokedexNumbers: [25],
        language: "en",
        images: { small: "", large: "" },
        variants: [],
      },
      variantId: "catalog",
      language: "en",
      addedAt: "2026-01-01T00:00:00.000Z",
    };

    const withWishlist = setTcgWishlistEntry(progress, "printing-1", entry);
    expect(withWishlist.wishlist["printing-1"]).toEqual(entry);
    expect(withWishlist.inventory).toEqual({});

    const withoutWishlist = setTcgWishlistEntry(
      withWishlist,
      "printing-1",
      null,
    );
    expect(withoutWishlist.wishlist).toEqual({});
  });
});
