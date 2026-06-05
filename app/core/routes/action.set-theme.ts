import { redirect } from "react-router"
import { themeCookie } from "../theme.server"
import type { Route } from "./+types/action.set-theme"

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData()
  const theme = formData.get("theme")

  if (theme !== "light" && theme !== "dark") {
    return new Response("Invalid theme", { status: 400 })
  }

  const referer = request.headers.get("Referer") || "/"

  return redirect(referer, {
    headers: {
      "Set-Cookie": await themeCookie.serialize(theme),
    },
  })
}
