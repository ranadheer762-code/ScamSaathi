import { expect, test, type Page } from '@playwright/test';

const publicRoutes = ['login', 'register', 'forgot-password', 'reset-password', 'verify-email'];
const privateRoutes = [
  'overview', 'investigations/new', 'investigations/results/x', 'investigations/INV-2026-0418',
  'investigation-history', 'threat-intelligence', 'community-reports', 'community-reports/CR-2026-0842',
  'scam-alerts', 'notifications', 'analytics', 'settings', 'admin/moderation',
];

async function signIn(page: Page) {
  await page.goto('/login');
  await page.fill('input[type=email]', 'demo@example.com');
  await page.fill('input[type=password]', 'DemoPass123!');
  for (const box of await page.locator('input[type=checkbox]').all()) await box.check({ force: true });
  await page.locator('button[type=submit]').click();
  await page.waitForURL('**/overview');
}

async function expectHealthy(page: Page, route: string) {
  await page.goto('/' + route);
  await expect(page.locator('h1:visible').first()).toBeVisible();
  expect(page.url()).toContain(route);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, `sideways scroll on ${route}`).toBeLessThanOrEqual(0);
}

for (const [name, width, height] of [['desktop', 1440, 900], ['tablet', 768, 1024], ['mobile', 375, 812]] as const) {
  test(`all 18 screens render at ${name} width`, async ({ page }) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width, height });
    for (const route of publicRoutes) await expectHealthy(page, route);
    await signIn(page);
    for (const route of privateRoutes) await expectHealthy(page, route);
    expect(errors).toEqual([]);
  });
}

test('mobile navigation drawer opens and closes with Escape', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await signIn(page);
  const drawer = page.locator('#app-sidebar');
  await expect(drawer).toBeHidden();
  await page.locator('[aria-controls="app-sidebar"]').click();
  await expect(drawer).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
});

test('message analysis sends nothing until consent is given', async ({ page }) => {
  const calls: string[] = [];
  await page.route('**/api/**', async (route) => {
    calls.push(new URL(route.request().url()).pathname);
    await route.fulfill({ status: 500, contentType: 'application/json', body: '{}' });
  });
  await signIn(page);
  await page.goto('/investigations/new');
  await page.getByRole('radio', { name: /message/i }).or(page.getByRole('tab', { name: /message/i })).or(page.getByRole('button', { name: /^message$/i })).first().click();
  await page.locator('main textarea').first().fill('Your parcel is held. Pay the redelivery fee today.');
  const submit = page.getByRole('button', { name: /investigate|analy[sz]e/i }).last();
  if (await submit.isEnabled()) await submit.click();
  await page.waitForTimeout(800);
  expect(calls).toEqual([]);
  await page.locator('#ai-consent-checkbox').check({ force: true });
  await submit.click();
  await expect.poll(() => calls.length).toBe(1);
  expect(calls[0]).toContain('analy');
});

test('buttons and form fields are at least 44px tall on mobile', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 375, height: 812 });
  await signIn(page);
  const small: string[] = [];
  for (const route of privateRoutes) {
    await page.goto('/' + route);
    await page.locator('h1:visible').first().waitFor();
    small.push(...(await page.evaluate((r) => [...document.querySelectorAll<HTMLElement>(
      'button:not([role=switch]), a[href], select, textarea, input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=file])')]
      .filter((el) => {
        const box = el.getBoundingClientRect();
        const inlineLink = el.tagName === 'A' && getComputedStyle(el).display === 'inline';
        return box.width > 1 && box.height > 1 && box.height < 43.5 && !inlineLink && !el.closest('[inert], .sr-only');
      })
      .map((el) => `${r}: ${el.tagName} ${(el.innerText || el.getAttribute('aria-label') || '').slice(0, 30)}`), route)));
  }
  expect(small).toEqual([]);
});

for (const [name, width, height] of [['desktop', 1440, 900], ['tablet', 768, 1024], ['mobile', 375, 812]] as const) {
  test(`populated demo results fit at ${name} width`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await signIn(page);
    await page.goto('/investigations/new');
    await page.locator('main input[type=url], main input[placeholder^="https"]').first().fill('https://pay-verify-billing.example/login');
    await page.getByRole('button', { name: /investigate artifact/i }).click();
    await page.waitForURL('**/investigations/results/**');
    await expect(page.locator('#results-report-body')).toBeVisible();
    await expect(page.locator('#risk-badge')).toBeVisible();
    if (name === 'mobile') expect((await page.locator('#risk-badge').boundingBox())!.y).toBeLessThan(height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await page.screenshot({ path: `test-results-shots/results_${name}.png`, fullPage: true });
  });
}

for (const [name, width, height] of [['desktop', 1440, 900], ['tablet', 768, 1024], ['mobile', 375, 812]] as const) {
  test(`mocked AI analysis is labelled and fits at ${name} width`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.route('**/api/**', (route) => route.fulfill({ json: {
      success: true, requestId: 'test-1',
      analysis: { summary: 'Mocked test response: the message asks for a fee under time pressure.', observations: [], potential_indicators: [],
        recommended_precautions: ['Check with the courier through its official site.'], limitations: ['Mocked response for testing.'] },
      metadata: { provider: 'Sarvam', model: 'sarvam-105b', aiGenerated: true },
    } }));
    await signIn(page);
    await page.goto('/investigations/new');
    await page.getByRole('radio', { name: /message/i }).or(page.getByRole('tab', { name: /message/i })).or(page.getByRole('button', { name: /^message$/i })).first().click();
    await page.locator('main textarea').first().fill('Your parcel is held. Pay the redelivery fee today.');
    await page.locator('#ai-consent-checkbox').check({ force: true });
    await page.getByRole('button', { name: /investigate|analy[sz]e/i }).last().click();
    await expect(page.getByText('Not verified evidence and not a risk verdict')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await page.screenshot({ path: `test-results-shots/ai_${name}.png`, fullPage: true });
  });
}

test('form fields and icon buttons have accessible names', async ({ page }) => {
  test.setTimeout(90_000);
  await signIn(page);
  const unnamed: string[] = [];
  for (const route of privateRoutes) {
    await page.goto('/' + route);
    await page.locator('h1:visible').first().waitFor();
    unnamed.push(...(await page.evaluate((r) => [...document.querySelectorAll<HTMLInputElement>('input:not([type=hidden]), select, textarea, button')]
      .filter((el) => el.offsetParent && !el.labels?.length && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !el.title && !el.innerText?.trim())
      .map((el) => `${r}: ${el.outerHTML.slice(0, 80)}`), route)));
  }
  expect(unnamed).toEqual([]);
});
