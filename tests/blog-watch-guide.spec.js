import { expect, test } from '@playwright/test'

const JOIN_URL = 'https://testflight.apple.com/join/jyGqQSZB'
const SLUG = '/blog/how-to-use-voicelift-on-apple-watch'
const dashRe = /[-–—]/

async function stubAnalytics(page) {
  await page.route('https://www.googletagmanager.com/**', (route) =>
    route.fulfill({ status: 204, body: '' }),
  )
}

test.beforeEach(async ({ page }) => {
  await stubAnalytics(page)
})

test('Apple Watch how to post renders with unique hero, Watch shots, and no dashes', async ({
  page,
}) => {
  const response = await page.goto(SLUG)
  expect(response?.ok()).toBeTruthy()

  const title = page.locator('h1.blog-post-title')
  const missing = page.getByRole('heading', { name: 'Post not found' })
  if ((await missing.count()) || (await title.count()) === 0) {
    test.skip(true, 'Post is dated 2026-12-28 and is unpublished in this build')
  }

  await expect(page.locator('h1.blog-post-title')).toHaveText('How to use VoiceLift on Apple Watch')
  await expect(page.locator('.blog-post-content')).toContainText(
    'Tap logging works from your wrist even when your iPhone is in the locker.',
  )
  await expect(page.locator('.blog-post-content')).toContainText('Start')
  await expect(page.locator('.blog-post-content')).toContainText('Pick an exercise')
  await expect(page.locator('.blog-post-content')).toContainText('Tap to talk')
  await expect(page.locator('.blog-post-content')).toContainText('Rest after each set')
  await expect(page.locator('.blog-post-content')).toContainText('Motra CSV history import is live today.')
  await expect(page.locator('.blog-post-content')).toContainText(
    'Automatic rep counting is in development.',
  )
  await expect(page.locator('.blog-post-content')).not.toContainText('ChatGPT')

  const hero = page.locator('img.blog-post-featured-image')
  await expect(hero).toHaveAttribute('src', '/blog/voicelift_apple_watch_guide_1600x800.webp')
  await expect(hero).toHaveAttribute('alt', 'A person taps an Apple Watch on their wrist')
  await expect.poll(async () => hero.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)

  const bodyImages = page.locator('.blog-post-content img')
  await expect(bodyImages).toHaveCount(7)
  const srcs = await bodyImages.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('src')))
  expect(srcs).toEqual([
    '/screens/watch-home.webp',
    '/screens/watch-tap-log.webp',
    '/screens/watch-confirm.webp',
    '/screens/watch-logged-sets.webp',
    '/screens/watch-rest-timer.webp',
    '/screens/watch-recovery.webp',
    '/screens/workout-home.webp',
  ])
  for (const src of srcs) {
    const asset = await page.request.get(src)
    expect(asset.ok(), src).toBeTruthy()
  }

  const tf = page.locator('.blog-post-content a[href*="testflight.apple.com"]')
  await expect(tf).toHaveCount(2)
  await expect(tf.first()).toHaveAttribute('href', JOIN_URL)

  await expect(page.locator('.blog-post-content a[href="/blog/motra-joining-whoop-apple-watch"]')).toBeVisible()
  await expect(
    page.locator('.blog-post-content a[href="/blog/how-to-log-workouts-for-muscle-growth"]'),
  ).toBeVisible()
  await expect(page.locator('.blog-post-content a[href="/blog/voice-logging-benefits"]')).toBeVisible()
  await expect(page.locator('.blog-post-content a[href="/blog/losing-data-hurts-progress"]')).toBeVisible()

  const copy = await page.evaluate(() => {
    const title = document.querySelector('h1.blog-post-title')?.innerText || ''
    const excerptMeta = document.querySelector('meta[name="description"]')?.content || ''
    const article = document.querySelector('.blog-post-content')?.innerText || ''
    const alts = [...document.querySelectorAll('.blog-post-featured-image, .blog-post-content img')]
      .map((img) => img.getAttribute('alt') || '')
      .join('\n')
    return { title, excerptMeta, article, alts }
  })
  for (const [name, text] of Object.entries(copy)) {
    expect(text, name).not.toMatch(dashRe)
  }
})
