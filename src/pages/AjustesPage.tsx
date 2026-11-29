import { useState } from "react";
import { useTheme } from "../hooks/useTheme";
import { useProgress } from "../hooks/useProgress";
import { storage } from "../lib/storage";
import { localeLabels, type Locale } from "../lib/i18n";
import { useLocale } from "../hooks/useLocale";
import { useSeriesEdition } from "../hooks/useSeriesEdition";
import { useAdConsent } from "../hooks/useAdConsent";

export function AjustesPage() {
  const { theme, setTheme } = useTheme();
  const { locale, setLocale } = useLocale();
  const { edition, setEdition } = useSeriesEdition();
  const { consent, updateConsent } = useAdConsent();
  const changeLocale = (nextLocale: Locale) => {
    setLocale(nextLocale);
    if (nextLocale === "ja") setEdition("oriental");
    if (nextLocale !== "ja" && edition !== "occidental") {
      setEdition("occidental");
    }
  };
  const [progress, setProgress] = useProgress();
  const [message, setMessage] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const exportBackup = () => {
    const blob = new Blob([storage.exportData()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `chronotrack-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = async (file?: File) => {
    if (!file) return;
    try {
      await storage.importData(await file.text());
      setMessage("Copia importada correctamente.");
      window.location.reload();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "No se pudo importar la copia de seguridad.",
      );
    }
  };

  const importTcgCatalog = async (file?: File) => {
    if (!file) return;
    try {
      const { saveImportedTcgCatalog } = await import("../lib/tcg");
      const catalog = saveImportedTcgCatalog(JSON.parse(await file.text()));
      setMessage(
        `Catálogo TCG importado en este dispositivo: ${catalog.sets.length} colecciones y ${catalog.cards.length} cartas.`,
      );
      window.location.reload();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "No se pudo importar el catálogo TCG.",
      );
    }
  };

  const clearData = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    storage.clear();
    window.location.reload();
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">Ajustes</h1>
      <div className="mt-6 space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-black">Publicidad</h2>
          <p className="mt-2 text-sm text-slate-500">
            {consent === "accepted"
              ? "Google AdSense está activado."
              : consent === "rejected"
                ? "Los anuncios están desactivados."
                : "Todavía no has elegido una opción."}
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => updateConsent("accepted")}
              className="min-h-11 rounded-xl bg-rose-600 px-4 text-sm font-bold text-white"
            >
              Permitir anuncios
            </button>
            <button
              type="button"
              onClick={() => updateConsent("rejected")}
              className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-bold dark:border-slate-700"
            >
              Desactivar anuncios
            </button>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-black">Idioma</h2>
          <label className="mt-3 block text-sm">
            Idioma de la aplicación
            <select
              value={locale}
              onChange={(event) => changeLocale(event.target.value as Locale)}
              className="mt-1 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-950"
            >
              {Object.entries(localeLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-black">Tema</h2>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {(
              [
                ["system", "Sistema"],
                ["light", "Claro"],
                ["dark", "Oscuro"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setTheme(value)}
                className={`min-h-12 rounded-xl border text-sm font-bold ${theme === value ? "border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300" : "border-slate-300 dark:border-slate-700"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-black">Contenido del progreso</h2>
          <label className="mt-4 flex min-h-12 items-center justify-between gap-4 text-sm">
            Incluir películas
            <input
              type="checkbox"
              checked={progress.includeMovies}
              onChange={(event) =>
                setProgress({
                  ...progress,
                  includeMovies: event.target.checked,
                })
              }
            />
          </label>
          <label className="mt-2 flex min-h-12 items-center justify-between gap-4 text-sm">
            Incluir especiales
            <input
              type="checkbox"
              checked={progress.includeSpecials}
              onChange={(event) =>
                setProgress({
                  ...progress,
                  includeSpecials: event.target.checked,
                })
              }
            />
          </label>
          <label className="mt-2 block text-sm">
            Orden de visionado
            <select
              value={progress.viewingOrder}
              onChange={(event) =>
                setProgress({
                  ...progress,
                  viewingOrder: event.target
                    .value as typeof progress.viewingOrder,
                })
              }
              className="mt-1 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="emision">Orden de emisión</option>
              <option value="region">Orden por región/generación</option>
              <option value="peliculas">Películas intercaladas</option>
            </select>
          </label>
          <label className="mt-4 block text-sm">
            Episodios al día
            <input
              type="number"
              min={1}
              max={100}
              value={progress.dailyEpisodes}
              onChange={(event) =>
                setProgress({
                  ...progress,
                  dailyEpisodes: Math.max(1, Number(event.target.value) || 1),
                })
              }
              className="mt-1 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-black">Edición de la serie</h2>
          <label className="mt-3 block text-sm">
            Región de emisión
            <select
              value={edition}
              onChange={(event) =>
                setEdition(event.target.value as typeof edition)
              }
              className="mt-1 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="occidental">Occidente</option>
              <option value="oriental">Oriente / Japón</option>
            </select>
          </label>
          <p className="mt-2 text-xs text-slate-500">
            En Occidente se muestra la temporada 1 con 52 episodios. En Oriente
            se muestra con 82 episodios.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-black">Copia de seguridad</h2>
          <p className="mt-2 text-sm text-slate-500">
            Exporta todos tus datos locales, incluidas las cartas que tienes y
            la lista de deseos. Importa el archivo en otro dispositivo para
            restaurar tus datos; no se sincronizan automáticamente.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={exportBackup}
              className="min-h-12 rounded-xl bg-rose-600 px-5 font-bold text-white"
            >
              Exportar datos
            </button>
            <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-slate-300 px-5 font-bold dark:border-slate-700">
              Importar datos
              <input
                type="file"
                accept="application/json"
                className="sr-only"
                onChange={(event) => void importBackup(event.target.files?.[0])}
              />
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-cyan-900/50 bg-white p-5 dark:bg-slate-900">
          <h2 className="font-black">Importar catálogo de cartas TCG</h2>
          <p className="mt-2 text-sm text-slate-500">
            Importa un JSON ChronoTrack TCG v1 con colecciones, cartas y
            variantes documentadas. Se combina por identificador con los datos
            de TCGdex y queda solo en este dispositivo; no cambia el catálogo de
            otros usuarios ni del sitio publicado.
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Una nueva importación reemplaza el catálogo importado anterior.
          </p>
          <label className="mt-4 flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-cyan-700 px-5 font-bold text-cyan-800 dark:text-cyan-200">
            Elegir JSON de catálogo
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(event) =>
                void importTcgCatalog(event.target.files?.[0])
              }
            />
          </label>
          <p className="mt-2 text-xs text-slate-500">
            Raíz:{" "}
            {'{ format: "chronotrack-tcg", version: 1, sets: [], cards: [] }'}.
            No se aceptan variantes sin etiqueta y fuente.
          </p>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-white p-5 dark:border-rose-950 dark:bg-slate-900">
          <h2 className="font-black text-rose-700 dark:text-rose-300">
            Borrar todos los datos
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Esta acción elimina progreso, favoritos, perfil y ajustes de este
            dispositivo.
          </p>
          {confirmClear && (
            <p className="mt-3 text-sm font-bold text-rose-700">
              Pulsa otra vez para confirmar definitivamente.
            </p>
          )}
          <button
            type="button"
            onClick={clearData}
            className="mt-4 min-h-12 rounded-xl border border-rose-500 px-5 text-sm font-bold text-rose-700 dark:text-rose-300"
          >
            {confirmClear
              ? "Sí, borrar definitivamente"
              : "Borrar todos mis datos"}
          </button>
        </div>

        {message && (
          <p
            role="status"
            className="rounded-xl bg-slate-100 p-3 text-sm dark:bg-slate-900"
          >
            {message}
          </p>
        )}
      </div>
    </section>
  );
}
