import { createClient } from '@supabase/supabase-js'
import { blockedWhileViewing } from './viewAs'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to .env and fill them in.',
  )
}

// Stay signed in on this device until the person signs out: the session is
// kept in localStorage and refreshed automatically.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: 'tatami-auth',
  },
  global: {
    // "View as" (Tatami team only) is read-only: no write leaves the browser.
    fetch: (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      const method = (init?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase()
      if (blockedWhileViewing(url, method)) {
        return Promise.resolve(
          new Response(JSON.stringify({ message: 'read-only preview', code: 'view_as' }), {
            status: 403,
            headers: { 'Content-Type': 'application/json' },
          }),
        )
      }
      return fetch(input, init)
    },
  },
})

// Phones freeze background tabs and installed apps, so the refresh timer can
// miss the moment the access token expires. Refresh on the way back instead
// of letting the first request fail.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') supabase.auth.startAutoRefresh()
    else supabase.auth.stopAutoRefresh()
  })
}
