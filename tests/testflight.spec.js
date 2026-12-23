import { expect, test } from '@playwright/test'

const JOIN_URL = 'https://testflight.apple.com/join/jyGqQSZB'

async function stubAnalytics(page) {
  await page.route('https://www.googletagmanager.com/**', (route) =>
    route.fulfill({ status: 204, body: '' }),
  )
}

function ctaEventNames(events) {
  return events
    .map((entry) => {
      const first = entry[0]
      if (first && typeof first === 'object' && first[0] === 'event') return first[1]
      if (first === 'event') return entry[1]
      return null
    })
    .filter(Boolean)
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

test('primary CTAs open the public TestFlight join link in a new tab', async ({ page }) => {
  await page.goto('/')

  const navCta = page.locator('.nl a.btn')
  await expect(navCta).toHaveText('Join TestFlight')
  await expect(navCta).toHaveAttribute('href', JOIN_URL)
  await expect(navCta).toHaveAttribute('target', '_blank')
  await expect(navCta).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(navCta).toHaveAttribute('data-cta', 'nav')

  const heroCta = page.locator('#hero-cta a.btn')
  await expect(heroCta).toHaveText('Join TestFlight')
  await expect(heroCta).toHaveAttribute('href', JOIN_URL)
  await expect(heroCta).toHaveAttribute('target', '_blank')
  await expect(heroCta).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(heroCta).toHaveAttribute('data-cta', 'hero')

  const bottomCta = page.locator('.tf-final-cta a.btn')
  await expect(bottomCta).toHaveText('Join TestFlight')
  await expect(bottomCta).toHaveAttribute('href', JOIN_URL)
  await expect(bottomCta).toHaveAttribute('target', '_blank')
  await expect(bottomCta).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(bottomCta).toHaveAttribute('data-cta', 'bottom')

  const stickyCta = page.locator('#sticky a.btn')
  await expect(stickyCta).toHaveText('Join TestFlight')
  await expect(stickyCta).toHaveAttribute('href', JOIN_URL)
  await expect(stickyCta).toHaveAttribute('target', '_blank')
  await expect(stickyCta).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(stickyCta).toHaveAttribute('data-cta', 'sticky')
})

test('Formspree is not used on primary CTAs and TestFlight is wired', async ({ page }) => {
  await page.goto('/')

  await expect(page.locator('#hero-form')).toHaveCount(0)
  await expect(page.locator('#waitlist form')).toHaveCount(0)
  await expect(page.locator('#hero-cta a.btn')).toHaveAttribute('href', JOIN_URL)
  await expect(page.locator('#waitlist a.btn')).toHaveAttribute('href', JOIN_URL)
  await expect(page.locator('a[href*="formspree.io"]')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Join TestFlight', exact: true }).first()).toHaveAttribute('href', JOIN_URL)
  await expect(page.getByRole('button', { name: /Request an invite|Email me the link|Request invite/i })).toHaveCount(0)
  await expect(page.locator('#h-join')).toHaveText('Join TestFlight.')
  await expect(page.locator('#waitlist')).toContainText(
    'The public beta is open now on iPhone and Apple Watch via Apple TestFlight. No invite wait required.',
  )
})

function captureGa4(page) {
  return page.addInitScript(() => {
    window.__ga4Events = []
    window.dataLayer = window.dataLayer || []
    const originalPush = window.dataLayer.push.bind(window.dataLayer)
    window.dataLayer.push = function pushWrapped(...args) {
      window.__ga4Events.push(args)
      return originalPush(...args)
    }
    window.gtag = function gtag() {
      window.dataLayer.push(arguments)
    }
  })
}

function testflightClickEvents(events) {
  return events
    .map((entry) => {
      const first = entry[0]
      if (first && typeof first === 'object' && first[0] === 'event' && first[1] === 'testflight_click') {
        return first[2] || {}
      }
      if (first === 'event' && entry[1] === 'testflight_click') return entry[2] || {}
      return null
    })
    .filter(Boolean)
}

test('TestFlight CTA clicks fire GA4 testflight_click with placement', async ({ page }) => {
  await captureGa4(page)
  await page.goto('/')

  const cases = [
    { selector: '.nl a.btn', placement: 'nav' },
    { selector: '#hero-cta a.btn', placement: 'hero' },
    { selector: '.tf-final-cta a.btn', placement: 'bottom' },
    { selector: '#sticky a.btn', placement: 'sticky' },
  ]

  for (const { selector, placement } of cases) {
    await page.evaluate(() => {
      window.__ga4Events = []
    })
    // Dispatch a bubbling click so hidden placements (mobile sticky) still hit the
    // document-level TestFlight tracker without opening a new tab.
    await page.locator(selector).evaluate((el) => {
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }))
    })
    const events = await page.evaluate(() => window.__ga4Events)
    expect(ctaEventNames(events)).toContain('testflight_click')
    expect(ctaEventNames(events)).not.toContain('waitlist_cta_click')
    const payload = testflightClickEvents(events)[0]
    expect(payload).toMatchObject({
      placement,
      link_url: JOIN_URL,
      page_path: '/',
      transport_type: 'beacon',
    })
  }
})

test('MCP Connect now does not fire testflight_click', async ({ page }) => {
  await captureGa4(page)
  await page.goto('/')
  await page.getByRole('link', { name: 'Connect now' }).click()
  const events = await page.evaluate(() => window.__ga4Events)
  expect(ctaEventNames(events)).not.toContain('testflight_click')
  expect(ctaEventNames(events)).not.toContain('waitlist_cta_click')
})

test('blog inline TestFlight links fire testflight_click with blog_inline placement', async ({
  page,
}) => {
  await captureGa4(page)
  await page.goto('/blog/motra-joining-whoop-apple-watch')
  const inline = page.locator('.blog-post-content a[href*="testflight.apple.com"]').first()
  await expect(inline).toBeVisible()
  await inline.click({ modifiers: ['ControlOrMeta'] })
  const events = await page.evaluate(() => window.__ga4Events)
  expect(ctaEventNames(events)).toContain('testflight_click')
  const payload = testflightClickEvents(events)[0]
  expect(payload).toMatchObject({
    placement: 'blog_inline',
    link_url: JOIN_URL,
    page_path: '/blog/motra-joining-whoop-apple-watch',
    transport_type: 'beacon',
  })
})
