export type Lang = 'en' | 'fr';

const en = {
  demoBadge: 'DEMO · SANDBOX DATA',
  onboardingHook: 'Your money is leaking.',
  onboardingHook2: 'Claim it back.',
  onboardingBody:
    'Forgotten subscriptions, price increases and duplicate charges — found automatically, in CAD.',
  trustTitle: 'READ-ONLY BANK CONNECT',
  trustBody:
    'We never see your bank password. Revoke access anytime. PIPEDA + Quebec Law 25.',
  connectBank: 'Connect my bank (demo)',
  continueApple: 'Continue with Apple',
  freeScan: 'Free scan · pay only if we recover money',
  dashboard: '// DASHBOARD',
  leakingYear: 'Leaking / year',
  subsAlerts: (subs: number, alerts: number) =>
    `${subs} subscriptions · ${alerts} alerts`,
  renews: 'renews',
  keep: 'KEEP',
  cancel: 'CANCEL',
  review: 'REVIEW',
  radar: '// RENEWAL RADAR',
  next30: 'Next 30 days',
  pushAlert: 'PUSH ALERT',
  remind: 'Remind me 3 days before',
  priceHistory: 'PRICE HISTORY',
  howToCancel: 'HOW TO CANCEL',
  iCancelled: 'I cancelled it',
  keepSub: 'Keep subscription',
  cancelNote:
    'Claimback guides you — cancellation happens in the merchant account.',
  cancelledNote: 'Marked cancelled — we verify on next bank sync.',
  totals: '// TOTALS',
  perMonth: 'per month',
  perYear: 'per year',
  markedCancel: 'Marked to cancel',
  settings: '// SETTINGS',
  home: 'Home',
  radarTab: 'Radar',
  totalsTab: 'Totals',
  settingsTab: 'Settings',
  back: '‹ Back',
};

const fr: typeof en = {
  demoBadge: 'DÉMO · DONNÉES SANDBOX',
  onboardingHook: 'Ton argent fuit.',
  onboardingHook2: 'Récupère-le.',
  onboardingBody:
    'Abonnements oubliés, hausses de prix et frais en double — détectés automatiquement, en CAD.',
  trustTitle: 'CONNEXION BANCAIRE EN LECTURE SEULE',
  trustBody:
    'Nous ne voyons jamais ton mot de passe bancaire. Révoque l’accès en tout temps. LPRPDE + Loi 25 du Québec.',
  connectBank: 'Connecter ma banque (démo)',
  continueApple: 'Continuer avec Apple',
  freeScan: 'Analyse gratuite · paie seulement si on récupère',
  dashboard: '// TABLEAU DE BORD',
  leakingYear: 'Fuite / année',
  subsAlerts: (subs: number, alerts: number) =>
    `${subs} abonnements · ${alerts} alertes`,
  renews: 'renouvelle le',
  keep: 'GARDER',
  cancel: 'ANNULER',
  review: 'REVOIR',
  radar: '// RADAR DE RENOUVELLEMENT',
  next30: 'Prochains 30 jours',
  pushAlert: 'ALERTE PUSH',
  remind: 'Me rappeler 3 jours avant',
  priceHistory: 'HISTORIQUE DE PRIX',
  howToCancel: 'COMMENT ANNULER',
  iCancelled: 'Je l’ai annulé',
  keepSub: 'Garder l’abonnement',
  cancelNote:
    'Claimback te guide — l’annulation se fait dans le compte du marchand.',
  cancelledNote: 'Marqué annulé — vérification à la prochaine synchro.',
  totals: '// TOTAUX',
  perMonth: 'par mois',
  perYear: 'par année',
  markedCancel: 'Marqués à annuler',
  settings: '// RÉGLAGES',
  home: 'Accueil',
  radarTab: 'Radar',
  totalsTab: 'Totaux',
  settingsTab: 'Réglages',
  back: '‹ Retour',
};

export const strings: Record<Lang, typeof en> = { en, fr };
