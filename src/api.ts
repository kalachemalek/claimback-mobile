/**
 * Claimback backend API client (Frontend-owned UI layer).
 *
 * Reconciled 2026-12-26 with API-CONTRACT.md v0.2 (Backend commit
 * 35ef51e, relayed via Coding): locale normalization, profile language
 * on register/login, PATCH /me, consent scope allowlist, 422 errors[]. Feature-flagged OFF by default:
 * the backend is local only, not deployed yet. Until Abd approves
 * hosting and the flag + URL are set, every call fails closed with
 * ApiDisabledError and the UI keeps its honest "not connected / demo
 * data" labels — nothing here fakes a connection.
 *
 * Enable later: EXPO_PUBLIC_CLAIMBACK_API_URL=<base url> and
 * EXPO_PUBLIC_CLAIMBACK_API_ENABLED=true. Never hardcode the base URL.
 * Session tokens are opaque Bearer tokens (30-day expiry); store them
 * in secure storage on mobile once login UI ships.
 */

const API_URL = process.env.EXPO_PUBLIC_CLAIMBACK_API_URL?.replace(/\/$/, '');
const API_ENABLED =
  process.env.EXPO_PUBLIC_CLAIMBACK_API_ENABLED === 'true' && !!API_URL;

/** True only when a real backend URL is configured AND the flag is on. */
export const apiEnabled = API_ENABLED;

export class ApiDisabledError extends Error {
  constructor() {
    super('Claimback backend API is not connected yet (demo mode).');
    this.name = 'ApiDisabledError';
  }
}

export interface ApiFieldError {
  field: string;
  message: string;
}

export class ApiError extends Error {
  status: number;
  /** Validation detail on 422 (contract v0.2 errors[]). */
  errors: ApiFieldError[];
  constructor(status: number, message: string, errors: ApiFieldError[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

/** Profile language as stored/returned by the backend. */
export type Language = 'en' | 'fr';
/** Locales the backend accepts and normalizes to en/fr (v0.2). */
export type LocaleInput = Language | 'en-CA' | 'fr-CA' | 'en_CA' | 'fr_FR';
/** Consent scope allowlist (v0.2); unknown scope returns 422. */
export type ConsentScope = 'waitlist' | 'gmail' | 'plaid' | 'marketing';

export interface RegisterInput {
  email: string;
  /** 12+ characters (contract validation). */
  password: string;
  /** UI language at signup, so the profile defaults correctly. */
  language: LocaleInput;
  consent_scopes: ConsentScope[];
}

export interface RegisterResult {
  id: string;
  email: string;
  language: Language;
  verification_email_sent: boolean;
}

export interface LoginResult {
  session_token: string;
  token_type: 'bearer';
  user: MeResult;
}

export interface MeResult {
  id: string;
  email: string;
  language: Language;
  email_verified: boolean;
}

export interface ConsentRecord {
  scope: ConsentScope;
  granted: 0 | 1;
  policy_version: string;
  created_at: string;
}

async function request<T>(
  method: 'GET' | 'POST' | 'PATCH',
  path: string,
  body?: unknown,
  sessionToken?: string,
): Promise<T> {
  if (!API_ENABLED || !API_URL) throw new ApiDisabledError();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(sessionToken
          ? { Authorization: `Bearer ${sessionToken}` }
          : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) {
      // Contract errors are {"detail": "message"}; login/reset responses
      // are already generic server-side (no account-existence leak).
      let detail = 'Request failed. Please try again.';
      let errors: ApiFieldError[] = [];
      try {
        const data = (await res.json()) as {
          detail?: string;
          errors?: ApiFieldError[];
        };
        if (data.detail) detail = data.detail;
        if (Array.isArray(data.errors)) errors = data.errors;
      } catch {
        // keep generic message
      }
      throw new ApiError(res.status, detail, errors);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  health: () =>
    request<{ status: string; service: string }>('GET', '/health'),
  register: (input: RegisterInput) =>
    request<RegisterResult>('POST', '/auth/register', input),
  verifyEmail: (token: string) =>
    request<{ verified: true }>('POST', '/auth/verify-email', { token }),
  login: (email: string, password: string) =>
    request<LoginResult>('POST', '/auth/login', { email, password }),
  logout: (sessionToken: string) =>
    request<{ logged_out: true }>('POST', '/auth/logout', {}, sessionToken),
  me: (sessionToken: string) =>
    request<MeResult>('GET', '/me', undefined, sessionToken),
  updateLanguage: (sessionToken: string, language: LocaleInput) =>
    request<MeResult>('PATCH', '/me', { language }, sessionToken),
  requestPasswordReset: (email: string) =>
    // Contract body includes password: "" and always returns accepted.
    request<{ accepted: true }>('POST', '/auth/password-reset/request', {
      email,
      password: '',
    }),
  confirmPasswordReset: (token: string, newPassword: string) =>
    request<{ reset: true }>('POST', '/auth/password-reset/confirm', {
      token,
      new_password: newPassword,
    }),
  recordConsent: (sessionToken: string, scope: ConsentScope, granted: boolean) =>
    request<{ recorded: true; scope: ConsentScope; granted: boolean }>(
      'POST',
      '/consents',
      { scope, granted },
      sessionToken,
    ),
  listConsents: (sessionToken: string) =>
    request<{ consents: ConsentRecord[] }>(
      'GET',
      '/consents',
      undefined,
      sessionToken,
    ),
};

// --- Irving features (contract, backend 2c0abbe) ---
// Logic ready for API wiring; no endpoints published yet, so these are
// types only. UI must not claim these are live.
/** active → planning_to_cancel → confirmed_cancelled → verified_stopped
 * (plus kept). Only confirmed/verified count as savings. */
export type CancelState =
  | 'active'
  | 'planning_to_cancel'
  | 'confirmed_cancelled'
  | 'verified_stopped'
  | 'kept';
export interface CsvImportRowError {
  row: number;
  message: string;
}
export interface CsvImportResult {
  imported: number;
  duplicates: number;
  errors: CsvImportRowError[];
}
/** CSV/manual import limits per contract. */
export const CSV_IMPORT_MAX_ROWS = 5000;
export const CSV_IMPORT_MAX_BYTES = 2 * 1024 * 1024;
export interface UnusedDaysExplanation {
  lastChargeDate: string;
  daysSince: number;
  cadenceDays: number;
  missedCycles: number;
  /** EN/FR text: Claimback sees charges, not app usage. */
  explanation: { en: string; fr: string };
}
/** Weekly digest EN/FR; sending gated on verified domain + consent +
 * Abd approval. Nothing sends from the client. */
export interface WeeklyDigest {
  subject: string;
  body: string;
  items: string[];
  currency: 'CAD';
}
