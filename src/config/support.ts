export const supportEmail = "brunoabrilabrilgutierrez@gmail.com";
export const paypalUrl = `https://www.paypal.com/cgi-bin/webscr?cmd=_donations&business=${encodeURIComponent(
  supportEmail,
)}&currency_code=EUR&item_name=${encodeURIComponent("Apoyo a ChronoTrack")}`;
export const supportUrl = paypalUrl;

const paypalFiveEuroUrl = "https://www.paypal.com/ncp/payment/29V8FS479AN4C";

export function paypalAmountUrl(amount: number) {
  if (amount === 5) return paypalFiveEuroUrl;

  const url = new URL(paypalUrl);
  url.searchParams.set("amount", String(amount));
  url.searchParams.set("currency_code", "EUR");
  return url.toString();
}

export const adsenseClient = "ca-pub-5357233277960843";
