"use client";

import { useEffect, useState } from "react";

interface CurrencyInfo {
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

// Prices in smallest unit per room type per currency
// Me Room is free for everyone
const PRICES: Record<string, Record<string, number>> = {
  USD: { me: 0, us: 2500, coach: 3500 },
  INR: { me: 0, us: 199900, coach: 99900 },
};

export function useCurrency() {
  const [currencyInfo, setCurrencyInfo] = useState<CurrencyInfo>(DEFAULT_CURRENCY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function detectCountry() {
      try {
        // Use timezone-based detection as primary method (no external API needed)
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (tz && tz.startsWith("Asia/")) {
          // Check for Indian timezones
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

  function formatPrice(roomType: string): string {
    const priceMap = PRICES[currencyInfo.currency] || PRICES.USD;
    const priceCents = priceMap[roomType] ?? 0;

    if (priceCents === 0) return "Free";

    const amount = priceCents / 100;
    if (currencyInfo.currency === "INR") {
      return `₹${amount.toLocaleString("en-IN")}`;
    }
    return `$${amount.toFixed(0)}`;
  }

  function getPriceCents(roomType: string): number {
    const priceMap = PRICES[currencyInfo.currency] || PRICES.USD;
    return priceMap[roomType] ?? 0;
  }

  return { currencyInfo, formatPrice, getPriceCents, loading };
}
