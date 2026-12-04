import { randomUUID } from 'node:crypto';

// Stable identifiers Clerk's prebuilt native components set
// (iOS accessibility identifiers / Android test tags as resource IDs).
export const clerkIds = {
  identifier: 'clerk.auth.start.identifier',
  startContinue: 'clerk.auth.start.continue',
  signUpPassword: 'clerk.auth.signUp.password',
  signUpCode: 'clerk.auth.signUp.code',
  signUpContinue: 'clerk.auth.signUp.continue',
  userButton: 'clerk.userButton.profile',
} as const;

// Development-instance test mode: +clerk_test addresses get no email and verify with 424242.
export const TEST_VERIFICATION_CODE = '424242';

export function uniqueTestEmail(): string {
  return `e2e-signup-${randomUUID().slice(0, 8)}+clerk_test@example.com`;
}

/**
 * Deletes the user created by a sign-up test so the development instance
 * (capped at 100 users) does not fill up. Needs CLERK_SECRET_KEY (sk_test_*);
 * without it, cleanup is skipped.
 */
export async function deleteClerkUserByEmail(email: string): Promise<void> {
  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!secretKey) return;
  if (!secretKey.startsWith('sk_test_')) {
    throw new Error('CLERK_SECRET_KEY must be a development key (sk_test_*) for e2e tests');
  }
  const headers = { Authorization: `Bearer ${secretKey}` };
  const res = await fetch(
    `https://api.clerk.com/v1/users?email_address=${encodeURIComponent(email)}`,
    { headers },
  );
  if (!res.ok) throw new Error(`Clerk user lookup failed: ${res.status}`);
  const users = (await res.json()) as Array<{ id: string }>;
  for (const user of users) {
    const del = await fetch(`https://api.clerk.com/v1/users/${user.id}`, { method: 'DELETE', headers });
    if (!del.ok && del.status !== 404) throw new Error(`Clerk user delete failed: ${del.status}`);
  }
}
