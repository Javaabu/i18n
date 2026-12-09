import * as root from "./index"
import { Translator } from "./translator"

const LRI = "⁨"
const PDI = "⁩"

describe("getConventions", () => {
  it("has built-in en and dv conventions, with Western digits in Dhivehi", () => {
    const translator = new Translator({ locale: "dv" })

    expect(translator.getConventions()).toEqual({ weekStartsOn: 0, hourCycle: 12, numberLocale: "en" })
    expect(translator.getConventions("en")).toEqual({ weekStartsOn: 0, hourCycle: 12, numberLocale: "en" })
  })

  it("follows the locale chain and defaults unknown locales to en", () => {
    const translator = new Translator({ locale: "dv-MV", conventions: { dv: { hourCycle: 24 } } })

    expect(translator.getConventions()).toEqual({ weekStartsOn: 0, hourCycle: 24, numberLocale: "en" })
    expect(translator.getConventions("fr")).toEqual({ weekStartsOn: 0, hourCycle: 12, numberLocale: "en" })
  })

  it("adds locales and overrides fields, most specific locale last", () => {
    const translator = new Translator({
      locale: "en",
      conventions: { fr: { weekStartsOn: 1, hourCycle: 24, numberLocale: "fr" }, fr_CA: { weekStartsOn: 0 } },
    })

    expect(translator.getConventions("fr")).toEqual({ weekStartsOn: 1, hourCycle: 24, numberLocale: "fr" })
    expect(translator.getConventions("fr-CA")).toEqual({ weekStartsOn: 0, hourCycle: 24, numberLocale: "fr" })

    // A later configure() merges into what's there; undefined leaves a field as it was.
    translator.configure({ conventions: { fr: { hourCycle: 12, numberLocale: undefined } } })

    expect(translator.getConventions("fr")).toEqual({ weekStartsOn: 1, hourCycle: 12, numberLocale: "fr" })
  })

  it("tells subscribers when conventions change", () => {
    const translator = new Translator({ locale: "en" })
    const listener = vi.fn()

    translator.subscribe(listener)
    translator.configure({ conventions: { en: { weekStartsOn: 1 } } })

    expect(listener).toHaveBeenCalledTimes(1)
    expect(translator.getConventions().weekStartsOn).toBe(1)
  })
})

describe("formatNumber", () => {
  it("formats with the locale's number locale", () => {
    const en = new Translator({ locale: "en" })
    const dv = new Translator({ locale: "dv" })

    expect(en.formatNumber(1234.5)).toBe("1,234.5")
    expect(en.formatNumber(0.256, { style: "percent" })).toBe("26%")
    expect(dv.formatNumber(1234.5)).toBe("1,234.5")
    expect(dv.formatNumber(1234567)).toMatch(/^[\d,]+$/)
  })

  it("gives '' for null, undefined and NaN", () => {
    const translator = new Translator({ locale: "en" })

    expect(translator.formatNumber(null)).toBe("")
    expect(translator.formatNumber(undefined)).toBe("")
    expect(translator.formatNumber(Number.NaN)).toBe("")
    expect(translator.formatNumber(0)).toBe("0")
  })

  it("takes a locale per call", () => {
    const translator = new Translator({ locale: "dv", conventions: { de: { numberLocale: "de" } } })

    expect(translator.formatNumber(1234.5, {}, "de")).toBe("1.234,5")
    expect(translator.formatNumber(1234.5)).toBe("1,234.5")
  })
})

describe("formatCurrency", () => {
  it("formats MVR amounts in English and Dhivehi, isolating the amount", () => {
    const en = new Translator({ locale: "en" })
    const dv = new Translator({ locale: "dv" })

    expect(en.formatCurrency(1250)).toBe(`MVR ${LRI}1,250.00${PDI}`)
    expect(en.formatCurrency(1250, { decimals: 0 })).toBe(`MVR ${LRI}1,250${PDI}`)
    expect(en.formatCurrency(1200, { compact: true })).toBe(`MVR ${LRI}1.2K${PDI}`)
    expect(dv.formatCurrency(1250)).toBe(`ރ. ${LRI}1,250.00${PDI}`)
    expect(dv.formatCurrency(1250, {}, "en")).toBe(`MVR ${LRI}1,250.00${PDI}`)
    expect(en.formatCurrency(1250, {}, "dv-MV")).toBe(`ރ. ${LRI}1,250.00${PDI}`)
  })

  it("gives '' for missing amounts", () => {
    const translator = new Translator({ locale: "dv" })

    expect(translator.formatCurrency(null)).toBe("")
    expect(translator.formatCurrency(undefined)).toBe("")
    expect(translator.formatCurrency(Number.NaN)).toBe("")
  })

  it("uses English wording for locales without a line", () => {
    expect(new Translator({ locale: "fr" }).formatCurrency(5)).toBe(`MVR ${LRI}5.00${PDI}`)
  })

  it("takes its wording from loaded lines", () => {
    const translator = new Translator({ locale: "dv", messages: { dv: { "MVR :amount": ":amount ރުފިޔާ" } } })

    expect(translator.formatCurrency(10)).toBe(`${LRI}10.00${PDI} ރުފިޔާ`)

    translator.addLines({ "MVR :amount": "Rf :amount" }, "en")

    expect(translator.formatCurrency(10, {}, "en")).toBe(`Rf ${LRI}10.00${PDI}`)
  })

  it("doesn't report the built-in line as missing", () => {
    const handler = vi.fn()
    const translator = new Translator({ locale: "dv" })

    translator.handleMissingKeysUsing(handler)
    translator.formatCurrency(1)

    expect(handler).not.toHaveBeenCalled()
  })
})

describe("the package root", () => {
  it("formats with the shared translator", () => {
    root.configure({ locale: "dv" })

    expect(root.getConventions()).toEqual({ weekStartsOn: 0, hourCycle: 12, numberLocale: "en" })
    expect(root.formatNumber(1234.5)).toBe("1,234.5")
    expect(root.formatCurrency(1250)).toBe(`ރ. ${LRI}1,250.00${PDI}`)
    expect(root.formatCurrency(1250, undefined, "en")).toBe(`MVR ${LRI}1,250.00${PDI}`)

    root.setLocale("en")

    expect(root.formatCurrency(1250)).toBe(`MVR ${LRI}1,250.00${PDI}`)
  })
})
