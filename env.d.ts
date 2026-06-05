/// <reference types="vite/client" />

declare global {
  interface ImportMetaEnv {
    readonly OTP_SECRET: string
    readonly SESSION_COOKIE_SECRET: string
    readonly RESEND_API_KEY: string
    readonly POLAR_WEBHOOK_SECRET: string
    readonly GITHUB_CLIENT_ID: string
    readonly GITHUB_CLIENT_SECRET: string
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv
  }

  namespace NodeJS {
    interface ProcessEnv {
      NODE_ENV: "development" | "production" | "test"
      OTP_SECRET: string
      SESSION_COOKIE_SECRET: string
      RESEND_API_KEY: string
      POLAR_WEBHOOK_SECRET: string
      GITHUB_CLIENT_ID: string
      GITHUB_CLIENT_SECRET: string
    }
  }
}

declare module "bun" {
  interface Env {
    OTP_SECRET: string
    SESSION_COOKIE_SECRET: string
    RESEND_API_KEY: string
    POLAR_WEBHOOK_SECRET: string
    GITHUB_CLIENT_ID: string
    GITHUB_CLIENT_SECRET: string
  }
}

export {}
