import { describe, expect, it } from "vitest";
import { decodeSharedProfile, encodeSharedProfile } from "./profileShare";
import { defaultProfile } from "../store/perfil";

describe("perfil compartido", () => {
  it("codifica y decodifica un perfil seguro", () => {
    const profile = {
      ...defaultProfile(),
      name: "Ada",
      avatar: "A",
      visibility: {
        ...defaultProfile().visibility,
        episodes: true,
      },
    };
    const encoded = encodeSharedProfile(profile, { episodes: 42 });
    expect(decodeSharedProfile(encoded)?.n).toBe("Ada");
  });

  it("rechaza datos no válidos", () => {
    expect(decodeSharedProfile("dato-invalido")).toBeNull();
  });

  it("sanea texto permitido", () => {
    const profile = {
      ...defaultProfile(),
      name: "<script>alert(1)</script>",
    };
    const decoded = decodeSharedProfile(encodeSharedProfile(profile, {}));
    expect(decoded?.n).not.toContain("<");
  });
});
