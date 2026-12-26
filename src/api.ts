/**
 * Claimback backend API client (Frontend-owned UI layer).
 *
 * Reconciled 2026-12-26 with API-CONTRACT.md (Backend skeleton v0.1,
 * commit 0df7163, relayed via Coding). Feature-flagged OFF by default:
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

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export type Language = 'en' | 'fr';

export interface RegisterInput {
  email: string;
  /** 12+ characters (contract validation). */
  password: string;
  /** UI language at signup, so the profile defaults correctly. */
  language: Language;
  consent_scopes: string[];
}

export interface RegisterResult {
  id: string;
  email: string;
  verification_email_sent: boolean;
}

export interface LoginResult {
  session_token: string;
  token_type: 'bearer';
}

export interface MeResult {
  id: string;
  email: string;
  language: Language;
  email_verified: boolean;
}

export interface ConsentRecord {
  scope: string;
  granted: 0 | 1;
  policy_version: string;
  created_at: string;
}

async function request<T>(
  method: 'GET' | 'POST',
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
      try {
        const data = (await res.json()) as { detail?: string };
        if (data.detail) detail = data.detail;
      } catch {
        // keep generic message
      }
      throw new ApiError(res.status, detail);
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
  recordConsent: (sessionToken: string, scope: string, granted: boolean) =>
    request<{ recorded: true; scope: string; granted: boolean }>(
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
