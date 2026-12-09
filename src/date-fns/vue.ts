import { injectTranslator, versionOf } from "../vue-context.js"
import { formatDate, type DateInput } from "./index.js"

export type FormatDate = (date: DateInput | null | undefined, pattern?: string, locale?: string | null) => string

/**
 * `formatDate()` with the plugin's translator, so Dhivehi gets Dhivehi month and weekday names. Called in a render or
 * computed, it follows locale changes.
 */
export function useFormatDate(): FormatDate {
  const translator = injectTranslator()
  const version = versionOf(translator)

  return (date, pattern, locale) => {
    void version.value

    return formatDate(date, pattern, locale, translator)
  }
}
