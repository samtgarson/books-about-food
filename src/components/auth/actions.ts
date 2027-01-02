'use server'

import { headers } from 'next/headers'
import { auth } from 'src/auth'
import { signInUrl } from 'src/lib/auth/sign-in-errors'

export async function emailSignIn({
  email,
  redirect
}: {
  email: string
  redirect?: string
}) {
  const callbackURL = redirect || '/'
  await (
    auth.api as unknown as {
      signInMagicLink: (opts: {
        body: {
          email: string
          callbackURL: string
          errorCallbackURL: string
        }
        headers: Headers
      }) => Promise<unknown>
    }
  ).signInMagicLink({
    body: {
      email,
      callbackURL,
      errorCallbackURL: signInUrl({ callbackUrl: callbackURL })
    },
    headers: await headers()
  })
}

export async function signOut() {
  await auth.api.signOut({
    headers: await headers()
  })
}
