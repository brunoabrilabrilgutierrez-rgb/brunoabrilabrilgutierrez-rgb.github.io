import { useParams } from "react-router-dom";

interface PlaceholderPageProps {
  title: string;
  description?: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  const params = useParams();
  const dynamicId = Object.values(params)[0];

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-600 dark:text-rose-400">
          Chorno Tracker
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950 dark:text-white">
          {title}
          {dynamicId ? ` · ${dynamicId}` : ""}
        </h1>
        {description && (
          <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">
            {description}
          </p>
        )}
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Esta sección se completará en las siguientes fases.
        </div>
      </div>
    </section>
  );
}
