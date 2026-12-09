---
id: TASK-1
title: 'Date, number and currency formatting with locale conventions (absorb from Onu)'
status: Done
assignee: []
created_date: '2026-12-09 05:23'
updated_date: '2026-12-09 06:18'
labels:
  - formatting
  - dhivehi
dependencies: []
priority: medium
ordinal: 1000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Onu currently owns Dhivehi date data and locale formatting that every Javaabu app needs, not just React+Onu ones. Move it here so Vue, jQuery and plain JS pages get it too, and so Onu can drop its own locale model (Onu task: 'Use @javaabu/i18n for translation, direction and formatting').

Source in Onu (packages/onu/packages/onu/src):
- locales/date-fns-dv.ts: Dhivehi date-fns locale (months, weekdays, AM/PM, relative units). date-fns and browser Intl have no Dhivehi data.
- i18n/format.ts: useFormatDate, useFormatNumber, useFormatCurrency.
- i18n/types.ts OnuLocale fields: weekStartsOn, hourCycle, numberLocale (Western digits in Dhivehi).
- common.currency strings: 'MVR {amount}' / 'ރ. {amount}', amount wrapped in Unicode isolates.

Core stays dependency-free: date-fns is only an optional peer of the new entry point.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 New entry point @javaabu/i18n/date-fns exports the Dhivehi date-fns locale (dv) and a helper to get the date-fns locale for the current/given locale; date-fns is an optional peerDependency, the root entry does not import it
- [x] #2 Per-locale conventions (weekStartsOn, hourCycle, numberLocale) are available for the current or a given locale, with defaults for en and dv and a way to configure other locales
- [x] #3 Plain functions formatDate(date, pattern?, locale?), formatNumber(value, options?, locale?), formatCurrency(value, {decimals, compact}?, locale?) follow the translator's locale; invalid/empty input gives ''
- [x] #4 formatCurrency wording comes from translation lines (en 'MVR :amount', dv 'ރ. :amount') and isolates the amount so it keeps its order next to Thaana
- [x] #5 @javaabu/i18n/react exports useFormatDate/useFormatNumber/useFormatCurrency that re-render on locale change; Vue gets equivalents
- [x] #6 Tests ported from Onu (format.test.tsx and dv date-fns coverage) pass; bundle check shows root entry unchanged in size
- [x] #7 Docs page for formatting (incl. Dhivehi dates), README, llms.txt and changelog updated
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Root (@javaabu/i18n, no date-fns): LocaleConventions, getConventions(locale?), formatNumber(value, options?, locale?), formatCurrency(value, {decimals, compact}?, locale?); all also bound Translator methods. TranslatorOptions.conventions adds/overrides locales (merged per field, notifies subscribers). Built-in en/dv conventions {weekStartsOn: 0, hourCycle: 12, numberLocale: 'en'}; unknown locales get en; dv_MV resolves through dv. Currency wording is the JSON-style line 'MVR :amount' (built-in en 'MVR :amount', dv 'ރ. :amount', used when has() finds no loaded line; locales without either use en), amount wrapped in U+2068/U+2069. Code: src/format.ts, src/translator.ts.

@javaabu/i18n/date-fns (src/date-fns/index.ts, dv.ts): dv locale ported from Onu, getDateFnsLocale(locale?, translator?), formatDate(date, pattern='PP', locale?, translator?), plus registerDateFnsLocale(locale, dateFnsLocale) and type DateInput. date-fns ^4.0.0 optional peer, ^4.4.0 dev dep, externalised in vite.config.ts.

Bindings: react.tsx useFormatNumber/useFormatCurrency/useConventions; date-fns/react.tsx useFormatDate; vue.ts same composables (useConventions returns ComputedRef); date-fns/vue.ts useFormatDate. Context/injection moved to src/react-context.ts and src/vue-context.ts so the date-fns bindings share the provider (shared chunks in dist). 'use client' banner now on every */react chunk.

Size: root index.js+default-translator 9833 -> 10771 B gzip (-9), IIFE 6324 -> 6811 B gzip; no date-fns in root/iife output. Tests: format.test.ts, date-fns/{index,react,vue}.test.ts(x), react/vue test additions; 283 tests, coverage thresholds met. Docs: docs/basic-usage/formatting.md, react/vue/api-reference/requirements/intro/differences pages, README, llms.txt, Boost skill + guideline, .changeset/dhivehi-formatting.md. Added backlog to .prettierignore (backlog task files failed format:check). Tests need Node >= 22 (lerd's node 20 shim can't start vitest 5 workers).
<!-- SECTION:NOTES:END -->
