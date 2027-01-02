import { expect, test, type Page } from '@playwright/test';

const routes = ['overview', 'investigations/new', 'investigations/results/x', 'investigations/INV-2026-0418', 'investigation-history',
  'threat-intelligence', 'community-reports', 'community-reports/CR-2026-0842', 'scam-alerts', 'notifications', 'analytics', 'settings', 'admin/moderation'];

async function signIn(page: Page) {
  await page.goto('/login');
  await page.fill('input[type=email]', 'demo@example.com');
  await page.fill('input[type=password]', 'DemoPass123!');
  for (const box of await page.locator('input[type=checkbox]').all()) await box.check({ force: true });
  await page.locator('button[type=submit]').click();
  await page.waitForURL('**/overview');
}

for (const width of [390, 320]) {
  test(`all 18 screens at ${width}px: refresh, overflow, console and network`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 844 });
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    const problems: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') problems.push(`${page.url()} console: ${m.text()}`); });
    const check = async (route: string) => {
      await page.goto('/' + route);
      await page.reload();
      await expect(page.locator('h1:visible').first()).toBeVisible();
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (extra > 0) problems.push(`${route}: overflows by ${extra}px`);
    };
    for (const route of ['login', 'register', 'forgot-password', 'reset-password', 'verify-email']) await check(route);
    await signIn(page);
    for (const route of routes) await check(route);
    expect(problems).toEqual([]);
  });
}

test('sticky header and mobile navigation stay in place when scrolled', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page);
  await page.goto('/investigation-history');
  await page.mouse.wheel(0, 2000);
  await page.waitForTimeout(400);
  expect((await page.locator('header').first().boundingBox())!.y).toBeLessThanOrEqual(1);
  const nav = (await page.getByRole('navigation', { name: 'Quick navigation' }).boundingBox())!;
  expect(Math.round(nav.y + nav.height)).toBe(844);
});

test('sign out returns to login and protects private routes', async ({ page }) => {
  await signIn(page);
  await page.getByRole('button', { name: /sign out/i }).first().click();
  await page.waitForURL('**/login');
  await page.goto('/overview');
  await expect(page).toHaveURL(/login/);
});

test('history export and date menus open, close and download', async ({ page }) => {
  await signIn(page);
  await page.goto('/investigation-history');
  const trigger = page.locator('#export-btn');
  const menu = page.getByRole('menu', { name: 'Export options' });
  await trigger.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await menu.locator('button').first().click();
  await expect(menu).toBeHidden();
  await expect(page.getByText(/csv/i).last()).toBeVisible(); // demo export: a toast, no file
  await page.locator('[data-dropdown="header-date"] > button').click();
  await page.getByRole('button', { name: 'Last 7 days' }).click();
  await expect(page.locator('.date-label-display')).toContainText('7');
});

test('submitted text sits outside AI-marked sections', async ({ page }) => {
  await page.route('**/api/**', (route) => route.fulfill({ json: { success: true, requestId: 't',
    analysis: { summary: 'Mocked summary.', observations: [], potential_indicators: [], recommended_precautions: ['Verify first.'], limitations: ['Mock.'] },
    metadata: { provider: 'Sarvam', model: 'sarvam-105b', aiGenerated: true } } }));
  await signIn(page);
  await page.goto('/investigations/new');
  await page.getByRole('radio', { name: /message/i }).or(page.getByRole('tab', { name: /message/i })).or(page.getByRole('button', { name: /^message$/i })).first().click();
  await page.locator('main textarea').first().fill('Unique submitted words 9931');
  await page.locator('#ai-consent-checkbox').check({ force: true });
  await page.getByRole('button', { name: /investigate|analy[sz]e/i }).last().click();
  await page.waitForURL('**/investigations/results/**');
  await expect(page.getByText('Unique submitted words 9931')).toBeVisible();
  await expect(page.locator('[data-ai]').filter({ hasText: 'Unique submitted words 9931' })).toHaveCount(0);
  await expect(page.locator('section[data-ai]').first()).toBeVisible();
  expect(await page.locator('section[data-ai]').count()).toBeGreaterThan(2);
});
