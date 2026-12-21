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
    'Tap to log on your Apple Watch with your phone in the locker.',
  )
  await expect(page.locator('.hero .sub')).toContainText(
    'Voice is optional: say the set, check it, and fix anything with one tap or the Digital Crown.',
  )
  await expect(page.locator('.hero .sub')).toContainText(
    'Voice needs your phone nearby and a connection today.',
  )
  await expect(page.locator('.hero-cues')).toContainText('Voice is optional')
  await expect(page.locator('.hero-cues')).toContainText('Works with your AI')
  await expect(page.locator('.hero-cues a')).toHaveAttribute('href', /#assistant$/)

  const quotes = page.locator('#familiar .quote p')
  await expect(quotes.nth(4)).toContainText(
    "It'll be counting down on phone but it won't always reflect on the watch",
  )
  await expect(page.locator('#familiar cite')).toHaveCount(0)
  await expect(page.locator('#familiar .lede.close')).toContainText(
    'Tap to log on your Watch with your phone in the locker. Sets save on the Watch and sync when you are back in range.',
  )

  const order = await page.evaluate(() => {
    const sections = [...document.querySelectorAll('main > section, main > header')]
    return sections.map((el) => el.id)
  })
  expect(order.indexOf('watch')).toBe(order.indexOf('familiar') + 1)
  expect(order.filter((id) => id === 'watch-first')).toHaveLength(0)

  const watch = page.locator('#watch')
  await expect(watch.locator('#h-watch')).toHaveText('Leave your phone in the locker.')
  await expect(page.getByRole('heading', { name: 'Leave your phone in the locker.' })).toHaveCount(1)
  await expect(watch.locator('.beat')).toHaveCount(3)
  await expect(watch.locator('.beat').nth(0)).toContainText('Confirm or fix')
  await expect(watch.locator('.beat').nth(0)).toContainText(
    'Review weight, reps, and sets. Dial the Digital Crown if needed, then tap to log.',
  )
  await expect(watch.locator('.beat').nth(1)).toContainText('Tap offline')
  await expect(watch.locator('.beat').nth(1)).toContainText(
    'In a loud gym or with no signal, pick a lift from your library and tap through sets.',
  )
  await expect(watch.locator('.beat').nth(2)).toContainText('Saved on your wrist')
  await expect(watch.locator('.beat').nth(2)).toContainText(
    'Every set saves on Apple Watch and syncs once your iPhone is back in range.',
  )
  await expect(watch.locator('.watch-extra')).toContainText(
    'After you log a set, rest counts down on the exercise page. Tap to adjust, or add another set.',
  )

  const lockerCopy =
    'Tap to log on your Watch with your phone in the locker. Sets save on the Watch and sync when you are back in range. Voice needs your phone and a connection today.'
  const compare = page.locator('#compare')
  const compareRows = compare.locator('tbody tr th')
  await expect(compareRows.nth(0)).toHaveText('No phone out between sets')
  await expect(compareRows.nth(1)).toHaveText('Captures exact weight and exercise name by voice')
  await expect(compareRows.nth(2)).toHaveText('Rest timer on Watch')
  await expect(compareRows.nth(3)).toHaveText('Watch to iPhone sync')
  await expect(compare).toContainText(lockerCopy)
  await expect(compare).toContainText('Sets save on Apple Watch and sync once your iPhone is back in range.')
  await expect(compare).toContainText(
    'Several apps offer voice logging, few pair exact weights with Watch first tap fallback and bring your own AI',
  )
  await expect(compare.getByRole('rowheader', { name: 'AI reads your sets' })).toBeVisible()
  await expect(compare.getByRole('rowheader', { name: 'AI drafts, creates, updates and undoes templates' })).toBeVisible()
  await expect(compare.getByRole('rowheader', { name: 'AI logs or edits sets' })).toBeVisible()
  await expect(compare).toContainText('Yes, live today')
  await expect(compare).toContainText('Writing is off until you turn it on per app')
  await expect(compare).toContainText('Building now')
  await expect(compare).toContainText('Hevy and Fitbod offer AI connectors')
  await expect(compare).toContainText('Hevy supports routine edits; most do not')
  await expect(compare.getByRole('rowheader', { name: 'Motra CSV history import' })).toBeVisible()
  await expect(
    compare.locator('tbody tr').filter({ has: page.getByRole('rowheader', { name: 'Motra CSV history import' }) }),
  ).toContainText('Yes, live today')
  await expect(compare.getByRole('rowheader', { name: 'Automatic rep counting' })).toBeVisible()
  await expect(
    compare.locator('tbody tr').filter({ has: page.getByRole('rowheader', { name: 'Automatic rep counting' }) }),
  ).toContainText('Building now')
  await expect(compare.getByRole('rowheader', { name: 'Automatic exercise detection' })).toBeVisible()
  await expect(
    compare.locator('tbody tr').filter({ has: page.getByRole('rowheader', { name: 'Automatic exercise detection' }) }),
  ).toContainText('On the roadmap')
  await expect(compare).not.toContainText('Planned, not built yet')
  await expect(compare).not.toContainText('Coming in beta')
  await expect(compare).not.toContainText('Create workout templates from your AI')
  await expect(compare).not.toContainText('read only')

  const faq = page.locator('#faq')
  await expect(faq).toContainText(lockerCopy)
  await expect(faq).toContainText('Do I have to talk out loud?')
  await expect(faq).toContainText(
    'No. Voice is optional. You can log every set by tap on your Apple Watch from your library.',
  )
  await expect(faq).toContainText(
    'You see the parsed set on your wrist before it saves, so a misheard number like 2:25 for 225 never lands in your log.',
  )
  await expect(faq).toContainText('then one tap to confirm or fix. Tap logging is in the TestFlight beta because voice will not be perfect.')
  await expect(faq).not.toContainText('The idea is')
  await expect(faq).not.toContainText('part of the design')
  await expect(faq).toContainText('Yes. Motra CSV history import is live now.')
  await expect(faq).toContainText('then import that CSV in VoiceLift.')
  await expect(faq).toContainText('Not yet. You say or confirm the reps today. Automatic rep counting is being built now.')
  await expect(faq).not.toContainText('Planned, not built yet.')
  await expect(faq).toContainText(
    'Yes. VoiceLift MCP write is now live. A connected AI assistant can draft, create, update and undo workout templates.',
  )
  await expect(faq).toContainText('Ask it to draft a Push Day template, then open the app and review it.')
  await expect(faq).toContainText('Free during the TestFlight beta.')
  await expect(page.locator('#waitlist')).toContainText('Free during the TestFlight beta.')
  await expect(faq).toContainText('Undo works for 7 days, unless the template was edited since.')
  await expect(faq).toContainText("It can't log or delete sets or change your history.")
  await expect(faq).toContainText('Writing is off for each app until you turn it on at voicelift.app/oauth/consent.')
  await expect(faq).toContainText("It's tested: a template an assistant saved showed up in the app.")
  await expect(faq.getByRole('link', { name: 'voicelift.app/oauth/consent' })).toHaveAttribute(
    'href',
    'https://voicelift.app/oauth/consent',
  )
  await expect(faq).not.toContainText('read only')
  await expect(faq).not.toContainText('Write access is being built')

  await page.goto('/privacy')
  await expect(page.locator('.legal')).toContainText(
    'Connecting an external AI client to VoiceLift MCP uses OAuth 2.1. Reads stay on for a connected client. Writing is off for each app until you turn it on at voicelift.app/oauth/consent. A connected AI assistant can draft, create, update and undo workout templates. Undo works for 7 days, unless the template was edited since. It can\'t log or delete sets or change your history. You choose which client connects, and you can revoke access anytime.',
  )
  await expect(page.locator('.legal').getByRole('link', { name: 'voicelift.app/oauth/consent' })).toHaveAttribute(
    'href',
    'https://voicelift.app/oauth/consent',
  )
  await expect(page.locator('.legal')).not.toContainText('read only')
  await expect(page.locator('.legal')).not.toContainText('write access is being built')
  await expect(page.locator('.legal')).toContainText('Formspree receives the footer App Store updates form submission')
  await expect(page.locator('.legal')).toContainText('No invite wait required.')
  await expect(page.locator('.legal')).not.toContainText('Reliable Watch sync')
  await expect(page.locator('.legal')).not.toContainText('Tap first logging')
})

test('updated hero, watch, FAQ, and waitlist copy has no hyphen, en dash, or em dash', async ({
  page,
}) => {
  await page.goto('/')
  const dashRe = /[-–—]/
  const blobs = await page.evaluate(() => {
    const pick = (sel) => document.querySelector(sel)?.innerText || ''
    return {
      hero: pick('.hero-l'),
      familiar: pick('#familiar'),
      watch: pick('#watch'),
      faq: pick('#faq'),
      waitlist: pick('#waitlist .wl'),
      footer: pick('.site-footer'),
      assistant: pick('#assistant .assist-copy .lede'),
      iphone: pick('#iphone'),
      motra: pick('#motra'),
      rows: [...document.querySelectorAll('#compare tbody th')].map((el) => el.innerText).join('\n'),
    }
  })
  for (const [name, text] of Object.entries(blobs)) {
    expect(text, name).not.toMatch(dashRe)
  }
})

test('watch cards are three columns on desktop and one column on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')
  const desktop = await page.locator('#watch .beats').evaluate((grid) => {
    const items = [...grid.querySelectorAll('.beat')].map((el) => el.getBoundingClientRect())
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
  const mobile = await page.locator('#watch .beats').evaluate((grid) => {
    const items = [...grid.querySelectorAll('.beat')].map((el) => el.getBoundingClientRect())
    return {
      xs: items.map((box) => box.x),
      ys: items.map((box) => box.y),
    }
  })
  expect(Math.abs(mobile.xs[0] - mobile.xs[1])).toBeLessThan(8)
  expect(mobile.ys[1]).toBeGreaterThan(mobile.ys[0])
  expect(mobile.ys[2]).toBeGreaterThan(mobile.ys[1])
})

test('Motra switch section says CSV history import is live', async ({ page }) => {
  await page.goto('/')
  const motra = page.locator('#motra')
  await expect(motra.locator('#h-motra')).toHaveText('Stay on Apple Watch when Motra leaves.')
  await expect(motra).toContainText('Motra CSV history import is live in VoiceLift.')
  await expect(motra).toContainText('Import in VoiceLift')
  await expect(motra).toContainText('Motra CSV history import is live now.')
  await expect(motra).toContainText('A CSV arrives by email in about 5 to 15 minutes.')
  await expect(motra).not.toContainText('Planned, not built yet')
  await expect(motra.locator('.pill')).toHaveText('Live')
})

test('FAQ JSON-LD matches live Motra import and building automatic rep counting', async ({ page }) => {
  await page.goto('/')
  const faqLd = await page.evaluate(() => {
    const scripts = [...document.querySelectorAll('script[type="application/ld+json"]')]
    return scripts
      .map((el) => {
        try {
          return JSON.parse(el.textContent)
        } catch {
          return null
        }
      })
      .find((data) => data?.['@type'] === 'FAQPage')
  })
  expect(faqLd).toBeTruthy()
  const motra = faqLd.mainEntity.find((item) => item.name === 'Can I bring my Motra history?')
  expect(motra.acceptedAnswer.text).toContain('Motra CSV history import is live now.')
  expect(motra.acceptedAnswer.text).not.toMatch(/planned/i)
  const reps = faqLd.mainEntity.find((item) => item.name === 'Will it count my reps automatically?')
  expect(reps.acceptedAnswer.text).toBe(
    'Not yet. You say or confirm the reps today. Automatic rep counting is being built now.',
  )
  expect(reps.acceptedAnswer.text).not.toMatch(/live today|is live/i)
})

test('desktop and mobile screenshots of Motra, compare, and FAQ copy', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'artifact screenshots are captured once in Chromium')
  const { mkdirSync } = await import('node:fs')
  mkdirSync('/opt/cursor/artifacts', { recursive: true })

  const shots = [
    ['#motra', 'motra-switch'],
    ['#compare', 'compare-table'],
    ['#faq', 'faq'],
    ['#watch', 'watch'],
  ]

  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')
  for (const [selector, name] of shots) {
    const el = page.locator(selector)
    await el.scrollIntoViewIfNeeded()
    await el.screenshot({ path: `/opt/cursor/artifacts/${name}-desktop.png` })
  }

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  for (const [selector, name] of shots) {
    const el = page.locator(selector)
    await el.scrollIntoViewIfNeeded()
    await el.screenshot({ path: `/opt/cursor/artifacts/${name}-mobile.png` })
  }
})
