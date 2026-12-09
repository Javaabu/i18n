import { act, cleanup, render, screen } from "@testing-library/react"
import { I18nProvider } from "../react"
import { Translator } from "../translator"
import { useFormatDate } from "./react"

afterEach(cleanup)

function Submitted({ at }: { at: string | null }) {
  const formatDate = useFormatDate()

  return (
    <p>
      <time data-testid="default">{formatDate(at)}</time>
      <time data-testid="long">{formatDate(at, "EEEE d MMMM yyyy")}</time>
      <time data-testid="english">{formatDate(at, "MMMM", "en")}</time>
    </p>
  )
}

describe("useFormatDate", () => {
  it("formats with the translator in context and re-renders on a locale change", () => {
    const translator = new Translator({ locale: "en" })

    render(
      <I18nProvider translator={translator}>
        <Submitted at="2026-03-12" />
      </I18nProvider>,
    )

    expect(screen.getByTestId("default").textContent).toBe("Mar 12, 2026")
    expect(screen.getByTestId("long").textContent).toBe("Thursday 12 March 2026")

    act(() => translator.setLocale("dv"))

    expect(screen.getByTestId("default").textContent).toBe("12 މާޗު 2026")
    expect(screen.getByTestId("long").textContent).toBe("ބުރާސްފަތި 12 މާޗު 2026")
    expect(screen.getByTestId("english").textContent).toBe("March")
  })

  it("renders nothing for a missing date", () => {
    render(<Submitted at={null} />)

    expect(screen.getByTestId("default").textContent).toBe("")
  })
})
