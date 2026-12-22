import { AnimatePresence } from 'framer-motion'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { matchesSearch } from '../../components/admin/HallGroupFilter'
import { JoinCodeCard } from '../../components/admin/JoinCodeCard'
import { MemberTermsCard } from '../../components/admin/MemberTermsCard'
import { MemberAvatar } from '../../components/admin/MemberAvatar'
import { MemberDetailModal } from '../../components/admin/MemberDetailModal'
import { StudentFormModal } from '../../components/admin/StudentFormModal'
import { Pill, StatCard } from '../../components/admin/ui'
import { PageHeader, Stagger, StaggerItem } from '../../components/app/ui'
import { Stars } from '../../components/Stars'
import { useAdminMembers, useSetMemberGroup, type AdminMember } from '../../hooks/useAdminMembers'
import { useBelts } from '../../hooks/useBelts'
import { useClub } from '../../hooks/useClub'
import { useGroups } from '../../hooks/useGroups'
import { useClubGradeAverages } from '../../hooks/useGrades'
import { beltLabel } from '../../lib/belts'
import { groupSections } from '../../lib/groupSections'

const STATUSES = ['active', 'trial', 'paused', 'left'] as const

const STATUS_TONE: Record<AdminMember['status'], 'jade' | 'kin' | 'aka' | 'muted'> = {
  active: 'jade',
  trial: 'kin',
  paused: 'aka',
  left: 'muted',
}

const STATUS_DOT: Record<AdminMember['status'], string> = {
  active: 'bg-jade',
  trial: 'bg-kin',
  paused: 'bg-aka',
  left: 'bg-muted',
}

const ROLE_AVATAR: Record<AdminMember['role'], string> = {
  owner: 'bg-ink',
  coach: 'bg-ai',
  student: 'bg-aka',
}

const fieldClass =
  'min-h-11 rounded-xl border border-ink/15 bg-shiro/95 px-3 text-ink outline-none transition-colors focus:border-aka-text'

// Compact roster: one tidy row per person, with the group picked right on
// the row. Contacts, parent, birth date and grades open in the profile sheet.
export function Members() {
  const { t, i18n } = useTranslation()
  const { data: club } = useClub()
  const { data: members, isLoading } = useAdminMembers(club?.id)
  const { data: belts } = useBelts(club?.id)
  const { data: averages } = useClubGradeAverages(club?.id, !!club?.grades_enabled)

  const [search, setSearch] = useState('')
  const [beltFilter, setBeltFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [groupFilter, setGroupFilter] = useState('')
  const { data: groups } = useGroups(club?.id)
  const setGroup = useSetMemberGroup(club?.id)
  const noGroup = (members ?? []).filter((m) => m.role === 'student' && m.status !== 'left' && !m.group_id).length
  const [open, setOpen] = useState<AdminMember | null>(null)
  const [form, setForm] = useState<{ member?: AdminMember } | null>(null)

  const filtered = useMemo(() => {
    return (members ?? []).filter((m) => {
      if (!matchesSearch(m.full_name, search)) return false
      if (beltFilter && m.belt?.id !== beltFilter) return false
      if (statusFilter && m.status !== statusFilter) return false
      if (groupFilter === 'none' ? m.group_id || m.role !== 'student' : groupFilter && m.group_id !== groupFilter) return false
      return true
    })
  }, [members, search, beltFilter, statusFilter, groupFilter])

  const sections = useMemo(() => {
    const staff = filtered.filter((m) => m.role !== 'student')
    const students = filtered.filter((m) => m.role === 'student')
    return [
      ...(staff.length ? [{ key: 'staff', title: t('admin.members.coaches'), rows: staff }] : []),
      ...groupSections(students, (m) => m.group_id, groups, t('admin.members.noGroup')),
    ]
  }, [filtered, groups, t])

  if (!club) return null

  const count = (status: AdminMember['status']) => (members ?? []).filter((m) => m.status === status).length

  return (
    <div className="px-5 py-6">
      <PageHeader kanji="人" title={t('admin.members.title')} tone="bg-ai">
        <button
          type="button"
          onClick={() => setForm({})}
          className="shrink-0 rounded-full bg-aka px-4 py-2.5 font-display text-xs uppercase tracking-wide text-shiro shadow-[0_10px_20px_-10px_color-mix(in_srgb,var(--color-aka)_90%,transparent)] transition-transform active:scale-95"
        >
          + {t('admin.student.addButton')}
        </button>
      </PageHeader>

      {club && (
        <div className="mt-5">
          <JoinCodeCard clubId={club.id} />
          <div className="mt-3">
            <MemberTermsCard club={club} />
          </div>
        </div>
      )}

      <div className="mt-5 grid grid-cols-3 gap-3">
        <StatCard label={t('admin.status.active')} value={count('active')} kanji="活" tone="bg-jade" />
        <StatCard label={t('admin.status.trial')} value={count('trial')} kanji="試" tone="bg-kin" />
        <StatCard label={t('admin.status.paused')} value={count('paused')} kanji="休" tone="bg-aka" />
      </div>

      {noGroup > 0 && groupFilter !== 'none' && (
        <button
          type="button"
          onClick={() => setGroupFilter('none')}
          className="mt-5 flex w-full items-center justify-between gap-3 rounded-2xl border border-kin/50 bg-kin/10 px-4 py-3 text-left text-sm text-ink"
        >
          <span>{t('admin.members.noGroupBanner', { count: noGroup })}</span>
          <span className="shrink-0 font-display text-xs uppercase tracking-wide text-aka-text">{t('admin.members.show')} →</span>
        </button>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('admin.members.searchPlaceholder')}
          className={`${fieldClass} min-w-48 flex-1`}
        />
        <select value={beltFilter} onChange={(e) => setBeltFilter(e.target.value)} className={fieldClass}>
          <option value="">{t('admin.members.allBelts')}</option>
          {belts?.map((b) => (
            <option key={b.id} value={b.id}>
              {beltLabel(b, i18n.resolvedLanguage)}
            </option>
          ))}
        </select>
        <select value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)} className={fieldClass}>
          <option value="">{t('admin.members.allGroups')}</option>
          <option value="none">{t('admin.members.noGroup')}</option>
          {groups?.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={fieldClass}>
          <option value="">{t('admin.members.allStatuses')}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {t(`admin.status.${s}`)}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <p className="p-6 text-center text-muted">...</p>}

      {/* One block per group, coaches on top, so the roster reads like the club. */}
      <div key={`${search}|${beltFilter}|${statusFilter}|${groupFilter}`} className="mt-4 space-y-6">
        {sections.map((s) => (
          <section key={s.key} aria-label={s.title}>
            <h2 className="mb-2 flex items-baseline justify-between gap-3 px-1">
              <span className={`font-display text-sm font-semibold uppercase tracking-wide ${s.key === 'none' ? 'text-aka-text' : 'text-ink'}`}>{s.title}</span>
              <span className="text-xs text-muted">{t('admin.members.count', { count: s.rows.length })}</span>
            </h2>
            <Stagger className="overflow-hidden rounded-2xl border border-ink/10 bg-shiro/95 shadow-[0_16px_32px_-24px_rgba(31,27,22,0.55)]">
              {s.rows.map((m) => (
                <StaggerItem key={m.id}>
                  <div className="flex items-center gap-2 border-b border-ink/10 pr-3 transition-colors last:border-0 hover:bg-kuro/60">
                  <button
                    type="button"
                    onClick={() => setOpen(m)}
                    className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-4 text-left"
                  >
                    <MemberAvatar name={m.full_name} photoPath={m.photo_path} tone={ROLE_AVATAR[m.role]} className="h-10 w-10 text-xs" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span title={t(`admin.status.${m.status}`)} className={`h-2 w-2 shrink-0 rounded-full sm:hidden ${STATUS_DOT[m.status]}`} />
                        <span className="truncate font-display text-sm font-semibold uppercase tracking-wide text-ink">{m.full_name}</span>
                      </span>
                      <span className="mt-0.5 flex items-center gap-2 text-xs text-muted">
                        {m.belt ? (
                          <>
                            <span
                              className="h-2 w-6 shrink-0 rounded-full ring-1 ring-ink/15"
                              style={{
                                background: m.belt.color2_hex
                                  ? `linear-gradient(${m.belt.color_hex} 38%, ${m.belt.color2_hex} 38% 62%, ${m.belt.color_hex} 62%)`
                                  : m.belt.color_hex,
                              }}
                            />
                            <span className="truncate">{beltLabel(m.belt, i18n.resolvedLanguage)}</span>
                          </>
                        ) : (
                          <span>{t(`admin.role.${m.role}`)}</span>
                        )}
                        {averages?.[m.id] && <Stars value={averages[m.id].avg} size="h-3 w-3" />}
                      </span>
                    </span>
                    {/* Phones: the status is a dot by the name, so the name and the group fit. */}
                    <span className="hidden sm:block">
                      <Pill tone={STATUS_TONE[m.status]}>{t(`admin.status.${m.status}`)}</Pill>
                    </span>
                  </button>
                  {m.role === 'student' && (
                    <select
                      aria-label={`${t('admin.student.group')}: ${m.full_name}`}
                      value={m.group_id ?? ''}
                      onChange={(e) => setGroup.mutate({ id: m.id, groupId: e.target.value || null })}
                      className={`min-h-10 w-28 shrink-0 truncate rounded-xl border px-2 text-xs outline-none transition-colors focus:border-aka-text sm:w-40 ${
                        m.group_id ? 'border-ink/15 bg-shiro text-ink' : 'border-kin/60 bg-kin/15 font-semibold text-ink'
                      }`}
                    >
                      <option value="">{t('admin.members.noGroup')}</option>
                      {groups?.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                  )}
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </section>
        ))}
      </div>
      {!isLoading && filtered.length === 0 && <p className="mt-6 text-center text-sm text-muted">{t('admin.student.none')}</p>}

      <AnimatePresence>
        {open && (
          <MemberDetailModal
            key="detail"
            clubId={club.id}
            member={open}
            gradesEnabled={club.grades_enabled}
            onClose={() => setOpen(null)}
            onEdit={() => {
              setForm({ member: open })
              setOpen(null)
            }}
          />
        )}
        {form && <StudentFormModal key="form" clubId={club.id} member={form.member} onClose={() => setForm(null)} />}
      </AnimatePresence>
    </div>
  )
}
