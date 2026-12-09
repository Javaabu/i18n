import { useCallback } from "react"
import { useTranslatorVersion } from "../react-context.js"
import { formatDate, type DateInput } from "./index.js"

export type FormatDate = (date: DateInput | null | undefined, pattern?: string, locale?: string | null) => string

/**
 * `formatDate()` with the translator in context, so Dhivehi gets Dhivehi month and weekday names. A new function when
 * the locale or conventions change.
 */
export function useFormatDate(): FormatDate {
  const { translator, version } = useTranslatorVersion()

  return useCallback(
    (date, pattern, locale) => formatDate(date, pattern, locale, translator),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [translator, version],
  )
}
