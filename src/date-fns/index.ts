import { format, isValid, parseISO, type Locale } from "date-fns"
import { translator as defaultTranslator } from "../default-translator.js"
import { localeChain, normalizeLocale } from "../locale.js"
import type { Translator } from "../translator.js"
import { dv } from "./dv.js"

export { dv }

/** A date as a `Date`, a timestamp, or an ISO string (`"2026-03-12"`, `"2026-03-12T09:30:00Z"`). */
export type DateInput = Date | number | string

const locales = new Map<string, Locale>([["dv", dv]])

/**
 * Makes a date-fns locale the one `formatDate()` uses for a locale, e.g. `registerDateFnsLocale("fr", fr)` with `fr`
 * from `date-fns/locale`. Dhivehi is built in.
 */
export function registerDateFnsLocale(locale: string, dateFnsLocale: Locale): void {
  locales.set(normalizeLocale(locale), dateFnsLocale)
}

/**
 * The date-fns locale for the current locale (of the translator given, the shared one by default) or the one given:
 * `dv` for Dhivehi, a registered one, or `undefined` for date-fns's own English.
 */
export function getDateFnsLocale(
  locale?: string | null,
  translator: Translator = defaultTranslator,
): Locale | undefined {
  const target = locale ? normalizeLocale(locale) : translator.getLocale()

  for (const candidate of localeChain(target)) {
    const found = locales.get(candidate)

    if (found) return found
  }

  return undefined
}

function toDate(value: DateInput): Date {
  return typeof value === "string" ? parseISO(value) : new Date(value)
}

/**
 * Formats a date with date-fns in the current locale, or the one given: Dhivehi gets Dhivehi month and weekday names.
 * `pattern` is a date-fns pattern, `PP` by default (`Mar 12, 2026`, `12 މާޗު 2026`). Missing or invalid dates give `""`.
 */
export function formatDate(
  date: DateInput | null | undefined,
  pattern = "PP",
  locale?: string | null,
  translator: Translator = defaultTranslator,
): string {
  if (date === null || date === undefined || date === "") return ""

  const value = toDate(date)

  if (!isValid(value)) return ""

  const target = locale ? normalizeLocale(locale) : translator.getLocale()

  return format(value, pattern, {
    locale: getDateFnsLocale(target, translator),
    weekStartsOn: translator.getConventions(target).weekStartsOn,
  })
}
