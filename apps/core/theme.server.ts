import { createCookie } from "react-router"

export const themeCookie = createCookie("theme", {
  maxAge: 31536000, // 1 year
  path: "/",
  sameSite: "lax",
  secure: true,
})

export type Theme = "light" | "dark"

export async function getTheme(
  request: Request,
  defaultTheme: Theme = "dark",
): Promise<Theme> {
  const cookieHeader = request.headers.get("Cookie")
  const theme = await themeCookie.parse(cookieHeader)
  if (theme === "light" || theme === "dark") {
    return theme
  }
  return defaultTheme
}
