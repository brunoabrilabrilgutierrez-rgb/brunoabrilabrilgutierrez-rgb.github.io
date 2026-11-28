import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { InicioPage } from "./pages/InicioPage";
import { ProgresoPage } from "./pages/ProgresoPage";
import { CronologiaPage } from "./pages/CronologiaPage";
import { TemporadaPage } from "./pages/TemporadaPage";
import { LogrosPage } from "./pages/LogrosPage";
import { PokedexPage } from "./pages/PokedexPage";
import { PokemonDetailPage } from "./pages/PokemonDetailPage";
import { RegionesPage } from "./pages/RegionesPage";
import { RegionDetailPage } from "./pages/RegionDetailPage";
import { PersonajesPage } from "./pages/PersonajesPage";
import { PersonajeDetailPage } from "./pages/PersonajeDetailPage";
import { FavoritosPage } from "./pages/FavoritosPage";
import { BuscarPage } from "./pages/BuscarPage";
import { AjustesPage } from "./pages/AjustesPage";
import { PerfilPage } from "./pages/PerfilPage";
import { PerfilCompartidoPage } from "./pages/PerfilCompartidoPage";

function NotFound() {
  return (
    <PlaceholderPage
      title="Página no encontrada"
      description="Esta ruta no existe en ChronoTrack."
    />
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<InicioPage />} />
        <Route path="progreso" element={<ProgresoPage />} />
        <Route path="cronologia" element={<CronologiaPage />} />
        <Route path="cronologia/:temporadaId" element={<TemporadaPage />} />
        <Route path="pokedex" element={<PokedexPage />} />
        <Route path="pokedex/:id" element={<PokemonDetailPage />} />
        <Route path="regiones" element={<RegionesPage />} />
        <Route path="regiones/:id" element={<RegionDetailPage />} />
        <Route path="personajes" element={<PersonajesPage />} />
        <Route path="personajes/:id" element={<PersonajeDetailPage />} />
        <Route path="favoritos" element={<FavoritosPage />} />
        <Route path="buscar" element={<BuscarPage />} />
        <Route path="perfil" element={<PerfilPage />} />
        <Route path="perfil/compartido" element={<PerfilCompartidoPage />} />
        <Route path="logros" element={<LogrosPage />} />
        <Route path="ajustes" element={<AjustesPage />} />
        <Route path="ayuda" element={<PlaceholderPage title="Ayuda" />} />
        <Route
          path="legal"
          element={<PlaceholderPage title="Legal y privacidad" />}
        />
        <Route
          path="apoya"
          element={<PlaceholderPage title="Apoya ChronoTrack" />}
        />
        <Route path="404" element={<NotFound />} />
        <Route path="*" element={<Navigate replace to="/404" />} />
      </Route>
    </Routes>
  );
}
