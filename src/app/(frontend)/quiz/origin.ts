import { appUrl } from 'src/utils/app-url'

export function quizOrigin() {
  const domain = process.env.RAILWAY_PUBLIC_DOMAIN
  if (domain && process.env.RAILWAY_ENVIRONMENT_NAME?.startsWith('pr-'))
    return new URL(`https://${domain}`)
  return new URL(appUrl())
}
