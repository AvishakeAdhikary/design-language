# Vite SPA served by a Cloudflare Worker

For private tools (the knowledge dashboard). The Worker serves the built assets and an API.

- Tokens and fonts as in the Vue/React recipes; the UI follows the components spec.
- Security headers from the Worker on every response: strict CSP (`default-src 'self'`; no
  inline scripts — put the settings script in a hashed `<script>` or a same-origin file),
  `frame-ancestors 'none'`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`.
- Auth server-side only: an allowlisted immutable account id, an encrypted `__Host-` HttpOnly
  cookie, CSRF checks (Origin + custom header). No tokens or private data in `localStorage`,
  IndexedDB or a service worker cache.
- Same low-spec budgets and zero-console tests as public sites (Playwright against
  `wrangler dev`).
