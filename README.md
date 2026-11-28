# Chorno Tracker

Chorno Tracker es un centro de mando Pokémon en español, centrado en el progreso de la serie de anime.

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

El repositorio debe llamarse `brunoabrilabrilgutierrez-rgb.github.io` para publicar en la raíz de GitHub Pages. Vite usa `/` como base.

## Datos

Los datos se editarán en `src/data/*.json`. Cuando una información no pueda verificarse se marcará con `pendiente: true` y se mostrará como «dato pendiente de revisar».

### Importar títulos y duraciones de episodios

Los episodios se generan con títulos provisionales `Episodio N`. Para sustituirlos por datos comprobados:

1. Crea un CSV con separador coma o punto y coma.
2. Usa estas columnas:

```csv
temporada,numero,titulo,duracion
1,1,Andar por ahí por primera vez,22
1,2,Se busca una ciudad Pokémon,22
```

- `temporada`: número de temporada del catálogo.
- `numero`: número dentro de esa temporada.
- `titulo`: título oficial o comprobado.
- `duracion`: duración en minutos.

También puedes importar títulos localizados con estas columnas opcionales:

```csv
temporada,numero,titulo,titulo_es,titulo_latino,titulo_en,duracion
1,1,Andar por ahí por primera vez,Andar por ahí por primera vez,¡Atrápalos ya!,Pokémon - I Choose You!,22
```

- `titulo_es`: español de España.
- `titulo_latino`: español latino.
- `titulo_en`: inglés.
- Si falta un título localizado, Chorno Tracker conserva el título base y muestra «dato pendiente de revisar» cuando corresponda.

Ejecuta:

```bash
npm run serie:importar -- episodios.csv src/data/serie.json
```

`npm run serie:generar` vuelve a crear desde cero el catálogo base y elimina los datos importados; úsalo únicamente para una regeneración completa.

## Privacidad

No hay backend ni analytics. El progreso y el perfil se guardarán únicamente en este dispositivo mediante el adaptador de almacenamiento local.

## Configurar donaciones de PayPal

Edita `src/config/support.ts` y añade tu enlace público:

- PayPal.me: `https://paypal.me/TU_USUARIO`
- Botón alojado de PayPal: `https://www.paypal.com/donate/?hosted_button_id=TU_ID`

La página `/apoya` mostrará cantidades de 1, 3, 5, 10 y 20 euros, además de una cantidad personalizada.

## Contacto

El apartado de apoyo incluye un enlace para enviar mensajes a
`brunoabrilabrilgutierrez@gmail.com`.

## Instalar como PWA

La aplicación se puede instalar desde navegadores compatibles mediante el botón «Instalar app». El Service Worker conserva la aplicación, los datos locales y las respuestas visitadas de PokéAPI.

## Cuentas futuras

Consulta [docs/AÑADIR_CUENTAS.md](docs/AÑADIR_CUENTAS.md) para preparar una implementación posterior con Supabase sin reemplazar las pantallas.
