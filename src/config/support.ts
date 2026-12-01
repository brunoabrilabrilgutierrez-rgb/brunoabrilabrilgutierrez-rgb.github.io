export const supportEmail = "brunoabrilabrilgutierrez@gmail.com";
export const paypalUrl = `https://www.paypal.com/cgi-bin/webscr?cmd=_donations&business=${encodeURIComponent(
  supportEmail,
)}&currency_code=EUR&item_name=${encodeURIComponent("Apoyo a ChronoTrack")}`;
export const supportUrl = paypalUrl;

const paypalOneEuroUrl = "https://www.paypal.com/ncp/payment/YCAQPDHEUR3RQ";
const paypalThreeEuroUrl = "https://www.paypal.com/ncp/payment/GAH27XE3R6GQE";
const paypalFourEuroUrl = "https://www.paypal.com/ncp/payment/DHBY3YJP9JXJ2";
const paypalFiveEuroUrl = "https://www.paypal.com/ncp/payment/29V8FS479AN4C";
const paypalTenEuroUrl = "https://www.paypal.com/ncp/payment/PJEUXD54R42UG";

export function paypalAmountUrl(amount: number) {
  if (amount === 1) return paypalOneEuroUrl;
  if (amount === 3) return paypalThreeEuroUrl;
  if (amount === 4) return paypalFourEuroUrl;
  if (amount === 5) return paypalFiveEuroUrl;
  if (amount === 10) return paypalTenEuroUrl;

  const url = new URL(paypalUrl);
  url.searchParams.set("amount", String(amount));
  url.searchParams.set("currency_code", "EUR");
  return url.toString();
}

export const adsenseClient = "ca-pub-5357233277960843";
