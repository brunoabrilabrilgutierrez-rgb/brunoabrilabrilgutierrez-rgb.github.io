import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useTheme } from "../hooks/useTheme";
import { useAchievements } from "../hooks/useAchievements";
import { usePwaInstall } from "../hooks/usePwaInstall";
import { localeLabels, type Locale } from "../lib/i18n";
import { useLocale } from "../hooks/useLocale";
import { useSeriesEdition } from "../hooks/useSeriesEdition";
import { useAdConsent } from "../hooks/useAdConsent";

const navItems = [
  { to: "/", label: "Inicio", short: "Inicio" },
  { to: "/progreso", label: "Progreso", short: "Progreso" },
  { to: "/cronologia", label: "Cronología", short: "Serie" },
  { to: "/peliculas", label: "Películas", short: "Películas" },
  { to: "/pokedex", label: "Pokédex", short: "Pokédex" },
  { to: "/colecciones", label: "Colecciones TCG", short: "TCG" },
  { to: "/logros", label: "Logros", short: "Logros" },
  { to: "/perfil", label: "Perfil", short: "Perfil" },
];

const extraNavItems = [
  { to: "/lista-deseos", label: "Lista de deseos" },
  { to: "/favoritos", label: "Favoritos" },
  { to: "/buscar", label: "Buscar" },
  { to: "/ajustes", label: "Ajustes" },
  { to: "/apoya", label: "Apoya al creador" },
];

export function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const { newlyUnlocked, clearNewlyUnlocked } = useAchievements();
  const { canInstall, install } = usePwaInstall();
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

  return (
    <div className="min-h-svh bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <label className="sr-only md:hidden" htmlFor="idioma-movil">
        Idioma
      </label>
      <select
        id="idioma-movil"
        value={locale}
        onChange={(event) => changeLocale(event.target.value as Locale)}
        className="fixed right-3 top-3 z-50 min-h-10 rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold shadow md:hidden dark:border-slate-700 dark:bg-slate-900"
      >
        {Object.entries(localeLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <header className="sticky top-0 z-40 hidden border-b border-slate-200 bg-white/95 backdrop-blur md:block dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-6 py-3">
          <NavLink
            to="/"
            className="text-xl font-black tracking-tight text-rose-600 dark:text-rose-400"
          >
            Chorno Tracker
          </NavLink>
          <nav
            aria-label="Navegación principal"
            className="order-last flex basis-full flex-wrap items-center justify-center gap-1 pt-2"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-sm font-semibold transition ${isActive ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"}`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {extraNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-xl px-2 py-2 text-xs font-semibold ${isActive ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300" : "text-slate-500 dark:text-slate-400"}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <label className="sr-only" htmlFor="tema">
            Tema
          </label>
          <select
            id="tema"
            value={theme}
            onChange={(event) => setTheme(event.target.value as typeof theme)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="system">Sistema</option>
            <option value="light">Claro</option>
            <option value="dark">Oscuro</option>
          </select>
          <label className="sr-only" htmlFor="idioma">
            Idioma
          </label>
          <select
            id="idioma"
            value={locale}
            onChange={(event) => changeLocale(event.target.value as Locale)}
            className="ml-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            {Object.entries(localeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {canInstall && (
            <button
              type="button"
              onClick={() => void install()}
              className="ml-2 min-h-10 rounded-xl bg-rose-600 px-3 text-sm font-bold text-white"
            >
              Instalar app
            </button>
          )}

          {consent === null && (
            <div
              role="dialog"
              aria-label="Configuración de anuncios"
              className="fixed bottom-20 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl md:bottom-6 dark:border-slate-700 dark:bg-slate-900"
            >
              <p className="font-black">Publicidad opcional</p>
              <p className="mt-1 text-sm text-slate-500">
                Podemos usar Google AdSense para mostrar anuncios y medir su
                rendimiento. Puedes rechazar y seguir usando la app sin
                anuncios.
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => updateConsent("accepted")}
                  className="min-h-11 rounded-xl bg-rose-600 px-4 font-bold text-white"
                >
                  Aceptar anuncios
                </button>
                <button
                  type="button"
                  onClick={() => updateConsent("rejected")}
                  className="min-h-11 rounded-xl border border-slate-300 px-4 font-bold dark:border-slate-700"
                >
                  Rechazar
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      <button
        type="button"
        aria-expanded={mobileMenuOpen}
        aria-controls="mobile-extra-navigation"
        onClick={() => setMobileMenuOpen((open) => !open)}
        className="fixed left-3 top-3 z-50 min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold shadow md:hidden dark:border-slate-700 dark:bg-slate-900"
      >
        Más
      </button>
      {mobileMenuOpen && (
        <nav
          id="mobile-extra-navigation"
          aria-label="Más opciones"
          className="fixed left-3 top-14 z-50 grid w-52 gap-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl md:hidden dark:border-slate-700 dark:bg-slate-900"
        >
          {extraNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-3 py-3 text-sm font-bold ${isActive ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300" : "text-slate-700 dark:text-slate-200"}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}

      <main className="pb-32 md:pb-0">
        <Outlet />
      </main>

      {newlyUnlocked.length > 0 && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-2xl bg-slate-950 px-4 py-3 text-sm text-white shadow-xl md:bottom-6"
        >
          <div className="flex items-center justify-between gap-4">
            <span>★ Nuevo logro: {newlyUnlocked.join(", ")}</span>
            <button
              type="button"
              onClick={clearNewlyUnlocked}
              className="shrink-0 font-bold text-rose-300"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {canInstall && (
        <button
          type="button"
          onClick={() => void install()}
          className="fixed bottom-20 right-4 z-40 min-h-12 rounded-2xl bg-rose-600 px-4 text-sm font-bold text-white shadow-xl md:hidden"
        >
          Instalar app
        </button>
      )}

      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-slate-200 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden dark:border-slate-800 dark:bg-slate-950/95"
      >
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              `flex min-h-16 flex-col items-center justify-center text-xs font-bold ${isActive ? "text-rose-600 dark:text-rose-400" : "text-slate-500 dark:text-slate-400"}`
            }
          >
            <span
              aria-hidden="true"
              className="mb-1 h-1.5 w-1.5 rounded-full bg-current"
            />
            {item.short}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
