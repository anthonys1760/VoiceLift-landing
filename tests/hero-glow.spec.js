import { expect, test } from '@playwright/test'

async function stubAnalytics(page) {
  await page.route('https://www.googletagmanager.com/**', (route) =>
    route.fulfill({ status: 204, body: '' }),
  )
}

async function pageOverflowsX(page) {
  return page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
}

test.beforeEach(async ({ page }) => {
  await stubAnalytics(page)
})

test('hero Watch volt glow layers render without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')

  const aura = page.locator('.hero .hero-aura')
  await expect(aura).toBeVisible()
  await expect(aura.locator('.hero-aura__halo')).toHaveCount(1)
  await expect(aura.locator('.hero-aura__bloom')).toHaveCount(1)
  await expect(aura.locator('.hero-aura__drift')).toHaveCount(1)
  await expect(aura.locator('.hero-aura__rim')).toHaveCount(1)
  await expect(aura.locator('.hero-aura__floor')).toHaveCount(1)

  const desktop = await page.locator('.hero').evaluate((hero) => {
    const auraEl = hero.querySelector('.hero-aura')
    const halo = hero.querySelector('.hero-aura__halo')
    const watch = hero.querySelector('.watch')
    const tele = hero.querySelector('.tele')
    const auraStyle = getComputedStyle(auraEl)
    const haloStyle = getComputedStyle(halo)
    return {
      pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      auraPointerEvents: auraStyle.pointerEvents,
      haloAnimation: haloStyle.animationName,
      watchAboveAura: getComputedStyle(watch).zIndex !== 'auto',
      teleVisible: tele && getComputedStyle(tele).display !== 'none',
      teleText: tele?.innerText.replace(/\s+/g, ' ').trim() || '',
    }
  })

  expect(desktop.pageOverflow).toBe(false)
  expect(desktop.auraPointerEvents).toBe('none')
  expect(desktop.haloAnimation).toContain('hero-aura-breathe')
  expect(desktop.watchAboveAura).toBe(true)
  expect(desktop.teleVisible).toBe(true)
  expect(desktop.teleText).toBe('YOU SAY 225 for 5')
  expect(await pageOverflowsX(page)).toBe(false)

  await page.setViewportSize({ width: 390, height: 844 })
  expect(await pageOverflowsX(page)).toBe(false)
  await expect(aura).toBeVisible()
})

test('hero Watch glow stays static when reduced motion is preferred', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')

  const report = await page.locator('.hero-aura__halo').evaluate((halo) => {
    const style = getComputedStyle(halo)
    return {
      animationName: style.animationName,
      opacity: Number.parseFloat(style.opacity),
    }
  })

  expect(report.animationName === 'none' || report.animationName === '').toBe(true)
  expect(report.opacity).toBeGreaterThan(0.5)
  expect(await pageOverflowsX(page)).toBe(false)
})
