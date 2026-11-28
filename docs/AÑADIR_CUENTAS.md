# Añadir cuentas y sincronización

Esta aplicación usa actualmente `StorageAdapter` con `LocalStorageAdapter`. La interfaz permite sustituir la implementación sin reescribir las pantallas.

## 1. Crear el adaptador

Crea `src/lib/SupabaseAdapter.ts` e implementa:

- `read<T>(key)`
- `write<T>(key, value)`
- `remove(key)`
- `clear()`
- `exportData()`
- `importData<T>(payload)`

El adaptador debe ejecutar la autenticación y sincronizar las claves de `chronotrack.*` con la fila del usuario actual.

## 2. Tablas mínimas

Usa Supabase con estas tablas:

```sql
create table profiles (
  id uuid primary key references auth.users(id),
  display_name text,
  avatar text,
  avatar_color text,
  theme_color text,
  banner text,
  biography text,
  title text,
  updated_at timestamptz default now()
);

create table trainer_state (
  id uuid primary key references auth.users(id),
  schema_version integer not null default 1,
  progress jsonb not null default '{}'::jsonb,
  achievements jsonb not null default '{}'::jsonb,
  pokedex jsonb not null default '{}'::jsonb,
  world jsonb not null default '{}'::jsonb,
  favorites jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);
```

Activa Row Level Security y permite lectura y escritura solo a `auth.uid() = id`.

## 3. Estrategia de sincronización

1. Leer primero del almacenamiento local para una carga instantánea.
2. Suscribirse a cambios del usuario autenticado.
3. Mezclar cambios remotos y locales usando `updatedAt` por clave.
4. Resolver conflictos conservando la versión local o remota más reciente.
5. Subir cambios locales mediante una operación por lotes.
6. Mantener la copia local como caché offline.

## 4. Migraciones

Incrementa `STORAGE_SCHEMA_VERSION` y añade una función de migración antes de cambiar datos. Las migraciones deben ser idempotentes y nunca borrar datos si no pueden completarse.

## 5. Autenticación

Usa el SDK oficial de Supabase:

- Login con enlace mágico o proveedor OAuth.
- Restaurar la sesión al iniciar la aplicación.
- Mostrar estado de sincronización.
- Permitir continuar sin cuenta usando `LocalStorageAdapter`.
