import { createContext, useContext, useSyncExternalStore } from "react"
import { translator as defaultTranslator } from "./default-translator.js"
import type { Translator } from "./translator.js"

/** Shared by `@javaabu/i18n/react` and `@javaabu/i18n/date-fns/react`, so both see the same provider. */
export const I18nContext = createContext<Translator | null>(null)

/** The translator in context (the shared one without a provider), and a version that changes with it. */
export function useTranslatorVersion(): { translator: Translator; version: number } {
  const translator = useContext(I18nContext) ?? defaultTranslator
  const version = useSyncExternalStore(translator.subscribe, translator.getVersion, translator.getVersion)

  return { translator, version }
}
