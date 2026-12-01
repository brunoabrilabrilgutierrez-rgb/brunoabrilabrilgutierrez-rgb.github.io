import { useState } from "react";
import {
  paypalAmountUrl,
  paypalFlexibleUrl,
  supportEmail,
  supportUrl,
} from "../config/support";

const fixedAmounts = [1, 3, 5, 10];

export function ApoyaPage() {
  const [customAmount, setCustomAmount] = useState("");
  const normalizedAmount = customAmount.trim().replace(",", ".");
  const parsedCustomAmount = Number(normalizedAmount);
  const validCustomAmount =
    /^\d+(?:\.\d{1,2})?$/.test(normalizedAmount) &&
    Number.isFinite(parsedCustomAmount) &&
    parsedCustomAmount >= 1 &&
    parsedCustomAmount <= 10000;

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
            {fixedAmounts.map((amount) => {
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
                    aria-hidden="true"
                    className="absolute right-2 top-2 z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-slate-950 text-sm font-black text-white shadow-md"
                  >
                    {amount}€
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
              <span className="block text-xs font-bold opacity-70">Elegir cantidad en PayPal</span>
            </span>
          </a>

          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <label
              className="block text-left text-sm font-bold"
              htmlFor="donacion-personalizada"
            >
              Cantidad personalizada
            </label>
            <div className="mt-2 flex gap-3">
              <input
                id="donacion-personalizada"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={customAmount}
                onChange={(event) => setCustomAmount(event.target.value)}
                aria-describedby={
                  customAmount && !validCustomAmount
                    ? "donacion-error"
                    : undefined
                }
                className="min-h-12 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-950"
                placeholder="Ej. 7,50"
              />
              {validCustomAmount ? (
                <a
                  href={paypalAmountUrl(parsedCustomAmount)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-12 items-center rounded-xl bg-rose-600 px-5 font-bold text-white hover:bg-rose-700"
                >
                  Apoyar
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="min-h-12 cursor-not-allowed rounded-xl bg-slate-300 px-5 font-bold text-slate-600"
                >
                  Apoyar
                </button>
              )}
            </div>
            {customAmount && !validCustomAmount && (
              <p
                id="donacion-error"
                className="mt-2 text-left text-xs text-amber-700 dark:text-amber-300"
              >
                Introduce un importe de 1 a 10.000 €, con un máximo de dos
                decimales.
              </p>
            )}
          </div>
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
