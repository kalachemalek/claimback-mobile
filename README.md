# Claimback Mobile (Expo skeleton)

Cyber Bloom Android + iOS app skeleton for Claimback — finds money leaking
from forgotten subscriptions, price increases and duplicate charges.
**Demo/sandbox data only.** No real bank connection, no Plaid SDK, no secrets.

Design reference: `../claimback/assets/mobile-screens-figma.png` ·
Report: `../claimback/MOBILE-APP-REPORT.md`

## Stack

- Expo SDK 58 · React Native · TypeScript (strict)
- Expo Router (file routes in `src/app/`, tabs + subscription detail)
- No other runtime deps. State is in-memory React context (`src/state.tsx`).

## Run it

```sh
cd ~/workspace/dev/projects/claimback-mobile
npm install
npm start          # then scan the QR code with Expo Go (Android/iOS)
npm run android    # Android emulator/device
npm run ios        # iOS simulator (macOS) or Expo Go
```

This skeleton runs in **Expo Go** because it uses only bundled modules.

### Expo Go limits (important)

- **Plaid Link will NOT run in Expo Go.** `react-native-plaid-link-sdk`
  needs a development build (`npx eas-cli@latest build --profile development`)
  plus a backend that creates link tokens server-side. The Plaid secret and
  access tokens must never ship in the app.
- Push notifications (APNs/FCM), biometrics and Sign in with Apple also need
  a dev build + store developer accounts.
- Nothing here is published or submitted; store submission waits for the
  business entity (« Solutions Claimback inc. ») + Plaid production approval.

## Screens

| Route | Screen |
|---|---|
| `src/app/index.tsx` | Onboarding — hook, read-only trust card, demo Connect bank, EN/FR toggle |
| `src/app/(tabs)/index.tsx` | Dashboard — $ CAD leaking/year hero, keep/review/cancel toggles |
| `src/app/(tabs)/radar.tsx` | Renewal Radar — next 30 days, countdown chips, remind toggles, push preview |
| `src/app/(tabs)/totals.tsx` | Totals — monthly/yearly, marked-to-cancel savings, cost bars |
| `src/app/(tabs)/settings.tsx` | Settings windows accordion (Profile/Notifications/Appearance/Security/Bank/Data), Calmer + FR toggles |
| `src/app/subscription/[id].tsx` | Detail — price history (Kling $37 → $46 CAD, +24%), cancel steps, “I cancelled it” |

Mock data (`src/data.ts`) mirrors the Figma screens: Kling ≈ $46 CAD
renews Jan 21, ChatGPT Jan 21, iCloud+ $1.29 CAD, Google One ≈ $13 CAD
Jan 22, plus Instagram Plus and Google storage. All figures CAD.

## Verify

```sh
npm run typecheck                       # tsc --noEmit
npx @expo/agent-cli typecheck
npx @expo/agent-cli lint
npx expo export --platform android      # Metro bundle check (dist/, gitignored)
```

## Next steps

1. Backend API (auth, Plaid link-token, sync, webhooks, push registry).
2. Dev build + `react-native-plaid-link-sdk` behind the Connect bank button.
3. Persist decisions/settings (AsyncStorage or backend), real EN/FR copy pass.
4. Push reminders (expo-notifications + APNs/FCM), biometrics, Sign in with Apple.
5. EAS builds → TestFlight / Play closed test after entity + Plaid production.
