import { supportUrl } from "../config/support";

export function ApoyaPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-10 text-center sm:px-6">
      <h1 className="text-3xl font-black">Apoya Chorno Tracker</h1>
      <p className="mt-4 text-slate-600 dark:text-slate-300">
        Chorno Tracker seguirá siendo gratuito y local. Si se configura un
        enlace de apoyo, podrás usarlo aquí.
      </p>
      {supportUrl ? (
        <a
          href={supportUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-rose-600 px-5 font-bold text-white"
        >
          Abrir página de apoyo
        </a>
      ) : (
        <p className="mt-6 rounded-2xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">
          El enlace de apoyo todavía no está configurado.
        </p>
      )}
    </section>
  );
}
