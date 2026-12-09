import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../hooks/useAuth'
import { currentSubscription, disablePush, enablePush, needsInstallForPush, pushSupported } from '../../lib/push'

// One switch: the coach's messages and the 8:00 "training today" reminder
// arrive as phone notifications.
export function NotificationsCard() {
  const { t } = useTranslation()
  const { session } = useAuth()
  const [on, setOn] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)

  const supported = pushSupported()
  const installFirst = supported ? needsInstallForPush() : true

  useEffect(() => {
    if (!supported) return setOn(false)
    currentSubscription()
      .then((s) => setOn(!!s && Notification.permission === 'granted'))
      .catch(() => setOn(false))
  }, [supported])

  async function toggle() {
    if (!session) return
    setBusy(true)
    setNote(null)
    try {
      if (on) {
        await disablePush()
        setOn(false)
      } else {
        await enablePush(session.user.id)
        setOn(true)
        setNote(t('push.enabledNote'))
      }
    } catch (err) {
      setNote(err instanceof Error && err.message === 'denied' ? t('push.denied') : t('push.error'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-3xl border border-ink/10 bg-shiro/95 p-5 shadow-[0_16px_32px_-24px_rgba(31,27,22,0.55)]">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-display text-sm uppercase tracking-wide text-ink">{t('push.title')}</p>
          <p className="mt-1 text-xs text-muted">{t('push.body')}</p>
        </div>
        {!installFirst && (
          <button
            type="button"
            role="switch"
            aria-checked={!!on}
            aria-label={t('push.title')}
            disabled={busy || on === null}
            onClick={toggle}
            className={`relative h-8 w-14 shrink-0 rounded-full transition-colors disabled:opacity-60 ${on ? 'bg-jade' : 'bg-ink/20'}`}
          >
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-shiro shadow transition-all ${on ? 'left-7' : 'left-1'}`} />
          </button>
        )}
      </div>
      {installFirst && <p className="mt-3 rounded-xl bg-kin/15 px-3 py-2 text-xs text-ink">{supported ? t('push.installFirst') : t('push.unsupported')}</p>}
      {note && <p className="mt-3 text-xs text-muted">{note}</p>}
    </div>
  )
}
