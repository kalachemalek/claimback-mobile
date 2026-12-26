export type Lang = 'en' | 'fr';

const en = {
  demoBadge: 'DEMO · SANDBOX DATA',
  onboardingHook: 'Your money is leaking.',
  onboardingHook2: 'Claim it back.',
  onboardingBody:
    'Forgotten subscriptions, price increases and duplicate charges — found automatically, in CAD.',
  trustTitle: 'READ-ONLY BANK CONNECT (PLANNED)',
  trustBody:
    'When live, bank access is read-only through Plaid and we never see your bank password. This prototype connects no bank — demo data only.',
  connectBank: 'Connect my bank (demo)',
  exploreDemo: 'Explore the demo',
  freeScan: 'Free scan · pay only if we recover money',
  applePlanned: 'Sign in with Apple: planned, not live yet',
  dashboard: '// DASHBOARD',
  leakingYear: 'Leaking / year (demo)',
  subsAlerts: (subs: number, alerts: number) =>
    `${subs} subscriptions · ${alerts} action items`,
  renews: 'renews',
  perMonthShort: '/mo',
  keep: 'KEEP',
  cancel: 'CANCEL',
  review: 'REVIEW',
  savingsTitle: 'IF YOU CANCEL THE MARKED ONES',
  savingsLine: (monthly: string, yearly: string) =>
    `Save ${monthly}/month · ${yearly}/year`,
  savingsEmpty: 'Mark a subscription CANCEL and your savings appear here.',
  actionItems: '// ACTION ITEMS',
  resolve: 'Done',
  noActionItems: 'No action items left. Nice.',
  addSub: '+ Add a subscription (demo)',
  cancelledTag: '✓ cancelled (demo)',
  radar: '// RENEWAL RADAR',
  next30: 'Upcoming renewals',
  pushAlert: 'PUSH ALERT (PREVIEW)',
  remind: 'Remind me 3 days before',
  remindersOff:
    'Reminders are off in Settings — radar switches are paused. Push itself needs a dev build (planned).',
  pushPreview: (name: string, amount: string) =>
    `“${name} renews in 3 days (${amount}) — keep or cancel?” [Keep] [Cancel]`,
  inDays: (days: number) =>
    days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`,
  priceHistory: 'PRICE HISTORY (DEMO)',
  howToCancel: 'HOW TO CANCEL',
  iCancelled: 'I cancelled it',
  undoCancelled: 'Undo — not cancelled',
  keepSub: 'Keep subscription',
  cancelNote:
    'Claimback guides you — cancellation always happens in the merchant’s own account, confirmed by you. We never cancel for you.',
  cancelledNote:
    'Marked cancelled in this demo. In the live app we verify the charge stopped on the next bank sync.',
  yearlyCost: (amount: string) => `${amount} / year`,
  priceChange: (pct: string) => `${pct} vs first shown price`,
  totals: '// TOTALS',
  perMonth: 'per month',
  perYear: 'per year',
  markedCancel: 'Marked to cancel',
  afterCancelling: 'After cancelling the marked ones',
  decisionCounts: (keep: number, review: number, cancel: number) =>
    `${keep} keep · ${review} review · ${cancel} cancel`,
  settings: '// SETTINGS',
  home: 'Home',
  radarTab: 'Radar',
  totalsTab: 'Totals',
  settingsTab: 'Settings',
  back: '‹ Back',
  addTitle: '// ADD SUBSCRIPTION',
  addIntro:
    'Demo only — saved on this phone in memory, lost when the app reloads. Nothing is sent anywhere.',
  fieldName: 'Name',
  fieldNamePlaceholder: 'e.g. Netflix',
  fieldAmount: 'Monthly amount (CAD)',
  fieldAmountPlaceholder: 'e.g. 16.99',
  fieldRenewal: 'Next renewal (YYYY-MM-DD)',
  fieldRenewalPlaceholder: '2027-02-01',
  saveSub: 'Add to my list',
  errName: 'Enter a name.',
  errAmount: 'Enter an amount above $0 CAD (e.g. 16.99).',
  errDate: 'Enter a valid date as YYYY-MM-DD.',
  // Settings windows
  setProfile: '01 Profile',
  setProfileSummary: 'Demo profile · no account',
  setProfileBody:
    'Display name, avatar and email arrive with real accounts. This prototype has no sign-in and stores nothing.',
  setNotifications: '02 Notifications',
  setNotificationsSummary: (on: boolean): string =>
    on ? 'Radar reminders on · 3 days before' : 'Radar reminders off',
  setNotificationsBody:
    'Renewal reminders before each charge. Real push needs a development build + APNs/FCM (planned) — the toggle below controls the demo radar switches.',
  setRemindersToggle: 'Renewal reminders',
  setAppearance: '03 Appearance & language',
  setAppearanceSummary: (calmer: boolean, lang: Lang): string =>
    `${calmer ? 'Calmer' : 'Full Bloom'} · ${lang === 'fr' ? 'Français' : 'English'}`,
  setAppearanceBody: 'Cyber Bloom intensity and app language (EN/FR).',
  setCalmer: 'Calmer theme',
  setLanguage: 'Language / Langue',
  setSecurity: '04 Security',
  setSecuritySummary: 'Biometrics · sessions (planned)',
  setSecurityBody:
    'Face ID / fingerprint unlock and session management come with real accounts. Nothing to secure yet — demo data only.',
  setBank: '05 Bank',
  setBankSummary: 'No bank connected · demo data',
  setBankBody:
    'Plaid sandbox was verified separately; this prototype does not connect any bank and holds no Plaid keys. Real read-only connect waits for Plaid production approval + backend.',
  setData: '06 Data & privacy',
  setDataSummary: 'Demo data · reset anytime',
  setDataBody:
    'JSON export, disconnect bank and delete account ship with real accounts (PIPEDA + Quebec Law 25). Here you can reset the demo to its starting state.',
  setReset: 'Reset demo data',
  setResetDone: 'Demo reset ✓',
};

const fr: typeof en = {
  demoBadge: 'DÉMO · DONNÉES SANDBOX',
  onboardingHook: 'Ton argent fuit.',
  onboardingHook2: 'Récupère-le.',
  onboardingBody:
    'Abonnements oubliés, hausses de prix et frais en double — détectés automatiquement, en CAD.',
  trustTitle: 'CONNEXION BANCAIRE EN LECTURE SEULE (PRÉVUE)',
  trustBody:
    'Quand ce sera en ligne, l’accès bancaire sera en lecture seule via Plaid et nous ne verrons jamais ton mot de passe bancaire. Ce prototype ne connecte aucune banque — données démo seulement.',
  connectBank: 'Connecter ma banque (démo)',
  exploreDemo: 'Explorer la démo',
  freeScan: 'Analyse gratuite · paie seulement si on récupère',
  applePlanned: 'Connexion avec Apple : prévue, pas encore active',
  dashboard: '// TABLEAU DE BORD',
  leakingYear: 'Fuite / année (démo)',
  subsAlerts: (subs: number, alerts: number) =>
    `${subs} abonnements · ${alerts} actions à faire`,
  renews: 'renouvelle le',
  perMonthShort: '/mois',
  keep: 'GARDER',
  cancel: 'ANNULER',
  review: 'REVOIR',
  savingsTitle: 'SI TU ANNULES CEUX MARQUÉS',
  savingsLine: (monthly: string, yearly: string) =>
    `Économise ${monthly}/mois · ${yearly}/année`,
  savingsEmpty: 'Marque un abonnement ANNULER et tes économies apparaîtront ici.',
  actionItems: '// ACTIONS À FAIRE',
  resolve: 'Fait',
  noActionItems: 'Plus aucune action. Beau travail.',
  addSub: '+ Ajouter un abonnement (démo)',
  cancelledTag: '✓ annulé (démo)',
  radar: '// RADAR DE RENOUVELLEMENT',
  next30: 'Renouvellements à venir',
  pushAlert: 'ALERTE PUSH (APERÇU)',
  remind: 'Me rappeler 3 jours avant',
  remindersOff:
    'Les rappels sont désactivés dans les Réglages — les interrupteurs du radar sont en pause. Le push réel demande un build de développement (prévu).',
  pushPreview: (name: string, amount: string) =>
    `« ${name} se renouvelle dans 3 jours (${amount}) — garder ou annuler? » [Garder] [Annuler]`,
  inDays: (days: number) =>
    days === 0 ? 'aujourd’hui' : days === 1 ? 'demain' : `dans ${days} jours`,
  priceHistory: 'HISTORIQUE DE PRIX (DÉMO)',
  howToCancel: 'COMMENT ANNULER',
  iCancelled: 'Je l’ai annulé',
  undoCancelled: 'Annuler — pas annulé',
  keepSub: 'Garder l’abonnement',
  cancelNote:
    'Claimback te guide — l’annulation se fait toujours dans le compte du marchand, confirmée par toi. Nous n’annulons jamais à ta place.',
  cancelledNote:
    'Marqué annulé dans cette démo. Dans l’app réelle, on vérifiera l’arrêt du frais à la prochaine synchro bancaire.',
  yearlyCost: (amount: string) => `${amount} / année`,
  priceChange: (pct: string) => `${pct} vs premier prix affiché`,
  totals: '// TOTAUX',
  perMonth: 'par mois',
  perYear: 'par année',
  markedCancel: 'Marqués à annuler',
  afterCancelling: 'Après annulation de ceux marqués',
  decisionCounts: (keep: number, review: number, cancel: number) =>
    `${keep} garder · ${review} revoir · ${cancel} annuler`,
  settings: '// RÉGLAGES',
  home: 'Accueil',
  radarTab: 'Radar',
  totalsTab: 'Totaux',
  settingsTab: 'Réglages',
  back: '‹ Retour',
  addTitle: '// AJOUTER UN ABONNEMENT',
  addIntro:
    'Démo seulement — gardé en mémoire sur ce téléphone, perdu au rechargement de l’app. Rien n’est envoyé nulle part.',
  fieldName: 'Nom',
  fieldNamePlaceholder: 'ex. Netflix',
  fieldAmount: 'Montant mensuel (CAD)',
  fieldAmountPlaceholder: 'ex. 16,99',
  fieldRenewal: 'Prochain renouvellement (AAAA-MM-JJ)',
  fieldRenewalPlaceholder: '2027-02-01',
  saveSub: 'Ajouter à ma liste',
  errName: 'Entre un nom.',
  errAmount: 'Entre un montant au-dessus de 0 $ CAD (ex. 16,99).',
  errDate: 'Entre une date valide au format AAAA-MM-JJ.',
  setProfile: '01 Profil',
  setProfileSummary: 'Profil démo · aucun compte',
  setProfileBody:
    'Nom affiché, avatar et courriel arriveront avec les vrais comptes. Ce prototype n’a aucune connexion et ne stocke rien.',
  setNotifications: '02 Notifications',
  setNotificationsSummary: (on: boolean): string =>
    on ? 'Rappels radar activés · 3 jours avant' : 'Rappels radar désactivés',
  setNotificationsBody:
    'Rappels avant chaque renouvellement. Le push réel demande un build de développement + APNs/FCM (prévu) — l’interrupteur ci-dessous contrôle les interrupteurs démo du radar.',
  setRemindersToggle: 'Rappels de renouvellement',
  setAppearance: '03 Apparence et langue',
  setAppearanceSummary: (calmer: boolean, lang: Lang): string =>
    `${calmer ? 'Plus calme' : 'Pleine floraison'} · ${lang === 'fr' ? 'Français' : 'English'}`,
  setAppearanceBody: 'Intensité Cyber Bloom et langue de l’app (EN/FR).',
  setCalmer: 'Thème plus calme',
  setLanguage: 'Language / Langue',
  setSecurity: '04 Sécurité',
  setSecuritySummary: 'Biométrie · sessions (prévu)',
  setSecurityBody:
    'Déverrouillage Face ID / empreinte et gestion des sessions viendront avec les vrais comptes. Rien à sécuriser pour l’instant — données démo seulement.',
  setBank: '05 Banque',
  setBankSummary: 'Aucune banque connectée · données démo',
  setBankBody:
    'Le sandbox Plaid a été vérifié séparément; ce prototype ne connecte aucune banque et ne contient aucune clé Plaid. La vraie connexion en lecture seule attend l’approbation Plaid production + le backend.',
  setData: '06 Données et confidentialité',
  setDataSummary: 'Données démo · réinitialiser en tout temps',
  setDataBody:
    'Export JSON, déconnexion bancaire et suppression de compte viendront avec les vrais comptes (LPRPDE + Loi 25 du Québec). Ici, tu peux réinitialiser la démo à son état de départ.',
  setReset: 'Réinitialiser la démo',
  setResetDone: 'Démo réinitialisée ✓',
};

export const strings: Record<Lang, typeof en> = { en, fr };
export type Strings = typeof en;
