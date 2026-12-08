import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useClubSlug } from '../hooks/useClub'

// On the "no access" screens: signed in with the wrong account (e.g. another
// club's login), so there's always a way out to this club's login.
export function SwitchAccountButton() {
  const { t } = useTranslation()
  const { signOut } = useAuth()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const slug = useClubSlug()

  return (
    <button
      type="button"
      onClick={async () => {
        await signOut()
        queryClient.clear()
        navigate(slug ? `/${slug}/login` : '/login', { replace: true })
      }}
      className="mt-8 min-h-11 rounded-xl border border-ink/15 px-5 font-display text-sm uppercase tracking-wide text-ink transition-colors hover:border-aka-text hover:text-aka-text"
    >
      {t('club.switchAccount')}
    </button>
  )
}
