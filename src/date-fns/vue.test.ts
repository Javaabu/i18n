import { createApp, defineComponent, h, nextTick } from "vue"
import { Translator } from "../translator"
import { i18n } from "../vue"
import { useFormatDate } from "./vue"

describe("useFormatDate", () => {
  it("formats with the plugin's translator and follows the locale", async () => {
    const translator = new Translator({ locale: "en" })
    const app = createApp(
      defineComponent({
        setup() {
          const formatDate = useFormatDate()

          return () => h("time", formatDate("2026-03-12", "EEEE d MMMM yyyy"))
        },
      }),
    )
    const element = document.createElement("div")

    app.use(i18n, { translator })
    app.mount(element)

    expect(element.textContent).toBe("Thursday 12 March 2026")

    translator.setLocale("dv")
    await nextTick()

    expect(element.textContent).toBe("ބުރާސްފަތި 12 މާޗު 2026")
  })

  it("uses the shared translator outside a component", () => {
    expect(useFormatDate()("2026-03-12", undefined, "dv")).toBe("12 މާޗު 2026")
    expect(useFormatDate()(null)).toBe("")
  })
})
