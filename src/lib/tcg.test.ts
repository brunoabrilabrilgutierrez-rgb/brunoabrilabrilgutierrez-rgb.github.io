import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("./storage", () => ({
  storage: {
    read: vi.fn(() => null),
    write: vi.fn(),
  },
}));

import {
  fetchTcgSetCards,
  fetchTcgSets,
  isTcgCatalogImport,
  saveImportedTcgCatalog,
} from "./tcg";

const validCatalog = {
  format: "chronotrack-tcg",
  version: 1,
  sets: [
    {
      id: "sv-test",
      name: "Test Expansion",
      printedTotal: 1,
      total: 1,
    },
  ],
  cards: [
    {
      id: "sv-test-1",
      name: "Pikachu",
      set: {
        id: "sv-test",
        name: "Test Expansion",
        printedTotal: 1,
        total: 1,
      },
      number: "1",
      subtypes: [],
      types: ["Electric"],
      nationalPokedexNumbers: [25],
      language: "en",
      images: { small: "", large: "" },
      variants: [
        {
          id: "normal",
          label: "Normal",
          verified: true,
          source: "Official set checklist",
        },
      ],
    },
  ],
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("catálogo Pokémon TCG", () => {
  it("valida registros únicos y variantes con fuente", () => {
    expect(isTcgCatalogImport(validCatalog)).toBe(true);
    expect(
      isTcgCatalogImport({
        ...validCatalog,
        cards: [validCatalog.cards[0], validCatalog.cards[0]],
      }),
    ).toBe(false);
    expect(
      isTcgCatalogImport({
        ...validCatalog,
        cards: [
          {
            ...validCatalog.cards[0],
            variants: [
              {
                id: "reverse",
                label: "Reverse holo",
                verified: true,
                source: " ",
              },
            ],
          },
        ],
      }),
    ).toBe(false);
    expect(
      isTcgCatalogImport({
        ...validCatalog,
        cards: [
          {
            ...validCatalog.cards[0],
            relatedSetIds: ["missing-set"],
          },
        ],
      }),
    ).toBe(false);
  });

  it("guarda solo un catálogo importado que supera la validación", () => {
    expect(saveImportedTcgCatalog(validCatalog)).toEqual(validCatalog);
    expect(() => saveImportedTcgCatalog({ format: "otro" })).toThrow(
      "catálogo TCG válido",
    );
  });

  it("consulta los detalles en TCGdex y conserva las variantes declaradas", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      const body = url.endsWith("/sets/sv-test")
        ? {
            id: "sv-test",
            name: "Test Expansion",
            cardCount: { official: 1, total: 1 },
            cards: [{ id: "sv-test-1", localId: "1", name: "Pikachu" }],
          }
        : {
            id: "sv-test-1",
            localId: "1",
            name: "Pikachu",
            image: "https://assets.tcgdex.net/en/test/sv-test/1",
            category: "Pokemon",
            rarity: "Rare",
            set: {
              id: "sv-test",
              name: "Test Expansion",
              cardCount: { official: 1, total: 1 },
            },
            variants_detailed: [
              { type: "holo", subtype: "normal", variantId: "holo-normal" },
            ],
            dexId: [25],
          };
      return new Response(JSON.stringify(body), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchTcgSetCards("sv-test", 1, 12, "en");

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.hasMore).toBe(false);
    expect(result.data[0]).toMatchObject({
      id: "sv-test-1",
      nationalPokedexNumbers: [25],
      images: {
        large: "https://assets.tcgdex.net/en/test/sv-test/1/high.webp",
      },
      variants: [
        {
          id: "holo-normal",
          label: "holo · normal",
          verified: true,
          source: "TCGdex: variants_detailed",
        },
      ],
    });
  });

  it("no ofrece una página extra cuando el último lote de colecciones está completo", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(String(input));
      if (url.pathname.endsWith("/series")) {
        return new Response(JSON.stringify([]), { status: 200 });
      }

      const requestedPage = Number(url.searchParams.get("pagination:page"));
      const itemsPerPage = Number(
        url.searchParams.get("pagination:itemsPerPage"),
      );
      if (itemsPerPage === 2 && requestedPage === 1) {
        return new Response(
          JSON.stringify([
            {
              id: "base1",
              name: "Base Set",
              cardCount: { official: 1, total: 1 },
            },
            {
              id: "gym1",
              name: "Gym Heroes",
              cardCount: { official: 1, total: 1 },
            },
          ]),
          { status: 200 },
        );
      }
      if (itemsPerPage === 1 && requestedPage === 2) {
        return new Response(
          JSON.stringify([{ id: "gym1", name: "Gym Heroes" }]),
          { status: 200 },
        );
      }
      return new Response(JSON.stringify([]), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchTcgSets(1, 2, "en");

    expect(result.data).toHaveLength(2);
    expect(result.hasMore).toBe(false);
    const lookaheadUrl = new URL(String(fetchMock.mock.calls[2][0]));
    expect(lookaheadUrl.searchParams.get("pagination:page")).toBe("3");
    expect(lookaheadUrl.searchParams.get("pagination:itemsPerPage")).toBe("1");
  });
});
