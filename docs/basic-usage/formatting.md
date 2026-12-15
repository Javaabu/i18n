---
title: Formatting dates, numbers and money
sidebar_position: 6
---

Numbers, Rufiyaa amounts and dates follow the current locale, like translations do. Every function takes the locale as its last argument when you need a different one.

# Numbers

`formatNumber()` uses `Intl.NumberFormat`, with the options it takes. Missing values (`null`, `undefined`, `NaN`) give `""`, so you can pass a field straight in.

```js
import { formatNumber } from "@javaabu/i18n"

formatNumber(1234.5) // "1,234.5"
formatNumber(0.256, { style: "percent" }) // "26%"
formatNumber(application.fee) // "" while it's empty
```

Dhivehi uses Western digits, as the Maldives does, so `dv` numbers come out the same as English ones.

# Rufiyaa amounts

`formatCurrency()` writes MVR amounts in the locale's wording, with two decimals unless you ask for another number, or the short form with `compact`:

```js
import { formatCurrency } from "@javaabu/i18n"

formatCurrency(1250) // "MVR 1,250.00", or "ރ. 1,250.00" in Dhivehi
formatCurrency(1250, { decimals: 0 }) // "MVR 1,250"
formatCurrency(1200, { compact: true }) // "MVR 1.2K"
formatCurrency(1250, {}, "en") // English, whatever the current locale
```

The amount is wrapped in Unicode isolates (U+2068 and U+2069), so it stays in order next to Thaana text. Compare results with those characters in place, or strip them first.

The wording is the translation line `MVR :amount`: `MVR :amount` in English and `ރ. :amount` in Dhivehi. Change it like any other JSON line, in `lang/dv.json` or with `load()`:

```js
load({ dv: { "MVR :amount": ":amount ރުފިޔާ" } })

formatCurrency(10) // "10.00 ރުފިޔާ"
```

A locale without the line uses the English wording.

# Locale conventions

Each locale has conventions that dates, times and numbers follow:

| Convention     | What it is                                                  | `en`, `dv` |
| -------------- | ----------------------------------------------------------- | ---------- |
| `weekStartsOn` | The first day of the week: `0` is Sunday, `6` is Saturday   | `0`        |
| `hourCycle`    | `12` for times with AM/PM, `24` for a 24-hour clock         | `12`       |
| `numberLocale` | The locale `Intl.NumberFormat` uses, which picks the digits | `"en"`     |

`getConventions()` gives them for the current locale or the one passed. A regional locale gets its language's conventions (`dv-MV` gets `dv`'s), and a locale nobody has set up gets the English ones. Set up others, or change a field, with `configure()`:

```js
import { configure, getConventions } from "@javaabu/i18n"

configure({
  conventions: {
    fr: { weekStartsOn: 1, hourCycle: 24, numberLocale: "fr" },
    dv: { hourCycle: 24 },
  },
})

getConventions("fr") // { weekStartsOn: 1, hourCycle: 24, numberLocale: "fr" }
```

Use `hourCycle` to pick a time picker's mode, and `weekStartsOn` for calendars. Subscribers hear about a change, so the React and Vue bindings update.

# Dates

Date formatting uses [date-fns](https://date-fns.org), which you install yourself. It's only needed for this entry point; the rest of the package stays free of dependencies.

```bash
pnpm add date-fns
```

```js
import { formatDate } from "@javaabu/i18n/date-fns"

formatDate(application.submitted_at) // "Mar 12, 2026", or "12 މާޗު 2026" in Dhivehi
formatDate("2026-03-12", "EEEE d MMMM yyyy") // "ބުރާސްފަތި 12 މާޗު 2026"
formatDate(Date.now(), "PPP p", "en") // English, whatever the current locale
formatDate(null) // ""
```

`formatDate(date, pattern?, locale?)` takes a `Date`, a timestamp or an ISO string, and a [date-fns pattern](https://date-fns.org/docs/format), `PP` by default. Missing or invalid dates give `""`. It passes the locale's `weekStartsOn`, so week-based tokens like `e` count from the right day.

## The Dhivehi locale

date-fns and the browser's `Intl` have no Dhivehi data, so the package brings a date-fns locale, `dv`: month and weekday names, AM and PM (`މކ`, `މފ`), long formats, "3 days ago" and "yesterday at …", and parsing. Use it with any date-fns function:

```js
import { format, formatDistance, formatRelative } from "date-fns"
import { dv, getDateFnsLocale } from "@javaabu/i18n/date-fns"

formatDistance(sent, new Date(), { locale: dv, addSuffix: true }) // "3 ދުވަސް ކުރިން"
formatRelative(yesterday, new Date(), { locale: dv }) // "އިއްޔެ 9:30 މކ"

// The date-fns locale of the current locale: dv in Dhivehi, undefined (date-fns's English) otherwise.
format(date, "PPPP", { locale: getDateFnsLocale() })
```

The `dv` locale parses full, short and narrow weekdays, including `އާދިއްތަ`, `އާދި` and `އާ`. The `b` and `B` tokens use `މކ` for midnight, night and morning, and `މފ` for noon, afternoon and evening.

For other languages, give date-fns's own locale to `registerDateFnsLocale()`:

```js
import { fr } from "date-fns/locale"
import { registerDateFnsLocale } from "@javaabu/i18n/date-fns"

registerDateFnsLocale("fr", fr)
```

# In React and Vue

The hooks and composables follow the translator in context and update on a locale change:

```jsx
import { useFormatCurrency, useFormatNumber } from "@javaabu/i18n/react"
import { useFormatDate } from "@javaabu/i18n/date-fns/react"

function Payment({ payment }) {
  const formatDate = useFormatDate()
  const formatCurrency = useFormatCurrency()

  return (
    <p>
      {formatCurrency(payment.amount)}, {formatDate(payment.paid_at)}
    </p>
  )
}
```

See [React](../frameworks/react#formatting) and [Vue](../frameworks/vue#formatting).

# Per-request translators

Every function here is also a method of a translator, so a translator made with `createTranslator()` formats in its own locale: `translator.formatNumber()`, `translator.formatCurrency()` and `translator.getConventions()`. The date-fns functions take the translator as their last argument: `formatDate(date, pattern, locale, translator)` and `getDateFnsLocale(locale, translator)`.
