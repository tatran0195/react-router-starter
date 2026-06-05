import { motion } from "motion/react"
import { isRouteErrorResponse, Link } from "react-router"
import { Button } from "@/ui/button"

interface ErrorPageProps {
  title?: string
  description?: string
  error?: unknown
}

// Derive human-readable info from the error value
function getErrorInfo(error: unknown, title?: string, description?: string) {
  if (isRouteErrorResponse(error)) {
    return {
      status: error.status,
      heading: title ?? `${error.status}`,
      subheading:
        description ?? error.statusText ?? "Something went wrong on our end.",
      stack: null,
    }
  }
  if (error instanceof Error) {
    return {
      status: null,
      heading: title ?? "Application Error",
      subheading: description ?? error.message,
      stack: error.stack ?? null,
    }
  }
  return {
    status: null,
    heading: title ?? "Unexpected Error",
    subheading: description ?? "An unknown error occurred.",
    stack: null,
  }
}

export const ErrorPage = ({ title, description, error }: ErrorPageProps) => {
  const { status, heading, subheading, stack } = getErrorInfo(
    error,
    title,
    description,
  )

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4">
      {/* Animated background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        {/* Subtle grid */}
        <motion.div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: `
              linear-gradient(to right, var(--foreground) 1px, transparent 1px),
              linear-gradient(to bottom, var(--foreground) 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px",
          }}
          animate={{ backgroundPosition: ["0px 0px", "60px 60px"] }}
          transition={{
            duration: 20,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        />
        {/* Radial vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,var(--background)_100%)]" />
        {/* Destructive glow orb */}
        <motion.div
          className="absolute top-1/2 left-1/2 h-150 w-150 -translate-x-1/2 -translate-y-1/2 rounded-full bg-destructive/8 blur-3xl"
          animate={{ scale: [1, 1.12, 1], opacity: [0.4, 0.7, 0.4] }}
          transition={{
            duration: 5,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* Main card */}
      <motion.div
        className="relative z-10 flex w-full max-w-lg flex-col items-center gap-8"
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
      >
        {/* Status code / icon */}
        {status !== null ? (
          <div className="relative select-none">
            {/* Glitch shadow A */}
            <motion.span
              aria-hidden
              className="pointer-events-none absolute inset-0 font-black text-[7rem] text-destructive/25 leading-none sm:text-[9rem]"
              animate={{ x: [-3, 3, -3], opacity: [0.25, 0.6, 0.25] }}
              transition={{
                duration: 0.12,
                repeat: Number.POSITIVE_INFINITY,
                repeatDelay: 4,
              }}
            >
              {status}
            </motion.span>
            {/* Glitch shadow B */}
            <motion.span
              aria-hidden
              className="pointer-events-none absolute inset-0 font-black text-[7rem] text-primary/20 leading-none sm:text-[9rem]"
              animate={{ x: [3, -3, 3], opacity: [0.15, 0.4, 0.15] }}
              transition={{
                duration: 0.12,
                repeat: Number.POSITIVE_INFINITY,
                repeatDelay: 4,
                delay: 0.06,
              }}
            >
              {status}
            </motion.span>
            {/* Main visible number */}
            <span className="relative font-black text-[7rem] text-foreground/8 leading-none sm:text-[9rem]">
              {status}
            </span>
          </div>
        ) : (
          <motion.div
            className="flex h-20 w-20 items-center justify-center rounded-2xl border border-destructive/30 bg-destructive/10"
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ duration: 2.5, repeat: Number.POSITIVE_INFINITY }}
          >
            <svg
              className="h-10 w-10 text-destructive"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
              aria-hidden
            >
              <title>Warning icon</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
              />
            </svg>
          </motion.div>
        )}

        {/* Text content */}
        <motion.div
          className="flex flex-col items-center gap-3 text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.15 }}
        >
          <h1 className="font-bold text-2xl text-foreground sm:text-3xl">
            {heading}
          </h1>
          {subheading && (
            <p className="max-w-sm text-base text-muted-foreground sm:text-lg">
              {subheading}
            </p>
          )}
        </motion.div>

        {/* CTAs */}
        <motion.div
          className="flex flex-wrap items-center justify-center gap-3"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.28 }}
        >
          <Button asChild size="lg" id="error-page-home-btn">
            <Link to="/">← Back to Home</Link>
          </Button>
          <Button asChild variant="outline" size="lg" id="error-page-back-btn">
            {/* biome-ignore lint/a11y/useValidAnchor: navigating via history API */}
            <a href="javascript:history.back()">Go Back</a>
          </Button>
        </motion.div>

        {/* Stack trace (dev / server errors) */}
        {stack && (
          <motion.details
            className="w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.45 }}
          >
            <summary className="cursor-pointer select-none rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-2 font-medium text-destructive text-sm transition-colors hover:bg-destructive/10">
              Stack trace
            </summary>
            <pre className="wrap-break-word mt-2 overflow-x-auto whitespace-pre-wrap rounded-lg border border-destructive/20 border-t-4 border-t-destructive bg-destructive/5 p-4 text-destructive/80 text-xs leading-relaxed shadow-sm">
              {stack}
            </pre>
          </motion.details>
        )}
      </motion.div>
    </main>
  )
}
