export type Decision = 'keep' | 'cancel' | 'review';

export interface Subscription {
  id: string;
  name: string;
  /** Monthly amount in CAD. */
  monthlyCad: number;
  /** ISO date of next renewal. */
  nextRenewal: string;
  note?: string;
  defaultDecision: Decision;
  priceHistory?: { label: string; amountCad: number }[];
  cancelSteps: string[];
}

/**
 * Demo/sandbox data only — mirrors the Figma screens.
 * Real data arrives via Plaid after production approval + backend API.
 * All figures CAD; converted amounts are labelled ≈ in the UI.
 */
export const subscriptions: Subscription[] = [
  {
    id: 'kling',
    name: 'Kling AI',
    monthlyCad: 46,
    nextRenewal: '2027-01-21',
    note: 'Price increase +24% detected',
    defaultDecision: 'cancel',
    priceHistory: [
      { label: 'Dec', amountCad: 37 },
      { label: 'Jan', amountCad: 46 },
    ],
    cancelSteps: [
      'Open Google Play',
      'Payments & subscriptions',
      'Kling AI → Cancel',
      'Confirm — we verify the charge stopped next sync',
    ],
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    monthlyCad: 34,
    nextRenewal: '2027-01-21',
    note: 'Demo amount — confirm from receipt',
    defaultDecision: 'keep',
    cancelSteps: [
      'Open Google Play',
      'Payments & subscriptions',
      'ChatGPT → Cancel',
      'Confirm — we verify the charge stopped next sync',
    ],
  },
  {
    id: 'icloud',
    name: 'iCloud+ 50 GB',
    monthlyCad: 1.29,
    nextRenewal: '2027-01-15',
    note: 'Storage overlap',
    defaultDecision: 'review',
    cancelSteps: [
      'Open iPhone Settings → your name',
      'Subscriptions → iCloud+',
      'Cancel subscription',
      'Confirm — we verify the charge stopped next sync',
    ],
  },
  {
    id: 'google-one',
    name: 'Google One',
    monthlyCad: 13,
    nextRenewal: '2027-01-22',
    defaultDecision: 'keep',
    cancelSteps: [
      'Open Google Play',
      'Payments & subscriptions',
      'Google One → Cancel',
      'Confirm — we verify the charge stopped next sync',
    ],
  },
  {
    id: 'instagram-plus',
    name: 'Instagram Plus',
    monthlyCad: 4.49,
    nextRenewal: '2027-01-10',
    defaultDecision: 'review',
    cancelSteps: [
      'Open iPhone Settings → your name',
      'Subscriptions → Instagram',
      'Cancel subscription',
      'Confirm — we verify the charge stopped next sync',
    ],
  },
  {
    id: 'google-storage',
    name: 'Google storage 100 GB',
    monthlyCad: 2.79,
    nextRenewal: '2027-01-18',
    note: 'Storage overlap',
    defaultDecision: 'review',
    cancelSteps: [
      'Open iPhone Settings → your name',
      'Subscriptions → Google',
      'Cancel subscription',
      'Confirm — we verify the charge stopped next sync',
    ],
  },
];

export function daysUntil(iso: string, from = new Date()): number {
  const target = new Date(`${iso}T12:00:00`);
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((target.getTime() - start.getTime()) / 86_400_000);
}

export function formatCad(amount: number): string {
  return `$${amount.toLocaleString('en-CA', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })} CAD`;
}

export function formatDate(iso: string, lang: 'en' | 'fr'): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString(
    lang === 'fr' ? 'fr-CA' : 'en-CA',
    { month: 'short', day: 'numeric' },
  );
}
