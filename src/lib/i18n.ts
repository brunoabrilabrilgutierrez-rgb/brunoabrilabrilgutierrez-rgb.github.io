import { storage } from "./storage";

export type Locale = "es-ES" | "es-419" | "en" | "ja";

export const localeLabels: Record<Locale, string> = {
  "es-ES": "Español",
  "es-419": "Español latino",
  en: "English",
  ja: "日本語",
};

export const defaultLocale: Locale = "es-ES";

export function getLocale(): Locale {
  const locale = storage.read<Locale>("chronotrack.locale");
  return locale && locale in localeLabels ? locale : defaultLocale;
}

export function setLocale(locale: Locale): void {
  storage.write("chronotrack.locale", locale);
  document.documentElement.lang = locale;
}

export interface LocalizedEpisodeTitle {
  titulo: string;
  tituloEs?: string;
  tituloLatino?: string;
  tituloEn?: string;
  tituloJa?: string;
  pendiente: boolean;
}

export function getEpisodeTitle(
  episode: LocalizedEpisodeTitle,
  locale: Locale,
): { title: string; pending: boolean } {
  if (locale === "en" && episode.tituloEn) {
    return { title: episode.tituloEn, pending: false };
  }
  if (locale === "ja" && episode.tituloJa) {
    return { title: episode.tituloJa, pending: false };
  }
  if (locale === "es-419" && episode.tituloLatino) {
    return { title: episode.tituloLatino, pending: false };
  }
  if (locale === "es-ES" && episode.tituloEs) {
    return { title: episode.tituloEs, pending: false };
  }
  return { title: episode.titulo, pending: episode.pendiente };
}
