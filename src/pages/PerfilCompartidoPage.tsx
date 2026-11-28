import { decodeSharedProfile } from "../lib/profileShare";

const bannerClasses: Record<string, string> = {
  aurora: "from-rose-500 via-violet-500 to-cyan-400",
  arena: "from-amber-500 via-orange-500 to-rose-600",
  pokeball: "from-slate-950 via-slate-700 to-rose-600",
  noche: "from-indigo-950 via-slate-900 to-violet-700",
};

export function PerfilCompartidoPage() {
  const hash = window.location.hash;
  const marker = "#datos=";
  const encoded = hash.includes(marker)
    ? hash.slice(hash.indexOf(marker) + marker.length)
    : "";
  const profile = decodeSharedProfile(decodeURIComponent(encoded));

  if (!profile) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-10">
        <div
          role="alert"
          className="rounded-2xl border border-rose-300 bg-rose-50 p-5 text-rose-800"
        >
          Este enlace no contiene un perfil válido o seguro.
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className={`h-32 bg-gradient-to-r ${bannerClasses[profile.b]}`} />
        <div className="-mt-12 px-6 pb-6">
          <div
            className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white text-4xl font-black text-white shadow"
            style={{ background: profile.ac }}
          >
            {profile.a}
          </div>
          <h1 className="mt-3 text-3xl font-black">{profile.n}</h1>
          {profile.d && (
            <p className="mt-3 text-sm text-slate-500">{profile.d}</p>
          )}
          {profile.stats && (
            <dl className="mt-5 grid grid-cols-2 gap-3">
              {Object.entries(profile.stats).map(([key, value]) => (
                <div
                  key={key}
                  className="rounded-2xl bg-slate-100 p-4 dark:bg-slate-950"
                >
                  <dt className="text-xs text-slate-500">{key}</dt>
                  <dd className="mt-1 font-black">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}
