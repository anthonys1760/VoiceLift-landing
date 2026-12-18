import { expect, test } from '@playwright/test'

const MCP_URL = 'https://bucklibqqypatjhvwcjr.supabase.co/functions/v1/mcp'
const CLAUDE_CODE_CMD = `claude mcp add --transport http voicelift ${MCP_URL}`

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

test('top announcement banner is visible and links to the assistant section', async ({ page }) => {
  await page.goto('/')
  const banner = page.locator('.mcp-banner')
  await expect(banner).toBeVisible()
  await expect(banner.locator('.pill')).toHaveText('Live')
  await expect(banner).toContainText(
    'VoiceLift MCP write is now live. A connected AI assistant can draft, create, update and undo workout templates.',
  )
  const cta = banner.getByRole('link', { name: 'Connect now' })
  await expect(cta).toHaveAttribute('href', /#assistant$/)

  await expect(banner).toHaveCSS('position', 'static')
  await expect(page.locator('.nav')).toHaveCSS('position', 'sticky')
  await expect(page.locator('.nav')).toHaveCSS('top', '0px')

  await cta.click()
  await expect.poll(async () => page.evaluate(() => window.location.hash)).toBe('#assistant')
  const assistant = page.locator('#assistant')
  await expect(assistant).toBeInViewport()
  const overlap = await page.evaluate(() => {
    const nav = document.querySelector('.nav')
    const section = document.getElementById('assistant')
    const n = nav.getBoundingClientRect()
    const s = section.getBoundingClientRect()
    return s.top < n.bottom - 1
  })
  expect(overlap).toBe(false)
})

test('assistant section sits between phone and Motra and uses live copy', async ({ page }) => {
  await page.goto('/')
  const order = await page.evaluate(() => {
    const sections = [...document.querySelectorAll('main > section, main > header')]
    return sections.map((el) => el.id)
  })
  expect(order.indexOf('iphone')).toBeGreaterThan(-1)
  expect(order.indexOf('assistant')).toBe(order.indexOf('iphone') + 1)
  expect(order.indexOf('motra')).toBe(order.indexOf('assistant') + 1)

  const section = page.locator('#assistant')
  await expect(section.locator('.assist-intro .pill')).toHaveText('Write is live')
  await expect(section).not.toContainText('Coming soon')
  await expect(section.locator('#h-assistant')).toHaveText('Ask your AI about your lifts.')
  await expect(section.locator('.assist-spotter')).toContainText('Optional · Built into VoiceLift. Zero setup.')
  await expect(section.locator('.assist-spotter .lede')).toContainText('form tips')
  await expect(section.locator('.assist-spotter .lede')).toContainText('what to work on next based on')
  await expect(section.locator('.assist-spotter .lede')).toContainText('breaking through a plateau')
  await expect(section.locator('.assist-spotter .lede')).toContainText('No connector to add.')
  await expect(section.locator('img[data-screen="iphone-spotter-assist"]')).toBeVisible()
  await expect(section.locator('.assist-copy .lede')).toContainText('VoiceLift MCP')
  await expect(section.locator('.assist-copy .lede .assist-brand')).toHaveText('VoiceLift MCP')
  await expect(section.locator('.assist-copy .lede .assist-brand')).toHaveCSS('color', 'rgb(232, 255, 71)')
  await expect(section.locator('.assist-copy .lede .assist-brand')).toHaveCSS('font-weight', '700')
  await expect(section.locator('.assist-copy .lede')).toContainText('VoiceLift MCP write is now live.')
  await expect(section.locator('.assist-copy .lede')).toContainText(
    'A connected AI assistant can draft, create, update and undo workout templates.',
  )
  await expect(section.locator('.assist-copy .lede')).toContainText(
    'Ask it to draft a Push Day template, then open the app and review it.',
  )
  await expect(section.locator('.assist-proof li').nth(1)).toContainText(
    'Writing is off for each app until you turn it on at voicelift.app/oauth/consent. It can\'t log or delete sets or change your history.',
  )
  await expect(section.locator('.assist-proof li').nth(1).getByRole('link', { name: 'voicelift.app/oauth/consent' })).toHaveAttribute(
    'href',
    'https://voicelift.app/oauth/consent',
  )
  await expect(section.locator('.assist-proof li').nth(2)).toContainText(
    'Tested: a template an assistant saved showed up in the app. Undo works for 7 days, unless the template was edited since.',
  )
  await expect(section).not.toContainText('read only')
  await expect(section).not.toContainText('Write access is being built')
  await expect(section.locator('#assistant-form')).toHaveCount(0)
  await expect(section.locator('.assist-code').first()).toHaveText(MCP_URL)
  await expect(section.locator('.src')).toHaveText('VoiceLift is not affiliated with Anthropic or xAI.')
  await expect(page.locator('.nl a[href="/#assistant"]')).toHaveText('AI assistant')
})

test('assistant section lists supported AI assistants without claiming ChatGPT', async ({ page }) => {
  await page.goto('/')
  const section = page.locator('#assistant')
  await expect(section.locator('.assist-supported-label')).toHaveText('Supported AI assistants')
  await expect(section.locator('.assist-chips .assist-chip')).toHaveText([
    'Claude.ai',
    'Claude Desktop',
    'Claude Code',
    'Grok Bot',
    'Any OAuth 2.1 MCP client',
  ])
  await expect(section).not.toContainText('ChatGPT')
})

test('assistant copy button copies the MCP URL and shows Copied', async ({ page }) => {
  await page.goto('/')
  const section = page.locator('#assistant')
  const copyBtn = section.locator('.assist-copy-btn')
  await expect(copyBtn).toHaveText('Copy', { useInnerText: true })
  await copyBtn.click()
  await expect(copyBtn).toHaveText('Copied', { useInnerText: true })
  await expect(copyBtn).toHaveText('Copy', { timeout: 4000, useInnerText: true })
})

test('assistant setup tabs switch Claude, Grok Bot, and other MCP client steps', async ({ page }) => {
  await page.goto('/')
  const section = page.locator('#assistant')
  const desktop = section.locator('#panel-claude-desktop')
  const code = section.locator('#panel-claude-code')
  const grok = section.locator('#panel-grok-bot')
  const other = section.locator('#panel-other-mcp')

  await expect(section.getByRole('tab', { name: 'Claude.ai & Desktop' })).toHaveAttribute('aria-selected', 'true')
  await expect(desktop).toBeVisible()
  await expect(desktop).toContainText('Open Settings and go to Connectors.')
  await expect(desktop).toContainText('Paste the server URL from above as the remote MCP server URL.')
  await expect(desktop).toContainText('Writing is off for each app until you turn it on at voicelift.app/oauth/consent.')
  await expect(section.locator('.assist-setup-note').getByRole('link', { name: 'voicelift.app/oauth/consent' })).toHaveAttribute(
    'href',
    'https://voicelift.app/oauth/consent',
  )
  await expect(desktop.locator('code')).toHaveText(['VoiceLift', 'voicelift.app'])
  await expect(code).toBeHidden()
  await expect(grok).toBeHidden()
  await expect(other).toBeHidden()

  await section.getByRole('tab', { name: 'Claude Code' }).click()
  await expect(code).toBeVisible()
  await expect(desktop).toBeHidden()
  await expect(code.locator('code').first()).toHaveText(CLAUDE_CODE_CMD)
  await expect(code).toContainText('Run /mcp inside Claude Code and approve access in your browser.')

  await section.getByRole('tab', { name: 'Grok Bot' }).click()
  await expect(grok).toBeVisible()
  await expect(code).toBeHidden()
  await expect(grok).toContainText('Paste the server URL from above in any Grok Bot chat')
  await expect(grok).toContainText('ask your bot to add VoiceLift MCP')
  await expect(grok).toContainText('Your VoiceLift tools are now available across your bots.')

  await section.getByRole('tab', { name: 'Other MCP clients' }).click()
  await expect(other).toBeVisible()
  await expect(grok).toBeHidden()
  await expect(other).toContainText('Add the server URL from above as a remote HTTP MCP server.')
  await expect(other).toContainText(
    'Sign in through OAuth 2.1 (Dynamic Client Registration is enabled, so no Client ID or Secret is required).',
  )
})

test('assistant section is two columns on desktop and stacked in spec order on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')
  const desktop = await page.locator('#assistant').evaluate((section) => {
    const copy = section.querySelector('.assist-copy').getBoundingClientRect()
    const mock = section.querySelector('.assist-mock').getBoundingClientRect()
    const proof = section.querySelector('.assist-proof').getBoundingClientRect()
    const items = [...section.querySelectorAll('.assist-proof li')].map((el) => el.getBoundingClientRect())
    const setup = section.querySelector('.assist-setup').getBoundingClientRect()
    const intro = section.querySelector('.assist-intro').getBoundingClientRect()
    const spotterCopy = section.querySelector('.assist-spotter-copy').getBoundingClientRect()
    const spotterPhone = section.querySelector('.assist-spotter .iphone').getBoundingClientRect()
    return {
      introBottom: intro.bottom,
      spotterCopyX: spotterCopy.x,
      spotterCopyTop: spotterCopy.top,
      spotterPhoneX: spotterPhone.x,
      spotterCopyMidY: (spotterCopy.top + spotterCopy.bottom) / 2,
      spotterPhoneMidY: (spotterPhone.top + spotterPhone.bottom) / 2,
      spotterBottom: Math.max(spotterCopy.bottom, spotterPhone.bottom),
      copyX: copy.x,
      copyTop: copy.top,
      mockX: mock.x,
      copyMidY: (copy.top + copy.bottom) / 2,
      mockMidY: (mock.top + mock.bottom) / 2,
      copyBottom: copy.bottom,
      mockBottom: mock.bottom,
      proofTop: proof.top,
      proofLeft: proof.x,
      itemXs: items.map((box) => box.x),
      itemYs: items.map((box) => box.y),
      setupTop: setup.top,
      setupLeft: setup.x,
      copyLeft: copy.x,
    }
  })
  expect(desktop.copyTop).toBeGreaterThan(desktop.introBottom)
  expect(desktop.spotterCopyTop).toBeGreaterThan(desktop.introBottom)
  expect(desktop.spotterPhoneX).toBeGreaterThan(desktop.spotterCopyX)
  expect(Math.abs(desktop.spotterCopyMidY - desktop.spotterPhoneMidY)).toBeLessThan(8)
  expect(desktop.mockX).toBeGreaterThan(desktop.copyX)
  expect(Math.abs(desktop.copyMidY - desktop.mockMidY)).toBeLessThan(8)
  expect(desktop.spotterCopyTop).toBeGreaterThan(Math.max(desktop.copyBottom, desktop.mockBottom) - 1)
  expect(desktop.proofTop).toBeGreaterThan(desktop.copyBottom)
  expect(desktop.proofTop).toBeGreaterThan(desktop.mockBottom)
  expect(desktop.proofTop).toBeGreaterThan(desktop.spotterBottom)
  expect(desktop.itemXs[1]).toBeGreaterThan(desktop.itemXs[0])
  expect(desktop.itemXs[2]).toBeGreaterThan(desktop.itemXs[1])
  expect(Math.abs(desktop.itemYs[0] - desktop.itemYs[1])).toBeLessThan(8)
  expect(Math.abs(desktop.itemYs[1] - desktop.itemYs[2])).toBeLessThan(8)
  expect(desktop.setupTop).toBeGreaterThan(desktop.proofTop)
  expect(Math.abs(desktop.setupLeft - desktop.copyLeft)).toBeLessThan(2)

  await page.setViewportSize({ width: 390, height: 844 })
  const tops = await page.locator('#assistant').evaluate((el) => {
    const pick = (sel) => el.querySelector(sel).getBoundingClientRect().top
    return {
      pill: pick('.assist-intro .pill'),
      h2: pick('#h-assistant'),
      spotter: pick('.assist-spotter'),
      spotterBody: pick('.assist-spotter .lede'),
      phone: pick('.assist-spotter .iphone'),
      mcp: pick('.assist-copy h3'),
      body: pick('.assist-copy .lede'),
      supported: pick('.assist-supported'),
      mock: pick('.assist-mock'),
      proof: pick('.assist-proof'),
      cta: pick('.assist-cta'),
    }
  })
  expect(tops.pill).toBeLessThan(tops.h2)
  expect(tops.h2).toBeLessThan(tops.mcp)
  expect(tops.mcp).toBeLessThan(tops.body)
  expect(tops.body).toBeLessThan(tops.supported)
  expect(tops.supported).toBeLessThan(tops.mock)
  expect(tops.mock).toBeLessThan(tops.spotter)
  expect(tops.spotterBody).toBeLessThan(tops.phone)
  expect(tops.phone).toBeLessThan(tops.proof)
  expect(tops.proof).toBeLessThan(tops.cta)

  const pillBox = await page.locator('#assistant .assist-intro .pill').boundingBox()
  expect(pillBox.width).toBeLessThan(200)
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

test('landing page has no horizontal overflow on desktop and mobile', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  expect(await pageOverflowsX(page)).toBe(false)

  await page.setViewportSize({ width: 390, height: 844 })
  expect(await pageOverflowsX(page)).toBe(false)
  const bannerBox = await page.locator('.mcp-banner').boundingBox()
  expect(bannerBox.width).toBeLessThanOrEqual(390)
})

test('assistant setup card and tabs fit inside the 390px viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const report = await page.locator('#assistant').evaluate((section) => {
    const width = window.innerWidth
    const card = section.querySelector('.assist-setup')
    const url = section.querySelector('.assist-code--url')
    const box = section.querySelector('.assist-copy-box')
    const volume = [...section.querySelectorAll('.assist-stats dd')].find((el) => el.textContent.includes('26,505'))
    const cardBox = card.getBoundingClientRect()
    const overflowX = getComputedStyle(card).overflowX
    const fits = (el) => {
      const elBox = el.getBoundingClientRect()
      return elBox.left >= -0.5 && elBox.right <= width + 0.5
    }
    const urlStyle = getComputedStyle(url)
    const boxStyle = getComputedStyle(box)
    const volumeStyle = getComputedStyle(volume)
    return {
      width,
      cardRight: cardBox.right,
      overflowX,
      pageOverflow: document.documentElement.scrollWidth > window.innerWidth,
      urlOverflowX: urlStyle.overflowX,
      boxOverflowX: boxStyle.overflowX,
      urlWhiteSpace: urlStyle.whiteSpace,
      copyLabel: section.querySelector('.assist-copy-btn').innerText.trim(),
      volumeWhiteSpace: volumeStyle.whiteSpace,
      volumeWraps: volume.getClientRects().length > 1,
      tabsFit: [...section.querySelectorAll('.assist-tabs [role="tab"]')].every(fits),
      stepsFit: [...card.querySelectorAll('.assist-steps li')].every(fits),
    }
  })
  expect(report.cardRight).toBeLessThanOrEqual(report.width)
  expect(report.overflowX).not.toBe('hidden')
  expect(report.pageOverflow).toBe(false)
  expect(report.urlOverflowX).not.toBe('auto')
  expect(report.boxOverflowX).not.toBe('auto')
  expect(report.urlWhiteSpace).toBe('normal')
  expect(report.copyLabel).toBe('Copy server URL')
  expect(report.volumeWhiteSpace).toBe('nowrap')
  expect(report.volumeWraps).toBe(false)
  expect(report.tabsFit).toBe(true)
  expect(report.stepsFit).toBe(true)
})

test('FAQ JSON-LD includes VoiceLift MCP write copy', async ({ page }) => {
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
  const templates = faqLd.mainEntity.find((item) => item.name === 'Can my AI create workout templates?')
  expect(templates.acceptedAnswer.text).toContain('VoiceLift MCP write is now live.')
  expect(templates.acceptedAnswer.text).toContain('https://voicelift.app/oauth/consent')
  expect(templates.acceptedAnswer.text).not.toMatch(/\bread only\b/)
})

test('desktop and mobile screenshots of MCP write copy sections', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'artifact screenshots are captured once in Chromium')
  const { mkdirSync } = await import('node:fs')
  mkdirSync('/opt/cursor/artifacts', { recursive: true })

  const shots = [
    ['.mcp-banner', 'mcp-write-banner'],
    ['#assistant', 'mcp-write-assistant'],
    ['#compare', 'mcp-write-compare'],
    ['#faq', 'mcp-write-faq'],
  ]

  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')
  for (const [selector, name] of shots) {
    const el = page.locator(selector)
    await el.scrollIntoViewIfNeeded()
    await el.screenshot({ path: `/opt/cursor/artifacts/${name}-desktop.png` })
  }
  await page.goto('/privacy')
  await page.locator('.legal').scrollIntoViewIfNeeded()
  await page.locator('.legal').screenshot({ path: '/opt/cursor/artifacts/mcp-write-privacy-desktop.png' })

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  for (const [selector, name] of shots) {
    const el = page.locator(selector)
    await el.scrollIntoViewIfNeeded()
    await el.screenshot({ path: `/opt/cursor/artifacts/${name}-mobile.png` })
  }
  await page.goto('/privacy')
  await page.locator('.legal').scrollIntoViewIfNeeded()
  await page.locator('.legal').screenshot({ path: '/opt/cursor/artifacts/mcp-write-privacy-mobile.png' })
})

test('server URL control has no native scrollbar on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const report = await page.locator('#assistant').evaluate((section) => {
    const url = section.querySelector('.assist-code--url')
    const box = section.querySelector('.assist-copy-box')
    const urlStyle = getComputedStyle(url)
    const boxStyle = getComputedStyle(box)
    return {
      urlOverflowX: urlStyle.overflowX,
      boxOverflowX: boxStyle.overflowX,
      urlScroll: url.scrollWidth > url.clientWidth + 1 && urlStyle.overflowX === 'auto',
      boxScroll: box.scrollWidth > box.clientWidth + 1 && boxStyle.overflowX === 'auto',
      pageOverflow: document.documentElement.scrollWidth > window.innerWidth,
    }
  })
  expect(report.urlOverflowX).not.toBe('auto')
  expect(report.boxOverflowX).not.toBe('auto')
  expect(report.urlScroll).toBe(false)
  expect(report.boxScroll).toBe(false)
  expect(report.pageOverflow).toBe(false)
})
