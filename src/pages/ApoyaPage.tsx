import { useState } from "react";
import { paypalUrl, supportEmail, supportUrl } from "../config/support";

const fixedAmounts = [1, 3, 5, 10, 20];

function paypalAmountUrl(amount: number) {
  if (!paypalUrl) return "";
  if (paypalUrl.includes("paypal.me")) {
    return `${paypalUrl.replace(/\/$/, "")}/${amount}EUR`;
  }
  const separator = paypalUrl.includes("?") ? "&" : "?";
  return `${paypalUrl}${separator}amount=${amount}&currency_code=EUR`;
}

export function ApoyaPage() {
  const [customAmount, setCustomAmount] = useState("2");
  const parsedCustomAmount = Number(customAmount);
  const validCustomAmount =
    Number.isFinite(parsedCustomAmount) &&
    parsedCustomAmount >= 1 &&
    parsedCustomAmount <= 10000;

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 text-center sm:px-6">
      <h1 className="text-3xl font-black">Apoya Chorno Tracker</h1>
      <p className="mt-4 text-slate-600 dark:text-slate-300">
        Chorno Tracker seguirá siendo gratuito y local. Si se configura un
        enlace de apoyo, podrás usarlo aquí.
      </p>
      {!supportUrl ? (
        <div className="mt-6 space-y-3">
          <p className="rounded-2xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">
            Las donaciones por PayPal todavía no están configuradas.
          </p>
        </div>
      ) : (
        <div className="mt-7">
          <h2 className="font-black">Elige una cantidad</h2>
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
            {fixedAmounts.map((amount) => (
              <a
                key={amount}
                href={paypalAmountUrl(amount)}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-14 items-center justify-center rounded-2xl border border-slate-300 font-black hover:border-rose-500 hover:text-rose-600 dark:border-slate-700"
              >
                {amount} €
              </a>
            ))}
          </div>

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
                type="number"
                min={1}
                max={10000}
                step="0.01"
                value={customAmount}
                onChange={(event) => setCustomAmount(event.target.value)}
                className="min-h-12 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-950"
              />
              {validCustomAmount ? (
                <a
                  href={paypalAmountUrl(parsedCustomAmount)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-12 items-center rounded-xl bg-rose-600 px-5 font-bold text-white"
                >
                  Donar
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="min-h-12 rounded-xl bg-slate-300 px-5 font-bold text-slate-600"
                >
                  Donar
                </button>
              )}
            </div>
            {!validCustomAmount && (
              <p className="mt-2 text-left text-xs text-amber-700">
                Introduce una cantidad entre 1 y 10.000 euros.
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
            "Contacto con Chorno Tracker",
          )}&body=${encodeURIComponent(
            "Hola, me gustaría hablar sobre Chorno Tracker.",
          )}`}
          className="mt-4 flex min-h-12 items-center justify-center rounded-2xl bg-slate-950 px-5 font-bold text-white dark:bg-rose-600"
        >
          Enviar correo
        </a>
      </div>
    </section>
  );
}
