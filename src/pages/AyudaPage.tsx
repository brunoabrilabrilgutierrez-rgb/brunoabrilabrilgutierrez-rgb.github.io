export function AyudaPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">Ayuda</h1>
      <div className="mt-6 space-y-4">
        {[
          [
            "¿Cómo marco un episodio?",
            "Abre una temporada y toca el círculo situado a la izquierda del episodio.",
          ],
          [
            "¿Cómo marco varios a la vez?",
            "Usa «Marcar todo hasta aquí» en un episodio o marca la temporada completa.",
          ],
          [
            "¿Dónde se guardan mis datos?",
            "Solo en este dispositivo mediante el almacenamiento local del navegador.",
          ],
          [
            "¿Cómo paso mis datos a otro dispositivo?",
            "En Ajustes o Progreso usa Exportar datos y abre el archivo JSON en el otro dispositivo mediante Importar datos.",
          ],
          [
            "¿Cómo instalo la app?",
            "Si el navegador ofrece instalación, pulsa «Instalar app» en el menú de escritorio o en el menú de instalación del navegador.",
          ],
          [
            "¿Qué significa «dato pendiente de revisar»?",
            "Significa que esa información todavía no ha sido comprobada y no debe considerarse un dato oficial confirmado.",
          ],
        ].map(([title, text]) => (
          <article
            key={title}
            className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="font-black">{title}</h2>
            <p className="mt-2 text-sm text-slate-500">{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
