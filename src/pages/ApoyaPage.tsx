import {
  paypalAmountUrl,
  paypalFlexibleUrl,
  supportEmail,
  supportUrl,
} from "../config/support";

const fixedAmounts = [
  { amount: 1, pokeball: "bg-rose-500", ring: "border-rose-300" },
  { amount: 3, pokeball: "bg-emerald-500", ring: "border-emerald-300" },
  { amount: 5, pokeball: "bg-violet-500", ring: "border-violet-300" },
  { amount: 10, pokeball: "bg-sky-400", ring: "border-sky-300" },
];

export function ApoyaPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-10 text-center sm:px-6">
      <h1 className="text-3xl font-black">Apoya al creador</h1>
      <p className="mt-4 text-slate-600 dark:text-slate-300">
        Si disfrutas ChronoTrack, puedes ayudar a mantener el proyecto. El apoyo
        es voluntario y el pago se completa de forma segura en PayPal.
      </p>
      {!supportUrl ? (
        <div className="mt-6 space-y-3">
          <p className="rounded-2xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">
            Los pagos por PayPal todavía no están configurados.
          </p>
        </div>
      ) : (
        <div className="mt-7">
          <h2 className="font-black">Elige cuánto quieres aportar</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {fixedAmounts.map(({ amount, pokeball, ring }) => {
              const paymentUrl = paypalAmountUrl(amount);
              const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(paymentUrl)}`;

              return (
                <a
                  key={amount}
                  href={paymentUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Apoyar con ${amount} euros mediante PayPal`}
                  className="relative overflow-hidden rounded-2xl border border-slate-300 bg-white p-3 font-black shadow-sm transition hover:-translate-y-1 hover:border-rose-500 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900"
                >
                  <img
                    src={qrUrl}
                    alt={`Código QR para pagar ${amount} euros con PayPal`}
                    loading="lazy"
                    className="mx-auto aspect-square w-full max-w-40 rounded-xl bg-white p-2"
                  />
                  <span
                    aria-label={`${amount} euros`}
                    className={`absolute right-2 top-2 z-10 h-12 w-12 overflow-hidden rounded-full border-2 ${ring} bg-white shadow-md`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 top-0 h-1/2 ${pokeball}`}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 top-1/2 h-1 border-y border-slate-950"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-slate-950 bg-white"
                    />
                    <span className="sr-only">{amount} euros</span>
                  </span>
                  <span className="mt-3 block text-lg">{amount} €</span>
                  <span className="mt-1 block text-xs font-bold text-slate-500">
                    Pagar con PayPal
                  </span>
                </a>
              );
            })}
          </div>

          <a
            href={paypalFlexibleUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-5 flex min-h-20 items-center justify-center gap-4 rounded-2xl border border-rose-300 bg-rose-50 px-5 font-black text-rose-700 transition hover:border-rose-500 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-300"
          >
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(paypalFlexibleUrl)}`}
              alt="Código QR para elegir libremente la cantidad en PayPal"
              loading="lazy"
              className="h-16 w-16 rounded-lg bg-white p-1"
            />
            <span>
              <span className="block text-lg">Lo que quieras</span>
              <span className="block text-xs font-bold opacity-70">
                Elegir cantidad en PayPal
              </span>
            </span>
          </a>
        </div>
      )}

      <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-black">Contacto directo</h2>
        <p className="mt-2 text-sm text-slate-500">
          Escríbeme sugerencias, errores o propuestas de colaboración.
        </p>
        <a
          href={`mailto:${supportEmail}?subject=${encodeURIComponent(
            "Contacto con Chrono Track",
          )}&body=${encodeURIComponent(
            "Hola, me gustaría hablar sobre Chrono Track.",
          )}`}
          className="mt-4 flex min-h-12 items-center justify-center rounded-2xl bg-slate-950 px-5 font-bold text-white dark:bg-rose-600"
        >
          Enviar correo
        </a>
      </div>
    </section>
  );
}
