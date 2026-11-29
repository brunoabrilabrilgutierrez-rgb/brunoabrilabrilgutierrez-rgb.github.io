export interface StorageAdapter {
  read<T>(key: string): T | null;
  write<T>(key: string, value: T): void;
  remove(key: string): void;
  clear(): void;
  exportData(): string;
  importData<T>(payload: string): T;
}

export const STORAGE_SCHEMA_VERSION = 1;
export const STORAGE_SCHEMA_KEY = "chronotrack.schema";

export function migrateLocalStorage(): void {
  const schema = localStorage.getItem(STORAGE_SCHEMA_KEY);
  if (!schema) {
    localStorage.setItem(STORAGE_SCHEMA_KEY, String(STORAGE_SCHEMA_VERSION));
  }
}

export class LocalStorageAdapter implements StorageAdapter {
  constructor() {
    migrateLocalStorage();
  }

  read<T>(key: string): T | null {
    const value = localStorage.getItem(key);
    if (value === null) return null;
    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  }

  write<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  remove(key: string): void {
    localStorage.removeItem(key);
  }

  clear(): void {
    const keysToRemove: string[] = [];
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key?.startsWith("chronotrack.")) keysToRemove.push(key);
    }
    keysToRemove.forEach((key) => localStorage.removeItem(key));
  }

  exportData(): string {
    const data: Record<string, unknown> = {};
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key?.startsWith("chronotrack.")) {
        data[key] = this.read(key);
      }
    }
    return JSON.stringify({ format: "chronotrack", version: 1, data }, null, 2);
  }

  importData<T>(payload: string): T {
    const parsed = JSON.parse(payload) as {
      format?: string;
      version?: number;
      data?: Record<string, unknown>;
    };
    if (
      parsed.format !== "chronotrack" ||
      parsed.version !== 1 ||
      !parsed.data
    ) {
      throw new Error(
        "El archivo no pertenece a una copia de seguridad compatible.",
      );
    }
    for (const [key, value] of Object.entries(parsed.data)) {
      if (!key.startsWith("chronotrack.") || typeof key !== "string") continue;
      this.write(key, value);
    }
    return parsed.data as T;
  }
}

export const storage: StorageAdapter = new LocalStorageAdapter();
