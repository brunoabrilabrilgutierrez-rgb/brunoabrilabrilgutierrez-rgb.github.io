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
            propio ni se usan analytics ni cookies de seguimiento.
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
            de PokéAPI. Los datos comprobados se pueden revisar antes de usar.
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
