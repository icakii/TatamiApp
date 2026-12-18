import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Outlet, useParams } from 'react-router-dom'
import { ClubProvider, useClub, type Club } from '../hooks/useClub'
import { ServicePaused } from '../pages/ServicePaused'

const SLUG = /^[a-z0-9-]{1,40}$/

// Darker shade of the accent for text on light backgrounds.
function darken(hex: string, amount = 0.14) {
  const n = parseInt(hex.slice(1), 16)
  const c = (shift: number) => Math.round(((n >> shift) & 255) * (1 - amount))
  return `#${[c(16), c(8), c(0)].map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

const CLEAN: Record<string, string> = {
  '--color-kuro': '#eef3fb',
  '--color-shiro': '#ffffff',
  '--color-surface': '#e2eaf6',
  '--color-line': '#c7d4e8',
  '--color-muted': '#4d5868',
  '--color-muted-2': '#5a6576',
}

// Paints the page as this club: accent colour and tab title. The installed
// app is always "Tatami" (one icon for every club): it opens on "/", which
// takes you into your own club; another club means logging in with its login.
function useClubHead(club: Club | null | undefined) {
  useEffect(() => {
    if (!club) return
    const root = document.documentElement.style
    root.setProperty('--color-aka', club.accent_color)
    root.setProperty('--color-aka-text', darken(club.accent_color))
    // 'clean': white and light blue instead of the cream washi paper.
    const clean = club.app_look === 'clean' ? CLEAN : {}
    for (const [k, v] of Object.entries(clean)) root.setProperty(k, v)
    document.documentElement.dataset.look = club.app_look
    document.title = club.name
    return () => {
      root.removeProperty('--color-aka')
      root.removeProperty('--color-aka-text')
      for (const k of Object.keys(clean)) root.removeProperty(k)
      delete document.documentElement.dataset.look
      document.title = 'Tatami'
    }
  }, [club])
}

function ClubGate() {
  const { t } = useTranslation()
  const { data: club, isLoading } = useClub()
  useClubHead(club)

  if (isLoading) return <div className="flex min-h-screen items-center justify-center text-muted">...</div>
  if (!club) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
        <p className="font-display text-2xl uppercase tracking-wide text-ink">{t('club.notFound')}</p>
        <Link to="/" className="rounded-2xl bg-ink px-6 py-3 font-display text-sm uppercase tracking-wide text-shiro">
          {t('club.toMyClubs')}
        </Link>
      </div>
    )
  }
  // A suspended club's own people still read their club (RLS), so gate here.
  if (club.status !== 'live') return <ServicePaused />
  return <Outlet />
}

export function ClubScope() {
  const { slug = '' } = useParams<{ slug: string }>()
  if (!SLUG.test(slug)) return <ClubGateNotFound />
  return (
    <ClubProvider slug={slug}>
      <ClubGate />
    </ClubProvider>
  )
}

function ClubGateNotFound() {
  const { t } = useTranslation()
  return (
    <div className="flex min-h-screen items-center justify-center px-6 text-center font-display text-2xl uppercase tracking-wide text-ink">
      {t('club.notFound')}
    </div>
  )
}
