import { useEffect, useState } from "react";
import { getLocale, setLocale, type Locale } from "../lib/i18n";

export function useLocale() {
  const [locale, updateLocale] = useState<Locale>(getLocale);

  useEffect(() => {
    setLocale(locale);
  }, [locale]);

  return { locale, setLocale: updateLocale };
}
