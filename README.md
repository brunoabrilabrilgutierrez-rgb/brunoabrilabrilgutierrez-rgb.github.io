# ChronoTrack

ChronoTrack es un centro de mando Pokémon en español, centrado en el progreso de la serie de anime.

## Desarrollo local

Requisitos:

- Node.js 20 o superior
- npm

```bash
npm install
npm run dev
```

La aplicación estará disponible en la URL que muestre Vite. Las rutas usan `HashRouter`, por lo que funcionan al recargar en GitHub Pages.

## Comandos

```bash
npm run dev
npm run build
npm run lint
npm run format
npm run preview
```

## Despliegue en GitHub Pages

El workflow `.github/workflows/deploy.yml` compila la aplicación en cada push a `main` y publica `dist`.

En GitHub:

1. Abre **Settings → Pages**.
2. En **Build and deployment**, elige **GitHub Actions**.
3. Haz push a `main`.

La configuración de Vite usa `/ChronoTracker/` como base. Cambia ese valor y el nombre del workflow si el repositorio usa otro nombre.

## Datos

Los datos se editarán en `src/data/*.json`. Cuando una información no pueda verificarse se marcará con `pendiente: true` y se mostrará como «dato pendiente de revisar».

## Privacidad

No hay backend ni analytics. El progreso y el perfil se guardarán únicamente en este dispositivo mediante el adaptador de almacenamiento local.
