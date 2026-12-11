import { expect, test } from '@playwright/test'

const FORMSPREE_URL = 'https://formspree.io/f/mqpbzldn'

async function stubAnalytics(page) {
  await page.route('https://www.googletagmanager.com/**', (route) =>
    route.fulfill({ status: 204, body: '' }),
  )
}

async function mockFormspree(page) {
  const requests = []
  await page.route('https://formspree.io/**', async (route) => {
    const request = route.request()
    requests.push({
      url: request.url().split('?')[0],
      method: request.method(),
      body: request.postDataJSON(),
    })
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true }),
    })
  })
  return requests
}

test.beforeEach(async ({ page }) => {
  await stubAnalytics(page)
})

test('assistant section sits between phone and Motra and uses exact copy', async ({ page }) => {
  await page.goto('/')
  const order = await page.evaluate(() => {
    const sections = [...document.querySelectorAll('main > section, main > header')]
    return sections.map((el) => el.id)
  })
  expect(order.indexOf('iphone')).toBeGreaterThan(-1)
  expect(order.indexOf('assistant')).toBe(order.indexOf('iphone') + 1)
  expect(order.indexOf('motra')).toBe(order.indexOf('assistant') + 1)

  const section = page.locator('#assistant')
  await expect(section.locator('.pill')).toHaveText('Coming soon')
  await expect(section.locator('#h-assistant')).toHaveText('Ask your AI about your lifts.')
  await expect(section.locator('.lede')).toContainText('VoiceLift MCP')
  await expect(section.locator('.lede .assist-brand')).toHaveText('VoiceLift MCP')
  await expect(section.locator('.lede .assist-brand')).toHaveCSS('color', 'rgb(232, 255, 71)')
  await expect(section.locator('.lede')).toContainText(
    'Logging sets and building templates from your AI is on the roadmap.',
  )
  await expect(section.locator('.assist-proof li').nth(1)).toContainText(
    'Read only for now: it answers questions today. Write access is on the roadmap.',
  )
  await expect(section.locator('#assistant-form button[type="submit"]')).toHaveText('Get notified.')
  await expect(section.locator('.fine')).toHaveText(
    'Email only. One note when the AI connection opens up. No spam.',
  )
  await expect(section.locator('.src')).toHaveText(
    'In development. VoiceLift is not affiliated with Anthropic.',
  )
  await expect(page.locator('.nl a[href="/#assistant"]')).toHaveText('AI assistant')
})

test('assistant waitlist form posts to Formspree with an assistant source tag', async ({ page }) => {
  const requests = await mockFormspree(page)
  await page.goto('/')
  const form = page.locator('#assistant-form')
  await form.locator('input[name="email"]').fill('assistant@example.com')
  await form.locator('button[type="submit"]').click()

  await expect(page.locator('#assistant .success-panel')).toContainText('You’re on the list.')
  expect(requests).toHaveLength(1)
  expect(requests[0].url).toBe(FORMSPREE_URL)
  expect(requests[0].method).toBe('POST')
  expect(requests[0].body).toMatchObject({
    email: 'assistant@example.com',
    location: 'assistant',
    source: 'assistant',
    form_location: 'assistant',
  })
})

test('assistant section is two columns on desktop and stacked in spec order on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')
  const desktop = await page.locator('#assistant .assist').evaluate((el) => {
    const copy = el.querySelector('.assist-copy').getBoundingClientRect()
    const mock = el.querySelector('.assist-mock').getBoundingClientRect()
    return {
      columns: getComputedStyle(el).gridTemplateColumns,
      copyX: copy.x,
      mockX: mock.x,
      copyY: copy.y,
      mockY: mock.y,
    }
  })
  expect(desktop.mockX).toBeGreaterThan(desktop.copyX)
  expect(Math.abs(desktop.copyY - desktop.mockY)).toBeLessThan(8)

  await page.setViewportSize({ width: 390, height: 844 })
  const tops = await page.locator('#assistant').evaluate((el) => {
    const pick = (sel) => el.querySelector(sel).getBoundingClientRect().top
    return {
      pill: pick('.pill'),
      h2: pick('h2'),
      body: pick('.lede'),
      mock: pick('.assist-mock'),
      proof: pick('.assist-proof'),
      cta: pick('.assist-cta'),
    }
  })
  expect(tops.pill).toBeLessThan(tops.h2)
  expect(tops.h2).toBeLessThan(tops.body)
  expect(tops.body).toBeLessThan(tops.mock)
  expect(tops.mock).toBeLessThan(tops.proof)
  expect(tops.proof).toBeLessThan(tops.cta)

  const formMetrics = await page.locator('#assistant .form').evaluate((el) => {
    const input = el.querySelector('input.in').getBoundingClientRect()
    const btn = el.querySelector('.btn').getBoundingClientRect()
    const form = el.getBoundingClientRect()
    const cs = getComputedStyle(el)
    return {
      flexDirection: cs.flexDirection,
      formHeight: form.height,
      inputHeight: input.height,
      buttonHeight: btn.height,
      inputX: input.x,
      buttonX: btn.x,
    }
  })
  expect(formMetrics.flexDirection).toBe('row')
  expect(formMetrics.buttonX).toBeGreaterThan(formMetrics.inputX)
  expect(formMetrics.inputHeight).toBeGreaterThanOrEqual(40)
  expect(formMetrics.buttonHeight).toBeGreaterThanOrEqual(40)
  expect(Math.abs(formMetrics.inputHeight - formMetrics.buttonHeight)).toBeLessThanOrEqual(8)
})

test('assistant mock card is decorative HTML with an accessible label', async ({ page }) => {
  await page.goto('/')
  const mock = page.locator('#assistant .assist-mock')
  await expect(mock).toHaveAttribute('role', 'img')
  await expect(mock).toHaveAttribute(
    'aria-label',
    /Summarize my workout today.*Machine High Row 300, Row 225/,
  )
  await expect(mock.locator('.assist-card')).toHaveAttribute('aria-hidden', 'true')
  await expect(page.locator('#assistant')).not.toContainText('ChatGPT')
})
