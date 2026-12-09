---
title: Differences from Laravel
sidebar_position: 1.33
---

Everything here only adds behaviour for cases Laravel's translator never sees. For anything Laravel handles, the output is the same, and the tests check that against the real translator.

- **Regional locales find their language.** `dv-MV` uses `dv` lines and `en-XX` uses English plural rules, because `<html lang>` values are often more specific than the language folders. A locale with a script looks in the script's lines first: `zh-Hant-TW` tries `zh_Hant_TW`, then `zh_Hant`, then `zh`.
- **`strings` is searched for bare keys.** `lang:js` turns `lang/en.json` into a `strings` group, so `__("Hello")` looks there too.
- **`pluralRules`** is an addition, for languages Laravel's table doesn't cover. See [Pluralization](./basic-usage/pluralization#dhivehi).
- **Formatting** is an addition: `formatNumber()`, `formatCurrency()`, `getConventions()` and the `@javaabu/i18n/date-fns` entry point. `formatCurrency()` reads its wording from the `MVR :amount` line, with built-in English and Dhivehi wording when no line is loaded. See [Formatting](./basic-usage/formatting).
- **Replacement values follow JS types.** A `Date` or anything else without a `value` property is converted with `String()`. An object with a `value` property is treated like a PHP backed enum.

`stringable()` and `determineLocalesUsing()` from Laravel's `Translator` aren't included.
