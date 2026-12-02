import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { Member } from '../../hooks/useMember'
import { supabase } from '../../lib/supabaseClient'

const field = 'mt-1 min-h-11 w-full rounded-xl border border-ink/15 bg-kuro px-3 text-ink outline-none focus:border-aka-text'
const labelCls = 'block text-[10px] font-semibold uppercase tracking-[0.2em] text-muted'
const int = (v: string) => (v.trim() ? Math.round(Number(v)) : null)

// Parents (or the student) keep sizes and phone numbers up to date
// themselves. Goes through update_my_member, which allows only these fields.
export function ChildDetailsCard({ member }: { member: Member }) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const [f, setF] = useState({
    height: member.height_cm ? String(member.height_cm) : '',
    weight: member.weight_kg ? String(member.weight_kg) : '',
    gi: member.gi_size ?? '',
    phone: member.phone ?? '',
    guardianPhone: member.guardian_phone ?? '',
    guardianEmail: member.guardian_email ?? '',
  })
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }))

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc('update_my_member', {
        p_member_id: member.id,
        p_height_cm: int(f.height),
        p_weight_kg: int(f.weight),
        p_gi_size: f.gi,
        p_phone: f.phone,
        p_guardian_phone: f.guardianPhone,
        p_guardian_email: f.guardianEmail,
      })
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-members'] })
      setOpen(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    },
  })

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    save.mutate()
  }

  const summary = [member.height_cm && `${member.height_cm} см`, member.weight_kg && `${member.weight_kg} кг`, member.gi_size && `${t('profilePage.details.gi')} ${member.gi_size}`]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="rounded-2xl border border-ink/10 bg-shiro/95 p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-sm uppercase tracking-wide text-ink">{t('profilePage.details.title')}</p>
          <p className="truncate text-xs text-muted">{saved ? `✓ ${t('profilePage.details.saved')}` : summary || t('profilePage.details.empty')}</p>
        </div>
        <button type="button" onClick={() => setOpen((o) => !o)} className="shrink-0 rounded-xl border border-ink/15 px-3 py-2 font-display text-xs uppercase tracking-wide text-ink">
          {open ? t('admin.edit.cancel') : t('profilePage.details.edit')}
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.form onSubmit={onSubmit} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="mt-4 grid grid-cols-3 gap-3">
              <label>
                <span className={labelCls}>{t('profilePage.details.height')}</span>
                <input type="number" inputMode="numeric" min={50} max={230} value={f.height} onChange={set('height')} className={field} />
              </label>
              <label>
                <span className={labelCls}>{t('profilePage.details.weight')}</span>
                <input type="number" inputMode="numeric" min={10} max={200} value={f.weight} onChange={set('weight')} className={field} />
              </label>
              <label>
                <span className={labelCls}>{t('profilePage.details.gi')}</span>
                <input maxLength={12} value={f.gi} onChange={set('gi')} placeholder="150" className={field} />
              </label>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label>
                <span className={labelCls}>{t('profilePage.details.phone')}</span>
                <input type="tel" maxLength={40} value={f.phone} onChange={set('phone')} className={field} />
              </label>
              <label>
                <span className={labelCls}>{t('profilePage.details.guardianPhone')}</span>
                <input type="tel" maxLength={40} value={f.guardianPhone} onChange={set('guardianPhone')} className={field} />
              </label>
              <label className="sm:col-span-2">
                <span className={labelCls}>{t('profilePage.details.guardianEmail')}</span>
                <input type="email" maxLength={200} value={f.guardianEmail} onChange={set('guardianEmail')} className={field} />
              </label>
            </div>
            {save.error && <p className="mt-2 text-sm text-aka-text">{t('profilePage.details.error')}</p>}
            <button type="submit" disabled={save.isPending} className="mt-4 min-h-11 w-full rounded-xl bg-aka font-display text-sm uppercase tracking-wide text-shiro disabled:opacity-60">
              {save.isPending ? '...' : t('admin.student.save')}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}
