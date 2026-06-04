import { redirect } from "react-router"
import { envContext } from "@/core/context"
import type { Route } from "./+types/github-login"

export async function loader({ request, context }: Route.LoaderArgs) {
  const env = context.get(envContext)
  const clientId = env.GITHUB_CLIENT_ID

  if (!clientId) {
    throw new Error("GITHUB_CLIENT_ID is not set")
  }

  const url = new URL(request.url)
  const redirectUri = `${url.origin}/auth/github/callback`

  const githubAuthUrl = new URL("https://github.com/login/oauth/authorize")
  githubAuthUrl.searchParams.set("client_id", clientId)
  githubAuthUrl.searchParams.set("redirect_uri", redirectUri)
  githubAuthUrl.searchParams.set("scope", "user:email")
  githubAuthUrl.searchParams.set("allow_signup", "true")

  // Generate a random state and pass it in the URL (ideally we should store this in a cookie to verify in callback, but for simplicity we just pass it)
  // To be fully secure against CSRF, you would set a cookie here.
  const state = Math.random().toString(36).substring(2)
  githubAuthUrl.searchParams.set("state", state)

  return redirect(githubAuthUrl.toString(), {
    headers: {
      "Set-Cookie": `github_oauth_state=${state}; Path=/; HttpOnly; SameSite=Lax; Max-Age=600`,
    },
  })
}
