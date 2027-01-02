import { toNextJsHandler } from 'better-auth/next-js'
import { NextResponse } from 'next/server'
import { auth } from 'src/auth'
import { signInErrorCode, signInUrl } from 'src/lib/auth/sign-in-errors'

const handler = toNextJsHandler(auth)

// People open these URLs directly in the browser, so a failure needs to show
// them a page. Better Auth replies with JSON, or nothing at all if it crashes.
const browserPaths = ['/api/auth/magic-link/verify', '/api/auth/callback/']

export async function GET(request: Request) {
  const response = await handler.GET(request)
  const { pathname, searchParams } = new URL(request.url)
  const isBrowserPath = browserPaths.some((path) => pathname.startsWith(path))
  if (response.status < 400 || !isBrowserPath) return response

  return new NextResponse(null, {
    status: 302,
    headers: {
      Location: signInUrl({
        callbackUrl: searchParams.get('callbackURL') ?? '/',
        error: signInErrorCode(response.status)
      })
    }
  })
}

export const { POST } = handler
