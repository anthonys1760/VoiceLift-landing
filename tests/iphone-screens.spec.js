import { expect, test } from '@playwright/test'

const PHONE_SCREENS = [
  'iphone-workout',
  'iphone-trends',
  'iphone-templates',
  'iphone-template-detail',
  'iphone-stats',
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

test('iPhone section uses the five current screens and three captions', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' })
  const section = page.locator('#iphone')
  await section.scrollIntoViewIfNeeded()

  await expect(section.locator('.lockup img[data-screen="iphone-workout"]')).toHaveAttribute(
    'src',
    /workout-home\.webp$/,
  )
  await expect(section.locator('.lockup img[data-screen="iphone-trends"]')).toHaveAttribute(
    'src',
    /trends-progress\.webp$/,
  )
  await expect(section.locator('.three img[data-screen="iphone-templates"]')).toHaveAttribute(
    'src',
    /saved-templates\.webp$/,
  )
  await expect(section.locator('.three img[data-screen="iphone-template-detail"]')).toHaveAttribute(
    'src',
    /template-detail\.webp$/,
  )
  await expect(section.locator('.three img[data-screen="iphone-stats"]')).toHaveAttribute(
    'src',
    /trends-stats\.webp$/,
  )
  await expect(section.locator('.three figure')).toHaveCount(3)
  await expect(section).toContainText('Start Workout')
  await expect(section).toContainText('Generate')
  await expect(section).toContainText('Let Spotter choose')
  await expect(section).toContainText('Saved Templates')
  await expect(section).toContainText('Trends Progress')
  await expect(section).toContainText('Trends Stats')
  await expect(section).not.toContainText('Tap or Hold to Speak')
  await expect(section).not.toContainText('Plan Today')
  await expect(section.locator('img[src*="trends-muscle-groups"]')).toHaveCount(0)
  await expect(section.locator('img[src*="feed.webp"]')).toHaveCount(0)
  await expect(section.locator('img[src*="exercise-library"]')).toHaveCount(0)
  await expect(section.locator('img[src*="spotter.webp"]')).toHaveCount(0)
})

test('iPhone section copy has no hyphen, en dash, or em dash', async ({ page }) => {
  await page.goto('/')
  const text = await page.locator('#iphone').innerText()
  expect(text).not.toMatch(/[-–—]/)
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
