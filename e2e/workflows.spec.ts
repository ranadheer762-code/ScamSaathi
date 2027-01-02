import { expect, test, type Page } from '@playwright/test';

// All Sarvam responses below are mocked. These tests do not call the live service.
async function signIn(page: Page) {
  await page.goto('/login');
  await page.fill('input[type=email]', 'demo@example.com');
  await page.fill('input[type=password]', 'DemoPass123!');
  for (const box of await page.locator('input[type=checkbox]').all()) await box.check({ force: true });
  await page.locator('button[type=submit]').click();
  await page.waitForURL('**/overview');
}

async function openCheck(page: Page, status: number, body: object) {
  const calls: string[] = [];
  await page.route('**/api/**', (route) => {
    calls.push(new URL(route.request().url()).pathname);
    return route.fulfill({ status, json: body });
  });
  await signIn(page);
  await page.goto('/investigations/new');
  return calls;
}

async function expectGated(page: Page, name: RegExp, calls: string[]) {
  const button = page.getByRole('button', { name }).first();
  if (await button.isEnabled()) await button.click();
  await page.waitForTimeout(500);
  expect(calls).toEqual([]);
  return button;
}

const failure = { success: false, requestId: 'test', error: { code: 'INTERNAL_ERROR', message: 'Mocked failure' } };
const wav = { name: 'note.wav', mimeType: 'audio/wav', buffer: Buffer.concat([Buffer.from('RIFF$\0\0\0WAVEfmt '), Buffer.alloc(64)]) };
const pdf = { name: 'letter.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n%%EOF') };

test('translation: consent gate, then mocked success', async ({ page }) => {
  const text = 'आपका पार्सल रुका है';
  const calls = await openCheck(page, 200, { success: true, requestId: 'test',
    translation: { originalText: text, translatedText: 'Your parcel is held', sourceLanguage: 'hi-IN', targetLanguage: 'en-IN' },
    metadata: { provider: 'Sarvam', model: 'mayura:v1', aiGenerated: true } });
  await page.getByRole('radio', { name: /message/i }).or(page.getByRole('tab', { name: /message/i })).or(page.getByRole('button', { name: /^message$/i })).first().click();
  await page.locator('main textarea').first().fill(text);
  const button = await expectGated(page, /translate message/i, calls);
  await page.locator('#translation-consent-checkbox').check({ force: true });
  await button.click();
  await expect(page.getByText('Your parcel is held').first()).toBeVisible();
  expect(calls).toEqual(['/api/ai/translate-message']);
});

test('voice: consent gate, then mocked transcript', async ({ page }) => {
  const calls = await openCheck(page, 200, { success: true, requestId: 'test',
    transcription: { transcript: 'Please share the code', languageCode: 'en-IN', languageProbability: 0.9, requestId: 'x' },
    metadata: { provider: 'Sarvam', model: 'saaras:v4', aiGenerated: true } });
  await page.getByRole('radio', { name: /message/i }).or(page.getByRole('tab', { name: /message/i })).or(page.getByRole('button', { name: /^message$/i })).first().click();
  await page.locator('main input[type=file]').first().setInputFiles(wav);
  await expect(page.locator('#transcription-consent-checkbox')).toBeAttached();
  const button = await expectGated(page, /transcribe audio/i, calls);
  await page.locator('#transcription-consent-checkbox').check({ force: true });
  await button.click();
  await expect(page.getByText('Please share the code').first()).toBeVisible();
  expect(calls).toEqual(['/api/ai/transcribe-audio']);
});

test('document: consent gate, then mocked error state', async ({ page }) => {
  const calls = await openCheck(page, 500, failure);
  await page.locator('main input[type=file]').first().setInputFiles(pdf);
  await expect(page.locator('#document-parse-consent-checkbox')).toBeAttached();
  const button = await expectGated(page, /^parse document/i, calls);
  await page.locator('#document-parse-consent-checkbox').check({ force: true });
  await button.click();
  await expect(page.locator('#document-parse-error')).toBeVisible();
  expect(calls).toEqual(['/api/ai/parse-document']);
});

test('saved display name reaches the top bar', async ({ page }) => {
  await signIn(page);
  await page.goto('/settings');
  await page.getByRole('button', { name: /edit profile/i }).click();
  await page.getByLabel('Display Name').fill('Asha Test');
  await page.getByRole('button', { name: /save changes/i }).click();
  await expect(page.locator('header').filter({ has: page.locator('input[type=search], [role=search], button') }).first()).toContainText('Asha Test');
});

test('history: empty state, row menu and dialog work with the keyboard', async ({ page }) => {
  await signIn(page);
  await page.goto('/investigation-history');
  const trigger = page.locator('main table button[aria-haspopup]').first();
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByRole('menuitem', { name: /delete|remove/i }).click();
  const dialog = page.getByRole('dialog').or(page.getByRole('alertdialog'));
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.getByPlaceholder(/search by case id/i).fill('zzzz-no-match');
  await expect(page.getByText(/no records match|no matching/i).first()).toBeVisible();
});
