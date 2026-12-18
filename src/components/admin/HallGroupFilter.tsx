import { AnimatePresence, motion } from 'framer-motion'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useGroups } from '../../hooks/useGroups'
import { useSchedule } from '../../hooks/useSchedule'

export type HallGroup = { hall: string; group: string }

// Hall first, then the groups that train there (same as on Attendance).
// Returns the group ids that match, or null when nothing is filtered.
export function useHallGroupIds(clubId: string | undefined, value: HallGroup): Set<string> | null {
  const { data: classes } = useSchedule(clubId)
  const { data: groups } = useGroups(clubId)
  return useMemo(() => {
    if (value.group) return new Set([value.group])
    if (!value.hall) return null
    const ids = new Set<string>()
    for (const c of classes ?? []) if (c.room === value.hall && c.group_id) ids.add(c.group_id)
    for (const g of groups ?? []) if (g.room === value.hall) ids.add(g.id)
    return ids
  }, [classes, groups, value.hall, value.group])
}

export function HallGroupFilter({ clubId, value, onChange }: { clubId: string | undefined; value: HallGroup; onChange: (v: HallGroup) => void }) {
  const { t } = useTranslation()
  const { data: classes } = useSchedule(clubId)
  const { data: groups } = useGroups(clubId)
  const halls = useMemo(() => [...new Set((classes ?? []).map((c) => c.room).filter((r): r is string => !!r))], [classes])
  const groupsHere = useMemo(() => {
    if (!value.hall) return halls.length > 0 ? [] : (groups ?? [])
    const ids = new Set((classes ?? []).filter((c) => c.room === value.hall).map((c) => c.group_id))
    return (groups ?? []).filter((g) => ids.has(g.id) || g.room === value.hall)
  }, [classes, groups, halls, value.hall])
  const chip = (active: boolean, tone: string) =>
    `rounded-full px-4 py-2 font-display uppercase tracking-wide transition-colors ${active ? tone : 'border border-ink/15 bg-shiro/95 text-muted hover:text-ink'}`

  return (
    <>
      {halls.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-display uppercase tracking-[0.2em] text-muted">{t('admin.attendance.filterHall')}</span>
          {['', ...halls].map((h) => (
            <button key={h || 'all-halls'} type="button" onClick={() => onChange({ hall: h, group: '' })} className={chip(value.hall === h, 'bg-kin text-ink')}>
              {h || t('admin.attendance.allHalls')}
            </button>
          ))}
        </div>
      )}
      <AnimatePresence initial={false}>
        {groupsHere.length > 0 && (
          <motion.div
            key={value.hall || 'groups'}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`mt-3 flex flex-wrap items-center gap-2 text-xs ${halls.length > 0 ? 'ml-3 border-l-2 border-kin/60 pl-3' : ''}`}
          >
            <span className="font-display uppercase tracking-[0.2em] text-muted">{t('admin.attendance.filterGroup')}</span>
            {[{ id: '', name: t('admin.attendance.all') }, ...groupsHere].map((g) => (
              <button key={g.id || 'all'} type="button" onClick={() => onChange({ ...value, group: g.id })} className={chip(value.group === g.id, 'bg-ink text-shiro')}>
                {g.name}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

// Case- and accent-insensitive name search.
export function matchesSearch(name: string, q: string): boolean {
  const norm = (s: string) => s.toLocaleLowerCase('bg').normalize('NFD').replace(/\p{M}/gu, '')
  return !q.trim() || norm(name).includes(norm(q.trim()))
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="mt-4 flex min-h-11 items-center gap-2 rounded-2xl border border-ink/15 bg-shiro/95 px-4 focus-within:border-aka-text">
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} maxLength={80} className="min-w-0 flex-1 bg-transparent py-2 text-sm text-ink outline-none" />
    </label>
  )
}
