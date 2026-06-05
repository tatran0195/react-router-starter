import { motion } from "motion/react"
import { Link } from "react-router"
import { Button } from "@/ui/button"

const FloatingParticle = ({
  delay,
  x,
  y,
  size,
}: {
  delay: number
  x: number
  y: number
  size: number
}) => (
  <motion.div
    className="absolute rounded-full bg-primary/20"
    style={{ width: size, height: size, left: `${x}%`, top: `${y}%` }}
    animate={{
      y: [0, -30, 0],
      opacity: [0.2, 0.6, 0.2],
      scale: [1, 1.2, 1],
    }}
    transition={{
      duration: 4 + delay,
      repeat: Number.POSITIVE_INFINITY,
      delay,
      ease: "easeInOut",
    }}
  />
)

const GlitchNumber = () => (
  <div className="relative select-none">
    {/* Shadow layers for glitch effect */}
    <motion.span
      aria-hidden
      className="pointer-events-none absolute inset-0 font-black text-[10rem] text-primary/30 leading-none sm:text-[14rem]"
      animate={{ x: [-2, 2, -2], opacity: [0.3, 0.7, 0.3] }}
      transition={{
        duration: 0.15,
        repeat: Number.POSITIVE_INFINITY,
        repeatDelay: 3,
      }}
    >
      404
    </motion.span>
    <motion.span
      aria-hidden
      className="pointer-events-none absolute inset-0 font-black text-[10rem] text-destructive/20 leading-none sm:text-[14rem]"
      animate={{ x: [2, -2, 2], opacity: [0.2, 0.5, 0.2] }}
      transition={{
        duration: 0.15,
        repeat: Number.POSITIVE_INFINITY,
        repeatDelay: 3,
        delay: 0.05,
      }}
    >
      404
    </motion.span>
    {/* Main text */}
    <span className="relative font-black text-[10rem] text-foreground/10 leading-none sm:text-[14rem]">
      404
    </span>
  </div>
)

export function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4">
      {/* Animated grid background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <motion.div
          className="absolute inset-0 opacity-[0.04]"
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
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--background)_100%)]" />
        {/* Glow orb */}
        <motion.div
          className="absolute top-1/2 left-1/2 h-125 w-125 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl"
          animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{
            duration: 6,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* Floating particles */}
      <FloatingParticle delay={0} x={10} y={20} size={6} />
      <FloatingParticle delay={1.2} x={85} y={15} size={4} />
      <FloatingParticle delay={0.6} x={75} y={75} size={8} />
      <FloatingParticle delay={2.1} x={20} y={70} size={5} />
      <FloatingParticle delay={1.8} x={50} y={85} size={4} />
      <FloatingParticle delay={0.3} x={90} y={50} size={6} />

      {/* Content */}
      <motion.div
        className="relative z-10 flex flex-col items-center gap-6 text-center"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <GlitchNumber />

        <motion.div
          className="flex flex-col items-center gap-3"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h1 className="font-bold text-2xl text-foreground sm:text-3xl">
            Page Not Found
          </h1>
          <p className="max-w-md text-base text-muted-foreground sm:text-lg">
            The page you're looking for doesn't exist or has been moved. Let's
            get you back on track.
          </p>
        </motion.div>

        <motion.div
          className="flex flex-wrap items-center justify-center gap-3"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
        >
          <Button asChild size="lg">
            <Link to="/" id="not-found-home-btn">
              ← Back to Home
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <button
              type="button"
              id="not-found-back-btn"
              onClick={() => window.history.back()}
            >
              Go Back
            </button>
          </Button>
        </motion.div>
      </motion.div>
    </main>
  )
}
