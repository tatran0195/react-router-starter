import type { Config } from "@react-router/dev/config"

export default {
  ssr: true,
  future: {
    v8_viteEnvironmentApi: true,
    v8_middleware: true,
    v8_passThroughRequests: true,
    v8_trailingSlashAwareDataRequests: true,
    v8_splitRouteModules: true,
    unstable_optimizeDeps: true,
    unstable_previewServerPrerendering: true,
  },
  appDirectory: "apps",
} satisfies Config
