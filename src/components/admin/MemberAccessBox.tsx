import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { AdminMember } from '../../hooks/useAdminMembers'
import { supabase } from '../../lib/supabaseClient'

// Coach rights (owner only) and removing a student from the club.
// All checks live in the manage-member function.
export function MemberAccessBox({ clubId, member, isOwner, onRemoved }: { clubId: string; member: AdminMember; isOwner: boolean; onRemoved: () => void }) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [confirm, setConfirm] = useState(false)

  const call = useMutation({
    mutationFn: async (body: { action: 'remove' } | { action: 'set_role'; role: 'coach' | 'student' }) => {
      const { data, error } = await supabase.functions.invoke('manage-member', { body: { club_id: clubId, member_id: member.id, ...body } })
      if (error) {
        const ctx = (error as { context?: Response }).context
        const res = ctx ? await ctx.json().catch(() => null) : null
        throw new Error(res?.error ?? 'failed')
      }
      return data as { ok: true }
    },
    onSuccess: (_, body) => {
      queryClient.invalidateQueries({ queryKey: ['admin-members', clubId] })
      if (body.action === 'remove') onRemoved()
    },
  })

  const canPromote = isOwner && member.role === 'student' && !!member.user_id && !member.guardian_first_name
  const canDemote = isOwner && member.role === 'coach'
  const canRemove = member.role === 'student'
  if (!canPromote && !canDemote && !canRemove) return null

  return (
    <div className="mt-6 border-t border-ink/10 pt-5">
      <p className="font-display text-sm uppercase tracking-wide text-ink">{t('admin.access.title')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {canPromote && (
          <button type="button" disabled={call.isPending} onClick={() => window.confirm(t('admin.access.promoteConfirm', { name: member.full_name })) && call.mutate({ action: 'set_role', role: 'coach' })} className="min-h-11 rounded-xl border border-ink/15 px-4 font-display text-xs uppercase tracking-wide text-ink hover:border-aka-text hover:text-aka-text disabled:opacity-50">
            ★ {t('admin.access.promote')}
          </button>
        )}
        {canDemote && (
          <button type="button" disabled={call.isPending} onClick={() => window.confirm(t('admin.access.demoteConfirm', { name: member.full_name })) && call.mutate({ action: 'set_role', role: 'student' })} className="min-h-11 rounded-xl border border-ink/15 px-4 font-display text-xs uppercase tracking-wide text-ink hover:border-aka-text hover:text-aka-text disabled:opacity-50">
            {t('admin.access.demote')}
          </button>
        )}
        {canRemove && !confirm && (
          <button type="button" onClick={() => setConfirm(true)} className="min-h-11 rounded-xl border border-aka/40 px-4 font-display text-xs uppercase tracking-wide text-aka-text hover:bg-aka/10">
            {t('admin.access.remove')}
          </button>
        )}
      </div>
      {isOwner && member.role === 'student' && !canPromote && <p className="mt-2 text-xs text-muted">{t('admin.access.promoteHint')}</p>}
      {confirm && (
        <div className="mt-3 rounded-2xl border border-aka/40 bg-aka/10 p-4">
          <p className="text-sm text-ink">{t('admin.access.removeWarning', { name: member.full_name })}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" disabled={call.isPending} onClick={() => call.mutate({ action: 'remove' })} className="min-h-11 rounded-xl bg-aka px-4 font-display text-xs uppercase tracking-wide text-shiro disabled:opacity-60">
              {call.isPending ? '...' : t('admin.access.removeYes', { name: member.full_name })}
            </button>
            <button type="button" onClick={() => setConfirm(false)} className="min-h-11 rounded-xl border border-ink/15 px-4 font-display text-xs uppercase tracking-wide text-muted">
              {t('admin.access.cancel')}
            </button>
          </div>
        </div>
      )}
      {call.isSuccess && call.variables?.action === 'set_role' && <p className="mt-2 text-xs text-jade">✓ {t(call.variables.role === 'coach' ? 'admin.access.promoted' : 'admin.access.demoted', { name: member.full_name })}</p>}
      {call.isError && <p className="mt-2 text-xs text-aka-text">{t(`admin.access.errors.${call.error.message}`, { defaultValue: t('admin.access.errors.failed') })}</p>}
    </div>
  )
}
