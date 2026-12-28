import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  genericCancelSteps,
  seedAccounts,
  seedAlerts,
  seedHoldings,
  seedLiabilities,
  seedProperties,
  seedSubscriptions,
  type AccountType,
  type BankAccount,
  type Decision,
  type DemoAlert,
  type Holding,
  type Liability,
  type LiabilityKind,
  type LoanType,
  type Property,
  type PropertyType,
  type Subscription,
} from './data';
import { strings, type Lang, type Strings } from './i18n';

export interface NewSubscription {
  name: string;
  monthlyCad: number;
  /** ISO date YYYY-MM-DD */
  nextRenewal: string;
}

export interface NewBankAccount {
  name: string;
  type: AccountType;
  balanceCad: number;
}

export interface NewLiability {
  kind: LiabilityKind;
  name: string;
  loanType?: LoanType;
  lender: string;
  balanceCad: number;
  ratePct: number;
  monthlyPaymentCad: number;
  amortizationYears?: number;
}

export interface NewProperty {
  name: string;
  type: PropertyType;
  estimatedValueCad: number;
  purchasePriceCad?: number;
  purchaseYear?: number;
  cityArea?: string;
  mortgageId?: string;
}

export interface NewHolding {
  ticker: string;
  shares: number;
  avgCostCad: number;
  demoPriceCad: number;
}

interface AppState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Strings;
  /** Demo subscriptions (seed + user-added, in-memory only). */
  subs: Subscription[];
  addSubscription: (input: NewSubscription) => string;
  decisions: Record<string, Decision>;
  setDecision: (id: string, decision: Decision) => void;
  /** UI states map to contract CancelState: 'planning' =
   * planning_to_cancel (intent only, never a saving), 'confirmed' =
   * confirmed_cancelled. verified_stopped arrives with bank sync.
   * Only confirmed leaves active totals. */
  cancelStates: Record<string, 'planning' | 'confirmed'>;
  setCancelState: (id: string, state: 'planning' | 'confirmed' | null) => void;
  remind: Record<string, boolean>;
  toggleRemind: (id: string) => void;
  remindersEnabled: boolean;
  setRemindersEnabled: (value: boolean) => void;
  alerts: DemoAlert[];
  resolvedAlerts: Record<string, boolean>;
  resolveAlert: (id: string) => void;
  calmer: boolean;
  setCalmer: (value: boolean) => void;
  /** Demo/manual bank accounts (seed + user-added, in-memory only). */
  accounts: BankAccount[];
  addAccount: (input: NewBankAccount) => string;
  updateAccount: (id: string, input: NewBankAccount) => void;
  removeAccount: (id: string) => void;
  /** Demo/manual stock holdings (seed + user-added, in-memory only). */
  holdings: Holding[];
  addHolding: (input: NewHolding) => string;
  updateHolding: (id: string, input: NewHolding) => void;
  removeHolding: (id: string) => void;
  /** Demo/manual loans + mortgage (seed + user-added, in-memory only). */
  liabilities: Liability[];
  addLiability: (input: NewLiability) => string;
  updateLiability: (id: string, input: NewLiability) => void;
  removeLiability: (id: string) => void;
  /** Demo/manual properties (seed + user-added, in-memory only). */
  properties: Property[];
  addProperty: (input: NewProperty) => string;
  updateProperty: (id: string, input: NewProperty) => void;
  removeProperty: (id: string) => void;
  resetDemo: () => void;
}

// A CSV import adds many rows in the same millisecond, so the time alone is
// not unique. Decisions, reminders and cancel states are all keyed by this id.
let subscriptionCount = 0;
const newSubscriptionId = () => {
  subscriptionCount += 1;
  return `user-${Date.now().toString(36)}-${subscriptionCount}`;
};

const Ctx = createContext<AppState | null>(null);

const seedDecisions = () =>
  Object.fromEntries(seedSubscriptions.map((s) => [s.id, s.defaultDecision]));
const seedRemind = () =>
  Object.fromEntries(seedSubscriptions.map((s) => [s.id, true]));

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('en');
  const [subs, setSubs] = useState<Subscription[]>(seedSubscriptions);
  const [decisions, setDecisions] =
    useState<Record<string, Decision>>(seedDecisions);
  const [cancelStates, setCancelStates] = useState<Record<string, 'planning' | 'confirmed'>>({});
  const [remind, setRemind] = useState<Record<string, boolean>>(seedRemind);
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [resolvedAlerts, setResolvedAlerts] = useState<
    Record<string, boolean>
  >({});
  const [calmer, setCalmer] = useState(false);
  const [accounts, setAccounts] = useState<BankAccount[]>(seedAccounts);
  const [holdings, setHoldings] = useState<Holding[]>(seedHoldings);
  const [liabilities, setLiabilities] =
    useState<Liability[]>(seedLiabilities);
  const [properties, setProperties] = useState<Property[]>(seedProperties);

  const value = useMemo<AppState>(
    () => ({
      lang,
      setLang,
      t: strings[lang],
      subs,
      addSubscription: (input) => {
        const id = newSubscriptionId();
        const sub: Subscription = {
          id,
          name: input.name,
          monthlyCad: input.monthlyCad,
          nextRenewal: input.nextRenewal,
          note: { en: 'Added by you (demo)', fr: 'Ajouté par toi (démo)' },
          defaultDecision: 'review',
          priceHistory: [
            {
              label: { en: 'Now', fr: 'Maintenant' },
              amountCad: input.monthlyCad,
            },
          ],
          cancelSteps: genericCancelSteps(input.name),
        };
        setSubs((prev) => [...prev, sub]);
        setDecisions((prev) => ({ ...prev, [id]: 'review' }));
        setRemind((prev) => ({ ...prev, [id]: true }));
        return id;
      },
      decisions,
      setDecision: (id, decision) =>
        setDecisions((prev) => ({ ...prev, [id]: decision })),
      cancelStates,
      setCancelState: (id, state) =>
        setCancelStates((prev) => {
          const next = { ...prev };
          if (state === null) delete next[id];
          else next[id] = state;
          return next;
        }),
      remind,
      toggleRemind: (id) =>
        setRemind((prev) => ({ ...prev, [id]: !prev[id] })),
      remindersEnabled,
      setRemindersEnabled,
      alerts: seedAlerts,
      resolvedAlerts,
      resolveAlert: (id) =>
        setResolvedAlerts((prev) => ({ ...prev, [id]: true })),
      calmer,
      setCalmer,
      accounts,
      addAccount: (input) => {
        const id = `acct-user-${Date.now().toString(36)}`;
        setAccounts((prev) => [...prev, { id, ...input }]);
        return id;
      },
      updateAccount: (id, input) =>
        setAccounts((prev) =>
          prev.map((a) => (a.id === id ? { ...a, ...input } : a)),
        ),
      removeAccount: (id) =>
        setAccounts((prev) => prev.filter((a) => a.id !== id)),
      holdings,
      addHolding: (input) => {
        const id = `hold-user-${Date.now().toString(36)}`;
        setHoldings((prev) => [...prev, { id, ...input }]);
        return id;
      },
      updateHolding: (id, input) =>
        setHoldings((prev) =>
          prev.map((h) => (h.id === id ? { ...h, ...input } : h)),
        ),
      removeHolding: (id) =>
        setHoldings((prev) => prev.filter((h) => h.id !== id)),
      liabilities,
      addLiability: (input) => {
        const id = `liab-user-${Date.now().toString(36)}`;
        setLiabilities((prev) => [...prev, { id, ...input }]);
        return id;
      },
      updateLiability: (id, input) =>
        setLiabilities((prev) =>
          prev.map((l) => (l.id === id ? { ...l, ...input } : l)),
        ),
      removeLiability: (id) =>
        setLiabilities((prev) => prev.filter((l) => l.id !== id)),
      properties,
      addProperty: (input) => {
        const id = `prop-user-${Date.now().toString(36)}`;
        setProperties((prev) => [...prev, { id, ...input }]);
        return id;
      },
      updateProperty: (id, input) =>
        setProperties((prev) =>
          prev.map((prop) => (prop.id === id ? { ...prop, ...input } : prop)),
        ),
      removeProperty: (id) =>
        setProperties((prev) => prev.filter((prop) => prop.id !== id)),
      resetDemo: () => {
        setSubs(seedSubscriptions);
        setDecisions(seedDecisions());
        setCancelStates({});
        setRemind(seedRemind());
        setResolvedAlerts({});
        setRemindersEnabled(true);
        setAccounts(seedAccounts);
        setHoldings(seedHoldings);
        setLiabilities(seedLiabilities);
        setProperties(seedProperties);
      },
    }),
    [
      lang,
      subs,
      decisions,
      cancelStates,
      remind,
      remindersEnabled,
      resolvedAlerts,
      calmer,
      accounts,
      holdings,
      liabilities,
      properties,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
