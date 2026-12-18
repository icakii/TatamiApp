import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useClub } from '../hooks/useClub'
import { useStaffMember } from '../hooks/useMember'
import { usePlatformAdmin } from '../hooks/usePlatformAdmin'
import { SwitchAccountButton } from './SwitchAccountButton'

export function AdminRoute({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { data: club } = useClub()
  const { data: member, isLoading } = useStaffMember(club?.id)
  const admin = usePlatformAdmin()

  if (isLoading || admin.isLoading) {
    return <div className="flex min-h-screen items-center justify-center text-muted">...</div>
  }

  // The Tatami team sees every club's panel (RLS already allows it).
  if (admin.data) return <>{children}</>
  if (!member || (member.role !== 'owner' && member.role !== 'coach')) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center text-muted">
        {t('admin.noAccess')}
        <SwitchAccountButton />
      </div>
    )
  }

  return <>{children}</>
}
