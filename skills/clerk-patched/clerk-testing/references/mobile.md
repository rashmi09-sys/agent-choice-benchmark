# Testing Clerk on iOS, Android, and Expo

End-to-end tests for native apps that use Clerk's prebuilt components (`AuthView`, `UserButton`) or custom flows. This is the approach Clerk's own mobile SDKs use: [clerk-ios](https://github.com/clerk/clerk-ios/tree/main/e2e-tests), [clerk-android](https://github.com/clerk/clerk-android/tree/main/e2e-tests), and [@clerk/expo](https://github.com/clerk/javascript/tree/main/integration/expo-native) run their sign-in, sign-up, MFA, and organization tests with [e2e](https://e2e.com/docs/mobile) on simulators and emulators.

## Requirements

- Node.js 24.8 or later (or 22.22.3 or later on 22). On Windows, use WSL.
- iOS: macOS with Xcode and a booted simulator. Android: the Android SDK and a running emulator.
- A development instance (`pk_test_*` / `sk_test_*`). Never point these tests at production keys.
- A build of the app: a simulator `.app`, an `.apk`, or an Expo development or standalone build. Expo Go can't load the native Clerk components.

## Set up

```bash
npx e2e init --engine mobile
```

Point the target at the app. Use the iOS bundle ID or Android package from the app config (`ios.bundleIdentifier` and `android.package` in Expo's `app.json`):

```ts
// e2e.config.ts
import type { E2EConfig } from 'e2e'
import { mobile } from '@e2e-dev/mobile'

export default {
  targets: [
    { name: 'ios', engine: mobile({ platform: 'ios' }), app: { bundleId: 'com.example.app' } },
    {
      name: 'android',
      engine: mobile({ platform: 'android' }),
      app: { bundleId: 'com.example.app' },
    },
  ],
} satisfies E2EConfig
```

Run `npx e2e doctor` to check the device, the build, and the config before the first run.

## Test users and codes

Development instances have [Test mode](https://clerk.com/docs/guides/development/testing/test-emails-and-phones) on by default:

- Any email with the `+clerk_test` subaddress is a test address, for example `jane+clerk_test@example.com`. Clerk sends no email to it.
- Phone numbers from `+1 (XXX) 555-0100` to `555-0199` are test numbers.
- Verify either with the code `424242`.

To test sign-in rather than sign-up, create the user first with the [Backend API](https://clerk.com/docs/reference/backend-api) and your `sk_test_` key, instead of signing up through the UI in every test. Give each run unique addresses, because a development instance holds 100 users.

## Find Clerk's components

Clerk's prebuilt native components set stable identifiers on their controls: accessibility identifiers on iOS, and test tags exposed as resource IDs on Android. The Expo native components render the same native views. Select them with `getByTestId`:

| Control                                     | Identifier                      |
| ------------------------------------------- | ------------------------------- |
| Email or username field on the first screen | `clerk.auth.start.identifier`   |
| Phone field on the first screen             | `clerk.auth.start.phoneNumber`  |
| Continue on the first screen                | `clerk.auth.start.continue`     |
| Sign-in code field                          | `clerk.auth.signIn.code`        |
| Sign-in password field                      | `clerk.auth.signIn.password`    |
| Sign-in continue                            | `clerk.auth.signIn.continue`    |
| Sign-up code field                          | `clerk.auth.signUp.code`        |
| Sign-up password field                      | `clerk.auth.signUp.password`    |
| Sign-up continue                            | `clerk.auth.signUp.continue`    |
| User button                                 | `clerk.userButton.profile`      |
| Sign out (user profile)                     | `clerk.userProfile.row.signOut` |

The full lists are in [`ClerkAccessibilityIdentifiers.swift`](https://github.com/clerk/clerk-ios/blob/main/Sources/ClerkKitUI/Components/Auth/ClerkAccessibilityIdentifiers.swift) and [`ClerkTestTags.kt`](https://github.com/clerk/clerk-android/blob/main/source/ui/src/main/java/com/clerk/ui/ClerkTestTags.kt). For your own screens and custom flows, add identifiers of your own (`testID` in React Native, `.accessibilityIdentifier` in SwiftUI, `Modifier.testTag` in Compose).

## Example: sign in with an email code

```ts
// tests/sign-in.e2e.ts
import { test } from '@e2e-dev/mobile'
import { expect } from 'e2e'

// Created beforehand with the Backend API, see "Test users and codes".
const email = process.env.CLERK_TEST_EMAIL! // e.g. jane+clerk_test@example.com

test('signs in with the email code', async ({ app, screen }) => {
  await app.open()
  await screen.getByRole('button', 'Sign in').tap() // your app's control that opens AuthView
  await screen.getByTestId('clerk.auth.start.identifier').fill(email)
  await screen.getByTestId('clerk.auth.start.continue').tap()
  await expect(screen.getByTestId('clerk.auth.signIn.code')).toBeVisible({ timeout: 20_000 })
  await screen.getByTestId('clerk.auth.signIn.code').fill('424242')
  await expect(screen.getByText('Welcome')).toBeVisible({ timeout: 30_000 }) // your signed-in screen
})
```

```bash
npx e2e run tests/sign-in.e2e.ts
```

## Best practices

- Seed users through the Backend API, and sign in through the UI only in the tests that cover sign-in.
- Wait on Clerk's screens with `expect(...).toBeVisible({ timeout })`, never with fixed sleeps. Network round trips to Clerk take seconds on a cold simulator.
- Keep `sk_test_` out of test files. Read it from the environment, in the setup that creates users.
- Run one test process per simulator or emulator.
- In CI, run Android on Linux runners and iOS on macOS runners. See [e2e CI jobs](https://e2e.com/docs/ci#mobile-jobs).

## Anti-patterns

| Pattern | Problem | Fix |
| --- | --- | --- |
| Signing up through the UI in every test | Slow, and fills the instance's 100 users | Seed users with the Backend API |
| Real email addresses | Clerk sends real email; codes are unknown | Use `+clerk_test` addresses and `424242` |
| Selecting Clerk controls by visible text | Breaks on localization and copy changes | Use the `clerk.*` identifiers |
| Testing in Expo Go | Native Clerk components don't load | Use a development or standalone build |
