import { test as base } from '@e2e-dev/mobile';
import { randomUUID } from 'node:crypto';

const CLERK_API = 'https://api.clerk.com/v1';

function secretKey(): string {
  const key = process.env.CLERK_SECRET_KEY ?? '';
  if (!key.startsWith('sk_test_')) {
    throw new Error(
      'CLERK_SECRET_KEY must be set to a development-instance key (sk_test_...) so test users can be cleaned up.',
    );
  }
  return key;
}

async function deleteUsersWithEmail(email: string): Promise<void> {
  const headers = { Authorization: `Bearer ${secretKey()}` };
  const res = await fetch(`${CLERK_API}/users?email_address=${encodeURIComponent(email)}`, { headers });
  if (!res.ok) throw new Error(`Clerk user lookup failed: ${res.status} ${await res.text()}`);
  const users = (await res.json()) as Array<{ id: string }>;
  for (const { id } of users) {
    const del = await fetch(`${CLERK_API}/users/${id}`, { method: 'DELETE', headers });
    if (!del.ok && del.status !== 404) throw new Error(`Clerk user delete failed: ${del.status}`);
  }
}

export const test = base.extend<{ signedOutApp: void; newUserEmail: string }>({
  /** Launches the app with no stored Clerk session, so AuthView is shown. */
  signedOutApp: async ({ app, device, platform }, use) => {
    await app.clearState();
    // expo-secure-store keeps the Clerk token in the iOS keychain, which clearState leaves behind.
    if (platform === 'ios') await device.clearKeychain();
    await app.open();
    await use();
  },

  /**
   * A run-unique `+clerk_test` address (Clerk sends no email; the code is always 424242).
   * The user created by the test is deleted afterwards, even on failure, so the
   * development instance doesn't hit its 100-user limit.
   */
  newUserEmail: async ({}, use) => {
    secretKey(); // fail fast before touching the UI
    const email = `e2e-signup-${randomUUID().slice(0, 8)}+clerk_test@example.com`;
    try {
      await use(email);
    } finally {
      await deleteUsersWithEmail(email);
    }
  },
});
