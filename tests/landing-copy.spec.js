import { expect, test } from '@playwright/test'

async function stubAnalytics(page) {
  await page.route('https://www.googletagmanager.com/**', (route) =>
    route.fulfill({ status: 204, body: '' }),
  )
}

test.beforeEach(async ({ page }) => {
  await stubAnalytics(page)
})

test('hero, quotes, watch first tiles, comparison, FAQ, and privacy use the audit copy', async ({
  page,
}) => {
  await page.goto('/')

  await expect(page.locator('.hero .sub')).toContainText(
    'Say the set on your Apple Watch, or tap it if the gym is loud. One tap fixes anything. Your phone can stay in the locker.',
  )

  const quotes = page.locator('#familiar .quote p')
  await expect(quotes.nth(4)).toContainText(
    "It'll be counting down on phone but it won't always reflect on the watch",
  )
  await expect(page.locator('#familiar cite')).toHaveText('u/syncmaster271')

  const order = await page.evaluate(() => {
    const sections = [...document.querySelectorAll('main > section, main > header')]
    return sections.map((el) => el.id)
  })
  expect(order.indexOf('watch-first')).toBe(order.indexOf('familiar') + 1)

  const tiles = page.locator('#watch-first')
  await expect(tiles.locator('#h-watch-first')).toHaveText(
    'Log on the Watch first. Sync when you are back in range.',
  )
  await expect(tiles.locator('.pain')).toHaveCount(3)
  await expect(tiles.locator('.pain').nth(0)).toContainText('Reliable Watch sync')
  await expect(tiles.locator('.pain').nth(0)).toContainText(
    'Sets save locally on your Apple Watch first and sync cleanly when your iPhone is back in range.',
  )
  await expect(tiles.locator('.pain').nth(1)).toContainText('Phone in the locker')
  await expect(tiles.locator('.pain').nth(1)).toContainText(
    'Tap to log sets and run your rest timer straight from your wrist without carrying your phone across the gym.',
  )
  await expect(tiles.locator('.pain').nth(2)).toContainText('Tap fallback for loud gyms')
  await expect(tiles.locator('.pain').nth(2)).toContainText(
    'Say the set when you want, or tap it whenever the gym is loud or crowded.',
  )

  await expect(page.locator('#h-watch')).toHaveText(
    'Log on the Watch first. Sync when you are back in range.',
  )

  const lockerCopy =
    'Tap to log on your Watch with your phone in the locker. Sets save on the Watch and sync when you are back in range. Voice needs your phone and a connection today.'
  const compare = page.locator('#compare')
  await expect(compare).toContainText(lockerCopy)
  await expect(compare).toContainText(
    'Several apps offer voice logging, few pair exact weights with Watch first tap fallback and bring your own AI',
  )
  await expect(compare.getByRole('rowheader', { name: 'AI reads your sets' })).toBeVisible()
  await expect(compare.getByRole('rowheader', { name: 'AI logs or edits sets' })).toBeVisible()
  await expect(compare).toContainText('Yes, live today')
  await expect(compare).toContainText('Building now')
  await expect(compare).toContainText('Hevy and Fitbod offer AI connectors')
  await expect(compare).toContainText('Hevy supports routine edits; most do not')
  await expect(compare).toContainText('Planned, not built yet')
  await expect(compare).not.toContainText('Coming in beta')
  await expect(compare).not.toContainText('Create workout templates from your AI')

  const faq = page.locator('#faq')
  await expect(faq).toContainText(lockerCopy)
  await expect(faq).toContainText('Planned, not built yet.')
  await expect(faq).toContainText(
    'Today your AI can read your sets. Next up: let your AI log and edit sets, not only create templates.',
  )

  await page.goto('/privacy')
  await expect(page.locator('.legal')).toContainText(
    'Connecting an external AI client to VoiceLift MCP uses OAuth 2.1. Access is read only over your workout history today, and write access is being built. You choose which client connects, and you can revoke access anytime.',
  )
  await expect(page.locator('.legal')).toContainText('Reliable Watch sync')
  await expect(page.locator('.legal')).toContainText('Tap first logging')
})

test('watch first tiles are three columns on desktop and one column on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')
  const desktop = await page.locator('#watch-first .pains').evaluate((grid) => {
    const items = [...grid.querySelectorAll('.pain')].map((el) => el.getBoundingClientRect())
    return {
      xs: items.map((box) => box.x),
      ys: items.map((box) => box.y),
    }
  })
  expect(desktop.xs[1]).toBeGreaterThan(desktop.xs[0])
  expect(desktop.xs[2]).toBeGreaterThan(desktop.xs[1])
  expect(Math.abs(desktop.ys[0] - desktop.ys[1])).toBeLessThan(8)
  expect(Math.abs(desktop.ys[1] - desktop.ys[2])).toBeLessThan(8)

  await page.setViewportSize({ width: 390, height: 844 })
  const mobile = await page.locator('#watch-first .pains').evaluate((grid) => {
    const items = [...grid.querySelectorAll('.pain')].map((el) => el.getBoundingClientRect())
    return {
      xs: items.map((box) => box.x),
      ys: items.map((box) => box.y),
    }
  })
  expect(Math.abs(mobile.xs[0] - mobile.xs[1])).toBeLessThan(8)
  expect(mobile.ys[1]).toBeGreaterThan(mobile.ys[0])
  expect(mobile.ys[2]).toBeGreaterThan(mobile.ys[1])
})
