import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { subscriptions, type Decision } from './data';
import { strings, type Lang } from './i18n';

interface AppState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (typeof strings)['en'];
  decisions: Record<string, Decision>;
  setDecision: (id: string, decision: Decision) => void;
  cancelled: Record<string, boolean>;
  markCancelled: (id: string) => void;
  remind: Record<string, boolean>;
  toggleRemind: (id: string) => void;
  calmer: boolean;
  setCalmer: (value: boolean) => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('en');
  const [decisions, setDecisions] = useState<Record<string, Decision>>(() =>
    Object.fromEntries(subscriptions.map((s) => [s.id, s.defaultDecision])),
  );
  const [cancelled, setCancelled] = useState<Record<string, boolean>>({});
  const [remind, setRemind] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(subscriptions.map((s) => [s.id, true])),
  );
  const [calmer, setCalmer] = useState(false);

  const value = useMemo<AppState>(
    () => ({
      lang,
      setLang,
      t: strings[lang],
      decisions,
      setDecision: (id, decision) =>
        setDecisions((prev) => ({ ...prev, [id]: decision })),
      cancelled,
      markCancelled: (id) =>
        setCancelled((prev) => ({ ...prev, [id]: true })),
      remind,
      toggleRemind: (id) =>
        setRemind((prev) => ({ ...prev, [id]: !prev[id] })),
      calmer,
      setCalmer,
    }),
    [lang, decisions, cancelled, remind, calmer],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
