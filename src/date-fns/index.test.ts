import { addDays, formatDistance, formatRelative, parse } from "date-fns"
import { translator as defaultTranslator } from "../default-translator"
import { Translator } from "../translator"
import { dv, formatDate, getDateFnsLocale, registerDateFnsLocale } from "./index"

const thursday = new Date(2026, 2, 12, 9, 30)

describe("the Dhivehi date-fns locale", () => {
  it("names months and weekdays in Thaana", () => {
    const months = Array.from({ length: 12 }, (_, month) => formatDate(new Date(2026, month, 1), "MMMM", "dv"))

    expect(months[0]).toBe("ޖެނުއަރީ")
    expect(months[2]).toBe("މާޗު")
    expect(months[11]).toBe("ޑިސެމްބަރު")
    expect(new Set(months).size).toBe(12)
    expect(formatDate(thursday, "EEEE", "dv")).toBe("ބުރާސްފަތި")
    expect(formatDate(thursday, "EEE", "dv")).toBe("ބުރާ")
    expect(formatDate(thursday, "EEEEE", "dv")).toBe("ބުރ")
  })

  it("has Dhivehi AM/PM and long formats with Western digits", () => {
    expect(formatDate(thursday, "h:mm a", "dv")).toBe("9:30 މކ")
    expect(formatDate(new Date(2026, 2, 12, 15, 5), "p", "dv")).toBe("3:05 މފ")
    expect(formatDate(thursday, "PP", "dv")).toBe("12 މާޗު 2026")
    expect(formatDate(thursday, "PPPP", "dv")).toBe("ބުރާސްފަތި، 12 މާޗު 2026")
    expect(formatDate(thursday, "do", "dv")).toBe("12ވަނަ")
  })

  it("says how long ago or until, in Dhivehi", () => {
    expect(formatDistance(addDays(thursday, -3), thursday, { locale: dv, addSuffix: true })).toBe("3 ދުވަސް ކުރިން")
    expect(formatDistance(addDays(thursday, 3), thursday, { locale: dv, addSuffix: true })).toBe("3 ދުވަސް ފަހުން")
    expect(formatDistance(thursday, addDays(thursday, 400), { locale: dv })).toBe("ގާތްގަނޑަކަށް 1 އަހަރު")
  })

  it("says yesterday, today and tomorrow", () => {
    expect(formatRelative(addDays(thursday, -1), thursday, { locale: dv })).toBe("އިއްޔެ 9:30 މކ")
    expect(formatRelative(thursday, thursday, { locale: dv })).toBe("މިއަދު 9:30 މކ")
    expect(formatRelative(addDays(thursday, 1), thursday, { locale: dv })).toBe("މާދަމާ 9:30 މކ")
  })

  it("parses Dhivehi dates", () => {
    const parsed = parse("12 މާޗު 2026 9:30 މފ", "d MMMM yyyy h:mm a", new Date(), { locale: dv })

    expect(parsed).toEqual(new Date(2026, 2, 12, 21, 30))
  })
})

describe("getDateFnsLocale", () => {
  it("gives dv for Dhivehi and undefined for English", () => {
    const translator = new Translator({ locale: "dv-MV" })

    expect(getDateFnsLocale(undefined, translator)).toBe(dv)
    expect(getDateFnsLocale("en", translator)).toBeUndefined()
    expect(getDateFnsLocale("dv")).toBe(dv)
  })

  it("uses registered locales", () => {
    const de = { ...dv, code: "de" }

    registerDateFnsLocale("de", de)

    expect(getDateFnsLocale("de-AT")).toBe(de)
  })
})

describe("formatDate", () => {
  it("formats English with a default and a custom pattern", () => {
    const translator = new Translator({ locale: "en" })
    const format = (date: Parameters<typeof formatDate>[0], pattern?: string) =>
      formatDate(date, pattern, undefined, translator)

    expect(format(thursday)).toBe("Mar 12, 2026")
    expect(format("2026-03-12", "d MMMM yyyy")).toBe("12 March 2026")
    expect(format(thursday.getTime(), "EEEE p")).toBe("Thursday 9:30 AM")
  })

  it("gives '' for missing and invalid dates", () => {
    expect(formatDate("not a date")).toBe("")
    expect(formatDate("")).toBe("")
    expect(formatDate(null)).toBe("")
    expect(formatDate(undefined)).toBe("")
    expect(formatDate(Number.NaN)).toBe("")
  })

  it("follows the shared translator's locale, or the one given", () => {
    defaultTranslator.setLocale("dv")

    expect(formatDate("2026-03-12", "d MMMM yyyy")).toBe("12 މާޗު 2026")
    expect(formatDate("2026-03-12", "d MMMM yyyy", "en")).toBe("12 March 2026")

    defaultTranslator.setLocale("en")

    expect(formatDate("2026-03-12", "d MMMM yyyy")).toBe("12 March 2026")
  })

  it("passes the locale's first day of the week", () => {
    const translator = new Translator({ locale: "dv", conventions: { en: { weekStartsOn: 1 } } })

    // `e` is the day of the week counted from weekStartsOn: Thursday is day 5 from Sunday, day 4 from Monday.
    expect(formatDate(thursday, "e", undefined, translator)).toBe("5")
    expect(formatDate(thursday, "e", "en", translator)).toBe("4")
  })
})

describe("the rest of the Dhivehi locale", () => {
  it("words every distance", () => {
    const tokens = {
      lessThanXSeconds: "5 ސިކުންތުއަށްވުރެ ކުޑަ",
      xSeconds: "5 ސިކުންތު",
      halfAMinute: "30 ސިކުންތު",
      lessThanXMinutes: "5 މިނެޓުއަށްވުރެ ކުޑަ",
      xMinutes: "5 މިނެޓު",
      aboutXHours: "ގާތްގަނޑަކަށް 5 ގަޑިއިރު",
      xHours: "5 ގަޑިއިރު",
      xDays: "5 ދުވަސް",
      aboutXWeeks: "ގާތްގަނޑަކަށް 5 ހަފްތާ",
      xWeeks: "5 ހަފްތާ",
      aboutXMonths: "ގާތްގަނޑަކަށް 5 މަސް",
      xMonths: "5 މަސް",
      aboutXYears: "ގާތްގަނޑަކަށް 5 އަހަރު",
      xYears: "5 އަހަރު",
      overXYears: "5 އަހަރުއަށްވުރެ ގިނަ",
      almostXYears: "ގާތްގަނޑަކަށް 5 އަހަރު",
    }

    for (const [token, text] of Object.entries(tokens)) {
      expect(dv.formatDistance(token as Parameters<typeof dv.formatDistance>[0], 5), token).toBe(text)
    }
  })

  it("formats eras, quarters, narrow names, wide day periods and long times", () => {
    expect(formatDate(thursday, "G", "dv")).toBe("މީލާދީ")
    expect(formatDate(new Date(-100, 0, 1), "G", "dv")).toBe("މީލާދުން ކުރިން")
    expect(formatDate(thursday, "Qo", "dv")).toBe("1ވަނަ")
    expect(formatDate(thursday, "QQQ", "dv")).toBe("1ވަނަ ކުއާޓަރ")
    expect(formatDate(thursday, "MMMMM", "dv")).toBe("މާ")
    expect(formatDate(thursday, "aaaa", "dv")).toBe("މެންދުރުކުރިން")
    expect(formatDate(new Date(2026, 2, 12, 15), "aaaa", "dv")).toBe("މެންދުރުފަހު")
    expect(formatDate(thursday, "Pp", "dv")).toBe("12/03/2026 9:30 މކ")
    expect(formatDate(thursday, "ppp", "dv")).toBe("9:30:00 މކ")
    expect(formatRelative(addDays(thursday, -5), thursday, { locale: dv })).toBe("ފާއިތުވި ހޮނިހިރު 9:30 މކ")
    expect(formatRelative(addDays(thursday, 30), thursday, { locale: dv })).toBe("11/04/2026")
  })

  it("parses eras, quarters, ordinals, weekdays and wide day periods", () => {
    const base = new Date(2026, 0, 1)
    const parseDv = (text: string, pattern: string) => parse(text, pattern, base, { locale: dv })

    expect(parseDv("2026 މީލާދީ", "y G").getFullYear()).toBe(2026)
    expect(parseDv("3ވަނަ ކުއާޓަރ 2026", "QQQ y").getMonth()).toBe(6)
    expect(parseDv("12ވަނަ މާޗު 2026", "do MMMM y")).toEqual(new Date(2026, 2, 12))
    expect(parseDv("ބުރާސްފަތި 12/03/2026", "EEEE dd/MM/yyyy")).toEqual(new Date(2026, 2, 12))
    expect(parseDv("9:30 މެންދުރުކުރިން", "h:mm aaaa").getHours()).toBe(9)
    expect(parseDv("9:30 މެންދުރުފަހު", "h:mm aaaa").getHours()).toBe(21)
    expect(parseDv("9:30 xx", "h:mm a").getTime()).toBeNaN()
    expect(parseDv("xx 2026", "G y").getTime()).toBeNaN()
    expect(parseDv("x 2026", "Q y").getTime()).toBeNaN()
    expect(parseDv("xx 2026", "do y").getTime()).toBeNaN()
  })
})
