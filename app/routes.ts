import {
  index,
  layout,
  type RouteConfig,
  route,
} from "@react-router/dev/routes"

export default [
  layout("./content/routes/layout.tsx", [
    index("./content/routes/home.tsx"),
    route("privacy", "./content/routes/privacy.tsx"),
    route("terms-and-conditions", "./content/routes/terms-and-conditions.tsx"),
  ]),

  route("user", "./user/routes/user.tsx"),
  route("login", "./auth/routes/login.tsx"),
  route("logout", "./auth/routes/logout.tsx"),
  route("auth/github/login", "./auth/routes/github-login.tsx"),
  route("auth/github/callback", "./auth/routes/github-callback.tsx"),
  route("action/set-theme", "./core/routes/action.set-theme.ts"),

  // Non-production routes
  route("emails/sent", "./email/routes/sent.ts"),

  // Catch-all 404 — must be last so it only matches unhandled paths
  route("*", "./core/routes/not-found.tsx"),
] satisfies RouteConfig
