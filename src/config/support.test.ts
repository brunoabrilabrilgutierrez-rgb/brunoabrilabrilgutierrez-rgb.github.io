import { describe, expect, it } from "vitest";
import { paypalAmountUrl, supportEmail } from "./support";

describe("paypalAmountUrl", () => {
  it("creates a PayPal donation link with the chosen euro amount", () => {
    const url = new URL(paypalAmountUrl(3));

    expect(url.searchParams.get("cmd")).toBe("_donations");
    expect(url.searchParams.get("business")).toBe(supportEmail);
    expect(url.searchParams.get("amount")).toBe("3");
    expect(url.searchParams.get("currency_code")).toBe("EUR");
  });

  it("preserves a custom amount with cents", () => {
    const url = new URL(paypalAmountUrl(7.5));

    expect(url.searchParams.get("amount")).toBe("7.5");
    expect(url.searchParams.get("currency_code")).toBe("EUR");
  });
});
