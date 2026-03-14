"use client";

import { useEffect, useState } from "react";

export interface CurrencyInfo {
  currency: string;
  symbol: string;
  locale: string;
}

const CURRENCY_MAP: Record<string, CurrencyInfo> = {
  IN: { currency: "INR", symbol: "₹", locale: "en-IN" },
};

const DEFAULT_CURRENCY: CurrencyInfo = {
  currency: "USD",
  symbol: "$",
  locale: "en-US",
};

export function useCurrency() {
  const [currencyInfo, setCurrencyInfo] = useState<CurrencyInfo>(DEFAULT_CURRENCY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    function detectCountry() {
      try {
        // Use timezone-based detection as primary method
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (tz && tz.startsWith("Asia/")) {
          const indianTimezones = ["Asia/Kolkata", "Asia/Calcutta", "Asia/Chennai", "Asia/Mumbai"];
          if (indianTimezones.includes(tz)) {
            setCurrencyInfo(CURRENCY_MAP.IN);
            setLoading(false);
            return;
          }
        }

        // Fallback: try to detect via browser language
        const lang = navigator.language || "";
        if (lang.startsWith("hi") || lang === "en-IN") {
          setCurrencyInfo(CURRENCY_MAP.IN);
          setLoading(false);
          return;
        }

        // Default to USD
        setCurrencyInfo(DEFAULT_CURRENCY);
      } catch {
        setCurrencyInfo(DEFAULT_CURRENCY);
      } finally {
        setLoading(false);
      }
    }

    detectCountry();
  }, []);

  return { currencyInfo, loading };
}
