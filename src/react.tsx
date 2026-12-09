import { useCallback, useMemo, type ReactNode } from "react"
import { I18nContext, useTranslatorVersion } from "./react-context.js"
import type { Translator } from "./translator.js"
import type { FormatCurrencyOptions, LocaleConventions } from "./types.js"

export interface I18nProviderProps {
  /** Use your own instance, e.g. one per request when rendering on the server. */
  translator: Translator
  children?: ReactNode
}

export function I18nProvider({ translator, children }: I18nProviderProps) {
  return <I18nContext.Provider value={translator}>{children}</I18nContext.Provider>
}

export interface UseTranslation {
  __: Translator["__"]
  trans: Translator["trans"]
  trans_choice: Translator["trans_choice"]
  transChoice: Translator["trans_choice"]
  has: Translator["has"]
  locale: string
  direction: "rtl" | "ltr"
  setLocale: Translator["setLocale"]
  translator: Translator
}

/**
 * The translation helpers, re-rendering the component when the locale or the lines change. The functions get a new
 * identity on a change, so `useMemo` and `memo()` that depend on them update too.
 */
export function useTranslation(): UseTranslation {
  const { translator, version } = useTranslatorVersion()

  return useMemo(() => {
    const __ = ((...args: Parameters<Translator["__"]>) => translator.__(...args)) as Translator["__"]
    const trans = ((...args: Parameters<Translator["trans"]>) => translator.trans(...args)) as Translator["trans"]
    const trans_choice: Translator["trans_choice"] = (...args) => translator.trans_choice(...args)

    return {
      __,
      trans,
      trans_choice,
      transChoice: trans_choice,
      has: translator.has,
      locale: translator.getLocale(),
      direction: translator.getDirection(),
      setLocale: translator.setLocale,
      translator,
    }
    // `version` is what makes the helpers new when the translator changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [translator, version])
}

export type FormatNumber = (
  value: number | null | undefined,
  options?: Intl.NumberFormatOptions,
  locale?: string | null,
) => string

export type FormatCurrency = (
  value: number | null | undefined,
  options?: FormatCurrencyOptions,
  locale?: string | null,
) => string

/** `formatNumber()` with the translator in context. A new function when the locale or conventions change. */
export function useFormatNumber(): FormatNumber {
  const { translator, version } = useTranslatorVersion()

  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useCallback((value, options, locale) => translator.formatNumber(value, options, locale), [translator, version])
}

/** `formatCurrency()` with the translator in context: `MVR 1,250.00`, `ރ. 1,250.00`. */
export function useFormatCurrency(): FormatCurrency {
  const { translator, version } = useTranslatorVersion()

  return useCallback(
    (value, options, locale) => translator.formatCurrency(value, options, locale),
    // `version` is what makes the function new when the translator changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [translator, version],
  )
}

/** The conventions (`weekStartsOn`, `hourCycle`, `numberLocale`) of the current locale, or the one given. */
export function useConventions(locale?: string | null): LocaleConventions {
  const { translator, version } = useTranslatorVersion()

  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => translator.getConventions(locale), [translator, version, locale])
}
