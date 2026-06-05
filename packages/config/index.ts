import type { CoreConfig } from "@/core"
import type { EmailConfig } from "@/email"
import type { PermissionsConfig } from "@/permissions"

export const userRoles = ["premium", "elite"] as const

export type Config = CoreConfig & EmailConfig & PermissionsConfig

const config: Config = {
  core: {
    supportEmail: "support@yourdomain.com",
    websiteUrl: "https://www.yourdomain.com",
    projectName: "Your App",
    darkMode: true,
    appTitle: "Your App - Your tagline here",
  },
  email: {
    from: "Acme <onboarding@resend.dev>",
  },
  permissions: {
    roleToPermissions: {
      premium: {
        viewPremiumContent: true,
      },
      elite: {
        viewPremiumContent: true,
        viewEliteContent: true,
      },
    },
  },
}

export default config
