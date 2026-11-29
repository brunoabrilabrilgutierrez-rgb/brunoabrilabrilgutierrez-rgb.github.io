import { afterEach, describe, expect, it, vi } from "vitest";

function createLocalStorageMock() {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    key(index: number) {
      return [...values.keys()][index] ?? null;
    },
    getItem(key: string) {
      return values.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      values.set(key, value);
    },
    removeItem(key: string) {
      values.delete(key);
    },
    clear() {
      values.clear();
    },
  };
}

describe("LocalStorageAdapter", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("borra los datos de ChronoTrack sin afectar otras aplicaciones", async () => {
    const localStorage = createLocalStorageMock();
    localStorage.setItem("other-app.preferences", "preserve");
    localStorage.setItem(
      "chronotrack.profile",
      JSON.stringify({ name: "Ash" }),
    );
    vi.stubGlobal("localStorage", localStorage);

    const { LocalStorageAdapter } = await import("./storage");
    new LocalStorageAdapter().clear();

    expect(localStorage.getItem("other-app.preferences")).toBe("preserve");
    expect(localStorage.getItem("chronotrack.profile")).toBeNull();
    expect(localStorage.getItem("chronotrack.schema")).toBeNull();
  });
});
