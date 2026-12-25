# Security — Claimback mobile

Claimback never sees or stores bank usernames/passwords. Bank connection
happens in Plaid Link / the bank's own flow; this app must contain **no**
Plaid secret, Plaid access_token, Gmail tokens, or admin keys — those live
server-side only (see claimback `BACKEND-CONSENT-DESIGN.md`).

## Reporting a vulnerability
Email getclaimback@muse.ai with details. Please do not access other
users' data or disrupt the service while testing. We acknowledge reports
and fix confirmed issues before public launch claims are made.

## Gates
CI (`.github/workflows/security.yml`): gitleaks secret scan, osv-scanner +
npm audit dependency scan, semgrep SAST — read-only token, pinned versions.
Per-object authorization (IDOR) tests and dummy-user deletion/export test
are launch gates on the backend.
