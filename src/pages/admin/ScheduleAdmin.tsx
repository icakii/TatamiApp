import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { DAY_KANJI, PageHeader } from '../../components/app/ui'
import { useAdminMembers } from '../../hooks/useAdminMembers'
import { useClub } from '../../hooks/useClub'
import { useGroups, type Group } from '../../hooks/useGroups'
import { useSchedule, type ClassRow } from '../../hooks/useSchedule'
import { useDeleteClass, useDeleteGroup, useSaveClass, useSaveGroup } from '../../hooks/useScheduleAdmin'

const field = 'mt-1 min-h-11 w-full rounded-xl border border-ink/15 bg-kuro px-3 text-ink outline-none focus:border-aka-text'
const labelCls = 'block text-[10px] font-semibold uppercase tracking-[0.2em] text-muted'

// The coach's own groups and weekly schedule.
export function ScheduleAdmin() {
  const { t } = useTranslation()
  const { data: club } = useClub()
  const { data: groups } = useGroups(club?.id)
  const { data: classes } = useSchedule(club?.id)
  const { data: members } = useAdminMembers(club?.id)
  const [groupForm, setGroupForm] = useState<Group | 'new' | null>(null)
  const [classForm, setClassForm] = useState<ClassRow | { weekday: number } | null>(null)
  const weekdays = t('schedule.weekdays', { returnObjects: true }) as string[]

  const studentsIn = (groupId: string) => (members ?? []).filter((m) => m.role === 'student' && m.status !== 'left' && m.group_id === groupId).length
  const halls = useMemo(
    () => [...new Set([...(groups ?? []).map((g) => g.room), ...(classes ?? []).map((c) => c.own_room)].filter((r): r is string => !!r))],
    [groups, classes],
  )
  const groupName = (id: string | null) => groups?.find((g) => g.id === id)?.name

  return (
    <div className="px-5 py-6">
      <PageHeader kanji="表" title={t('admin.sched.title')} />
      <p className="mt-2 text-sm text-muted">{t('admin.sched.body')}</p>

      {/* Groups */}
      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm uppercase tracking-[0.2em] text-muted">{t('admin.sched.groups')}</h2>
          <button type="button" onClick={() => setGroupForm('new')} className="rounded-full bg-aka px-4 py-2 font-display text-xs uppercase tracking-wide text-shiro">
            + {t('admin.sched.addGroup')}
          </button>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(groups ?? []).length === 0 && <p className="text-sm text-muted">{t('admin.sched.noGroups')}</p>}
          {groups?.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGroupForm(g)}
              className="rounded-2xl border border-ink/10 bg-shiro/95 p-4 text-left shadow-[0_16px_32px_-24px_rgba(31,27,22,0.55)] transition-colors hover:border-aka-text"
            >
              <p className="font-display uppercase tracking-wide text-ink">{g.name}</p>
              <p className="mt-1 text-xs text-muted">
                {t('admin.sched.studentsCount', { count: studentsIn(g.id) })}
                {g.room ? ` · ${g.room}` : ''}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Weekly schedule */}
      <section className="mt-8">
        <h2 className="font-display text-sm uppercase tracking-[0.2em] text-muted">{t('admin.sched.week')}</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {weekdays.map((day, wd) => {
            const list = (classes ?? []).filter((c) => c.weekday === wd).sort((a, b) => (a.start_time < b.start_time ? -1 : 1))
            return (
              <div key={day} className="rounded-2xl border border-ink/10 bg-shiro/95 p-3">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-2 font-display text-sm uppercase tracking-wide text-ink">
                    <span className="rounded-sm bg-aka px-1.5 py-0.5 font-brush text-sm leading-none text-shiro">{DAY_KANJI[wd]}</span>
                    {day}
                  </p>
                  <button type="button" onClick={() => setClassForm({ weekday: wd })} className="rounded-full px-2 text-lg leading-none text-muted hover:text-aka-text" aria-label={t('admin.sched.addClass')}>
                    +
                  </button>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {list.length === 0 && <li className="text-xs text-muted-2">-</li>}
                  {list.map((c) => (
                    <li key={c.id}>
                      <button type="button" onClick={() => setClassForm(c)} className="w-full rounded-xl bg-kuro/60 px-3 py-2 text-left text-sm transition-colors hover:bg-aka/10">
                        <span className="font-display text-ink">{c.start_time.slice(0, 5)}</span>
                        <span className="text-muted"> · {c.duration_min} {t('admin.sched.min')}</span>
                        <span className="block truncate text-ink">{c.title}</span>
                        <span className="block truncate text-xs text-muted">{[groupName(c.group_id) ?? t('admin.sched.allGroups'), c.room].filter(Boolean).join(' · ')}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </section>

      <AnimatePresence>
        {groupForm && <GroupForm clubId={club?.id} group={groupForm === 'new' ? null : groupForm} halls={halls} onClose={() => setGroupForm(null)} />}
        {classForm && <ClassForm clubId={club?.id} cls={'id' in classForm ? classForm : null} weekday={classForm.weekday} groups={groups ?? []} halls={halls} onClose={() => setClassForm(null)} />}
      </AnimatePresence>
    </div>
  )
}

function Sheet({ title, children, onClose, onSubmit }: { title: string; children: React.ReactNode; onClose: () => void; onSubmit: (e: FormEvent) => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 sm:items-center sm:px-6" onClick={onClose}>
      <motion.form
        role="dialog"
        aria-modal="true"
        onSubmit={onSubmit}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-md space-y-4 overflow-y-auto rounded-t-3xl bg-shiro p-6 shadow-2xl sm:rounded-3xl"
      >
        <p className="font-display text-xl font-semibold uppercase tracking-wide text-ink">{title}</p>
        {children}
      </motion.form>
    </motion.div>
  )
}

function Actions({ busy, onClose, onDelete, deleteLabel }: { busy: boolean; onClose: () => void; onDelete?: () => void; deleteLabel?: string }) {
  const { t } = useTranslation()
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={onClose} className="min-h-12 rounded-xl border border-ink/15 font-display text-sm uppercase tracking-wide text-muted">
          {t('admin.edit.cancel')}
        </button>
        <button type="submit" disabled={busy} className="min-h-12 rounded-xl bg-aka font-display text-sm uppercase tracking-wide text-shiro disabled:opacity-60">
          {busy ? '...' : t('admin.student.save')}
        </button>
      </div>
      {onDelete && (
        <button type="button" onClick={onDelete} className="w-full text-center text-xs uppercase tracking-wide text-muted hover:text-aka-text">
          {deleteLabel}
        </button>
      )}
    </>
  )
}

function HallInput({ value, onChange, halls }: { value: string; onChange: (v: string) => void; halls: string[] }) {
  const { t } = useTranslation()
  return (
    <label className="block">
      <span className={labelCls}>{t('admin.sched.hall')}</span>
      <input list="halls" maxLength={80} value={value} onChange={(e) => onChange(e.target.value)} className={field} placeholder={t('admin.sched.hallHint')} />
      <datalist id="halls">
        {halls.map((h) => (
          <option key={h} value={h} />
        ))}
      </datalist>
    </label>
  )
}

function GroupForm({ clubId, group, halls, onClose }: { clubId: string | undefined; group: Group | null; halls: string[]; onClose: () => void }) {
  const { t } = useTranslation()
  const save = useSaveGroup(clubId)
  const remove = useDeleteGroup(clubId)
  const [name, setName] = useState(group?.name ?? '')
  const [room, setRoom] = useState(group?.room ?? '')
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    try {
      await save.mutateAsync({ id: group?.id, fields: { name: name.trim(), room: room.trim() || null } })
      onClose()
    } catch {
      setError(t('admin.sched.error'))
    }
  }

  return (
    <Sheet title={t(group ? 'admin.sched.editGroup' : 'admin.sched.addGroup')} onClose={onClose} onSubmit={onSubmit}>
      <label className="block">
        <span className={labelCls}>{t('admin.sched.groupName')}</span>
        <input required autoFocus maxLength={80} value={name} onChange={(e) => setName(e.target.value)} className={field} placeholder={t('admin.sched.groupHint')} />
      </label>
      <HallInput value={room} onChange={setRoom} halls={halls} />
      {error && <p className="text-sm text-aka-text">{error}</p>}
      <Actions
        busy={save.isPending}
        onClose={onClose}
        deleteLabel={t('admin.sched.deleteGroup')}
        onDelete={
          group
            ? async () => {
                if (!window.confirm(t('admin.sched.deleteGroupConfirm'))) return
                await remove.mutateAsync(group.id)
                onClose()
              }
            : undefined
        }
      />
    </Sheet>
  )
}

function ClassForm({
  clubId,
  cls,
  weekday,
  groups,
  halls,
  onClose,
}: {
  clubId: string | undefined
  cls: ClassRow | null
  weekday: number
  groups: Group[]
  halls: string[]
  onClose: () => void
}) {
  const { t } = useTranslation()
  const save = useSaveClass(clubId)
  const remove = useDeleteClass(clubId)
  const weekdays = t('schedule.weekdays', { returnObjects: true }) as string[]
  const [f, setF] = useState({
    group_id: cls?.group_id ?? '',
    title: cls?.title ?? '',
    weekday: cls?.weekday ?? weekday,
    start_time: cls?.start_time?.slice(0, 5) ?? '17:30',
    duration_min: cls?.duration_min ?? 60,
    room: cls?.own_room ?? '',
  })
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const group = groups.find((g) => g.id === f.group_id)
    try {
      await save.mutateAsync({
        id: cls?.id,
        fields: {
          title: f.title.trim() || group?.name || t('admin.sched.training'),
          group_id: f.group_id || null,
          weekday: Number(f.weekday),
          start_time: f.start_time,
          duration_min: Number(f.duration_min),
          room: f.room.trim() || null,
        },
      })
      onClose()
    } catch {
      setError(t('admin.sched.error'))
    }
  }

  return (
    <Sheet title={t(cls ? 'admin.sched.editClass' : 'admin.sched.addClass')} onClose={onClose} onSubmit={onSubmit}>
      <label className="block">
        <span className={labelCls}>{t('admin.sched.group')}</span>
        <select value={f.group_id} onChange={(e) => setF((s) => ({ ...s, group_id: e.target.value }))} className={field}>
          <option value="">{t('admin.sched.allGroups')}</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className={labelCls}>{t('admin.sched.classTitle')}</span>
        <input maxLength={80} value={f.title} onChange={(e) => setF((s) => ({ ...s, title: e.target.value }))} className={field} placeholder={groups.find((g) => g.id === f.group_id)?.name ?? t('admin.sched.training')} />
      </label>
      <div className="grid grid-cols-3 gap-3">
        <label className="col-span-3 block sm:col-span-1">
          <span className={labelCls}>{t('admin.sched.day')}</span>
          <select value={f.weekday} onChange={(e) => setF((s) => ({ ...s, weekday: Number(e.target.value) }))} className={field}>
            {weekdays.map((d, i) => (
              <option key={d} value={i}>
                {d}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={labelCls}>{t('admin.sched.start')}</span>
          <input type="time" required value={f.start_time} onChange={(e) => setF((s) => ({ ...s, start_time: e.target.value }))} className={field} />
        </label>
        <label className="block">
          <span className={labelCls}>{t('admin.sched.length')}</span>
          <input type="number" required min={10} max={300} step={5} value={f.duration_min} onChange={(e) => setF((s) => ({ ...s, duration_min: Number(e.target.value) }))} className={field} />
        </label>
      </div>
      <HallInput value={f.room} onChange={(room) => setF((s) => ({ ...s, room }))} halls={halls} />
      {error && <p className="text-sm text-aka-text">{error}</p>}
      <Actions
        busy={save.isPending}
        onClose={onClose}
        deleteLabel={t('admin.sched.deleteClass')}
        onDelete={
          cls
            ? async () => {
                if (!window.confirm(t('admin.sched.deleteClassConfirm'))) return
                await remove.mutateAsync(cls.id)
                onClose()
              }
            : undefined
        }
      />
    </Sheet>
  )
}
