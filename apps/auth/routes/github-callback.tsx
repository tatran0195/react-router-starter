import { redirect } from "react-router"
import { authContext } from "@/auth/context"
import { envContext } from "@/core/context"
import { dbContext } from "@/db/context"
import { getOrCreateUserByEmail } from "@/user"
import type { Route } from "./+types/github-callback"

interface GitHubAccessTokenResponse {
  access_token: string
  token_type: string
  scope: string
}

interface GitHubEmailResponse {
  email: string
  primary: boolean
  verified: boolean
  visibility: string | null
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const db = context.get(dbContext)
  const { session, commitSession } = context.get(authContext)
  const env = context.get(envContext)

  const clientId = env.GITHUB_CLIENT_ID
  const clientSecret = env.GITHUB_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    throw new Error("GitHub credentials are not set")
  }

  const url = new URL(request.url)
  const code = url.searchParams.get("code")
  const state = url.searchParams.get("state")

  // Verify state
  const cookieHeader = request.headers.get("Cookie")
  const cookies = Object.fromEntries(
    cookieHeader?.split("; ").map((c) => c.split("=")) ?? [],
  )
  const storedState = cookies["github_oauth_state"]

  if (!code || !state || state !== storedState) {
    return redirect("/login?error=Invalid+OAuth+State")
  }

  // Exchange code for token
  const tokenResponse = await fetch(
    "https://github.com/login/oauth/access_token",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: `${url.origin}/auth/github/callback`,
      }),
    },
  )

  if (!tokenResponse.ok) {
    return redirect("/login?error=Failed+to+exchange+token")
  }

  const tokenData = (await tokenResponse.json()) as GitHubAccessTokenResponse

  if (!tokenData.access_token) {
    return redirect("/login?error=No+access+token+received")
  }

  // Get user emails
  const emailsResponse = await fetch("https://api.github.com/user/emails", {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      "User-Agent": "PageZERO-App",
    },
  })

  if (!emailsResponse.ok) {
    return redirect("/login?error=Failed+to+fetch+user+emails")
  }

  const emails = (await emailsResponse.json()) as GitHubEmailResponse[]

  // Find primary and verified email
  const primaryEmail = emails.find((email) => email.primary && email.verified)

  if (!primaryEmail) {
    return redirect("/login?error=No+verified+primary+email+found+on+GitHub")
  }

  // Login or create user
  const user = await getOrCreateUserByEmail(db, primaryEmail.email)

  session.set("userId", `${user.id}`)

  return redirect("/", {
    headers: {
      "Set-Cookie": await commitSession(session),
    },
  })
}
