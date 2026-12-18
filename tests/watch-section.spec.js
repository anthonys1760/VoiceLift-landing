import { expect, test } from '@playwright/test'

const WATCH_HEADING = 'Leave your phone in the locker.'
const WATCH_SHOTS = ['watch-confirm.webp', 'watch-tap-log.webp', 'watch-logged-sets.webp', 'watch-rest-timer.webp']
const DASH_RE = /[-–—]/

async function stubAnalytics(page) {
  await page.route('https://www.googletagmanager.com/**', (route) =>
    route.fulfill({ status: 204, body: '' }),
  )
  await page.route('https://www.google-analytics.com/**', (route) =>
    route.fulfill({ status: 204, body: '' }),
  )
}

test.beforeEach(async ({ page }) => {
  await stubAnalytics(page)
})

test('merged Watch heading appears once and legacy watch-first hash still lands there', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: WATCH_HEADING })).toHaveCount(1)
  await expect(page.locator('#watch-first')).toHaveCount(0)
  await expect(page.locator('#watch')).toHaveCount(1)

  await page.goto('/#watch-first')
  await expect
    .poll(async () =>
      page.evaluate(() => {
        const el = document.getElementById('watch')
        if (!el) return false
        const top = el.getBoundingClientRect().top
        return top >= 0 && top < 220
      }),
    )
    .toBe(true)
})

test('new Watch screenshots load with a painted width', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' })
  await page.locator('#watch').scrollIntoViewIfNeeded()

  for (const file of WATCH_SHOTS) {
    const img = page.locator(`#watch img[src$="${file}"]`)
    await img.scrollIntoViewIfNeeded()
    await expect(img).toBeVisible()
    await img.evaluate((el) => {
      if ('loading' in el) el.loading = 'eager'
    })
    await expect
      .poll(async () => img.evaluate((el) => el.naturalWidth), { timeout: 10_000 })
      .toBeGreaterThan(0)
  }
})

test('Watch section has no hyphen, en dash, or em dash in visible copy', async ({ page }) => {
  await page.goto('/')
  const text = await page.locator('#watch').innerText()
  expect(text).not.toMatch(DASH_RE)
})

test('Watch captions stay at two lines on desktop and cards share a baseline', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const metrics = await page.locator('#watch').evaluate((section) => {
    const cards = [...section.querySelectorAll('.beat')]
    const captions = cards.map((card) => {
      const p = card.querySelector('p')
      const style = getComputedStyle(p)
      const lineHeight = Number.parseFloat(style.lineHeight)
      return {
        lines: Math.round(p.getBoundingClientRect().height / lineHeight),
        bottom: card.getBoundingClientRect().bottom,
      }
    })
    return captions
  })
  for (const caption of metrics) {
    expect(caption.lines).toBeLessThanOrEqual(2)
  }
  expect(Math.abs(metrics[0].bottom - metrics[1].bottom)).toBeLessThan(2)
  expect(Math.abs(metrics[1].bottom - metrics[2].bottom)).toBeLessThan(2)
})

test('home has no horizontal overflow on desktop or mobile', async ({ page }) => {
  for (const size of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(size)
    await page.goto('/')
    const overflow = await page.evaluate(() => {
      const doc = document.documentElement
      return {
        scrollWidth: doc.scrollWidth,
        clientWidth: doc.clientWidth,
      }
    })
    expect(overflow.scrollWidth, `${size.width}x${size.height}`).toBeLessThanOrEqual(
      overflow.clientWidth + 1,
    )
  }
})
