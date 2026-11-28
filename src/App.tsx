import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { PlaceholderPage } from "./pages/PlaceholderPage";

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
        <Route
          index
          element={
            <PlaceholderPage
              title="Inicio"
              description="Tu centro de mando Pokémon empieza aquí."
            />
          }
        />
        <Route
          path="progreso"
          element={
            <PlaceholderPage
              title="Progreso"
              description="Continuar viendo y estadística detallada."
            />
          }
        />
        <Route
          path="cronologia"
          element={<PlaceholderPage title="Cronología" />}
        />
        <Route
          path="cronologia/:temporadaId"
          element={<PlaceholderPage title="Temporada" />}
        />
        <Route path="pokedex" element={<PlaceholderPage title="Pokédex" />} />
        <Route
          path="pokedex/:id"
          element={<PlaceholderPage title="Ficha Pokémon" />}
        />
        <Route path="regiones" element={<PlaceholderPage title="Regiones" />} />
        <Route
          path="regiones/:id"
          element={<PlaceholderPage title="Región" />}
        />
        <Route
          path="personajes"
          element={<PlaceholderPage title="Personajes" />}
        />
        <Route
          path="personajes/:id"
          element={<PlaceholderPage title="Personaje" />}
        />
        <Route
          path="favoritos"
          element={<PlaceholderPage title="Favoritos" />}
        />
        <Route path="buscar" element={<PlaceholderPage title="Buscar" />} />
        <Route path="perfil" element={<PlaceholderPage title="Perfil" />} />
        <Route
          path="perfil/compartido"
          element={<PlaceholderPage title="Perfil compartido" />}
        />
        <Route path="logros" element={<PlaceholderPage title="Logros" />} />
        <Route path="ajustes" element={<PlaceholderPage title="Ajustes" />} />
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
