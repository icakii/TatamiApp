// "View as" for the Tatami team (platform admins): see a club's app exactly
// as one of its members sees it, to check a fix or answer a support question
// without asking for their password. Kept per tab (sessionStorage) and strictly
// read-only: supabaseClient refuses every write while it is on. The database
// already lets platform admins read every club (RLS), so nothing is widened.
export interface ViewAs {
  clubId: string
  clubSlug: string
  userId: string
  name: string
}

const KEY = 'tatami-view-as'
const listeners = new Set<() => void>()
let cached: ViewAs | null | undefined

export function getViewAs(): ViewAs | null {
  if (cached !== undefined) return cached
  try {
    const raw = sessionStorage.getItem(KEY)
    cached = raw ? (JSON.parse(raw) as ViewAs) : null
  } catch {
    cached = null
  }
  return cached
}

export function setViewAs(v: ViewAs | null) {
  try {
    if (v) sessionStorage.setItem(KEY, JSON.stringify(v))
    else sessionStorage.removeItem(KEY)
  } catch {
    // Private mode: still works for this page load.
  }
  cached = v
  listeners.forEach((l) => l())
}

export function subscribeViewAs(l: () => void) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

// Reads that go through POST (RPCs) and stay allowed while viewing.
const READ_RPCS = ['is_platform_admin', 'club_join_code', 'club_checkin_token']

// Every write is refused while viewing as someone else.
export function blockedWhileViewing(url: string, method: string): boolean {
  if (!getViewAs()) return false
  if (method === 'GET' || method === 'HEAD') return false
  if (url.includes('/auth/v1/')) return false
  if (READ_RPCS.some((r) => url.includes(`/rest/v1/rpc/${r}`))) return false
  return true
}
