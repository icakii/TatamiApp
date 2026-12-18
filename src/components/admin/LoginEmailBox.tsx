import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { AdminMember } from '../../hooks/useAdminMembers'
import { supabase } from '../../lib/supabaseClient'

// The coach fixes a mistyped login email and (re)sends the "set your
// password" link. The checks live in the change-member-login function.
export function LoginEmailBox({ clubId, member }: { clubId: string; member: AdminMember }) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState(member.login_name?.includes('@') ? member.login_name : '')
  const [done, setDone] = useState<string | null>(null)

  const call = useMutation({
    mutationFn: async (resendOnly: boolean) => {
      const { data, error } = await supabase.functions.invoke('change-member-login', {
        body: { club_id: clubId, member_id: member.id, email: resendOnly ? undefined : email, resend_only: resendOnly },
      })
      if (error) {
        const ctx = (error as { context?: Response }).context
        const body = ctx ? await ctx.json().catch(() => null) : null
        throw new Error(body?.error ?? 'failed')
      }
      return data as { email: string }
    },
    onSuccess: (data) => {
      setDone(data.email)
      setOpen(false)
      queryClient.invalidateQueries({ queryKey: ['admin-members'] })
    },
  })

  const isEmailLogin = !!member.login_name?.includes('@')
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    call.mutate(false)
  }

  return (
    <div className="sm:col-span-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setOpen((o) => !o)} className="rounded-full border border-ink/15 px-3 py-1.5 font-display text-[11px] uppercase tracking-wide text-ink hover:border-aka-text hover:text-aka-text">
          ✎ {t('admin.login.change')}
        </button>
        {isEmailLogin && (
          <button type="button" disabled={call.isPending} onClick={() => call.mutate(true)} className="rounded-full border border-ink/15 px-3 py-1.5 font-display text-[11px] uppercase tracking-wide text-ink hover:border-aka-text hover:text-aka-text disabled:opacity-50">
            ✉ {t('admin.login.resend')}
          </button>
        )}
      </div>
      {open && (
        <form onSubmit={onSubmit} className="mt-3 flex gap-2">
          <input
            type="email"
            required
            maxLength={200}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('admin.login.placeholder')}
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-ink/15 bg-kuro px-3 text-ink outline-none focus:border-aka-text"
          />
          <button type="submit" disabled={call.isPending} className="shrink-0 rounded-xl bg-aka px-4 font-display text-xs uppercase tracking-wide text-shiro disabled:opacity-60">
            {call.isPending ? '...' : t('admin.login.save')}
          </button>
        </form>
      )}
      {open && <p className="mt-2 text-xs text-muted">{t('admin.login.hint')}</p>}
      {done && !call.isError && <p className="mt-2 text-xs text-jade">✓ {t('admin.login.sent', { email: done })}</p>}
      {call.isError && <p className="mt-2 text-xs text-aka-text">{t(`admin.login.errors.${call.error.message}`, { defaultValue: t('admin.login.errors.failed') })}</p>}
    </div>
  )
}
