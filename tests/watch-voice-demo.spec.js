import { expect, test } from '@playwright/test'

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

test('Watch voice demo video sits in the hero Watch frame', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' })
  const video = page.locator('.hero-r .scr--photo video[data-screen="watch-voice-demo"]')
  await expect(video).toBeVisible()

  const inFrame = await video.evaluate((el) => Boolean(el.closest('.watch-chrome .scr--photo')))
  expect(inFrame, 'video sits in the Watch screen').toBe(true)

  await expect(video).toHaveAttribute('src', /screens\/watch-voice-demo\.mp4$/)
  await expect(video).toHaveAttribute('poster', /screens\/watch-home\.webp$/)
  await expect(video).toHaveAttribute('loop')
  await expect(video).toHaveAttribute('playsinline')
  await expect(video).toHaveAttribute('preload', 'auto')
  await expect(video).toHaveAttribute('aria-label', 'VoiceLift Apple Watch voice logging demo')

  const media = await video.evaluate((el) => ({
    muted: el.muted,
    loop: el.loop,
    playsInline: el.playsInline,
    autoplay: el.autoplay,
    preload: el.preload,
  }))
  expect(media.muted).toBe(true)
  expect(media.loop).toBe(true)
  expect(media.playsInline).toBe(true)
  expect(media.autoplay).toBe(true)
  expect(media.preload).toBe('auto')

  const src = await video.evaluate((el) => new URL(el.currentSrc || el.src, window.location.origin).href)
  const response = await page.request.get(src)
  expect(response.ok(), `demo clip should load: ${src}`).toBe(true)
  const contentType = response.headers()['content-type'] || ''
  expect(contentType).toMatch(/video\/mp4|octet-stream/)

  const poster = await video.getAttribute('poster')
  const posterResponse = await page.request.get(new URL(poster, page.url()).href)
  expect(posterResponse.ok()).toBe(true)

  const fit = await video.evaluate((el) => {
    const style = getComputedStyle(el)
    const screen = el.closest('.scr--photo')
    const videoBox = el.getBoundingClientRect()
    const screenBox = screen.getBoundingClientRect()
    return {
      objectFit: style.objectFit,
      overflow: getComputedStyle(screen).overflow,
      radius: style.borderRadius,
      width: videoBox.width,
      height: videoBox.height,
      screenWidth: screenBox.width,
      screenHeight: screenBox.height,
    }
  })
  expect(fit.objectFit).toBe('cover')
  expect(fit.overflow).toBe('hidden')
  expect(fit.radius).toBe('36px')
  expect(fit.width).toBeGreaterThan(80)
  expect(fit.height).toBeGreaterThan(80)
  expect(fit.width).toBeLessThanOrEqual(fit.screenWidth + 0.5)
  expect(fit.height).toBeLessThanOrEqual(fit.screenHeight + 0.5)
})

test('Watch voice demo stays paused when reduced motion is preferred', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'load' })
  const video = page.locator('.hero-r video[data-screen="watch-voice-demo"]')
  await expect(video).toBeVisible()
  await expect
    .poll(async () => video.evaluate((el) => el.paused), { timeout: 5_000 })
    .toBe(true)
})
