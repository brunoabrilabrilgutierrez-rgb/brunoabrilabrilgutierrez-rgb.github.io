export type EstadoDisponibilidad =
  | "Disponible"
  | "Próximamente"
  | "En emisión"
  | "No disponible en España"
  | "Sin información confirmada";

export interface PlataformaDisponibilidad {
  id: string;
  nombre: string;
  logoUrl: string;
  pais: string;
  codigoPais: string;
  idiomas: string;
  enlaceOficial: string;
  estado: EstadoDisponibilidad;
  detalle?: string;
  fuenteVerificacion?: string;
  fechaVerificacion?: string;
}

export interface DisponibilidadTemporada {
  nombreOficial: string;
  fechaEstreno: string;
  paisEstreno: string;
  codigoPaisEstreno: string;
  canalEstreno: string;
  fechaFinalizacion: string;
  estadoEmision: EstadoDisponibilidad;
  fuenteOficial: string;
  arcoOriginal?: string;
  periodoArcoOriginal?: string;
  fuentePeriodoOriginal?: string;
  notaEmisionOriginal?: string;
  plataformas: PlataformaDisponibilidad[];
}

export const ESTADOS_DISPONIBILIDAD: EstadoDisponibilidad[] = [
  "Disponible",
  "Próximamente",
  "En emisión",
  "No disponible en España",
  "Sin información confirmada",
];

export const STORAGE_KEY_DISPONIBILIDAD = "chronotrack-disponibilidad-v1";

export function disponibilidadVacia(): DisponibilidadTemporada {
  return {
    nombreOficial: "",
    fechaEstreno: "",
    paisEstreno: "",
    codigoPaisEstreno: "",
    canalEstreno: "",
    fechaFinalizacion: "",
    estadoEmision: "Sin información confirmada",
    fuenteOficial: "",
    plataformas: [],
  };
}

export function leerDisponibilidad(
  storageValue: string | null,
  temporadaId: string,
  initialValue = disponibilidadVacia(),
): DisponibilidadTemporada {
  if (!storageValue) return initialValue;
  const parsed: unknown = JSON.parse(storageValue);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Los datos guardados de disponibilidad no son válidos.");
  }
  const entry = (parsed as Record<string, unknown>)[temporadaId];
  if (entry === undefined) return initialValue;
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
    throw new Error(
      "La disponibilidad guardada para esta temporada no es válida.",
    );
  }
  const value = entry as Partial<DisponibilidadTemporada>;
  if (
    typeof value.nombreOficial !== "string" ||
    typeof value.fechaEstreno !== "string" ||
    typeof value.paisEstreno !== "string" ||
    typeof value.codigoPaisEstreno !== "string" ||
    typeof value.canalEstreno !== "string" ||
    typeof value.fechaFinalizacion !== "string" ||
    typeof value.fuenteOficial !== "string" ||
    (value.arcoOriginal !== undefined &&
      typeof value.arcoOriginal !== "string") ||
    (value.periodoArcoOriginal !== undefined &&
      typeof value.periodoArcoOriginal !== "string") ||
    (value.fuentePeriodoOriginal !== undefined &&
      typeof value.fuentePeriodoOriginal !== "string") ||
    (value.notaEmisionOriginal !== undefined &&
      typeof value.notaEmisionOriginal !== "string") ||
    !ESTADOS_DISPONIBILIDAD.includes(
      value.estadoEmision as EstadoDisponibilidad,
    ) ||
    !Array.isArray(value.plataformas) ||
    !value.plataformas.every(esPlataformaValida)
  ) {
    throw new Error(
      "La disponibilidad guardada para esta temporada no es válida.",
    );
  }
  return value as DisponibilidadTemporada;
}

export function guardarDisponibilidad(
  storageValue: string | null,
  temporadaId: string,
  disponibilidad: DisponibilidadTemporada,
): string {
  const parsed: unknown = storageValue ? JSON.parse(storageValue) : {};
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Los datos guardados de disponibilidad no son válidos.");
  }
  return JSON.stringify({
    ...parsed,
    [temporadaId]: disponibilidad,
  });
}

export function validarDisponibilidad(
  disponibilidad: DisponibilidadTemporada,
): string | null {
  for (const plataforma of disponibilidad.plataformas) {
    if (plataforma.estado !== "Sin información confirmada") {
      if (
        !plataforma.enlaceOficial ||
        !esEnlaceHttps(plataforma.enlaceOficial)
      ) {
        return `Añade un enlace oficial HTTPS para confirmar ${plataforma.nombre || "la plataforma"}.`;
      }
      if (!plataforma.nombre || !plataforma.pais || !plataforma.codigoPais) {
        return "Completa el nombre y el país de cada plataforma con estado confirmado.";
      }
    }
  }
  if (
    disponibilidad.estadoEmision !== "Sin información confirmada" &&
    !esEnlaceHttps(disponibilidad.fuenteOficial)
  ) {
    return "Añade una fuente oficial HTTPS para confirmar el estado de emisión.";
  }
  if (
    (disponibilidad.fechaEstreno ||
      disponibilidad.paisEstreno ||
      disponibilidad.canalEstreno ||
      disponibilidad.fechaFinalizacion) &&
    !esEnlaceHttps(disponibilidad.fuenteOficial)
  ) {
    return "Añade una fuente oficial HTTPS para guardar los datos de emisión original.";
  }
  return null;
}

export function esEnlaceHttps(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function banderaPais(codigo: string): string {
  const normalized = codigo.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalized)) return "🏳️";
  return String.fromCodePoint(
    ...[...normalized].map((letter) => letter.charCodeAt(0) + 127397),
  );
}

function esPlataformaValida(value: unknown): value is PlataformaDisponibilidad {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const plataforma = value as Partial<PlataformaDisponibilidad>;
  return (
    typeof plataforma.id === "string" &&
    typeof plataforma.nombre === "string" &&
    typeof plataforma.logoUrl === "string" &&
    typeof plataforma.pais === "string" &&
    typeof plataforma.codigoPais === "string" &&
    typeof plataforma.idiomas === "string" &&
    typeof plataforma.enlaceOficial === "string" &&
    (plataforma.detalle === undefined ||
      typeof plataforma.detalle === "string") &&
    (plataforma.fuenteVerificacion === undefined ||
      typeof plataforma.fuenteVerificacion === "string") &&
    (plataforma.fechaVerificacion === undefined ||
      typeof plataforma.fechaVerificacion === "string") &&
    ESTADOS_DISPONIBILIDAD.includes(plataforma.estado as EstadoDisponibilidad)
  );
}
