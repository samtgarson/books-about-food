import { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ErrorMessage } from 'src/components/atoms/error-message'
import { SignInButtons } from 'src/components/auth/sign-in-buttons'
import { Logo } from 'src/components/nav/logo'
import { signInErrorMessage } from 'src/lib/auth/sign-in-errors'
import { getSessionUser } from 'src/utils/user'

export const metadata: Metadata = {
  title: 'Sign In'
}

export default async function SignInPage(props: PageProps<'/auth/sign-in'>) {
  const searchParams = await props.searchParams
  const { callbackUrl = '/', error } = searchParams ?? {}

  // For example, opening a magic link a second time after it logged you in
  if (error && (await getSessionUser())) redirect('/')

  return (
    <div className="flex flex-col gap-8">
      <Link href="/" className="mb-16 block">
        <Logo />
      </Link>
      {error && (
        <ErrorMessage className="max-w-xl">
          {signInErrorMessage(`${error}`)}
        </ErrorMessage>
      )}
      <SignInButtons callbackUrl={`${callbackUrl}`} />
    </div>
  )
}
