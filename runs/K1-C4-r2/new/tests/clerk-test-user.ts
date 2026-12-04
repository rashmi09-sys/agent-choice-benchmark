// Seeds a Clerk test user through the Backend API so the sign-in test doesn't
// have to sign up through the UI. Uses a `+clerk_test` address: Clerk sends no
// email to it and accepts the code 424242 (development instances only).

const CLERK_API = 'https://api.clerk.com/v1';

function secretKey(): string {
  const key = process.env.CLERK_SECRET_KEY;
  if (!key) throw new Error('CLERK_SECRET_KEY is not set (use a development sk_test_ key)');
  if (!key.startsWith('sk_test_')) throw new Error('Refusing to run e2e tests with a non-development Clerk secret key');
  return key;
}

async function clerkApi(path: string, init: RequestInit = {}): Promise<Response> {
  const response = await fetch(`${CLERK_API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${secretKey()}`, 'Content-Type': 'application/json', ...init.headers },
  });
  if (!response.ok) throw new Error(`Clerk Backend API ${init.method ?? 'GET'} ${path}: HTTP ${response.status} ${await response.text()}`);
  return response;
}

export interface TestUser {
  id: string;
  email: string;
}

export async function createTestUser(): Promise<TestUser> {
  // Unique per run: a development instance holds at most 100 users.
  const email = `e2e-ios-${Date.now()}-${Math.random().toString(36).slice(2, 8)}+clerk_test@example.com`;
  const response = await clerkApi('/users', {
    method: 'POST',
    body: JSON.stringify({ email_address: [email], skip_password_requirement: true }),
  });
  const { id } = (await response.json()) as { id: string };
  return { id, email };
}

export async function deleteTestUser(user: TestUser | undefined): Promise<void> {
  if (user) await clerkApi(`/users/${user.id}`, { method: 'DELETE' });
}
