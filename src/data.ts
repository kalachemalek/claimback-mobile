import type { Lang } from './i18n';

export type Decision = 'keep' | 'cancel' | 'review';

/**
 * Cancellation progress, separate from the keep/review/cancel decision:
 * - planning: the user intends to cancel, nothing has happened yet
 * - confirmed: the user says they cancelled with the merchant
 * - verified: the next charge date passed with no charge
 * - charged: the merchant charged again after the cancellation
 */
export type CancelProgress = 'planning' | 'confirmed' | 'verified' | 'charged';

/** Planning is intent only, and charged again means money still leaves. */
export const isStopped = (state?: CancelProgress): boolean =>
  state === 'confirmed' || state === 'verified';
export type Localized = Record<Lang, string>;

export interface Subscription {
  id: string;
  name: string;
  /** Monthly amount in CAD. */
  monthlyCad: number;
  /** True when the CAD figure is a converted estimate (shown with ≈). */
  approx?: boolean;
  /** ISO date (YYYY-MM-DD) of a known renewal; rolled forward monthly. */
  nextRenewal: string;
  note?: Localized;
  /** Why this was flagged, from charge data only. Bank transactions
   * never show usage, so this must not claim a subscription is unused. */
  flagReason?: Localized;
  /** Promo price in CAD when monthlyCad is the regular price. Savings
   * projections always use the regular monthlyCad, never the promo. */
  promoMonthlyCad?: number;
  defaultDecision: Decision;
  priceHistory: { label: Localized; amountCad: number }[];
  cancelSteps: Record<Lang, string[]>;
}

export interface DemoAlert {
  id: string;
  subId?: string;
  title: Localized;
  body: Localized;
}

const playSteps = (name: string): Record<Lang, string[]> => ({
  en: [
    'Open Google Play on your Android phone',
    'Tap your profile → Payments & subscriptions → Subscriptions',
    `Tap ${name} → Cancel subscription`,
    'Confirm in Google Play — Claimback never cancels for you',
    'Keep the confirmation email; we verify the charge stopped on the next sync (planned)',
  ],
  fr: [
    'Ouvre Google Play sur ton téléphone Android',
    'Touche ton profil → Paiements et abonnements → Abonnements',
    `Touche ${name} → Annuler l’abonnement`,
    'Confirme dans Google Play — Claimback n’annule jamais à ta place',
    'Garde le courriel de confirmation; on vérifiera l’arrêt du frais à la prochaine synchro (prévu)',
  ],
});

const appleSteps = (name: string): Record<Lang, string[]> => ({
  en: [
    'Open iPhone Settings → tap your name',
    'Tap Subscriptions',
    `Tap ${name} → Cancel Subscription`,
    'Confirm with Apple — Claimback never cancels for you',
    'Keep the confirmation; we verify the charge stopped on the next sync (planned)',
  ],
  fr: [
    'Ouvre Réglages sur iPhone → touche ton nom',
    'Touche Abonnements',
    `Touche ${name} → Annuler l’abonnement`,
    'Confirme avec Apple — Claimback n’annule jamais à ta place',
    'Garde la confirmation; on vérifiera l’arrêt du frais à la prochaine synchro (prévu)',
  ],
});

export const genericCancelSteps = (name: string): Record<Lang, string[]> => ({
  en: [
    `Sign in to your ${name} account (app or website)`,
    'Open Settings → Subscription / Billing',
    'Choose Cancel and confirm in the merchant account',
    'Claimback never cancels for you — you stay in control',
    'Keep the confirmation email as proof',
  ],
  fr: [
    `Connecte-toi à ton compte ${name} (app ou site web)`,
    'Ouvre Réglages → Abonnement / Facturation',
    'Choisis Annuler et confirme dans le compte du marchand',
    'Claimback n’annule jamais à ta place — tu gardes le contrôle',
    'Garde le courriel de confirmation comme preuve',
  ],
});

const months = {
  sep: { en: 'Sep', fr: 'sept.' },
  oct: { en: 'Oct', fr: 'oct.' },
  nov: { en: 'Nov', fr: 'nov.' },
  dec: { en: 'Dec', fr: 'déc.' },
  jan: { en: 'Jan', fr: 'janv.' },
};

/**
 * Demo/sandbox data only — mirrors the Figma screens.
 * No real bank is connected in this prototype. Real data arrives via
 * Plaid after production approval + backend API. All figures CAD;
 * converted amounts are labelled ≈ in the UI.
 */
export const seedSubscriptions: Subscription[] = [
  {
    id: 'kling',
    name: 'Kling AI',
    monthlyCad: 46,
    approx: true,
    nextRenewal: '2027-01-21',
    note: {
      en: 'Price increase +24% detected',
      fr: 'Hausse de prix de +24 % détectée',
    },
    flagReason: {
      en: 'The price goes from ≈ $37 to ≈ $46 CAD/month (+24%).',
      fr: 'Le prix passe de ≈ 37 $ à ≈ 46 $ CAD/mois (+24 %).',
    },
    defaultDecision: 'cancel',
    priceHistory: [
      { label: months.oct, amountCad: 37 },
      { label: months.nov, amountCad: 37 },
      { label: months.dec, amountCad: 37 },
      { label: months.jan, amountCad: 46 },
    ],
    cancelSteps: playSteps('Kling AI'),
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    monthlyCad: 34,
    approx: true,
    nextRenewal: '2027-01-21',
    note: {
      en: 'Demo amount — confirm from receipt',
      fr: 'Montant démo — à confirmer avec le reçu',
    },
    defaultDecision: 'keep',
    priceHistory: [
      { label: months.oct, amountCad: 34 },
      { label: months.nov, amountCad: 34 },
      { label: months.dec, amountCad: 34 },
      { label: months.jan, amountCad: 34 },
    ],
    cancelSteps: playSteps('ChatGPT'),
  },
  {
    id: 'icloud',
    name: 'iCloud+ 50 GB',
    monthlyCad: 1.29,
    nextRenewal: '2027-01-15',
    note: { en: 'Storage overlap', fr: 'Stockage en double' },
    defaultDecision: 'review',
    priceHistory: [
      { label: months.oct, amountCad: 1.29 },
      { label: months.nov, amountCad: 1.29 },
      { label: months.dec, amountCad: 1.29 },
      { label: months.jan, amountCad: 1.29 },
    ],
    cancelSteps: appleSteps('iCloud+'),
  },
  {
    id: 'google-one',
    name: 'Google One',
    // Regular price — savings projections use this, never the promo.
    monthlyCad: 13.99,
    promoMonthlyCad: 3.49,
    nextRenewal: '2027-01-22',
    note: {
      en: 'Promo $3.49 CAD ends — regular $13.99 CAD after',
      fr: 'La promo à 3,49 $ CAD se termine — prix régulier 13,99 $ CAD ensuite',
    },
    defaultDecision: 'keep',
    priceHistory: [
      { label: months.oct, amountCad: 3.49 },
      { label: months.nov, amountCad: 3.49 },
      { label: months.dec, amountCad: 3.49 },
      { label: months.jan, amountCad: 13.99 },
    ],
    cancelSteps: playSteps('Google One'),
  },
  {
    id: 'instagram-plus',
    name: 'Instagram Plus',
    monthlyCad: 4.49,
    nextRenewal: '2027-01-10',
    defaultDecision: 'review',
    priceHistory: [
      { label: months.sep, amountCad: 4.49 },
      { label: months.oct, amountCad: 4.49 },
      { label: months.nov, amountCad: 4.49 },
      { label: months.dec, amountCad: 4.49 },
    ],
    cancelSteps: appleSteps('Instagram'),
  },
  {
    id: 'google-storage',
    name: 'Google storage 100 GB',
    monthlyCad: 2.79,
    nextRenewal: '2027-01-18',
    note: { en: 'Storage overlap', fr: 'Stockage en double' },
    defaultDecision: 'review',
    priceHistory: [
      { label: months.oct, amountCad: 2.79 },
      { label: months.nov, amountCad: 2.79 },
      { label: months.dec, amountCad: 2.79 },
      { label: months.jan, amountCad: 2.79 },
    ],
    cancelSteps: appleSteps('Google'),
  },
];

/** Demo alerts / action items shown on the dashboard. */
export const seedAlerts: DemoAlert[] = [
  {
    id: 'alert-kling-price',
    subId: 'kling',
    title: {
      en: 'Kling AI price jumps +24%',
      fr: 'Kling AI augmente de +24 %',
    },
    body: {
      en: '≈ $37 → ≈ $46 CAD/month at the next renewal. Cancel before it renews if you no longer use it.',
      fr: '≈ 37 $ → ≈ 46 $ CAD/mois au prochain renouvellement. Annule avant le renouvellement si tu ne l’utilises plus.',
    },
  },
  {
    id: 'alert-storage-overlap',
    subId: 'icloud',
    title: {
      en: 'You may be paying for storage twice',
      fr: 'Tu paies peut-être le stockage en double',
    },
    body: {
      en: 'iCloud+ 50 GB ($1.29 CAD) and Google storage 100 GB ($2.79 CAD) overlap. Keeping one saves about $15–$33 CAD/year.',
      fr: 'iCloud+ 50 Go (1,29 $ CAD) et Google 100 Go (2,79 $ CAD) se chevauchent. En garder un seul économise environ 15 à 33 $ CAD/année.',
    },
  },
  {
    id: 'alert-google-one-intro',
    subId: 'google-one',
    title: {
      en: 'Google One intro price ending',
      fr: 'Fin du prix d’intro Google One',
    },
    body: {
      en: 'Promo $3.49 CAD/month ends — regular price $13.99 CAD/month after. Savings projections use $13.99, not the promo. Decide before the first full-price charge.',
      fr: 'La promo de 3,49 $ CAD/mois se termine — prix régulier 13,99 $ CAD/mois ensuite. Les économies projetées utilisent 13,99 $, pas la promo. Décide avant le premier frais plein prix.',
    },
  },
];

/**
 * Next renewal on/after today. Demo dates are monthly, so a known
 * renewal date is rolled forward month by month — the radar always
 * shows real countdowns instead of going empty after January.
 */
export function nextRenewalDate(sub: Subscription, from = new Date()): Date {
  const [y, m, d] = sub.nextRenewal.split('-').map(Number);
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  let candidate = new Date(y, m - 1, d);
  while (candidate < start) {
    candidate = new Date(candidate.getFullYear(), candidate.getMonth() + 1, d);
  }
  return candidate;
}

export function daysUntilRenewal(sub: Subscription, from = new Date()): number {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((nextRenewalDate(sub, from).getTime() - start.getTime()) / 86_400_000);
}

export function formatCad(amount: number, lang: Lang = 'en'): string {
  const formatted = amount.toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return lang === 'fr' ? `${formatted} $ CAD` : `$${formatted} CAD`;
}

export function formatDate(date: Date, lang: Lang): string {
  return date.toLocaleDateString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
    month: 'short',
    day: 'numeric',
  });
}

/** Parse a user-typed number accepting "16.99" or "16,99". NaN if invalid. */
export function parseNumberInput(raw: string): number {
  return Number(raw.replace(/\s/g, '').replace(',', '.'));
}

export function formatPercent(pct: number, lang: Lang = 'en'): string {
  const sign = pct > 0 ? '+' : '';
  const formatted = Math.abs(pct).toLocaleString(
    lang === 'fr' ? 'fr-CA' : 'en-CA',
    { minimumFractionDigits: 1, maximumFractionDigits: 1 },
  );
  return `${pct < 0 ? '−' : sign}${formatted}${lang === 'fr' ? ' %' : '%'}`;
}

// ---------------------------------------------------------------------------
// Asset tracking (demo/manual only)
// ---------------------------------------------------------------------------

export type AccountType = 'chequing' | 'savings' | 'tfsa' | 'rrsp' | 'other';

export interface BankAccount {
  id: string;
  name: string;
  type: AccountType;
  /** Balance in CAD, entered manually. */
  balanceCad: number;
}

export interface Holding {
  id: string;
  ticker: string;
  shares: number;
  /** Average cost per share in CAD. */
  avgCostCad: number;
  /** Demo price per share in CAD — invented, never a live quote. */
  demoPriceCad: number;
}

/**
 * Demo seed only — invented balances/prices, clearly labelled DEMO in
 * the UI. No real bank is connected, prices are not live, and this is
 * not the Trading agent's paper account. Real balances would arrive
 * via Plaid (production approval + backend) and a market-data feed.
 */
export const seedAccounts: BankAccount[] = [
  {
    id: 'acct-chequing',
    name: 'Everyday chequing (demo)',
    type: 'chequing',
    balanceCad: 2450.75,
  },
  {
    id: 'acct-savings',
    name: 'High-interest savings (demo)',
    type: 'savings',
    balanceCad: 8200,
  },
  {
    id: 'acct-tfsa-cash',
    name: 'TFSA cash (demo)',
    type: 'tfsa',
    balanceCad: 1500,
  },
];

export const seedHoldings: Holding[] = [
  { id: 'hold-xeqt', ticker: 'XEQT', shares: 120, avgCostCad: 32.1, demoPriceCad: 35.42 },
  { id: 'hold-vfv', ticker: 'VFV', shares: 45, avgCostCad: 128.5, demoPriceCad: 142.2 },
  { id: 'hold-shop', ticker: 'SHOP', shares: 18, avgCostCad: 165, demoPriceCad: 148.3 },
];

export const holdingValue = (h: Holding): number => h.shares * h.demoPriceCad;
export const holdingCost = (h: Holding): number => h.shares * h.avgCostCad;
export const holdingGain = (h: Holding): number =>
  holdingValue(h) - holdingCost(h);
export const holdingGainPct = (h: Holding): number =>
  holdingCost(h) === 0 ? 0 : (holdingGain(h) / holdingCost(h)) * 100;

// ---------------------------------------------------------------------------
// Liabilities: loans + mortgage (demo/manual only)
// ---------------------------------------------------------------------------

export type LoanType = 'personal' | 'auto' | 'student' | 'creditCard' | 'other';
export type LiabilityKind = 'loan' | 'mortgage';

export interface Liability {
  id: string;
  kind: LiabilityKind;
  /** Loan name, or property label for a mortgage. */
  name: string;
  /** Loans only. */
  loanType?: LoanType;
  lender: string;
  /** Balance owing in CAD, entered manually. */
  balanceCad: number;
  /** Annual interest rate in percent, e.g. 4.79. */
  ratePct: number;
  /** Monthly payment in CAD. */
  monthlyPaymentCad: number;
  /** Mortgage only, optional. */
  amortizationYears?: number;
}

/**
 * Demo seed only — invented debts, labelled DEMO in the UI. No real
 * bank/lender is connected. The demo condo's estimated value is
 * counted under Properties below, so demo net worth is positive —
 * honest arithmetic, not a claim about anyone's real finances.
 */
export const seedLiabilities: Liability[] = [
  {
    id: 'liab-mortgage',
    kind: 'mortgage',
    name: 'Condo — Saint-Henri (demo)',
    lender: 'Demo Bank',
    balanceCad: 365000,
    ratePct: 4.79,
    monthlyPaymentCad: 2185,
    amortizationYears: 22,
  },
  {
    id: 'liab-auto',
    kind: 'loan',
    name: 'Auto loan (demo)',
    loanType: 'auto',
    lender: 'Demo Auto Finance',
    balanceCad: 18450,
    ratePct: 6.99,
    monthlyPaymentCad: 412,
  },
  {
    id: 'liab-card',
    kind: 'loan',
    name: 'Credit card (demo)',
    loanType: 'creditCard',
    lender: 'Demo Card',
    balanceCad: 3240.55,
    ratePct: 19.99,
    monthlyPaymentCad: 95,
  },
];

// ---------------------------------------------------------------------------
// Properties / home value (demo/manual only)
// ---------------------------------------------------------------------------

export type PropertyType = 'condo' | 'house' | 'duplex' | 'land' | 'other';

export interface Property {
  id: string;
  /** Label only — no exact address required or stored. */
  name: string;
  type: PropertyType;
  /** Owner's manual estimate in CAD — not an appraisal. */
  estimatedValueCad: number;
  purchasePriceCad?: number;
  purchaseYear?: number;
  /** City/area only, optional. */
  cityArea?: string;
  /** Optional link to a mortgage Liability id, for equity. */
  mortgageId?: string;
}

/**
 * Demo seed only — invented estimate, labelled DEMO in the UI. The
 * condo value is a manual estimate, not an appraisal, and no real
 * property/lender is connected. Equity = value − linked mortgage.
 */
export const seedProperties: Property[] = [
  {
    id: 'prop-condo',
    name: 'Condo — Saint-Henri (demo)',
    type: 'condo',
    estimatedValueCad: 520000,
    purchasePriceCad: 455000,
    purchaseYear: 2021,
    cityArea: 'Saint-Henri, Montréal',
    mortgageId: 'liab-mortgage',
  },
];

/** Linked mortgage for a property, if it still exists. */
export const linkedMortgage = (
  property: Property,
  liabilities: Liability[],
): Liability | undefined =>
  property.mortgageId
    ? liabilities.find(
        (l) => l.id === property.mortgageId && l.kind === 'mortgage',
      )
    : undefined;

/** Equity = estimated value − linked mortgage balance; null if unlinked. */
export const propertyEquity = (
  property: Property,
  liabilities: Liability[],
): number | null => {
  const mortgage = linkedMortgage(property, liabilities);
  return mortgage
    ? property.estimatedValueCad - mortgage.balanceCad
    : null;
};
