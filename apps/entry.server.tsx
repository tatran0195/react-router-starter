import { renderToReadableStream } from "react-dom/server"
import type { EntryContext } from "react-router"
import { ServerRouter } from "react-router"

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  reactRouterContext: EntryContext,
  // loadContext: AppLoadContext,
) {
  const body = await renderToReadableStream(
    <ServerRouter context={reactRouterContext} url={request.url} />,
    {
      signal: request.signal,
      onError(error: unknown) {
        // Log streaming rendering errors from inside the shell
        console.error(error)
        responseStatusCode = 500
      },
    },
  )
  // Await full render before sending to prevent Flash of Unstyled Content (FOUC).
  // Without this, the browser may receive and paint HTML chunks before the
  // <link rel="stylesheet"> in <head> is processed, causing visible flicker.
  await body.allReady

  responseHeaders.set("Content-Type", "text/html")
  return new Response(body, {
    headers: responseHeaders,
    status: responseStatusCode,
  })
}

export function handleError(error: unknown) {
  console.error(error)
}
