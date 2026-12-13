import { expect, test } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

const MOCK_MODULE = `
const state = () => {
  if (!globalThis.__mcpConsentTest) {
    globalThis.__mcpConsentTest = {
      calls: [],
      grantError: null,
      holdUpsert: false,
      upsertWaiters: [],
    };
  }
  return globalThis.__mcpConsentTest;
};

function record(entry) {
  state().calls.push(entry);
}

function from(table) {
  return {
    select(cols) {
      record({ op: 'select', table, cols });
      return Promise.resolve({
        data: [{ client_id: 'client-connected' }],
        error: null,
      });
    },
    upsert(row, opts) {
      record({ op: 'upsert', table, row, opts });
      if (state().holdUpsert) {
        return new Promise((resolve) => {
          state().upsertWaiters.push(resolve);
        });
      }
      return Promise.resolve({ data: null, error: state().grantError });
    },
    delete() {
      return {
        eq(col, val) {
          record({ op: 'delete', table, col, val });
          return Promise.resolve({ data: null, error: state().grantError });
        },
      };
    },
  };
}

export function createClient() {
  return {
    from,
    auth: {
      getSession: () => Promise.resolve({
        data: { session: { access_token: 'session-token', user: { id: 'user-1' } } },
      }),
      signInWithPassword: () => Promise.resolve({ data: { session: {} }, error: null }),
      oauth: {
        listGrants: () => Promise.resolve({
          data: [{
            client: { id: 'client-connected', name: 'Connected App' },
            scopes: ['openid'],
          }],
          error: null,
        }),
        getAuthorizationDetails: (id) => Promise.resolve({
          data: {
            authorization_id: id,
            client: { id: 'client-pending', name: 'Claude' },
            redirect_uri: 'https://example.com/callback',
            scope: 'openid',
          },
        }),
        approveAuthorization: (id) => {
          record({ op: 'approveAuthorization', id });
          return Promise.resolve({ data: {}, error: null });
        },
        denyAuthorization: (id) => {
          record({ op: 'denyAuthorization', id });
          return Promise.resolve({ data: {}, error: null });
        },
        revokeGrant: ({ clientId }) => {
          record({ op: 'revokeGrant', clientId });
          return Promise.resolve({ error: null });
        },
      },
    },
  };
}
`

async function mockSupabase(page) {
  await page.addInitScript(() => {
    globalThis.__mcpConsentTest = {
      calls: [],
      grantError: null,
      holdUpsert: false,
      upsertWaiters: [],
    }
  })
  await page.route('https://esm.sh/@supabase/supabase-js@2.99.3**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: MOCK_MODULE,
    })
  })
}

async function openConsent(page) {
  await mockSupabase(page)
  await page.goto('/oauth/consent.html?authorization_id=auth-1')
  await expect(page.locator('#consent')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Connected apps' })).toBeVisible()
}

function visibleCopyWithoutCode(page) {
  return page.evaluate(() => {
    const clone = document.body.cloneNode(true)
    clone.querySelectorAll('code, script, style').forEach((el) => el.remove())
    return clone.innerText
  })
}

test('oauth consent page loads as a static HTML asset', async ({ page, request }) => {
  const response = await request.get('/oauth/consent.html')
  expect(response.status()).toBe(200)

  await page.goto('/oauth/consent.html')

  await expect(page.getByRole('heading', { name: 'Connect an app to VoiceLift' })).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
  await expect(page.locator('#status')).not.toHaveText(
    'This page needs the VoiceLift publishable key on the hosted copy.',
  )
})

test('consent checkbox is off by default and connected apps hydrate write toggles', async ({
  page,
}) => {
  await openConsent(page)

  const consentToggle = page.locator('#allow-template-writes')
  await expect(consentToggle).toBeVisible()
  await expect(consentToggle).not.toBeChecked()
  await expect(page.locator('#consent')).toContainText('create and change my workout templates')
  await expect(page.locator('#consent')).toContainText('read only')

  const connectedToggle = page.locator('.write-toggle')
  await expect(connectedToggle).toHaveCount(1)
  await expect(connectedToggle).toBeChecked()
  await expect(page.locator('#grants')).toContainText('create and change my workout templates')

  const copy = await visibleCopyWithoutCode(page)
  expect(copy).not.toMatch(/[-–—]/)

  const word = page.locator('.logo-word')
  await expect(word).toHaveText('VOICELIFT')
  expect(await word.innerText()).not.toMatch(/\s/)
  const markImage = await page.locator('.logo-mark').evaluate((el) => {
    const styles = getComputedStyle(el)
    return styles.webkitMaskImage || styles.maskImage
  })
  expect(markImage).toMatch(/voicelift-mark\.png/)
})

test('approve upserts write grant before approveAuthorization when the checkbox is ticked', async ({
  page,
}) => {
  await openConsent(page)
  await page.locator('#allow-template-writes').check()
  await page.locator('#approve').click()

  const calls = await page.evaluate(() => globalThis.__mcpConsentTest.calls)
  expect(calls.map((call) => call.op)).toEqual(['select', 'upsert', 'approveAuthorization'])
  expect(calls[1]).toMatchObject({
    table: 'mcp_write_grants',
    row: { client_id: 'client-pending' },
    opts: { onConflict: 'user_id,client_id', ignoreDuplicates: true },
  })
  expect(calls[2]).toMatchObject({ op: 'approveAuthorization', id: 'auth-1' })
})

test('approve deletes write grant before approveAuthorization when the checkbox stays off', async ({
  page,
}) => {
  await openConsent(page)
  await page.locator('#approve').click()

  const calls = await page.evaluate(() => globalThis.__mcpConsentTest.calls)
  expect(calls.map((call) => call.op)).toEqual(['select', 'delete', 'approveAuthorization'])
  expect(calls[1]).toMatchObject({
    table: 'mcp_write_grants',
    col: 'client_id',
    val: 'client-pending',
  })
})

test('approve stops without approveAuthorization if the write grant save fails', async ({ page }) => {
  await openConsent(page)
  await page.evaluate(() => {
    globalThis.__mcpConsentTest.grantError = { message: 'rls denied' }
  })
  await page.locator('#allow-template-writes').check()
  await page.locator('#approve').click()

  await expect(page.locator('#error')).toBeVisible()
  await expect(page.locator('#error')).toHaveText(
    'Could not save template write access. Approve was not sent.',
  )
  const copy = await visibleCopyWithoutCode(page)
  expect(copy).not.toMatch(/[-–—]/)

  const calls = await page.evaluate(() => globalThis.__mcpConsentTest.calls)
  expect(calls.map((call) => call.op)).toEqual(['select', 'upsert'])
})

test('a second approve click is ignored while the first save is in progress', async ({ page }) => {
  await openConsent(page)
  await page.evaluate(() => {
    globalThis.__mcpConsentTest.holdUpsert = true
  })
  await page.locator('#allow-template-writes').check()
  await page.locator('#approve').click()
  await page.locator('#approve').click({ force: true })

  const pending = await page.evaluate(() => globalThis.__mcpConsentTest.calls.filter((call) => call.op === 'upsert').length)
  expect(pending).toBe(1)

  await page.evaluate(() => {
    for (const resolve of globalThis.__mcpConsentTest.upsertWaiters) {
      resolve({ data: null, error: null })
    }
  })
  await expect.poll(async () =>
    page.evaluate(() => globalThis.__mcpConsentTest.calls.filter((call) => call.op === 'approveAuthorization').length),
  ).toBe(1)
})

test('connected apps toggle upserts on and deletes off, then reverts the UI on failure', async ({
  page,
}) => {
  await openConsent(page)
  const toggle = page.locator('.write-toggle')
  await expect(toggle).toBeChecked()

  await page.locator('.write-toggle').uncheck()
  let calls = await page.evaluate(() => globalThis.__mcpConsentTest.calls)
  expect(calls.at(-1)).toMatchObject({
    op: 'delete',
    table: 'mcp_write_grants',
    col: 'client_id',
    val: 'client-connected',
  })
  await expect(toggle).not.toBeChecked()

  await page.locator('.write-toggle').check()
  calls = await page.evaluate(() => globalThis.__mcpConsentTest.calls)
  expect(calls.at(-1)).toMatchObject({
    op: 'upsert',
    table: 'mcp_write_grants',
    row: { client_id: 'client-connected' },
    opts: { onConflict: 'user_id,client_id', ignoreDuplicates: true },
  })
  await expect(toggle).toBeChecked()

  await page.evaluate(() => {
    globalThis.__mcpConsentTest.grantError = { message: 'network' }
  })
  await toggle.click()
  await expect(page.locator('#error')).toHaveText('Could not update template write access.')
  await expect(toggle).toBeChecked()
})

test('revoke deletes the write grant before revokeGrant and stops if delete fails', async ({
  page,
}) => {
  await openConsent(page)
  await page.getByRole('button', { name: 'Revoke' }).click()

  let calls = await page.evaluate(() => globalThis.__mcpConsentTest.calls)
  const afterSuccess = calls.filter((call) => call.op === 'delete' || call.op === 'revokeGrant')
  expect(afterSuccess).toEqual([
    { op: 'delete', table: 'mcp_write_grants', col: 'client_id', val: 'client-connected' },
    { op: 'revokeGrant', clientId: 'client-connected' },
  ])

  await openConsent(page)
  await page.evaluate(() => {
    globalThis.__mcpConsentTest.grantError = { message: 'delete failed' }
  })
  await page.getByRole('button', { name: 'Revoke' }).click()
  await expect(page.locator('#error')).toHaveText(
    'Could not remove template write access. Revoke was not sent.',
  )
  calls = await page.evaluate(() => globalThis.__mcpConsentTest.calls)
  expect(calls.filter((call) => call.op === 'revokeGrant')).toHaveLength(0)
})

test('desktop and mobile screenshots of the consent checkbox and connected apps toggle', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'artifact screenshots are captured once in Chromium')
  await openConsent(page)

  const desktopPath = '/opt/cursor/artifacts/voicelift-oauth-consent-desktop.png'
  const mobilePath = '/opt/cursor/artifacts/voicelift-oauth-consent-mobile.png'
  mkdirSync(dirname(desktopPath), { recursive: true })

  await page.setViewportSize({ width: 1280, height: 900 })
  await page.screenshot({ path: desktopPath, fullPage: true })

  await page.setViewportSize({ width: 390, height: 844 })
  await page.screenshot({ path: mobilePath, fullPage: true })
})
