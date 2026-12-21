import { expect, test } from '@playwright/test'

const PHONE_SCREENS = [
  'iphone-workout',
  'iphone-trends',
  'iphone-templates',
  'iphone-template-detail',
  'iphone-recovery',
  'iphone-spotter-assist',
]

const SPOTLIGHT_FILES = [
  ['iphone-workout', /workout-home\.webp$/],
  ['iphone-trends', /trends-progress\.webp$/],
  ['iphone-templates', /saved-templates\.webp$/],
  ['iphone-template-detail', /template-detail\.webp$/],
  ['iphone-recovery', /muscle-recovery\.webp$/],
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
  await page.setViewportSize({ width: 1280, height: 900 })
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
    const wrap = await img.evaluate((el) => ({
      framed: Boolean(el.closest('.iphone-screen')),
      shot: Boolean(el.closest('.shot')),
    }))
    if (name === 'iphone-spotter-assist') {
      expect(wrap.framed, `${name} sits in the iPhone frame`).toBe(true)
    } else {
      expect(wrap.shot, `${name} sits in the frameless shot`).toBe(true)
      expect(wrap.framed, `${name} has no CSS bezel`).toBe(false)
    }
  }
})

test('iPhone section uses the five current screens in a tabbed spotlight', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/', { waitUntil: 'load' })
  const section = page.locator('#iphone')
  await section.scrollIntoViewIfNeeded()

  for (const [name, src] of SPOTLIGHT_FILES) {
    await expect(section.locator(`img[data-screen="${name}"]`)).toHaveAttribute('src', src)
  }
  await expect(section.locator('.ip-stage .shot')).toHaveCount(5)
  await expect(section.locator('.ip-rail [role="tab"]')).toHaveCount(5)
  await expect(section.locator('.lockup')).toHaveCount(0)
  await expect(section.locator('.three')).toHaveCount(0)
  await expect(section.locator('.iphone-case')).toHaveCount(0)
  await expect(section.locator('.iphone-action')).toHaveCount(0)
  await expect(section).toContainText('TestFlight beta')
  await expect(section).toContainText('Watch sync in TestFlight')
  await expect(section).toContainText('Everything you log on Apple Watch lands here.')
  await expect(section).toContainText('Workout home')
  await expect(section).toContainText('Trends Progress')
  await expect(section).toContainText('Saved Templates')
  await expect(section).toContainText('Template builder')
  await expect(section).toContainText('Muscle Recovery')
  await expect(section).toContainText('Generate with Spotter')
  await expect(section).not.toContainText('Trends Stats')
  await expect(section).not.toContainText('Let Spotter choose')
  await expect(section).not.toContainText('Tap or Hold to Speak')
  await expect(section).not.toContainText('Plan Today')
  await expect(section.locator('img[src*="trends-stats"]')).toHaveCount(0)
  await expect(section.locator('img[src*="trends-muscle-groups"]')).toHaveCount(0)
  await expect(section.locator('img[src*="feed.webp"]')).toHaveCount(0)
  await expect(section.locator('img[src*="exercise-library"]')).toHaveCount(0)
  await expect(section.locator('img[src*="spotter.webp"]')).toHaveCount(0)
  await expect(page.locator('#assistant .iphone-case')).toHaveCount(1)
})

test('desktop rail tabs switch the spotlight screen with keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/', { waitUntil: 'load' })
  const section = page.locator('#iphone')
  await section.scrollIntoViewIfNeeded()

  const tabs = section.locator('.ip-rail [role="tab"]')
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
  await expect(section.locator('.ip-stage .shot.is-on img')).toHaveAttribute('data-screen', 'iphone-workout')

  await tabs.nth(2).click()
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true')
  await expect(section.locator('.ip-stage .shot.is-on img')).toHaveAttribute('data-screen', 'iphone-templates')
  await expect(section.locator('#ip-panel')).toHaveAttribute('role', 'tabpanel')

  await tabs.nth(2).focus()
  await page.keyboard.press('ArrowRight')
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true')
  await expect(section.locator('.ip-stage .shot.is-on img')).toHaveAttribute('data-screen', 'iphone-template-detail')

  await page.keyboard.press('End')
  await expect(tabs.nth(4)).toHaveAttribute('aria-selected', 'true')
  await expect(section.locator('.ip-stage .shot.is-on img')).toHaveAttribute('data-screen', 'iphone-recovery')

  await page.keyboard.press('Home')
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
  await expect(section.locator('.ip-stage .shot.is-on img')).toHaveAttribute('data-screen', 'iphone-workout')
  await expect(tabs.first()).toBeFocused()
})

test('mobile pill tabs and dots switch the spotlight screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/', { waitUntil: 'load' })
  const section = page.locator('#iphone')
  await section.scrollIntoViewIfNeeded()

  await expect(section.locator('.ip-tabs')).toBeVisible()
  await expect(section.locator('.ip-rail')).toBeHidden()
  await expect(section.locator('.ip-caption')).toBeVisible()
  await expect(section.locator('.ip-dots')).toBeVisible()

  const tabs = section.locator('.ip-tabs [role="tab"]')
  await expect(tabs).toHaveCount(5)
  await expect(tabs.nth(0)).toHaveText('Workout')
  await expect(tabs.nth(1)).toHaveText('Progress')
  await expect(tabs.nth(2)).toHaveText('Templates')
  await expect(tabs.nth(3)).toHaveText('Builder')
  await expect(tabs.nth(4)).toHaveText('Recovery')
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
  await expect(section.locator('.ip-caption strong')).toHaveText('Workout home')
  await expect(section.locator('.ip-stage .shot.is-on img')).toHaveAttribute('data-screen', 'iphone-workout')

  await tabs.nth(3).click()
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true')
  await expect(section.locator('.ip-caption strong')).toHaveText('Template builder')
  await expect(section.locator('.ip-stage .shot.is-on img')).toHaveAttribute(
    'data-screen',
    'iphone-template-detail',
  )
  await expect(section.locator('.ip-dots button').nth(3)).toHaveAttribute('aria-current', 'true')

  await section.locator('.ip-dots button').nth(4).click()
  await expect(tabs.nth(4)).toHaveAttribute('aria-selected', 'true')
  await expect(section.locator('.ip-caption strong')).toHaveText('Muscle Recovery')
  await expect(section.locator('.ip-stage .shot.is-on img')).toHaveAttribute('data-screen', 'iphone-recovery')

  await tabs.nth(4).focus()
  await page.keyboard.press('ArrowLeft')
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true')
})

test('iPhone section copy and alt text have no hyphen, en dash, or em dash', async ({ page }) => {
  await page.goto('/')
  const section = page.locator('#iphone')
  const text = await section.innerText()
  expect(text).not.toMatch(/[-–—]/)
  const alts = await section.locator('img').evaluateAll((imgs) => imgs.map((img) => img.alt).join('\n'))
  expect(alts).not.toMatch(/[-–—]/)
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
