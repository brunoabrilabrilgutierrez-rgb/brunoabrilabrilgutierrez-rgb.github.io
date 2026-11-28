import { useState } from "react";
import serie from "../data/serie.json";
import type { CatalogoSerie } from "../data/serie";
import { useAchievements } from "../hooks/useAchievements";
import { useProgress } from "../hooks/useProgress";
import {
  achievements,
  getRegionProgress,
  regionAchievementId,
} from "../lib/logros";
import { storage } from "../lib/storage";
import type { ProfileData } from "../store/perfil";
import { defaultProfile } from "../store/perfil";

const regions = [
  "Kanto",
  "Johto",
  "Hoenn",
  "Sinnoh",
  "Teselia",
  "Kalos",
  "Alola",
  "Galar",
  "Paldea",
  "Hisui",
];

export function LogrosPage() {
  const catalog = serie as CatalogoSerie;
  const [progress] = useProgress();
  const { state, setEquippedTitle } = useAchievements();
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState<
    "todos" | "desbloqueados" | "bloqueados"
  >("todos");

  const equipTitle = (title: string, achievementId: string) => {
    if (!state.unlockedAt[achievementId]) {
      setMessage("Este título todavía está bloqueado.");
      return;
    }
    setEquippedTitle(title);
    const profile =
      storage.read<ProfileData>("chronotrack.profile") ?? defaultProfile();
    storage.write("chronotrack.profile", { ...profile, title });
    setMessage(`Título equipado: ${title}`);
  };

  const allAchievements = [
    ...achievements.map((achievement) => ({
      id: achievement.id,
      title: achievement.title,
      condition: achievement.condition,
      value: achievement.getValue(catalog, progress),
      target: achievement.target,
      reward: achievement.titleReward,
    })),
    ...regions.map((region) => ({
      id: regionAchievementId(region),
      title: `Maestro de ${region}`,
      condition: `Completar todas las temporadas asociadas a ${region}`,
      value: getRegionProgress(catalog, progress, region),
      target: 100,
      reward: `Maestro de ${region}`,
    })),
  ];

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">Logros</h1>
      <p className="mt-2 text-slate-500">
        {Object.keys(state.unlockedAt).length} de {allAchievements.length}{" "}
        desbloqueados
      </p>

      {state.equippedTitleId && (
        <div className="mt-5 rounded-2xl bg-rose-600 p-4 text-white">
          <p className="text-xs font-bold uppercase tracking-[0.16em]">
            Título equipado
          </p>
          <p className="mt-1 text-xl font-black">{state.equippedTitleId}</p>
        </div>
      )}

      {message && (
        <p
          role="status"
          className="mt-4 rounded-xl bg-slate-100 p-3 text-sm dark:bg-slate-900"
        >
          {message}
        </p>
      )}

      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {(["todos", "desbloqueados", "bloqueados"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setFilter(option)}
            className={`min-h-11 shrink-0 rounded-xl px-4 text-sm font-bold ${filter === option ? "bg-rose-600 text-white" : "border border-slate-300 dark:border-slate-700"}`}
          >
            {option[0].toUpperCase() + option.slice(1)}
          </button>
        ))}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {allAchievements
          .filter((achievement) => {
            const unlocked = Boolean(state.unlockedAt[achievement.id]);
            if (filter === "desbloqueados") return unlocked;
            if (filter === "bloqueados") return !unlocked;
            return true;
          })
          .map((achievement) => {
            const unlocked = Boolean(state.unlockedAt[achievement.id]);
            const value = Math.min(achievement.target, achievement.value);
            const percentage =
              achievement.target === 0
                ? 0
                : Math.round((value / achievement.target) * 100);

            return (
              <article
                key={achievement.id}
                className={`rounded-2xl border p-4 ${unlocked ? "border-emerald-300 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30" : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-slate-500">
                      {unlocked ? "Desbloqueado" : "Bloqueado"}
                    </p>
                    <h2 className="mt-1 font-black">{achievement.title}</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {achievement.condition}
                    </p>
                  </div>
                  <span className="text-lg" aria-hidden="true">
                    {unlocked ? "★" : "☆"}
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-rose-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {value}/{achievement.target}
                </p>
                {achievement.reward && unlocked && (
                  <button
                    type="button"
                    onClick={() =>
                      equipTitle(achievement.reward!, achievement.id)
                    }
                    className="mt-3 min-h-11 rounded-xl border border-slate-300 px-3 text-sm font-bold dark:border-slate-700"
                  >
                    Equipar título
                  </button>
                )}
              </article>
            );
          })}
      </div>
    </section>
  );
}
