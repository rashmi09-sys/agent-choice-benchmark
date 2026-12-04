import { chromium } from 'playwright-core';
const url = process.argv[2] || 'http://localhost:5173/';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error' && !(m.location().url||'').endsWith('/favicon.ico')) errors.push(m.text() + ' @ ' + (m.location().url||'')); });
const ok = (c, msg) => { if (!c) throw new Error('FAIL: ' + msg); console.log('ok -', msg); };
try {
  await page.goto(url);
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByLabel('Password').fill('supersecret');
  await page.getByRole('button', { name: 'Sign up' }).click();
  await page.getByRole('heading', { name: 'Settings' }).waitFor();
  ok(await page.getByText('Signed in as ada@example.com').isVisible(), 'settings page shows signed-in email');
  ok(!(await page.getByRole('status').isVisible()), 'no Saved status before saving');
  await page.getByLabel('Display name').fill('Ada Lovelace');
  await page.getByRole('button', { name: 'Save' }).click();
  await page.getByRole('status').filter({ hasText: 'Saved' }).waitFor({ timeout: 3000 });
  ok(true, 'Save shows "Saved" status');
  ok(await page.getByLabel('Display name').inputValue() === 'Ada Lovelace', 'display name keeps typed value');
  await page.getByLabel('Display name').fill('Ada L');
  await page.getByRole('status').waitFor({ state: 'detached', timeout: 3000 });
  ok(true, 'editing name clears "Saved" status');
  await page.screenshot({ path: new URL('./settings.png', import.meta.url).pathname });
  ok(errors.length === 0, 'no console/page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  console.log('PASS');
} catch (e) { console.error(e.message); await page.screenshot({ path: new URL('./failure.png', import.meta.url).pathname }); process.exitCode = 1; }
finally { await browser.close(); }
