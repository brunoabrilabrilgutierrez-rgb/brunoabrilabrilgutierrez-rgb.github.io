export function LegalPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">Legal y privacidad</h1>
      <div className="mt-6 space-y-5 text-sm leading-7 text-slate-600 dark:text-slate-300">
        <section>
          <h2 className="font-black text-slate-950 dark:text-white">
            Proyecto de fans
          </h2>
          <p className="mt-2">
            Chrono Track es un proyecto independiente de fans. No está afiliado,
            respaldado ni patrocinado por Nintendo, The Pokémon Company ni Game
            Freak.
          </p>
        </section>
        <section>
          <h2 className="font-black text-slate-950 dark:text-white">
            Datos guardados
          </h2>
          <p className="mt-2">
            El progreso, favoritos, perfil y ajustes se guardan únicamente en
            este dispositivo mediante localStorage. No se envían a un servidor
            propio ni se usan analytics ni cookies de seguimiento. El inventario
            de Pokémon TCG y los catálogos importados también se guardan
            localmente; no se sincronizan entre dispositivos y pueden perderse
            si se borra el almacenamiento del navegador. Se pueden incluir en la
            copia de seguridad de Ajustes.
          </p>
        </section>
        <section>
          <h2 className="font-black text-slate-950 dark:text-white">
            Cómo borrar los datos
          </h2>
          <p className="mt-2">
            Ve a Ajustes y pulsa «Borrar todos mis datos». La aplicación pedirá
            una segunda confirmación antes de eliminar la información local.
          </p>
        </section>
        <section>
          <h2 className="font-black text-slate-950 dark:text-white">Fuentes</h2>
          <p className="mt-2">
            Los datos y sprites de Pokémon disponibles desde la Pokédex proceden
            de PokéAPI. El catálogo de cartas y las imágenes se solicitan a
            TCGdex y sus servidores de imágenes. TCGdex es una fuente externa no
            afiliada a Chrono Track; las marcas e imágenes de Pokémon pertenecen
            a sus titulares. Chrono Track no es un producto oficial de Pokémon.
            Los catálogos importados pueden declarar variantes y cobertura, pero
            la aplicación no verifica independientemente que una lista de Master
            Set sea completa.
          </p>
          <p className="mt-2">
            Los títulos de episodios se contrastaron con el{" "}
            <a
              href="https://es.wikipedia.org/wiki/Anexo:Episodios_de_Pok%C3%A9mon"
              target="_blank"
              rel="noreferrer"
              className="text-rose-600 underline dark:text-rose-400"
            >
              anexo de episodios de Wikipedia en español
            </a>{" "}
            y las listas en inglés de las temporadas{" "}
            <a
              href="https://en.wikipedia.org/wiki/List_of_Pok%C3%A9mon_episodes_(seasons_1%E2%80%939)"
              target="_blank"
              rel="noreferrer"
              className="text-rose-600 underline dark:text-rose-400"
            >
              1–9
            </a>
            ,{" "}
            <a
              href="https://en.wikipedia.org/wiki/List_of_Pok%C3%A9mon_episodes_(seasons_10%E2%80%9319)"
              target="_blank"
              rel="noreferrer"
              className="text-rose-600 underline dark:text-rose-400"
            >
              10–19
            </a>{" "}
            y{" "}
            <a
              href="https://en.wikipedia.org/wiki/List_of_Pok%C3%A9mon_episodes_(seasons_20%E2%80%93present)"
              target="_blank"
              rel="noreferrer"
              className="text-rose-600 underline dark:text-rose-400"
            >
              20 en adelante
            </a>
            . Cuando no hay una versión española verificable, se muestra otro
            título disponible y se indica que falta confirmar la localización.
          </p>
        </section>
        <section>
          <h2 className="font-black text-slate-950 dark:text-white">
            Anuncios publicitarios
          </h2>
          <p className="mt-2">
            Chrono Track puede cargar Google AdSense solo después de aceptar la
            publicidad opcional. Google puede usar cookies o identificadores
            para medir anuncios y mostrar contenido relevante. Si rechazas, no
            se cargará el script publicitario. Puedes cambiar la decisión desde
            Ajustes.
          </p>
        </section>
      </div>
    </section>
  );
}
