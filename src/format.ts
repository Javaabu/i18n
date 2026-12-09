import type { LocaleConventions } from "./types.js"

/** What a locale gets when nothing more specific is configured for it. */
export const DEFAULT_CONVENTIONS: LocaleConventions = { weekStartsOn: 0, hourCycle: 12, numberLocale: "en" }

/** Built-in conventions. Dhivehi writes Western digits, so its numbers are formatted as `en`. */
export const BUILT_IN_CONVENTIONS: Record<string, Partial<LocaleConventions>> = {
  en: { weekStartsOn: 0, hourCycle: 12, numberLocale: "en" },
  dv: { weekStartsOn: 0, hourCycle: 12, numberLocale: "en" },
}

/** The translation line for MVR amounts. A JSON-style key, so an app can override it in `lang/dv.json`. */
export const CURRENCY_LINE = "MVR :amount"

/** Built-in wording for `CURRENCY_LINE`, used when no loaded line has it. */
export const BUILT_IN_CURRENCY_LINES: Record<string, string> = {
  en: "MVR :amount",
  dv: "ރ. :amount",
}

/** First Strong Isolate and Pop Directional Isolate: keep an amount in order next to Thaana text. */
export const isolate = (text: string): string => `⁨${text}⁩`

const numberFormats = new Map<string, Intl.NumberFormat>()

/** `Intl.NumberFormat` is slow to create, so formatters are kept per locale and options. */
export function numberFormat(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${locale}|${JSON.stringify(options)}`
  let formatter = numberFormats.get(key)

  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, options)
    numberFormats.set(key, formatter)
  }

  return formatter
}
