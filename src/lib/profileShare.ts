import type { ProfileData } from "../store/perfil";

export interface SharedProfile {
  v: 1;
  n: string;
  a: string;
  ac: string;
  tc: string;
  b: "aurora" | "arena" | "pokeball" | "noche";
  d?: string;
  stats?: Record<string, string | number>;
}

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return [...value]
    .filter((character) => {
      const code = character.codePointAt(0) ?? 0;
      return (
        character !== "<" && character !== ">" && code >= 32 && code !== 127
      );
    })
    .join("")
    .trim()
    .slice(0, maxLength);
}

export function encodeSharedProfile(
  profile: ProfileData,
  stats: Record<string, string | number>,
): string {
  const shared: SharedProfile = {
    v: 1,
    n: sanitizeText(profile.name, 40),
    a: sanitizeText(profile.avatar, 2),
    ac: /^#[0-9a-f]{6}$/i.test(profile.avatarColor)
      ? profile.avatarColor
      : "#e11d48",
    tc: /^#[0-9a-f]{6}$/i.test(profile.themeColor)
      ? profile.themeColor
      : "#e11d48",
    b: profile.banner,
  };
  if (profile.visibility.biography && profile.biography) {
    shared.d = sanitizeText(profile.biography, 160);
  }
  const visibleStats: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(stats)) {
    if (profile.visibility[key as keyof typeof profile.visibility]) {
      visibleStats[key] = sanitizeText(String(value).slice(0, 120), 120);
    }
  }
  if (Object.keys(visibleStats).length > 0) shared.stats = visibleStats;
  return btoa(JSON.stringify(shared))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

export function decodeSharedProfile(encoded: string): SharedProfile | null {
  if (!encoded || encoded.length > 5000) return null;
  try {
    const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(
      normalized.padEnd(
        normalized.length + ((4 - (normalized.length % 4)) % 4),
        "=",
      ),
    );
    const value = JSON.parse(json) as Partial<SharedProfile>;
    if (value.v !== 1) return null;
    if (typeof value.n !== "string" || typeof value.a !== "string") return null;
    return {
      v: 1,
      n: sanitizeText(value.n, 40),
      a: sanitizeText(value.a, 2),
      ac: /^#[0-9a-f]{6}$/i.test(value.ac ?? "") ? value.ac! : "#e11d48",
      tc: /^#[0-9a-f]{6}$/i.test(value.tc ?? "") ? value.tc! : "#e11d48",
      b: ["aurora", "arena", "pokeball", "noche"].includes(value.b ?? "")
        ? value.b!
        : "aurora",
      d: typeof value.d === "string" ? sanitizeText(value.d, 160) : undefined,
      stats:
        value.stats && typeof value.stats === "object"
          ? Object.fromEntries(
              Object.entries(value.stats)
                .slice(0, 12)
                .map(([key, item]) => [
                  sanitizeText(key, 30),
                  sanitizeText(String(item).slice(0, 120), 120),
                ]),
            )
          : undefined,
    };
  } catch {
    return null;
  }
}
