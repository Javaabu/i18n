---
"@javaabu/i18n": minor
---

Formatting that follows the locale, moved here from Onu so every Javaabu app gets it: `formatNumber()`, `formatCurrency()` for MVR amounts (`MVR 1,250.00`, `ރ. 1,250.00`, worded by the `MVR :amount` line, with the amount in Unicode isolates) and `getConventions()` for a locale's `weekStartsOn`, `hourCycle` and `numberLocale`, set up for other locales with the new `conventions` option. A new `@javaabu/i18n/date-fns` entry point brings `formatDate()`, `getDateFnsLocale()`, `registerDateFnsLocale()` and a Dhivehi date-fns locale (`dv`), with `date-fns` 4 as an optional peer dependency; the root entry doesn't import it. React gets `useFormatNumber()`, `useFormatCurrency()` and `useConventions()`, plus `useFormatDate()` from `@javaabu/i18n/date-fns/react`; Vue gets the same composables from `@javaabu/i18n/vue` and `@javaabu/i18n/date-fns/vue`.
