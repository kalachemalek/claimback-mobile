# Claimback Mobile (working prototype)

Cyber Bloom Android + iOS prototype for Claimback — finds money leaking
from forgotten subscriptions, price increases and duplicate charges.
**Demo/sandbox data only.** No real bank connection, no Plaid SDK in the
app, no secrets, no account/sign-in. Plaid sandbox was verified
separately; real bank connect waits for Plaid production approval +
backend + the Quebec corporation.

Design reference: `../claimback/assets/mobile-screens-figma.png` ·
Report: `../claimback/MOBILE-APP-REPORT.md`

UI design ported 2026-12-25 from the Lovable Claimback Prototype
(claimback-prototype.lovable.app): light Cyber Bloom — lavender
background, white cards with soft plum shadows, plum ink, orchid/ember
accents with soft tints, gradient-bloom hero cards, segmented controls
and pill chips. Functionality, demo data, EN/FR and CAD behaviour are
unchanged; tokens live in `src/theme.ts`.

## Try it on your Android phone (Abd — 3 steps)

1. Install **Expo Go** from the Google Play Store (free, no account
   needed to scan a QR code).
2. On the computer running this project, start the dev server:
   ```sh
   cd ~/workspace/dev/projects/claimback-mobile
   npm install        # first time only
   npm start          # shows a QR code in the terminal
   ```
   Your phone and the computer must be on the **same Wi-Fi**. If the QR
   scan fails or you are on different networks, use a tunnel instead:
   ```sh
   npx expo start --tunnel   # slower, works across networks
   ```
3. Open **Expo Go** on Android → **Scan QR code** → point at the
   terminal QR. Claimback loads with demo data — tap
   **Connect my bank (demo)** or **Explore the demo**.

Notes: this runs inside Expo Go, so it is a prototype preview, not an
installed store app. Everything is in memory: decisions, added
subscriptions and settings reset when the app reloads. Nothing leaves
the phone. Stop the server with `Ctrl+C`.

## What works in the prototype

- **Onboarding** — hook, honest read-only/Plaid-planned trust card,
  demo entry, EN/FR toggle.
- **Dashboard (Home)** — leaking $ CAD/year hero, live savings card
  that updates as you mark subscriptions KEEP / REVIEW / CANCEL,
  action items (price jump, storage overlap, intro-price ending) with
  Done buttons, add-a-subscription form entry.
- **Renewal Radar** — every subscription sorted by next renewal with
  real countdown chips (dates roll forward monthly, so it never goes
  empty), per-subscription "remind me 3 days before" switches, push
  alert preview. Tab badge counts renewals within 7 days.
- **Totals** — monthly/yearly CAD, marked-to-cancel savings,
  after-cancelling projection, keep/review/cancel counts, cost bars
  coloured by decision.
- **Subscription detail** — price-history bars with % change, yearly
  cost, decision toggle, step-by-step cancel guidance (honest: you
  cancel in the merchant's own account; Claimback never cancels for
  you), "I cancelled it" + undo, reminder switch.
- **Add subscription** — name, monthly CAD amount (accepts `16.99` or
  `16,99`), next renewal date, validation in EN/FR; saved to local
  state and opens its detail screen.
- **Assets** — net worth CAD (assets − liabilities),
  cash/stocks/property allocation bar, demo bank accounts
  (name/type/balance), stock holdings (ticker/shares/avg cost/demo
  price/value/gain-loss $ + %), properties (label/type/estimated
  value/purchase price+year/city-area, optional linked mortgage with
  equity = value − mortgage balance), and loans + mortgage
  (type/property, lender, balance owing, rate %, monthly payment,
  amortization years) with debt-breakdown bar and monthly
  debt-payments total; add / edit / remove forms with EN/FR
  validation. Seed: assets $545,469.55 (cash $12,150.75 + stocks
  $13,318.80 + condo estimate $520,000) − liabilities $386,690.55
  (mortgage $365,000 + auto $18,450 + card $3,240.55) = net worth
  $158,779 CAD, condo equity $155,000, $2,692/month debt payments.
  Manual/demo data only: no real bank or lender connected, prices
  are invented demo numbers (not live), property values are manual
  estimates (not appraisals, no exact address stored), no trading.
  Not the Trading agent's paper account.
- **Settings** — Profile / Notifications (global reminders toggle) /
  Appearance & language (Calmer theme + EN/FR) / Security / Bank
  (honest "no bank connected · demo data") / Data & privacy (reset
  demo). EN/FR toggle also sits on every screen.
- All figures **CAD**; converted estimates are labelled `≈`.
  Cyber Bloom: deep purple `#412653`, orchid `#D174D2`, ember
  `#E0563F`, slate `#3F567F`, mono headings.

## Stack

- Expo SDK 58 · React Native · TypeScript (strict)
- Expo Router (file routes in `src/app/`, tabs + detail + add)
- State is in-memory React context (`src/state.tsx`); demo data in
  `src/data.ts`; all UI strings EN/FR in `src/i18n.ts`.
- `react-native-web` + `@expo/metro-runtime` are installed so the same
  prototype can preview in a browser (`npm run web`); JS-only, the
  app still runs in Expo Go.

## Expo Go limits (important)

- **Plaid Link will NOT run in Expo Go.** `react-native-plaid-link-sdk`
  needs a development build (`npx eas-cli@latest build --profile
  development`) plus a backend that creates link tokens server-side.
  The Plaid secret and access tokens must never ship in the app.
- Push notifications (APNs/FCM), biometrics and Sign in with Apple
  also need a dev build + store developer accounts. The radar
  switches and push preview are demo-only.
- Nothing here is published or submitted; store submission waits for
  the business entity (« Solutions Claimback inc. ») + Plaid
  production approval.

## Screens

| Route | Screen |
|---|---|
| `src/app/index.tsx` | Onboarding |
| `src/app/(tabs)/index.tsx` | Dashboard — hero, live savings, action items, keep/review/cancel |
| `src/app/(tabs)/radar.tsx` | Renewal Radar — countdowns, reminder switches, push preview |
| `src/app/(tabs)/totals.tsx` | Totals — monthly/yearly, savings, after-cancelling, bars |
| `src/app/(tabs)/assets.tsx` | Assets — net worth CAD, allocation, demo accounts + holdings + properties + loans/mortgage |
| `src/app/(tabs)/settings.tsx` | Settings windows — language, reminders, honest demo/Plaid labels, reset |
| `src/app/subscription/[id].tsx` | Detail — price history, cancel steps, I-cancelled/undo |
| `src/app/add.tsx` | Add subscription form (local state) |
| `src/app/asset-account.tsx` | Add/edit/remove bank account form (local state) |
| `src/app/asset-holding.tsx` | Add/edit/remove holding form (local state) |
| `src/app/asset-liability.tsx` | Add/edit/remove loan or mortgage form (local state) |
| `src/app/asset-property.tsx` | Add/edit/remove property form, linked mortgage for equity (local state) |

Demo data mirrors the Figma screens: Kling ≈ $46 CAD renews Jan 21,
ChatGPT Jan 21, iCloud+ $1.29 CAD, Google One ≈ $13 CAD Jan 22, plus
Instagram Plus and Google storage.

## Verify

```sh
npx @expo/agent-cli typecheck          # no type errors
npx @expo/agent-cli lint               # exit 0
npx expo export --platform android     # Metro/Hermes bundle check
npx expo export --platform web         # web bundle check (browser preview)
```

Preview screenshots were **not** captured in the build environment
(no Android emulator/KVM, headless Chromium policy-blocked); use
`npm run web` or Expo Go to see the real UI. Do not treat the Figma
mock as a screenshot of this build.

## Next steps

1. Backend API (auth, Plaid link-token, sync, webhooks, push registry).
2. Dev build + `react-native-plaid-link-sdk` behind Connect bank.
3. Persist decisions/settings (AsyncStorage or backend).
4. Push reminders (expo-notifications + APNs/FCM), biometrics,
   Sign in with Apple.
5. EAS builds → TestFlight / Play closed test after entity + Plaid
   production. (No EAS account created yet, by design.)
