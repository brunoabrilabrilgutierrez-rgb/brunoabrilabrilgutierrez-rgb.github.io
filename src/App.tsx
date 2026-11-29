import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { TcgCollectionProvider } from "./components/TcgCollectionProvider";
import { ProgressProvider } from "./components/ProgressProvider";

const InicioPage = lazy(() =>
  import("./pages/InicioPage").then((module) => ({
    default: module.InicioPage,
  })),
);
const ProgresoPage = lazy(() =>
  import("./pages/ProgresoPage").then((module) => ({
    default: module.ProgresoPage,
  })),
);
const CronologiaPage = lazy(() =>
  import("./pages/CronologiaPage").then((module) => ({
    default: module.CronologiaPage,
  })),
);
const TemporadaPage = lazy(() =>
  import("./pages/TemporadaPage").then((module) => ({
    default: module.TemporadaPage,
  })),
);
const LogrosPage = lazy(() =>
  import("./pages/LogrosPage").then((module) => ({
    default: module.LogrosPage,
  })),
);
const PokedexPage = lazy(() =>
  import("./pages/PokedexPage").then((module) => ({
    default: module.PokedexPage,
  })),
);
const PokemonDetailPage = lazy(() =>
  import("./pages/PokemonDetailPage").then((module) => ({
    default: module.PokemonDetailPage,
  })),
);
const RegionesPage = lazy(() =>
  import("./pages/RegionesPage").then((module) => ({
    default: module.RegionesPage,
  })),
);
const RegionDetailPage = lazy(() =>
  import("./pages/RegionDetailPage").then((module) => ({
    default: module.RegionDetailPage,
  })),
);
const PersonajesPage = lazy(() =>
  import("./pages/PersonajesPage").then((module) => ({
    default: module.PersonajesPage,
  })),
);
const PersonajeDetailPage = lazy(() =>
  import("./pages/PersonajeDetailPage").then((module) => ({
    default: module.PersonajeDetailPage,
  })),
);
const FavoritosPage = lazy(() =>
  import("./pages/FavoritosPage").then((module) => ({
    default: module.FavoritosPage,
  })),
);
const BuscarPage = lazy(() =>
  import("./pages/BuscarPage").then((module) => ({
    default: module.BuscarPage,
  })),
);
const AjustesPage = lazy(() =>
  import("./pages/AjustesPage").then((module) => ({
    default: module.AjustesPage,
  })),
);
const PerfilPage = lazy(() =>
  import("./pages/PerfilPage").then((module) => ({
    default: module.PerfilPage,
  })),
);
const PerfilCompartidoPage = lazy(() =>
  import("./pages/PerfilCompartidoPage").then((module) => ({
    default: module.PerfilCompartidoPage,
  })),
);
const AyudaPage = lazy(() =>
  import("./pages/AyudaPage").then((module) => ({
    default: module.AyudaPage,
  })),
);
const LegalPage = lazy(() =>
  import("./pages/LegalPage").then((module) => ({
    default: module.LegalPage,
  })),
);
const ApoyaPage = lazy(() =>
  import("./pages/ApoyaPage").then((module) => ({
    default: module.ApoyaPage,
  })),
);
const PeliculasPage = lazy(() =>
  import("./pages/PeliculasPage").then((module) => ({
    default: module.PeliculasPage,
  })),
);
const ColeccionesPage = lazy(() =>
  import("./pages/ColeccionesPage").then((module) => ({
    default: module.ColeccionesPage,
  })),
);
const ColeccionDetailPage = lazy(() =>
  import("./pages/ColeccionesPage").then((module) => ({
    default: module.ColeccionDetailPage,
  })),
);
const ListaDeseosPage = lazy(() =>
  import("./pages/ListaDeseosPage").then((module) => ({
    default: module.ListaDeseosPage,
  })),
);

function NotFound() {
  return (
    <PlaceholderPage
      title="Página no encontrada"
      description="Esta ruta no existe en Chorno Tracker."
    />
  );
}

function PageLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 text-center text-slate-500">
      Cargando…
    </div>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <TcgCollectionProvider>
        <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<InicioPage />} />
              <Route path="progreso" element={<ProgresoPage />} />
              <Route path="cronologia" element={<CronologiaPage />} />
              <Route
                path="cronologia/:temporadaId"
                element={<TemporadaPage />}
              />
              <Route path="peliculas" element={<PeliculasPage />} />
              <Route path="pokedex" element={<PokedexPage />} />
              <Route path="pokedex/:id" element={<PokemonDetailPage />} />
              <Route path="colecciones" element={<ColeccionesPage />} />
              <Route
                path="colecciones/:setId"
                element={<ColeccionDetailPage />}
              />
              <Route path="lista-deseos" element={<ListaDeseosPage />} />
              <Route path="regiones" element={<RegionesPage />} />
              <Route path="regiones/:id" element={<RegionDetailPage />} />
              <Route path="personajes" element={<PersonajesPage />} />
              <Route path="personajes/:id" element={<PersonajeDetailPage />} />
              <Route path="favoritos" element={<FavoritosPage />} />
              <Route path="buscar" element={<BuscarPage />} />
              <Route path="perfil" element={<PerfilPage />} />
              <Route
                path="perfil/compartido"
                element={<PerfilCompartidoPage />}
              />
              <Route path="logros" element={<LogrosPage />} />
              <Route path="ajustes" element={<AjustesPage />} />
              <Route path="ayuda" element={<AyudaPage />} />
              <Route path="legal" element={<LegalPage />} />
              <Route path="apoya" element={<ApoyaPage />} />
              <Route path="404" element={<NotFound />} />
              <Route path="*" element={<Navigate replace to="/404" />} />
            </Route>
          </Routes>
        </Suspense>
      </TcgCollectionProvider>
    </ProgressProvider>
  );
}
