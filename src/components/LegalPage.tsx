import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useClub } from '../hooks/useClub'
import { CLUB_PRIVACY_BG, CLUB_TERMS_BG } from '../legal/clubLegal'

interface LegalSection {
  title: string
  body: string[]
}

export function LegalPage({ namespace }: { namespace: 'privacy' | 'terms' }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  // Under /<club>/privacy the club's own name fills in as the controller.
  const { data: club } = useClub()
  const vars = { club: club?.name ?? t('legalAccept.fallbackClub') }
  // A club with its own Bulgarian wording (asked for by the club) uses it.
  const own = club && i18n.resolvedLanguage === 'bg' ? (namespace === 'privacy' ? CLUB_PRIVACY_BG : CLUB_TERMS_BG)[club.slug] : undefined
  const sections = own?.sections ?? (t(`${namespace}.sections`, { returnObjects: true, ...vars }) as LegalSection[])

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="font-display text-2xl uppercase tracking-wide">{t(`${namespace}.title`)}</h1>
      <p className="mt-2 text-xs uppercase tracking-wide text-muted-2">
        {own?.lastUpdated ?? t(`${namespace}.lastUpdated`)}
      </p>
      <p className="mt-6 leading-relaxed text-muted">{own?.intro ?? t(`${namespace}.intro`, vars)}</p>

      <div className="mt-8 space-y-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-display text-sm uppercase tracking-wide text-ink">
              {section.title}
            </h2>
            <div className="mt-2 space-y-2">
              {section.body.map((paragraph, i) => (
                <p key={i} className="text-sm leading-relaxed text-muted">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mt-10 inline-block text-sm text-aka-text hover:underline"
      >
        ← {t(`${namespace}.back`)}
      </button>
    </div>
  )
}
