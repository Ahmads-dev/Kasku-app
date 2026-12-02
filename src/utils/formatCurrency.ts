export interface CurrencyOption {
  code: string;
  name: string;
  symbol: string;
  locale: string;
  /** Number of fraction digits to display */
  fractionDigits: number;
}

export const CURRENCIES: CurrencyOption[] = [
  { code: 'IDR', name: 'Rupiah Indonesia', symbol: 'Rp', locale: 'id-ID', fractionDigits: 0 },
  { code: 'USD', name: 'Dolar AS', symbol: '$', locale: 'en-US', fractionDigits: 2 },
  { code: 'EUR', name: 'Euro', symbol: '€', locale: 'en-US', fractionDigits: 2 },
  { code: 'GBP', name: 'Pound Inggris', symbol: '£', locale: 'en-US', fractionDigits: 2 },
  { code: 'EGP', name: 'Egypt Pounds', symbol: 'E£', locale: 'en-US', fractionDigits: 2 },
  { code: 'SGD', name: 'Dolar Singapura', symbol: 'S$', locale: 'en-US', fractionDigits: 2 },
  { code: 'MYR', name: 'Ringgit Malaysia', symbol: 'RM', locale: 'en-US', fractionDigits: 2 },
  { code: 'AUD', name: 'Dolar Australia', symbol: 'A$', locale: 'en-US', fractionDigits: 2 },
  { code: 'JPY', name: 'Yen Jepang', symbol: '¥', locale: 'en-US', fractionDigits: 0 },
  { code: 'KRW', name: 'Won Korea', symbol: '₩', locale: 'en-US', fractionDigits: 0 },
  { code: 'HUF', name: 'Forint Hungaria', symbol: 'Ft', locale: 'en-US', fractionDigits: 0 },
];

export const DEFAULT_CURRENCY_CODE = 'IDR';
export const CURRENCY_STORAGE_KEY = 'kasku_currency';

/** Returns the CurrencyOption for `currencyCode` (defaults to IDR). */
export function getCurrencyOption(currencyCode?: string): CurrencyOption {
  const code = currencyCode ?? DEFAULT_CURRENCY_CODE;
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

/** Returns the currency symbol string for the given code (e.g. 'Rp', '$', 'E£'). */
export function getCurrencySymbol(currencyCode?: string): string {
  return getCurrencyOption(currencyCode).symbol;
}

/**
 * Formats `amount` using Intl.NumberFormat with Latin digits (`id-ID` for IDR,
 * `en-US` for all other currencies) and explicit currency symbols (notably `E£`
 * for EGP without Arabic numerals or script).
 */
export function formatCurrency(amount: number, currencyCode?: string): string {
  const currency = getCurrencyOption(currencyCode);
  const parts = new Intl.NumberFormat(currency.locale, {
    style: 'currency',
    currency: currency.code,
    minimumFractionDigits: currency.fractionDigits,
    maximumFractionDigits: currency.fractionDigits,
  }).formatToParts(amount);

  return parts
    .map((part) => (part.type === 'currency' ? currency.symbol : part.value))
    .join('');
}
