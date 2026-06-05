import type { Meta, StoryObj } from "@storybook/react-vite"
import { NotFound } from "./not-found"

const meta = {
  title: "Apps/Core/NotFound",
  component: NotFound,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof NotFound>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    title: "Page not found",
    error: new Error("Test error"),
  },
}

export const OnlyTitle: Story = {
  args: {
    title: "Page not found",
  },
}

export const WithDescription: Story = {
  args: {
    title: "Page not found",
    description: "Description of the error",
  },
}

export const HTTPError: Story = {
  args: {
    error: { status: 404, statusText: "Not Found", internal: true, data: null },
  },
}
