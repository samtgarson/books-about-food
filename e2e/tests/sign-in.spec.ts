import { expect, test } from '../test'

test.describe('Sign in', () => {
  test('explains when a magic link has expired', async ({ page }) => {
    const params = new URLSearchParams({
      token: 'expired',
      callbackURL: '/',
      errorCallbackURL: '/auth/sign-in?callbackUrl=%2F'
    })
    const response = await page.request.get(
      `/api/auth/magic-link/verify?${params}`,
      { maxRedirects: 0 }
    )

    // Previews share production's BASE_URL, so the redirect points at the live
    // site. Follow it on the site under test instead.
    const { pathname, search } = new URL(
      response.headers().location,
      response.url()
    )
    await page.goto(pathname + search)

    await expect(
      page.getByText('That link has expired or has already been used')
    ).toBeVisible()
    await expect(page.getByLabel('Email Address')).toBeVisible()
  })
})
