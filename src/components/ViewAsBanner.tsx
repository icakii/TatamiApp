import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useViewAs } from '../hooks/usePlatformAdmin'
import { setViewAs } from '../lib/viewAs'

// Always on screen while the Tatami team views the app as someone.
export function ViewAsBanner() {
  const { t } = useTranslation()
  const viewAs = useViewAs()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  if (!viewAs) return null
  return (
    <div className="sticky top-0 z-30 flex items-center justify-center gap-3 bg-kin px-4 py-2 text-center text-xs text-ink">
      <span className="font-display uppercase tracking-wide">
        👁 {t('viewAs.banner', { name: viewAs.name })}
      </span>
      <button
        type="button"
        onClick={() => {
          setViewAs(null)
          queryClient.removeQueries({ queryKey: ['my-members'] })
          navigate(`/${viewAs.clubSlug}/admin`)
        }}
        className="rounded-full bg-ink px-3 py-1 font-display text-[11px] uppercase tracking-wide text-shiro"
      >
        {t('viewAs.stop')}
      </button>
    </div>
  )
}
