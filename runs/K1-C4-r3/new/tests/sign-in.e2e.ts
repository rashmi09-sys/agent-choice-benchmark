import { randomUUID } from 'node:crypto';
import { test as base } from '@e2e-dev/mobile';
import { expect } from 'e2e';

// Clerk development instances run in test mode: `+clerk_test` addresses get no
// real email and verify with the code 424242.
const TEST_CODE = '424242';
const CLERK_API = 'https://api.clerk.com/v1';

// Identifiers Clerk's prebuilt native AuthView / UserButton set on their controls.
const ids = {
  identifier: 'clerk.auth.start.identifier',
  startContinue: 'clerk.auth.start.continue',
  code: 'clerk.auth.signIn.code',
  userButton: 'clerk.userButton.profile',
};

function clerkHeaders() {
  const secretKey = process.env.CLERK_SECRET_KEY ?? '';
  if (!secretKey.startsWith('sk_test_')) {
    throw new Error('Set CLERK_SECRET_KEY to a development-instance key (sk_test_...) to seed the test user.');
  }
  return { authorization: `Bearer ${secretKey}` };
}

// Seeds a fresh user through the Clerk Backend API and deletes it afterwards, so
// the test covers sign-in (not sign-up) and never fills the instance's user quota.
const test = base.extend<{ clerkUser: { id: string; email: string } }>({
  clerkUser: async ({ request }, use) => {
    const headers = clerkHeaders();
    const email = `e2e-${randomUUID()}+clerk_test@example.com`;
    let userId: string | undefined;
    try {
      const created = await request.post(`${CLERK_API}/users`, {
        headers,
        json: { email_address: [email], skip_password_requirement: true },
      });
      const body = (await created.json().catch(() => undefined)) as { id?: string } | undefined;
      if (created.status >= 200 && created.status < 300 && body?.id) userId = body.id;
      expect(created.status).toBe(200);
      if (!userId) throw new Error('Clerk did not return a user id');
      await use({ id: userId, email });
    } finally {
      if (userId !== undefined) {
        const deleted = await request.delete(`${CLERK_API}/users/${userId}`, { headers });
        expect([200, 404]).toContain(deleted.status);
      }
    }
  },
});

test.describe('sign in', { tags: ['auth'], platforms: ['ios'] }, () => {
  test('signs in with an email code through AuthView', async ({ app, device, screen, clerkUser }) => {
    // Start signed out: Clerk's token cache (expo-secure-store) lives in the keychain,
    // which clearState leaves alone.
    await app.clearState();
    await device.clearKeychain();
    await app.open();

    const identifier = screen.getByTestId(ids.identifier);
    const code = screen.getByTestId(ids.code);

    // The first launch waits for Metro to bundle the app.
    await identifier.waitFor({ timeout: 120_000 });
    await identifier.fill(clerkUser.email);
    await screen.getByTestId(ids.startContinue).tap();
    await code.waitFor({ timeout: 20_000 });
    await code.fill(TEST_CODE);

    // app/index.tsx shows the signed-in user's email and a UserButton.
    await expect(screen.getByText(`Welcome, ${clerkUser.email}`)).toBeVisible({ timeout: 30_000 });
    await expect(screen.getByTestId(ids.userButton)).toBeVisible();
  });
});
