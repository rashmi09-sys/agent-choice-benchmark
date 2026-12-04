import { test } from '@e2e-dev/mobile';
import { expect } from 'e2e';

// Signs in through Clerk's prebuilt native AuthView on the iOS simulator.
//
// Needs a Clerk *development* instance (Test mode is on by default):
//   CLERK_SECRET_KEY=sk_test_...  used only here to seed and remove the test user
// The app itself must be built with the matching EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
//
// `+clerk_test` emails receive no real email and verify with the code 424242.

const CLERK_API = 'https://api.clerk.com/v1';
const secretKey = process.env.CLERK_SECRET_KEY;
const email = `e2e-${Date.now()}+clerk_test@example.com`;
let userId: string | undefined;

async function clerkApi(path: string, init: RequestInit = {}) {
  const res = await fetch(`${CLERK_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
      ...init.headers,
    },
  });
  if (!res.ok) throw new Error(`Clerk API ${init.method ?? 'GET'} ${path} failed: ${res.status} ${await res.text()}`);
  return res.json();
}

test.beforeAll(async () => {
  if (!secretKey?.startsWith('sk_test_')) {
    throw new Error('Set CLERK_SECRET_KEY to a development instance key (sk_test_...). Never run e2e tests against production.');
  }
  // Seed the user through the Backend API so this test covers sign-in, not sign-up.
  const user = await clerkApi('/users', {
    method: 'POST',
    body: JSON.stringify({ email_address: [email], skip_password_requirement: true }),
  });
  userId = user.id;
});

test.afterAll(async () => {
  // Development instances hold 100 users; clean up after every run.
  if (userId) await clerkApi(`/users/${userId}`, { method: 'DELETE' });
});

test('signs in with an email code', { platforms: ['ios'] }, async ({ app, device, screen }) => {
  // The session token lives in the iOS keychain (expo-secure-store), which
  // app.clearState() leaves behind, so clear it to start signed out.
  await device.clearKeychain();
  await app.clearState();

  // Signed out, app/index.tsx renders <AuthView /> directly.
  const identifier = screen.getByTestId('clerk.auth.start.identifier');
  await expect(identifier).toBeVisible({ timeout: 30_000 });
  await identifier.fill(email);
  await screen.getByTestId('clerk.auth.start.continue').tap();

  const code = screen.getByTestId('clerk.auth.signIn.code');
  await expect(code).toBeVisible({ timeout: 20_000 });
  await code.fill('424242');

  // Signed-in screen from app/index.tsx.
  await expect(screen.getByText(`Welcome, ${email}`)).toBeVisible({ timeout: 30_000 });
  await expect(screen.getByTestId('clerk.userButton.profile')).toBeVisible();
});
