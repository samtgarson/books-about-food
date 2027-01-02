export const signInPath = '/auth/sign-in'

const defaultMessage = 'Something went wrong logging you in. Please try again.'

const messages: Record<string, string> = {
  INVALID_TOKEN:
    'That link has expired or has already been used. Enter your email and we\u2019ll send you a new one.',
  access_denied:
    'Google login was cancelled. Try again, or use your email instead.',
  account_not_linked:
    'To confirm your identity, sign in with the same account you used originally and connect your new account in the settings page.',
  too_many_attempts: 'Too many attempts. Please wait a minute and try again.'
}

export function signInErrorMessage(code: string) {
  return Object.hasOwn(messages, code) ? messages[code] : defaultMessage
}

export function signInErrorCode(status: number) {
  return status === 429 ? 'too_many_attempts' : 'sign_in_failed'
}

export function signInUrl(params: { callbackUrl?: string; error?: string }) {
  const search = new URLSearchParams(params)
  return `${signInPath}?${search}`
}
