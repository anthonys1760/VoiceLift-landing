import { expect, test } from '@playwright/test'

const FORMSPREE_URL = 'https://formspree.io/f/mqpbzldn'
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

test('hero form posts to Formspree, shows success on 200, and keeps input on 500', async ({
  page,
}) => {
  let release
  const gate = new Promise((resolve) => {
    release = resolve
  })
  const requests = await mockFormspree(page, async (route) => {
    await gate
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true }),
    })
  })

  await page.goto(UTM_PATH)
  const form = page.locator('#hero-form')
  await form.locator('input[name="email"]').fill('hero@example.com')
  await form.locator('input[name="motra_status"]').check()
  const submit = form.locator('button[type="submit"]')
  await submit.click()

  await expect(submit).toBeDisabled()
  await expect(submit).toHaveText('Sending…')
  release()

  await expect(page.locator('.hero .success-panel')).toContainText('You’re on the list.')
  expect(requests).toHaveLength(1)
  expect(requests[0].url).toBe(FORMSPREE_URL)
  expect(requests[0].method).toBe('POST')
  expect(requests[0].headers.accept).toContain('application/json')
  expect(requests[0].headers['content-type']).toContain('application/json')
  expect(requests[0].body).toMatchObject({
    email: 'hero@example.com',
    _gotcha: '',
    uses_watch: 'yes',
    motra_status: 'current',
    watch_priority: '',
    location: 'hero',
    source: 'hero',
    form_location: 'hero',
    utm_source: 'testsrc',
    utm_medium: 'testmed',
    utm_campaign: 'testcamp',
    utm_content: 'testcnt',
  })

  const errorRequests = await mockFormspree(page, async (route) => {
    await route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'server' }),
    })
  })

  await page.evaluate(() => localStorage.removeItem('vl_first_touch'))
  await page.goto(UTM_PATH)
  const hero = page.locator('#hero-form')
  await hero.locator('input[name="email"]').fill('keep-me@example.com')
  await hero.locator('button[type="submit"]').click()

  await expect(hero.locator('.form-alert')).toContainText('You’re not on the list yet.')
  await expect(hero.locator('input[name="email"]')).toHaveValue('keep-me@example.com')
  expect(errorRequests).toHaveLength(1)
  expect(errorRequests[0].url).toBe(FORMSPREE_URL)
  expect(errorRequests[0].body.email).toBe('keep-me@example.com')
  expect(errorRequests[0].body.location).toBe('hero')
})

test('hero form shows a helpful error on network failure without losing input', async ({
  page,
}) => {
  const requests = await mockFormspree(page, async (route) => {
    await route.abort('failed')
  })

  await page.goto('/')
  const form = page.locator('#hero-form')
  await form.locator('input[name="email"]').fill('network@example.com')
  await form.locator('button[type="submit"]').click()

  await expect(form.locator('.form-alert')).toContainText('Try again')
  await expect(form.locator('input[name="email"]')).toHaveValue('network@example.com')
  expect(requests).toHaveLength(1)
})

test('bottom waitlist form posts watch_priority, succeeds, and fires GA4 waitlist_submit', async ({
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
  const form = page.locator('#waitlist form')
  await form.locator('input[name="email"]').fill('bottom@example.com')
  await form.locator('input[name="uses_watch"]').uncheck()
  await expect(form.locator('input[name="watch_priority"][value="reliable_watch_sync"]')).toBeVisible()
  await expect(form.getByText('Reliable Watch sync', { exact: true })).toBeVisible()
  await expect(form.getByText('Tap first logging', { exact: true })).toBeVisible()
  await form.locator('input[name="watch_priority"][value="watch_voice_logging"]').check()
  await form.locator('button[type="submit"]').click()

  await expect(page.locator('#waitlist .success-panel')).toContainText('You’re on the list.')
  expect(requests).toHaveLength(1)
  expect(requests[0].url).toBe(FORMSPREE_URL)
  expect(requests[0].method).toBe('POST')
  expect(requests[0].headers.accept).toContain('application/json')
  expect(requests[0].body).toMatchObject({
    email: 'bottom@example.com',
    _gotcha: '',
    uses_watch: 'no',
    motra_status: 'no',
    watch_priority: 'watch_voice_logging',
    location: 'bottom',
    source: 'bottom',
    form_location: 'final',
    utm_source: 'testsrc',
    utm_medium: 'testmed',
    utm_campaign: 'testcamp',
    utm_content: 'testcnt',
  })

  const events = await page.evaluate(() => window.__ga4Events)
  expect(waitlistEventNames(events)).toContain('waitlist_submit')
})

test('honeypot blocks live Formspree submission', async ({ page }) => {
  const requests = await mockFormspree(page, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true }),
    })
  })

  await page.goto('/')
  const form = page.locator('#hero-form')
  await form.locator('input[name="email"]').fill('bot@example.com')
  await form.locator('input[name="company_website"]').fill('https://spam.example')
  await form.locator('button[type="submit"]').click()

  await expect(page.locator('.hero .success-panel')).toContainText('You’re on the list.')
  expect(requests).toHaveLength(0)

  const events = await page.evaluate(() => window.__ga4Events)
  expect(waitlistEventNames(events)).not.toContain('waitlist_submit')
})
