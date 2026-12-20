import { expect, test } from '@playwright/test'

const FORMSPREE_URL = 'https://formspree.io/f/mqpbzldn'
const JOIN_URL = 'https://testflight.apple.com/join/jyGqQSZB'
const UTM_PATH =
  '/?utm_source=testsrc&utm_medium=testmed&utm_campaign=testcamp&utm_content=testcnt'

async function blockLiveFormspree(page) {
  await page.route('https://formspree.io/**', async (route) => {
    throw new Error(`Unmocked Formspree request blocked: ${route.request().url()}`)
  })
}

async function mockFormspree(page, respond) {
  const requests = []
  await page.unroute('https://formspree.io/**')
  await page.route('https://formspree.io/**', async (route) => {
    const request = route.request()
    const url = request.url()
    if (url.split('?')[0] !== FORMSPREE_URL) {
      throw new Error(`Unexpected Formspree URL: ${url}`)
    }
    requests.push({
      url,
      method: request.method(),
      headers: request.headers(),
      body: request.postDataJSON(),
    })
    await respond(route, request)
  })
  return requests
}

async function stubAnalytics(page) {
  await page.route('https://www.googletagmanager.com/**', (route) =>
    route.fulfill({ status: 204, body: '' }),
  )
  await page.addInitScript(() => {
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

function waitlistEventNames(events) {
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
  await blockLiveFormspree(page)
})

test('primary CTAs are TestFlight, not Formspree', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#hero-cta a.btn')).toHaveAttribute('href', JOIN_URL)
  await expect(page.locator('#waitlist a.btn')).toHaveAttribute('href', JOIN_URL)
  await expect(page.locator('#hero-form')).toHaveCount(0)
  await expect(page.locator('#waitlist form')).toHaveCount(0)
})

test('footer App Store form posts to Formspree, shows success on 200, and fires GA4 waitlist_submit', async ({
  page,
}) => {
  const requests = await mockFormspree(page, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true }),
    })
  })

  await page.goto(UTM_PATH)
  const form = page.locator('#footer-signup')
  await expect(form).toContainText('Not on iPhone yet')
  await expect(form).toContainText('Get an email when VoiceLift is on the App Store.')
  await form.locator('input[name="email"]').fill('footer@example.com')
  await form.locator('button[type="submit"]').click()

  await expect(page.locator('.site-footer .success-panel')).toContainText('You’re on the list.')
  expect(requests).toHaveLength(1)
  expect(requests[0].url).toBe(FORMSPREE_URL)
  expect(requests[0].method).toBe('POST')
  expect(requests[0].headers.accept).toContain('application/json')
  expect(requests[0].body).toMatchObject({
    email: 'footer@example.com',
    _gotcha: '',
    location: 'footer',
    source: 'footer',
    form_location: 'footer',
    intent: 'app_store_updates',
    utm_source: 'testsrc',
    utm_medium: 'testmed',
    utm_campaign: 'testcamp',
    utm_content: 'testcnt',
  })

  const events = await page.evaluate(() => window.__ga4Events)
  expect(waitlistEventNames(events)).toContain('waitlist_submit')
})

test('footer form keeps input on 500', async ({ page }) => {
  await mockFormspree(page, async (route) => {
    await route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'server' }),
    })
  })

  await page.goto('/')
  const form = page.locator('#footer-signup')
  await form.locator('input[name="email"]').fill('keep-me@example.com')
  await form.locator('button[type="submit"]').click()

  await expect(form.locator('.form-alert')).toContainText('You’re not on the list yet.')
  await expect(form.locator('input[name="email"]')).toHaveValue('keep-me@example.com')
})

test('honeypot blocks live Formspree submission on the footer form', async ({ page }) => {
  const requests = await mockFormspree(page, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true }),
    })
  })

  await page.goto('/')
  const form = page.locator('#footer-signup')
  await form.locator('input[name="email"]').fill('bot@example.com')
  await form.locator('input[name="company_website"]').fill('https://spam.example')
  await form.locator('button[type="submit"]').click()

  await expect(page.locator('.site-footer .success-panel')).toContainText('You’re on the list.')
  expect(requests).toHaveLength(0)

  const events = await page.evaluate(() => window.__ga4Events)
  expect(waitlistEventNames(events)).not.toContain('waitlist_submit')
})
