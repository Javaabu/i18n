---
title: API reference
sidebar_position: 1.32
---

# Helpers

| Function                                                      | Laravel equivalent                           |
| ------------------------------------------------------------- | -------------------------------------------- |
| `__(key?, replace?, locale?)`                                 | `__()`. `null` without a key                 |
| `trans(key?, replace?, locale?)`                              | `trans()`. The translator without a key      |
| `trans_choice(key, number, replace?, locale?)`, `transChoice` | `trans_choice()`                             |
| `has(key, locale?, fallback?)`                                | `Lang::has()`                                |
| `addLines(lines, locale, namespace?)`                         | `Lang::addLines()`                           |
| `getLocale()`, `setLocale(locale)`                            | `App::getLocale()`, `App::setLocale()`       |
| `getFallback()`, `setFallback(locale)`                        | `Lang::getFallback()`, `Lang::setFallback()` |
| `translator.handleMissingKeysUsing(fn)`                       | `Lang::handleMissingKeysUsing()`             |

| Function                                         | What it does                                                   |
| ------------------------------------------------ | -------------------------------------------------------------- |
| `configure(options)`                             | Sets the options below on the shared translator; see below     |
| `load(input, { locale?, format? })`              | Adds lines from an object or the text of a file                |
| `ready()`                                        | Resolves when in-flight loads finish; rejects if one fails     |
| `subscribe(listener)`                            | Runs on locale and line changes. Returns a function to stop    |
| `getDirection(locale?)`, `isRtl(locale?)`        | The text direction of the current or given locale              |
| `syncDocument()`                                 | Sets `lang` and `dir` on `<html>` to the current locale        |
| `translatePage(root?)`                           | Translates [`data-trans` attributes](./frameworks/vanilla-js)  |
| `registerFormat(name, parser)`                   | Adds a [file format](./basic-usage/file-formats#other-formats) |
| `detectLocale()`, `detectFallbackLocale()`       | What the page says, or `undefined`                             |
| `normalizeLocale(locale)`, `isRtlLocale(locale)` | `en-gb` to `en_GB`; whether a locale is right to left          |
| `dhivehiPluralRule`                              | A [plural rule](./basic-usage/pluralization#dhivehi) for `dv`  |
| `createTranslator(options?)`                     | A separate translator, for server rendering                    |

| Function                                                 | What it does                                                                                               |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `formatNumber(value, options?, locale?)`                 | [`Intl.NumberFormat`](./basic-usage/formatting#numbers) with the locale's digits. `""` if empty            |
| `formatCurrency(value, { decimals, compact }?, locale?)` | An [MVR amount](./basic-usage/formatting#rufiyaa-amounts) in the locale's wording                          |
| `getConventions(locale?)`                                | The locale's [`weekStartsOn`, `hourCycle` and `numberLocale`](./basic-usage/formatting#locale-conventions) |

# Options

`configure()` can be called again at any time. A new `locale` or `fallback` works like `setLocale()` and `setFallback()`: subscribers hear about it and the loader fetches it. A new `loader` fetches the current and fallback locales again, and anything the old loader is still fetching is ignored when it arrives.

| Option        | Default                               | What it does                                                             |
| ------------- | ------------------------------------- | ------------------------------------------------------------------------ |
| `locale`      | From the page                         | The current locale                                                       |
| `fallback`    | `<meta name="fallback-locale">`, `en` | The fallback locale. `null` turns it off                                 |
| `messages`    |                                       | Lines to load straight away                                              |
| `loader`      |                                       | A URL (`{locale}` is filled in) or a function returning a locale's lines |
| `format`      | From the URL or content               | The format of what a loader returns                                      |
| `pluralRules` |                                       | Plural rules by locale: `{ dv: (n) => (n === 1 ? 0 : 1) }`               |
| `conventions` | `en` and `dv` built in                | Formatting conventions by locale: `{ fr: { weekStartsOn: 1 } }`          |

# Translator

`translator` is the shared instance, and `createTranslator()` makes others. A translator has every function above as a method, apart from `translatePage()`, `syncDocument()` and `registerFormat()`, and also has `get()`, `choice()` and `hasForLocale()` like Laravel's. The methods stay bound if you destructure them.

# Entry points

| Import                         | Exports                                                                                                                                                                                              |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@javaabu/i18n`                | Everything above                                                                                                                                                                                     |
| `@javaabu/i18n/react`          | `useTranslation()`, `I18nProvider`, `useFormatNumber()`, `useFormatCurrency()`, `useConventions()`                                                                                                   |
| `@javaabu/i18n/vue`            | `i18n` (the plugin), `useTranslation()`, `useFormatNumber()`, `useFormatCurrency()`, `useConventions()`                                                                                              |
| `@javaabu/i18n/date-fns`       | `formatDate(date, pattern?, locale?, translator?)`, `dv` (the Dhivehi date-fns locale), `getDateFnsLocale(locale?, translator?)`, `registerDateFnsLocale(locale, dateFnsLocale)`. Needs `date-fns` 4 |
| `@javaabu/i18n/date-fns/react` | `useFormatDate()`                                                                                                                                                                                    |
| `@javaabu/i18n/date-fns/vue`   | `useFormatDate()`                                                                                                                                                                                    |
| `@javaabu/i18n/jquery`         | `installJQuery($, translator?)`                                                                                                                                                                      |
| `@javaabu/i18n/global`         | Nothing. Installs the helpers on `window`, and on jQuery if it's loaded                                                                                                                              |
| `dist/i18n.iife.js`            | The same as `global`, plus everything above on `window.I18n`                                                                                                                                         |
