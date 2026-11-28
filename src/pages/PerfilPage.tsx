import { useState } from "react";
import serie from "../data/serie.json";
import characters from "../data/personajes.json";
import regions from "../data/regiones.json";
import type { CatalogoSerie } from "../data/serie";
import type { CharacterData } from "../data/personajes";
import type { RegionData } from "../data/regiones";
import { useProfile } from "../hooks/useProfile";
import { useProgress } from "../hooks/useProgress";
import { useAchievements } from "../hooks/useAchievements";
import {
  formatDuration,
  getProgressPercentage,
  getSeenEpisodeCount,
  getStreak,
} from "../lib/progreso";
import { encodeSharedProfile } from "../lib/profileShare";

const avatars = [
  ["E", "#e11d48"],
  ["A", "#2563eb"],
  ["P", "#16a34a"],
  ["R", "#7c3aed"],
  ["L", "#ea580c"],
  ["S", "#0891b2"],
] as const;

const bannerClasses: Record<string, string> = {
  aurora: "from-rose-500 via-violet-500 to-cyan-400",
  arena: "from-amber-500 via-orange-500 to-rose-600",
  pokeball: "from-slate-950 via-slate-700 to-rose-600",
  noche: "from-indigo-950 via-slate-900 to-violet-700",
};

export function PerfilPage() {
  const [profile, setProfile] = useProfile();
  const [progress] = useProgress();
  const { state } = useAchievements();
  const catalog = serie as CatalogoSerie;
  const [message, setMessage] = useState("");
  const seen = getSeenEpisodeCount(catalog, progress);
  const percentage = getProgressPercentage(catalog, progress);
  const viewedMinutes = catalog.temporadas.reduce(
    (total, season) =>
      total +
      season.episodios.reduce(
        (sum, episode) =>
          sum +
          (progress.episodes[episode.id]?.seenAt
            ? episode.duracion || season.duracionMedia
            : 0),
        0,
      ),
    0,
  );
  const seenDates = Object.values(progress.episodes)
    .map((episode) => episode.seenAt)
    .filter((date): date is string => Boolean(date));
  const streak = getStreak(seenDates);

  const stats: Record<string, string | number> = {
    hours: formatDuration(viewedMinutes),
    episodes: seen,
    percentage: `${percentage}%`,
    streak: `${streak.current} días`,
    favoritePokemon: profile.favoritePokemonId ?? "",
    team: profile.team.join(", "),
    favoriteCharacter:
      (characters as CharacterData[]).find(
        (item) => item.id === profile.favoriteCharacterId,
      )?.name ?? "",
    favoriteRegion:
      (regions as RegionData[]).find(
        (item) => item.id === profile.favoriteRegionId,
      )?.name ?? "",
    favoriteSeason:
      catalog.temporadas.find((item) => item.id === profile.favoriteSeasonId)
        ?.nombre ?? "",
    achievements: profile.highlightedAchievements.join(", "),
    completedRegions: Object.keys(state.unlockedAt).filter((id) =>
      id.startsWith("region-"),
    ).length,
  };

  const generateShareLink = () => {
    const data = encodeSharedProfile(profile, stats);
    const url = `${window.location.origin}${window.location.pathname}${window.location.search}#/perfil/compartido#datos=${encodeURIComponent(data)}`;
    void navigator.clipboard?.writeText(url);
    setMessage("Enlace listo y copiado si el navegador lo permite.");
  };

  const downloadCard = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 450;
    const context = canvas.getContext("2d");
    if (!context) return;
    const gradient = context.createLinearGradient(0, 0, 800, 450);
    gradient.addColorStop(0, profile.avatarColor);
    gradient.addColorStop(1, profile.themeColor);
    context.fillStyle = gradient;
    context.fillRect(0, 0, 800, 450);
    context.fillStyle = "#ffffff";
    context.beginPath();
    context.arc(120, 150, 72, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = profile.avatarColor;
    context.font = "bold 74px sans-serif";
    context.textAlign = "center";
    context.fillText(profile.avatar, 120, 176);
    context.fillStyle = "#ffffff";
    context.textAlign = "left";
    context.font = "bold 48px sans-serif";
    context.fillText(profile.name.slice(0, 40), 220, 145);
    context.font = "28px sans-serif";
    if (profile.title) context.fillText(profile.title.slice(0, 60), 220, 190);
    context.font = "bold 34px sans-serif";
    let y = 260;
    for (const [key, value] of Object.entries(stats)) {
      if (!profile.visibility[key as keyof typeof profile.visibility]) continue;
      context.fillText(
        `${key === "hours" ? "Horas" : key === "episodes" ? "Episodios" : key === "percentage" ? "Progreso" : "Racha"}: ${value}`,
        70,
        y,
      );
      y += 48;
    }
    const link = canvas.toDataURL("image/png");
    const anchor = document.createElement("a");
    anchor.href = link;
    anchor.download = "chronotrack-perfil.png";
    anchor.click();
  };

  const toggles: [keyof typeof profile.visibility, string][] = [
    ["hours", "Horas vistas"],
    ["episodes", "Episodios vistos"],
    ["percentage", "Porcentaje"],
    ["streak", "Racha"],
    ["favoritePokemon", "Pokémon favorito"],
    ["team", "Equipo de 6"],
    ["favoriteCharacter", "Personaje favorito"],
    ["favoriteRegion", "Región favorita"],
    ["favoriteSeason", "Temporada favorita"],
    ["achievements", "Logros destacados"],
    ["completedRegions", "Regiones completadas"],
    ["biography", "Biografía"],
  ];

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">Perfil de entrenador</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div
            className={`h-28 bg-gradient-to-r ${bannerClasses[profile.banner]}`}
          />
          <div className="-mt-12 px-5 pb-5">
            <div
              className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white text-4xl font-black text-white shadow dark:border-slate-900"
              style={{ background: profile.avatarColor }}
            >
              {profile.avatar}
            </div>
            <h2 className="mt-3 text-2xl font-black">{profile.name}</h2>
            {profile.title && (
              <p className="mt-1 text-sm font-bold text-rose-600">
                {profile.title}
              </p>
            )}
            {profile.visibility.biography && profile.biography && (
              <p className="mt-3 text-sm text-slate-500">{profile.biography}</p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-black">Datos personales</h2>
            <label className="mt-4 block text-sm">
              Nombre de entrenador
              <input
                value={profile.name}
                maxLength={40}
                onChange={(event) =>
                  setProfile({ ...profile, name: event.target.value })
                }
                className="mt-1 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="mt-4 block text-sm">
              Biografía
              <textarea
                value={profile.biography}
                maxLength={160}
                onChange={(event) =>
                  setProfile({ ...profile, biography: event.target.value })
                }
                className="mt-1 min-h-24 w-full rounded-xl border border-slate-300 bg-white p-3 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <p className="mt-2 text-xs text-slate-500">
              {profile.biography.length}/160 caracteres
            </p>
            <label className="mt-4 block text-sm">
              Título de entrenador
              <input
                value={profile.title}
                maxLength={60}
                onChange={(event) =>
                  setProfile({ ...profile, title: event.target.value })
                }
                placeholder="Ej. Maestro de Kanto"
                className="mt-1 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-black">Avatar propio</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {avatars.map(([letter, color]) => (
                <button
                  key={letter}
                  type="button"
                  aria-label={`Elegir avatar ${letter}`}
                  onClick={() =>
                    setProfile({
                      ...profile,
                      avatar: letter,
                      avatarColor: color,
                    })
                  }
                  className={`flex h-12 w-12 items-center justify-center rounded-full text-lg font-black text-white ${profile.avatar === letter ? "ring-4 ring-rose-300" : ""}`}
                  style={{ background: color }}
                >
                  {letter}
                </button>
              ))}
            </div>
            <label className="mt-4 block text-sm">
              Banner
              <select
                value={profile.banner}
                onChange={(event) =>
                  setProfile({
                    ...profile,
                    banner: event.target.value as typeof profile.banner,
                  })
                }
                className="mt-1 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="aurora">Aurora</option>
                <option value="arena">Arena</option>
                <option value="pokeball">Círculo de batalla</option>
                <option value="noche">Noche</option>
              </select>
            </label>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-black">Favoritos y logros</h2>
            <label className="mt-4 block text-sm">
              Pokémon favorito (número de Pokédex)
              <input
                type="number"
                min={1}
                max={1025}
                value={profile.favoritePokemonId ?? ""}
                onChange={(event) =>
                  setProfile({
                    ...profile,
                    favoritePokemonId: event.target.value
                      ? Math.min(1025, Math.max(1, Number(event.target.value)))
                      : null,
                  })
                }
                className="mt-1 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="mt-4 block text-sm">
              Equipo (hasta 6 números separados por comas)
              <input
                value={profile.team.join(", ")}
                onChange={(event) =>
                  setProfile({
                    ...profile,
                    team: [
                      ...new Set(
                        event.target.value
                          .split(",")
                          .map((value) => Number(value.trim()))
                          .filter(
                            (value) =>
                              Number.isInteger(value) &&
                              value >= 1 &&
                              value <= 1025,
                          ),
                      ),
                    ].slice(0, 6),
                  })
                }
                placeholder="25, 6, 133"
                className="mt-1 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="mt-4 block text-sm">
              Personaje favorito
              <select
                value={profile.favoriteCharacterId}
                onChange={(event) =>
                  setProfile({
                    ...profile,
                    favoriteCharacterId: event.target.value,
                  })
                }
                className="mt-1 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="">Sin seleccionar</option>
                {(characters as CharacterData[]).slice(0, 60).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 block text-sm">
              Región favorita
              <select
                value={profile.favoriteRegionId}
                onChange={(event) =>
                  setProfile({
                    ...profile,
                    favoriteRegionId: event.target.value,
                  })
                }
                className="mt-1 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="">Sin seleccionar</option>
                {(regions as RegionData[]).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 block text-sm">
              Temporada favorita
              <select
                value={profile.favoriteSeasonId}
                onChange={(event) =>
                  setProfile({
                    ...profile,
                    favoriteSeasonId: event.target.value,
                  })
                }
                className="mt-1 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="">Sin seleccionar</option>
                {catalog.temporadas.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nombre}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-black">Datos visibles al compartir</h2>
            <p className="mt-2 text-sm text-slate-500">
              Por defecto solo se comparte el nombre y el avatar.
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {toggles.map(([key, label]) => (
                <label
                  key={key}
                  className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 text-sm dark:border-slate-800"
                >
                  {label}
                  <input
                    type="checkbox"
                    checked={profile.visibility[key]}
                    onChange={(event) =>
                      setProfile({
                        ...profile,
                        visibility: {
                          ...profile.visibility,
                          [key]: event.target.checked,
                        },
                      })
                    }
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-black">Compartir perfil</h2>
            <p className="mt-2 text-sm text-slate-500">
              El enlace contiene solo los datos que activaste.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={generateShareLink}
                className="min-h-12 rounded-xl bg-rose-600 px-5 font-bold text-white"
              >
                Copiar enlace
              </button>
              <button
                type="button"
                onClick={downloadCard}
                className="min-h-12 rounded-xl border border-slate-300 px-5 font-bold dark:border-slate-700"
              >
                Descargar imagen
              </button>
            </div>
            {message && (
              <p role="status" className="mt-3 text-sm text-slate-500">
                {message}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
