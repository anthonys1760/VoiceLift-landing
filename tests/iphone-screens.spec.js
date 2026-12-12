import { expect, test } from '@playwright/test'

const PHONE_SCREENS = [
  'iphone-trends',
  'iphone-workout',
  'iphone-library',
  'iphone-feed',
  'iphone-spotter',
  'iphone-spotter-assist',
]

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

test('iPhone screenshots load and paint a visible box', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' })
  await page.locator('#iphone').scrollIntoViewIfNeeded()

  for (const name of PHONE_SCREENS) {
    if (name === 'iphone-spotter-assist') {
      await page.locator('#assistant').scrollIntoViewIfNeeded()
    }
    const img = page.locator(`img[data-screen="${name}"]`)
    await expect(img).toBeVisible()
    await img.evaluate((el) => {
      if ('loading' in el) el.loading = 'eager'
    })
    await expect
      .poll(async () => img.evaluate((el) => el.naturalWidth), { timeout: 10_000 })
      .toBeGreaterThan(0)

    const box = await img.boundingBox()
    expect(box, `${name} should have a bounding box`).toBeTruthy()
    expect(box.width, `${name} width`).toBeGreaterThan(80)
    expect(box.height, `${name} height`).toBeGreaterThan(160)
    const inFrame = await img.evaluate((el) => Boolean(el.closest('.iphone-screen')))
    expect(inFrame, `${name} sits in the iPhone frame`).toBe(true)
  }
})

test('Watch screenshots keep 416 by 496 aspect and are not stretched', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' })
  await page.locator('#watch').scrollIntoViewIfNeeded()
  const shots = page.locator('.scr--photo img')
  await expect(shots.first()).toBeVisible()
  const count = await shots.count()
  expect(count).toBeGreaterThan(0)
  for (let i = 0; i < count; i += 1) {
    const img = shots.nth(i)
    await img.scrollIntoViewIfNeeded()
    await img.evaluate((el) => {
      if ('loading' in el) el.loading = 'eager'
    })
    await expect
      .poll(async () => img.evaluate((el) => el.naturalWidth), { timeout: 10_000 })
      .toBeGreaterThan(0)
    const metrics = await img.evaluate((el) => {
      const style = getComputedStyle(el)
      return {
        naturalWidth: el.naturalWidth,
        naturalHeight: el.naturalHeight,
        objectFit: style.objectFit,
        width: el.getBoundingClientRect().width,
        height: el.getBoundingClientRect().height,
      }
    })
    expect(metrics.naturalHeight).toBeGreaterThan(0)
    expect(metrics.objectFit).toBe('contain')
    const ratio = metrics.width / metrics.height
    expect(ratio).toBeCloseTo(416 / 496, 2)
  }
})
