import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { describe, expect, it } from "vitest"

import { ErrorPage } from "./error-page"

describe("<ErrorPage />", async () => {
  it("renders", async () => {
    render(
      <MemoryRouter>
        <ErrorPage title="Application error" />
      </MemoryRouter>,
    )
    const element = screen.getByText("Application error")
    expect(element).toBeInTheDocument()
  })
})
