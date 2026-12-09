import { hasInjectionContext, inject, shallowRef, type ShallowRef } from "vue"
import { translator as defaultTranslator } from "./default-translator.js"
import type { Translator } from "./translator.js"

/** Shared by `@javaabu/i18n/vue` and `@javaabu/i18n/date-fns/vue`, so both see the translator the plugin provides. */
export const I18N_KEY = Symbol("javaabu-i18n")

const versions = new WeakMap<Translator, ShallowRef<number>>()

/** A ref that changes with the translator, so whatever reads a translation in a render or computed follows along. */
export function versionOf(translator: Translator): ShallowRef<number> {
  let version = versions.get(translator)

  if (!version) {
    const created = shallowRef(translator.getVersion())

    translator.subscribe(() => {
      created.value = translator.getVersion()
    })
    versions.set(translator, created)
    version = created
  }

  return version
}

/** The translator the plugin provided, or the shared one outside a component or without the plugin. */
export function injectTranslator(): Translator {
  return hasInjectionContext() ? inject<Translator>(I18N_KEY, defaultTranslator) : defaultTranslator
}
