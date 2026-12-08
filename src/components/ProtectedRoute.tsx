import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useClub, useClubSlug, useMyClubs } from '../hooks/useClub'
import { useMember } from '../hooks/useMember'
import { ClubLogo } from './ClubLogo'
import { LegalGate } from './LegalGate'
import { SwitchAccountButton } from './SwitchAccountButton'

// Signed in, or off to the login (the club's own, branded one when inside a
// club), coming back here afterwards.
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth()
  const location = useLocation()
  const slug = useClubSlug()

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-muted">...</div>
  }
  if (!session) {
    return <Navigate to={slug ? `/${slug}/login` : '/login'} state={{ from: location.pathname }} replace />
  }
  return <>{children}</>
}

// Signed in but not part of this club (e.g. a Spartak login typed into Kime's
// page): straight to your own club instead, through "/" which picks it. Only
// someone in no club at all sees "no access", with a way to log out.
export function MemberGate({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { session } = useAuth()
  const { data: club } = useClub()
  const { data: member, isLoading } = useMember(club?.id)
  const { data: mine, isLoading: loadingMine } = useMyClubs(session?.user.id)

  if (isLoading || (!member && loadingMine)) return <div className="flex min-h-screen items-center justify-center text-muted">...</div>
  if (member) return <LegalGate>{children}</LegalGate>
  if (mine?.length) return <Navigate to="/" replace />

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <ClubLogo club={club} className="h-16 w-16 text-xl" />
      <p className="mt-6 font-display text-2xl uppercase tracking-wide text-ink">{t('club.noAccessTitle')}</p>
      <p className="mt-2 max-w-sm text-muted">{t('club.noAccessBody', { club: club?.name ?? '' })}</p>
      <SwitchAccountButton />
    </div>
  )
}
