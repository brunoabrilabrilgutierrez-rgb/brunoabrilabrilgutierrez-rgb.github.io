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
            Chorno Tracker es un proyecto independiente de fans. No está
            afiliado, respaldado ni patrocinado por Nintendo, The Pokémon
            Company ni Game Freak.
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
            afiliada a ChronoTrack; las marcas e imágenes de Pokémon pertenecen
            a sus titulares. ChronoTrack no es un producto oficial de Pokémon.
            Los catálogos importados pueden declarar variantes y cobertura, pero
            la aplicación no verifica independientemente que una lista de Master
            Set sea completa.
          </p>
        </section>
        <section>
          <h2 className="font-black text-slate-950 dark:text-white">
            Anuncios publicitarios
          </h2>
          <p className="mt-2">
            Chorno Tracker puede cargar Google AdSense solo después de aceptar
            la publicidad opcional. Google puede usar cookies o identificadores
            para medir anuncios y mostrar contenido relevante. Si rechazas, no
            se cargará el script publicitario. Puedes cambiar la decisión desde
            Ajustes.
          </p>
        </section>
      </div>
    </section>
  );
}
