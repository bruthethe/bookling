# Security policy

Bookling is a static web app: there is no backend, no account system and no secrets. Everything runs in your browser and your data stays on your device.

## Reporting a vulnerability

Please use GitHub's private reporting: **Security → Report a vulnerability** on this repository. Do not open a public issue for security problems.

This is a hobby project maintained at my own pace. I'll read reports when I can, but I can't promise a response time or a fix.

## What is in scope

- Script injection (XSS) or other ways to run code through imported backup codes, stored data or the sprite pipeline.
- Ways around the Content-Security-Policy or the service worker serving something it shouldn't.
- Leaked personal data or secrets in the repository or the published site.

## Threat model in short (OWASP Top 10, applied to a static app)

| Area | Status |
| --- | --- |
| Injection / XSS | No user data goes through `innerHTML`. Imported state is rebuilt from a whitelist with every field type- and range-checked. A strict CSP forbids inline scripts and styles. |
| Insecure design / misconfiguration | Only two third-party hosts are reachable (sprite sources), via `connect-src`. No inline handlers. Fetches are sent without credentials or referrer. |
| Vulnerable components | One dependency, JSZip, vendored at a fixed version. |
| Integrity | The service worker only serves same-origin files. Sprites are only ever used as images, never executed, and the sprite source is pinned to a commit. |
| Authentication, access control, cryptography | Not applicable: no accounts, no server, no secrets. |
| Logging / monitoring | None on purpose: no analytics or telemetry. |
