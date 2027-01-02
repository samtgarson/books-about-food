import { expect, test } from '../test'

test.describe('Sign in', () => {
  test('explains when a magic link has expired', async ({ page }) => {
    const params = new URLSearchParams({
      token: 'expired',
      callbackURL: '/',
      errorCallbackURL: '/auth/sign-in?callbackUrl=%2F'
    })
    await page.goto(`/api/auth/magic-link/verify?${params}`)

    await expect(
      page.getByText('That link has expired or has already been used')
    ).toBeVisible()
    await expect(page.getByLabel('Email Address')).toBeVisible()
  })
})
