import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  genericCancelSteps,
  seedAlerts,
  seedSubscriptions,
  type Decision,
  type DemoAlert,
  type Subscription,
} from './data';
import { strings, type Lang, type Strings } from './i18n';

export interface NewSubscription {
  name: string;
  monthlyCad: number;
  /** ISO date YYYY-MM-DD */
  nextRenewal: string;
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
  cancelled: Record<string, boolean>;
  markCancelled: (id: string) => void;
  undoCancelled: (id: string) => void;
  remind: Record<string, boolean>;
  toggleRemind: (id: string) => void;
  remindersEnabled: boolean;
  setRemindersEnabled: (value: boolean) => void;
  alerts: DemoAlert[];
  resolvedAlerts: Record<string, boolean>;
  resolveAlert: (id: string) => void;
  calmer: boolean;
  setCalmer: (value: boolean) => void;
  resetDemo: () => void;
}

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
  const [cancelled, setCancelled] = useState<Record<string, boolean>>({});
  const [remind, setRemind] = useState<Record<string, boolean>>(seedRemind);
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [resolvedAlerts, setResolvedAlerts] = useState<
    Record<string, boolean>
  >({});
  const [calmer, setCalmer] = useState(false);

  const value = useMemo<AppState>(
    () => ({
      lang,
      setLang,
      t: strings[lang],
      subs,
      addSubscription: (input) => {
        const id = `user-${Date.now().toString(36)}`;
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
      cancelled,
      markCancelled: (id) =>
        setCancelled((prev) => ({ ...prev, [id]: true })),
      undoCancelled: (id) =>
        setCancelled((prev) => ({ ...prev, [id]: false })),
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
      resetDemo: () => {
        setSubs(seedSubscriptions);
        setDecisions(seedDecisions());
        setCancelled({});
        setRemind(seedRemind());
        setResolvedAlerts({});
        setRemindersEnabled(true);
      },
    }),
    [
      lang,
      subs,
      decisions,
      cancelled,
      remind,
      remindersEnabled,
      resolvedAlerts,
      calmer,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
