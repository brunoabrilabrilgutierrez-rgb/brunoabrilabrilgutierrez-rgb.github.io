export const supportEmail = "brunoabrilabrilgutierrez@gmail.com";
export const paypalUrl = `https://www.paypal.com/cgi-bin/webscr?cmd=_donations&business=${encodeURIComponent(
  supportEmail,
)}&currency_code=EUR&item_name=${encodeURIComponent("Apoyo a ChronoTrack")}`;
export const supportUrl = paypalUrl;

const paypalUrls: Record<number, string> = {
  1: "https://www.paypal.com/ncp/payment/YCAQPDHEUR3RQ",
  3: "https://www.paypal.com/ncp/payment/GAH27XE3R6GQE",
  5: "https://www.paypal.com/ncp/payment/29V8FS479AN4C",
  10: "https://www.paypal.com/ncp/payment/PJEUXD54R42UG",
};

export const paypalFlexibleUrl = "https://www.paypal.com/ncp/payment/BEVU3FJPQW6LW";

export function paypalAmountUrl(amount: number) {
  if (paypalUrls[amount]) return paypalUrls[amount];

  const url = new URL(paypalUrl);
  url.searchParams.set("amount", String(amount));
  url.searchParams.set("currency_code", "EUR");
  return url.toString();
}

export const adsenseClient = "ca-pub-5357233277960843";
