export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

const FIAT_CURRENCIES = new Set(["USD", "EUR", "GBP", "CAD", "AUD"]);

export function formatMoney(amount: number, currency = "USD"): string {
  const code = currency.toUpperCase();
  if (FIAT_CURRENCIES.has(code)) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: code }).format(amount);
  }
  return `${new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)} ${code}`;
}
