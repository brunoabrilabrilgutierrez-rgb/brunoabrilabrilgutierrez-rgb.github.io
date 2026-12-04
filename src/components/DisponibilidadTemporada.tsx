import { useState, type ReactNode } from "react";
import {
  banderaPais,
  disponibilidadVacia,
  ESTADOS_DISPONIBILIDAD,
  guardarDisponibilidad,
  leerDisponibilidad,
  STORAGE_KEY_DISPONIBILIDAD,
  validarDisponibilidad,
  esEnlaceHttps,
  type DisponibilidadTemporada as DatosDisponibilidad,
  type EstadoDisponibilidad,
  type PlataformaDisponibilidad,
} from "../lib/disponibilidad";
import { disponibilidadInicialPorTemporada } from "../data/disponibilidad";

interface Props {
  temporadaId: string;
  nombreTemporada: string;
  numeroTemporada: number;
}

const badgeClass: Record<EstadoDisponibilidad, string> = {
  Disponible:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  Próximamente: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
  "En emisión": "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
  "No disponible en España":
    "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  "Sin información confirmada":
    "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
};

function emptyPlatform(): PlataformaDisponibilidad {
  return {
    id: crypto.randomUUID(),
    nombre: "",
    logoUrl: "",
    pais: "",
    codigoPais: "",
    idiomas: "",
    enlaceOficial: "",
    estado: "Sin información confirmada",
  };
}

export function DisponibilidadTemporada({
  temporadaId,
  nombreTemporada,
  numeroTemporada,
}: Props) {
  const [initial] = useState(() => {
    try {
      return {
        data: leerDisponibilidad(
          window.localStorage.getItem(STORAGE_KEY_DISPONIBILIDAD),
          temporadaId,
          disponibilidadInicialPorTemporada[temporadaId] ??
            disponibilidadVacia(),
        ),
        error: "",
      };
    } catch {
      return {
        data: disponibilidadVacia(),
        error: "No se pudieron leer los datos guardados de disponibilidad.",
      };
    }
  });
  const [data, setData] = useState(initial.data);
  const [draft, setDraft] = useState(data);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState(initial.error);

  const updateDraft = <K extends keyof DatosDisponibilidad>(
    key: K,
    value: DatosDisponibilidad[K],
  ) => setDraft((current) => ({ ...current, [key]: value }));

  const updatePlatform = (
    id: string,
    key: keyof PlataformaDisponibilidad,
    value: string,
  ) => {
    setDraft((current) => ({
      ...current,
      plataformas: current.plataformas.map((platform) =>
        platform.id === id ? { ...platform, [key]: value } : platform,
      ),
    }));
  };

  const save = () => {
    const validationError = validarDisponibilidad(draft);
    if (validationError) {
      setError(validationError);
      return;
    }
    try {
      const current = window.localStorage.getItem(STORAGE_KEY_DISPONIBILIDAD);
      window.localStorage.setItem(
        STORAGE_KEY_DISPONIBILIDAD,
        guardarDisponibilidad(current, temporadaId, draft),
      );
      setData(draft);
      setEditing(false);
      setError("");
    } catch {
      setError(
        "No se pudieron guardar los cambios en este navegador. Comprueba el almacenamiento disponible.",
      );
    }
  };

  const originalPlatforms = data.codigoPaisEstreno
    ? data.plataformas.filter(
        (platform) =>
          platform.codigoPais.toUpperCase() ===
          data.codigoPaisEstreno.toUpperCase(),
      )
    : [];
  const spanishPlatforms = data.plataformas.filter(
    (platform) => platform.codigoPais.toUpperCase() === "ES",
  );
  const otherPlatforms = data.plataformas.filter(
    (platform) =>
      platform.codigoPais.toUpperCase() !== "ES" &&
      (!data.codigoPaisEstreno ||
        platform.codigoPais.toUpperCase() !==
          data.codigoPaisEstreno.toUpperCase()),
  );
  const hasVerifiedOriginalData = esEnlaceHttps(data.fuenteOficial);
  const seasonName = data.nombreOficial || nombreTemporada;

  return (
    <section
      aria-labelledby="donde-verlo-titulo"
      className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-rose-600">
            Temporada {numeroTemporada}
          </p>
          <h2 id="donde-verlo-titulo" className="mt-1 text-2xl font-black">
            Dónde verlo
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Emisión original e información internacional verificada.
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={() => {
              setDraft(data);
              setEditing(true);
              setError("");
            }}
            className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-bold hover:border-rose-400 dark:border-slate-700"
          >
            Editar información
          </button>
        )}
      </div>

      {error && !editing && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-800 dark:bg-rose-950 dark:text-rose-200"
        >
          {error}
        </p>
      )}

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-black">Emisión original</h3>
            <span
              className="text-2xl"
              aria-label={
                hasVerifiedOriginalData
                  ? data.paisEstreno
                  : "País sin confirmar"
              }
            >
              {hasVerifiedOriginalData
                ? banderaPais(data.codigoPaisEstreno)
                : "🏳️"}
            </span>
          </div>
          <p className="mt-1 text-sm font-semibold text-slate-600 dark:text-slate-300">
            {hasVerifiedOriginalData
              ? `${data.paisEstreno || "País sin confirmar"}${data.canalEstreno ? ` · ${data.canalEstreno}` : ""}`
              : "País y canal sin confirmar"}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            {data.periodoArcoOriginal
              ? `Periodo del arco original: ${data.periodoArcoOriginal}`
              : "Periodo del arco original: Sin confirmar"}
            <br />
            Estreno exacto:{" "}
            {hasVerifiedOriginalData
              ? formatDate(data.fechaEstreno)
              : "Sin confirmar"}{" "}
            · Finalización exacta:{" "}
            {hasVerifiedOriginalData
              ? formatDate(data.fechaFinalizacion)
              : "Sin confirmar"}
          </p>
          {data.arcoOriginal && (
            <p className="mt-2 text-sm font-semibold">
              Arco original: {data.arcoOriginal}
            </p>
          )}
          {data.notaEmisionOriginal && (
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              {data.notaEmisionOriginal}
            </p>
          )}
          {data.fuentePeriodoOriginal &&
            esEnlaceHttps(data.fuentePeriodoOriginal) && (
              <a
                href={data.fuentePeriodoOriginal}
                target="_blank"
                rel="noreferrer"
                className="mt-2 block text-xs font-bold text-rose-700 underline dark:text-rose-300"
              >
                Consultar periodos en el archivo oficial
              </a>
            )}
          <StatusBadge
            status={
              hasVerifiedOriginalData
                ? data.estadoEmision
                : "Sin información confirmada"
            }
          />
          {esEnlaceHttps(data.fuenteOficial) && (
            <a
              href={data.fuenteOficial}
              target="_blank"
              rel="noreferrer"
              className="mt-3 block text-sm font-bold text-rose-700 underline dark:text-rose-300"
            >
              Fuente oficial japonesa
            </a>
          )}
          {originalPlatforms.length > 0 && hasVerifiedOriginalData && (
            <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
              <p className="mb-2 text-xs font-bold uppercase text-slate-500">
                Plataformas en el país de estreno
              </p>
              <PlatformList platforms={originalPlatforms} />
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-black">Disponible en España</h3>
            <span className="text-2xl" aria-label="España">
              {banderaPais("ES")}
            </span>
          </div>
          {spanishPlatforms.length ? (
            <PlatformList platforms={spanishPlatforms} />
          ) : (
            <p className="mt-3 text-sm text-slate-500">
              No hay plataformas confirmadas para España. Esto no significa que
              la temporada no esté disponible.
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
        <h3 className="font-black">Otros países</h3>
        {otherPlatforms.length ? (
          <div className="mt-3">
            <PlatformList platforms={otherPlatforms} />
          </div>
        ) : (
          <p className="mt-2 text-sm text-slate-500">
            Sin información confirmada de disponibilidad en otros países.
          </p>
        )}
      </div>

      {editing && (
        <div className="mt-5 border-t border-slate-200 pt-5 dark:border-slate-800">
          <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
            Los cambios se guardan solo en este navegador. Añade enlaces
            oficiales; no se publica ni sincroniza la información con otros
            usuarios.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Nombre oficial">
              <input
                value={draft.nombreOficial}
                onChange={(e) => updateDraft("nombreOficial", e.target.value)}
                placeholder={nombreTemporada}
                className={inputClass}
              />
            </Field>
            <Field label="País de estreno">
              <input
                value={draft.paisEstreno}
                onChange={(e) => updateDraft("paisEstreno", e.target.value)}
                placeholder="Nombre del país"
                className={inputClass}
              />
            </Field>
            <Field label="Código de país (ISO de 2 letras)">
              <input
                value={draft.codigoPaisEstreno}
                onChange={(e) =>
                  updateDraft("codigoPaisEstreno", e.target.value.toUpperCase())
                }
                placeholder="JP"
                maxLength={2}
                className={inputClass}
              />
            </Field>
            <Field label="Canal o plataforma original">
              <input
                value={draft.canalEstreno}
                onChange={(e) => updateDraft("canalEstreno", e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Fecha de estreno original">
              <input
                type="date"
                value={draft.fechaEstreno}
                onChange={(e) => updateDraft("fechaEstreno", e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Fecha de finalización (opcional)">
              <input
                type="date"
                value={draft.fechaFinalizacion}
                onChange={(e) =>
                  updateDraft("fechaFinalizacion", e.target.value)
                }
                className={inputClass}
              />
            </Field>
            <Field label="Estado de emisión">
              <select
                value={draft.estadoEmision}
                onChange={(e) =>
                  updateDraft(
                    "estadoEmision",
                    e.target.value as EstadoDisponibilidad,
                  )
                }
                className={inputClass}
              >
                {ESTADOS_DISPONIBILIDAD.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </Field>
            <Field label="Enlace a fuente oficial">
              <input
                type="url"
                value={draft.fuenteOficial}
                onChange={(e) => updateDraft("fuenteOficial", e.target.value)}
                placeholder="https://"
                className={inputClass}
              />
            </Field>
            <Field label="Arco de emisión japonesa (opcional)">
              <input
                value={draft.arcoOriginal ?? ""}
                onChange={(e) => updateDraft("arcoOriginal", e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Periodo del arco original (opcional)">
              <input
                value={draft.periodoArcoOriginal ?? ""}
                onChange={(e) =>
                  updateDraft("periodoArcoOriginal", e.target.value)
                }
                placeholder="Ej. 1997–1999"
                className={inputClass}
              />
            </Field>
            <Field label="Fuente del periodo original (opcional)">
              <input
                type="url"
                value={draft.fuentePeriodoOriginal ?? ""}
                onChange={(e) =>
                  updateDraft("fuentePeriodoOriginal", e.target.value)
                }
                placeholder="https://"
                className={inputClass}
              />
            </Field>
            <Field label="Aclaración sobre la emisión original (opcional)">
              <input
                value={draft.notaEmisionOriginal ?? ""}
                onChange={(e) =>
                  updateDraft("notaEmisionOriginal", e.target.value)
                }
                className={inputClass}
              />
            </Field>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-black">Plataformas y países</h3>
            <button
              type="button"
              onClick={() =>
                updateDraft("plataformas", [
                  ...draft.plataformas,
                  emptyPlatform(),
                ])
              }
              className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-bold dark:border-slate-700"
            >
              Añadir plataforma
            </button>
          </div>
          <div className="mt-3 grid gap-4">
            {draft.plataformas.map((platform) => (
              <div
                key={platform.id}
                className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Nombre de la plataforma">
                    <input
                      value={platform.nombre}
                      onChange={(e) =>
                        updatePlatform(platform.id, "nombre", e.target.value)
                      }
                      className={inputClass}
                    />
                  </Field>
                  <Field label="País">
                    <input
                      value={platform.pais}
                      onChange={(e) =>
                        updatePlatform(platform.id, "pais", e.target.value)
                      }
                      placeholder="España"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Código de país (ISO de 2 letras)">
                    <input
                      value={platform.codigoPais}
                      onChange={(e) =>
                        updatePlatform(
                          platform.id,
                          "codigoPais",
                          e.target.value.toUpperCase(),
                        )
                      }
                      placeholder="ES"
                      maxLength={2}
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Idiomas disponibles">
                    <input
                      value={platform.idiomas}
                      onChange={(e) =>
                        updatePlatform(platform.id, "idiomas", e.target.value)
                      }
                      placeholder="Español, inglés…"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="URL del logotipo (opcional)">
                    <input
                      type="url"
                      value={platform.logoUrl}
                      onChange={(e) =>
                        updatePlatform(platform.id, "logoUrl", e.target.value)
                      }
                      placeholder="https://"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Enlace oficial de disponibilidad">
                    <input
                      type="url"
                      value={platform.enlaceOficial}
                      onChange={(e) =>
                        updatePlatform(
                          platform.id,
                          "enlaceOficial",
                          e.target.value,
                        )
                      }
                      placeholder="https://"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Estado">
                    <select
                      value={platform.estado}
                      onChange={(e) =>
                        updatePlatform(platform.id, "estado", e.target.value)
                      }
                      className={inputClass}
                    >
                      {ESTADOS_DISPONIBILIDAD.map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Detalle o cobertura comprobada (opcional)">
                    <input
                      value={platform.detalle ?? ""}
                      onChange={(e) =>
                        updatePlatform(platform.id, "detalle", e.target.value)
                      }
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Fuente de verificación (opcional)">
                    <input
                      type="url"
                      value={platform.fuenteVerificacion ?? ""}
                      onChange={(e) =>
                        updatePlatform(
                          platform.id,
                          "fuenteVerificacion",
                          e.target.value,
                        )
                      }
                      placeholder="https://"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Fecha de verificación (opcional)">
                    <input
                      type="date"
                      value={platform.fechaVerificacion ?? ""}
                      onChange={(e) =>
                        updatePlatform(
                          platform.id,
                          "fechaVerificacion",
                          e.target.value,
                        )
                      }
                      className={inputClass}
                    />
                  </Field>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft(
                      "plataformas",
                      draft.plataformas.filter(
                        (item) => item.id !== platform.id,
                      ),
                    )
                  }
                  className="mt-3 min-h-10 text-sm font-bold text-rose-700 underline dark:text-rose-300"
                >
                  Quitar plataforma
                </button>
              </div>
            ))}
          </div>
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-800 dark:bg-rose-950 dark:text-rose-200"
            >
              {error}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={save}
              className="min-h-11 rounded-xl bg-rose-600 px-5 text-sm font-bold text-white hover:bg-rose-700"
            >
              Guardar cambios
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(data);
                setEditing(false);
                setError("");
              }}
              className="min-h-11 rounded-xl border border-slate-300 px-5 text-sm font-bold dark:border-slate-700"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(disponibilidadVacia());
                setError("");
              }}
              className="min-h-11 rounded-xl px-4 text-sm font-semibold text-slate-500 underline"
            >
              Borrar datos del formulario
            </button>
          </div>
        </div>
      )}
      <span className="sr-only">{seasonName}</span>
    </section>
  );
}

const inputClass =
  "min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <span className="mt-1 block">{children}</span>
    </label>
  );
}

function StatusBadge({ status }: { status: EstadoDisponibilidad }) {
  return (
    <span
      className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-black ${badgeClass[status]}`}
    >
      {status}
    </span>
  );
}

function PlatformList({
  platforms,
}: {
  platforms: PlataformaDisponibilidad[];
}) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {platforms.map((platform) => (
        <li
          key={platform.id}
          className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
        >
          {platform.logoUrl ? (
            <img
              src={platform.logoUrl}
              alt=""
              className="h-10 w-10 shrink-0 rounded-lg object-contain"
            />
          ) : (
            <span className="text-2xl" aria-hidden="true">
              {banderaPais(platform.codigoPais)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold">{platform.nombre}</p>
            <p className="truncate text-xs text-slate-500">
              {platform.pais} · {platform.idiomas || "Idiomas sin confirmar"}
            </p>
            {platform.detalle && (
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {platform.detalle}
              </p>
            )}
            <StatusBadge status={platform.estado} />
            {platform.fechaVerificacion && (
              <p className="mt-1 text-[11px] text-slate-500">
                Revisado: {formatDate(platform.fechaVerificacion)}
              </p>
            )}
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            {platform.enlaceOficial && (
              <a
                href={platform.enlaceOficial}
                target="_blank"
                rel="noreferrer"
                className="shrink-0 text-xs font-bold text-rose-700 underline dark:text-rose-300"
              >
                Abrir plataforma
              </a>
            )}
            {platform.fuenteVerificacion && (
              <a
                href={platform.fuenteVerificacion}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-slate-500 underline"
              >
                Verificar
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function formatDate(value: string): string {
  if (!value) return "Sin confirmar";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? "Sin confirmar"
    : new Intl.DateTimeFormat("es", { dateStyle: "long" }).format(date);
}
