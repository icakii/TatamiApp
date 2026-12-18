import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useClub, useMyClubs } from '../hooks/useClub'
import { useMember } from '../hooks/useMember'
import { usePlatformAdmin, useViewAs } from '../hooks/usePlatformAdmin'
import { ClubLogo } from './ClubLogo'
import { LegalGate } from './LegalGate'
import { SwitchAccountButton } from './SwitchAccountButton'

// Signed in, or off to the shared login (app.tatamistudio.net/login),
// coming back here afterwards.
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-muted">...</div>
  }
  if (!session) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }
  return <>{children}</>
}

// Signed in but not part of this club (e.g. another club's login typed into Kime's
// page): straight to your own club instead, through "/" which picks it. Only
// someone in no club at all sees "no access", with a way to log out.
export function MemberGate({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { session } = useAuth()
  const { data: club } = useClub()
  const { data: member, isLoading } = useMember(club?.id)
  const { data: mine, isLoading: loadingMine } = useMyClubs(session?.user.id)
  const admin = usePlatformAdmin()
  const viewAs = useViewAs()

  if (isLoading || (!member && (loadingMine || admin.isLoading))) return <div className="flex min-h-screen items-center justify-center text-muted">...</div>
  // Viewing as someone (Tatami team): their consent is theirs, not ours to give.
  if (member) return viewAs ? <>{children}</> : <LegalGate>{children}</LegalGate>
  // Tatami team in a club they are not part of: the coach panel.
  if (admin.data && club) return <Navigate to={`/${club.slug}/admin`} replace />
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
