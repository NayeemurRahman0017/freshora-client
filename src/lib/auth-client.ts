import { createAuthClient } from 'better-auth/react';
import type { BetterAuthClientPlugin } from 'better-auth';

// VITE_API_URL is "/api" in production (proxied by vercel.json so the session cookie
// is first-party). Better Auth needs an absolute URL, so resolve it against the page.
const apiBase = new URL(import.meta.env.VITE_API_URL || 'http://localhost:5000/api', window.location.origin)
  .href.replace(/\/$/, '');

/**
 * Type-only bridge: mirrors the `user.additionalFields` declared by the server
 * (freshora-server/src/auth.js) so `role`, `phone`, `address`, … are typed on
 * session users and accepted by `signUp.email`. It carries no runtime logic.
 */
const freshora = {
  id: 'freshora',
  $InferServerPlugin: {
    schema: {
      user: {
        fields: {
          role: { type: 'string', defaultValue: 'customer', input: true, returned: true },
          isActive: { type: 'boolean', defaultValue: true, input: false, returned: true },
          phone: { type: 'string', defaultValue: '', input: true, returned: true },
          address: { type: 'string', defaultValue: '', input: true, returned: true },
          store: { type: 'string', required: false, input: false, returned: true },
          authProvider: { type: 'string', defaultValue: 'local', input: true, returned: true },
        },
      },
    },
  },
} as const satisfies BetterAuthClientPlugin;

export const authClient = createAuthClient({
  // e.g. http://localhost:5000/api/auth — matches the Express mount
  baseURL: `${apiBase}/auth`,
  plugins: [freshora],
});
