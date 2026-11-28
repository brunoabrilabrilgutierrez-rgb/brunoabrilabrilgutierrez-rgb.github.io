import { useEffect, useState } from "react";
import { adsenseClient } from "../config/support";
import { storage } from "../lib/storage";

export type AdConsent = "accepted" | "rejected" | null;

export function useAdConsent() {
  const [consent, setConsent] = useState<AdConsent>(() =>
    storage.read<AdConsent>("chronotrack.ad-consent"),
  );

  useEffect(() => {
    if (consent !== "accepted") return;

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src*="pagead2.googlesyndication.com"][src*="${adsenseClient}"]`,
    );
    if (existing) return;

    const script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`;
    document.head.appendChild(script);
  }, [consent]);

  const updateConsent = (nextConsent: Exclude<AdConsent, null>) => {
    storage.write("chronotrack.ad-consent", nextConsent);
    setConsent(nextConsent);
  };

  return { consent, updateConsent };
}
