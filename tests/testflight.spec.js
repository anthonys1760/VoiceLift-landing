import { expect, test } from '@playwright/test'

const JOIN_URL = 'https://testflight.apple.com/join/example'

async function stubAnalytics(page) {
  await page.route('https://www.googletagmanager.com/**', (route) =>
    route.fulfill({ status: 204, body: '' }),
  )
}

test.beforeEach(async ({ page }) => {
  await stubAnalytics(page)
})

test('MCP announcement banner is on home and privacy', async ({ page }) => {
  await page.goto('/')
  const banner = page.locator('.tf-banner')
  await expect(banner).toBeVisible()
  await expect(banner).toHaveAttribute('role', 'region')
  await expect(banner).toHaveAttribute('aria-labelledby', 'mcp-banner-msg')
  await expect(banner).toContainText('VoiceLift MCP write is now live.')
  await expect(banner.getByRole('link', { name: 'Connect now' })).toHaveAttribute('href', /#assistant$/)

  await page.goto('/privacy')
  await expect(page.locator('.tf-banner')).toBeVisible()
})

test('without TESTFLIGHT_URL, primary CTAs go to the join form', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.nl a.btn')).toHaveText('Request an invite')
  await expect(page.locator('.nl a.btn')).toHaveAttribute('href', /#waitlist$/)
  await expect(page.locator('#hero-form button[type="submit"]')).toHaveText('Request invite')
  await expect(page.locator('#h-join')).toHaveText('Join the TestFlight beta.')
  await expect(page.locator('.tf-hero-cta')).toHaveCount(0)
})

test('with TESTFLIGHT_URL set, banner and primary CTAs open it in a new tab', async ({ page }) => {
  await page.addInitScript((url) => {
    window.__VL_TESTFLIGHT_URL = url
  }, JOIN_URL)

  await page.goto('/')
  const navCta = page.locator('.nl a.btn')
  await expect(navCta).toHaveText('Get TestFlight')
  await expect(navCta).toHaveAttribute('href', JOIN_URL)
  await expect(navCta).toHaveAttribute('target', '_blank')
  await expect(navCta).toHaveAttribute('rel', 'noopener noreferrer')

  const heroCta = page.locator('.tf-hero-cta a.btn')
  await expect(heroCta).toHaveAttribute('href', JOIN_URL)
  await expect(heroCta).toHaveAttribute('target', '_blank')
  await expect(heroCta).toHaveAttribute('data-cta', 'hero')

  await expect(page.locator('#hero-form button[type="submit"]')).toHaveText('Email me the link')
  await expect(page.locator('#waitlist form button[type="submit"]')).toHaveText('Email me the link')
  await expect(page.locator('.tf-final-cta a.btn')).toHaveAttribute('href', JOIN_URL)
  await expect(page.locator('.tf-final-cta a.btn')).toHaveAttribute('data-cta', 'bottom')
})
