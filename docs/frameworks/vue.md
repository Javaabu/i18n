---
title: Vue
sidebar_position: 2
---

```js
import { createApp } from "vue"
import { i18n } from "@javaabu/i18n/vue"

createApp(App)
  .use(i18n, { loader: (locale) => import(`../../lang/${locale}.json`) })
  .mount("#app")
```

`__()`, `trans()`, `trans_choice()` and `transChoice()` are then in every template, and update when the locale changes:

```vue
<Forms.Text name="message" :label="__('Message')" />
```

In `<script setup>` and composables:

```vue
<script setup>
import { useTranslation } from "@javaabu/i18n/vue"

const { __, locale, direction, setLocale } = useTranslation()
</script>
```

The plugin's options are the same as `configure()`, plus `translator` to pass your own instance (one per request when rendering on the server). The translator itself is also available in templates as `$i18n`.

# Formatting

`useFormatNumber()`, `useFormatCurrency()` and `useConventions()` from `@javaabu/i18n/vue`, and `useFormatDate()` from `@javaabu/i18n/date-fns/vue` (which needs `date-fns` installed), work like their [plain versions](../basic-usage/formatting) with the plugin's translator. Called in a template or a `computed`, they follow locale changes:

```vue
<script setup>
import { useConventions, useFormatCurrency } from "@javaabu/i18n/vue"
import { useFormatDate } from "@javaabu/i18n/date-fns/vue"

const props = defineProps(["invoice"])
const formatDate = useFormatDate()
const formatCurrency = useFormatCurrency()
const conventions = useConventions()
</script>

<template>
  <p>{{ formatCurrency(invoice.total) }}, {{ formatDate(invoice.issued_at, "PPP") }}</p>
  <TimePicker :hour-cycle="conventions.hourCycle" />
</template>
```

`useConventions(locale?)` returns a computed ref of `{ weekStartsOn, hourCycle, numberLocale }`.

# Templates compiled in the browser

In-DOM templates and the `template` option work too, but in development Vue logs a warning that `__` starts with a reserved prefix. Use `trans()` there to avoid it. Templates in `.vue` files don't have this.
