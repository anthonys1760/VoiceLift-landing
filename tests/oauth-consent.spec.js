import { expect, test } from '@playwright/test'

test('oauth consent page loads as a static HTML asset', async ({ page, request }) => {
  const response = await request.get('/oauth/consent.html')
  expect(response.status()).toBe(200)

  await page.goto('/oauth/consent.html')

  await expect(page.getByRole('heading', { name: 'Connect an app to VoiceLift' })).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
  await expect(page.locator('#status')).not.toHaveText(
    'This page needs the VoiceLift publishable key on the hosted copy.',
  )
})
