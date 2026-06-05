import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { describe, expect, it } from "vitest"

import { NotFound } from "./not-found"

describe("<NotFound />", async () => {
  it("renders", async () => {
    render(
      <MemoryRouter>
        <NotFound />
      </MemoryRouter>,
    )
    const element = screen.getByText("Page Not Found")
    expect(element).toBeInTheDocument()
  })
})
