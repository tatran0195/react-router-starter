import { type ReactNode } from "react"
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  useRouteError,
  useRouteLoaderData,
} from "react-router"
import { authMiddleware } from "@/auth/middleware.server"
import config from "@/config"
import { ErrorPage } from "@/core/components/error-page"
import { getTheme } from "@/core/theme.server"
import fonts from "@/themes/fonts/inter-normal-latin.woff2?url"
import styles from "@/themes/index.css?url"
import type { Route } from "./+types/root"

/**
 * Global stylesheet and font links.
 * Using links() integrates with @tailwindcss/vite so Vite compiles the CSS
 * correctly — avoids serving the raw uncompiled source via a manual <link>,
 * which would cause a Flash of Unstyled Content (FOUC).
 */
export function links(): Route.LinkDescriptors {
  const result: Route.LinkDescriptors = [
    { rel: "stylesheet", href: styles, crossOrigin: "anonymous" },
  ]
  // Preload hints improve performance in production but break Tailwind HMR
  // in dev, so we only add them for production builds.
  if (!import.meta.env.DEV) {
    result.unshift(
      { rel: "preload", as: "style", href: styles, crossOrigin: "anonymous" },
      { rel: "preload", as: "font", href: fonts, crossOrigin: "anonymous" },
    )
  }
  return result
}

export const middleware: Route.MiddlewareFunction[] = [authMiddleware]

export async function loader({ request }: Route.LoaderArgs) {
  const theme = await getTheme(request, config.core.darkMode ? "dark" : "light")
  return { theme }
}

export function Layout({ children }: { children: ReactNode }) {
  // useRouteLoaderData is safe in both normal renders and ErrorBoundary renders.
  // useLoaderData would throw/return stale data inside the ErrorBoundary context,
  // causing a transient theme class mismatch that triggers a style flash on 404 pages.
  const loaderData = useRouteLoaderData<typeof loader>("root")
  const theme = loaderData?.theme ?? (config.core.darkMode ? "dark" : "light")

  return (
    <html
      lang="en"
      className={`akaw-app ${theme === "dark" ? "dark-mode" : "light-mode"} scroll-smooth`}
    >
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{config.core.appTitle}</title>
        {config.core.appDescription && (
          <meta name="description" content={config.core.appDescription} />
        )}
        {config.core.appKeywords && (
          <meta name="keywords" content={config.core.appKeywords.join(", ")} />
        )}
        <Meta />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="canonical" href={config.core.websiteUrl} />
        <Links />
      </head>
      <body className={theme === "dark" ? "dark" : ""}>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  return <Outlet />
}

export function ErrorBoundary() {
  const error = useRouteError()

  return <ErrorPage error={error} />
}

export function meta() {
  return [{ title: "Error — Something went wrong" }]
}
