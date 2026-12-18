import { motion } from 'framer-motion'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { PageHeader, Stagger, StaggerItem } from '../../components/app/ui'
import { BeltChip } from '../../components/BeltChip'
import { MemberAvatar } from '../../components/admin/MemberAvatar'
import { ChangePasswordCard } from '../../components/app/ChangePasswordCard'
import { ChildDetailsCard } from '../../components/app/ChildDetailsCard'
import { ClubSwitcher } from '../../components/app/ClubSwitcher'
import { MyGradesCard } from '../../components/app/MyGradesCard'
import { MyReservationsCard } from '../../components/app/MyReservationsCard'
import { NotificationsCard } from '../../components/app/NotificationsCard'
import { InstallButton } from '../../components/InstallButton'
import { LegalLinks } from '../../components/LegalLinks'
import { useAuth } from '../../hooks/useAuth'
import { useSetMyPhoto } from '../../hooks/useMyPhoto'
import { useClub, useClubPath } from '../../hooks/useClub'
import { useMember, useMyMembers, useStaffMember } from '../../hooks/useMember'

const LANGS = ['bg', 'en'] as const

export function Profile() {
  const { t, i18n } = useTranslation()
  const { data: club } = useClub()
  const { data: member } = useMember(club?.id)
  const { data: staff } = useStaffMember(club?.id)
  const { data: mine } = useMyMembers(club?.id)
  const setPhoto = useSetMyPhoto(club?.id)
  const photoInput = useRef<HTMLInputElement>(null)
  // Only parent accounts add children. guardian_first_name is set only by a
  // parent registration (or the coach); a student typing a parent's phone
  // in their details does not turn them into a parent.
  const selfStudent = !!mine?.length && mine.every((m) => m.role === 'student' && !m.guardian_first_name)
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const path = useClubPath()

  const actionClass =
    'flex min-h-12 w-full items-center justify-center rounded-2xl border border-ink/15 bg-shiro/95 px-4 font-display text-sm uppercase tracking-wide text-ink transition-colors hover:border-aka-text hover:text-aka-text'

  return (
    <div className="px-5 pb-6 pt-5">
      <PageHeader kanji="心" title={t('profilePage.title')} tone="bg-ai" />

      <Stagger className="mt-5 space-y-4">
        {member && (
          <StaggerItem>
            <div className="relative overflow-hidden rounded-3xl bg-ink p-6 text-shiro shadow-[0_24px_48px_-24px_rgba(31,27,22,0.8)]">
              <span
                className="pointer-events-none absolute -bottom-8 -right-3 font-brush text-[8rem] leading-none text-shiro/5"
                aria-hidden="true"
              >
                道
              </span>
              <div className="relative flex items-center gap-4">
                {/* Tap the circle to set the photo (the student, or the parent for this child). */}
                <button
                  type="button"
                  onClick={() => photoInput.current?.click()}
                  disabled={setPhoto.isPending}
                  aria-label={t('profilePage.changePhoto')}
                  className="relative shrink-0 rounded-full transition-transform active:scale-95 disabled:opacity-60"
                >
                  <MemberAvatar name={member.full_name} photoPath={member.photo_path} className="h-16 w-16 text-xl ring-4 ring-shiro/15" />
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-aka text-shiro ring-2 ring-ink" aria-hidden="true">
                    {setPhoto.isPending ? (
                      <span className="h-3 w-3 animate-spin rounded-full border-2 border-shiro border-t-transparent" />
                    ) : (
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                        <circle cx="12" cy="13" r="3.5" />
                      </svg>
                    )}
                  </span>
                </button>
                <input
                  ref={photoInput}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    e.target.value = ''
                    if (file) setPhoto.mutate({ memberId: member.id, file })
                  }}
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-xl font-semibold uppercase tracking-wide">
                    {member.full_name}
                  </p>
                  <p className="text-xs uppercase tracking-[0.2em] text-shiro/60">
                    {t(`admin.role.${member.role}`)}
                  </p>
                  {setPhoto.isError && <p className="mt-1 text-xs text-shiro/80">⚠ {t('profilePage.photoError')}</p>}
                </div>
              </div>
              {member.belt && (
                <div className="relative mt-5 flex items-center gap-3 rounded-2xl bg-shiro/95 px-4 py-3 text-ink">
                  <BeltChip belt={member.belt} showLabel />
                </div>
              )}
            </div>
          </StaggerItem>
        )}

        {member && club?.grades_enabled && member.role === 'student' && (
          <StaggerItem>
            <MyGradesCard memberId={member.id} />
          </StaggerItem>
        )}

        {member && member.role === 'student' && (
          <StaggerItem>
            <ChildDetailsCard key={member.id} member={member} />
          </StaggerItem>
        )}

        {member && club?.store_enabled && (
          <StaggerItem>
            <MyReservationsCard memberId={member.id} />
          </StaggerItem>
        )}

        <StaggerItem>
          <InstallButton />
        </StaggerItem>

        <StaggerItem>
          <div className="relative flex rounded-2xl border border-ink/10 bg-shiro/95 p-1">
            {LANGS.map((lang) => {
              const active = i18n.resolvedLanguage === lang
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => i18n.changeLanguage(lang)}
                  className={`relative flex-1 rounded-xl py-2.5 font-display text-sm uppercase tracking-wide transition-colors ${
                    active ? 'text-shiro' : 'text-muted'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="lang-pill"
                      className="absolute inset-0 rounded-xl bg-ai"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{lang === 'bg' ? 'Български' : 'English'}</span>
                </button>
              )
            })}
          </div>
        </StaggerItem>

        <StaggerItem>
          <NotificationsCard />
        </StaggerItem>

        {staff && (
          <StaggerItem>
            <Link to={path('/admin')} className={actionClass}>
              {t('admin.title')}
            </Link>
          </StaggerItem>
        )}

        {!selfStudent && (
          <StaggerItem>
            <Link to={path('/add-child')} className={actionClass}>
              + {t('profilePage.addChild')}
            </Link>
          </StaggerItem>
        )}

        <StaggerItem>
          <ClubSwitcher />
        </StaggerItem>

        <StaggerItem>
          <ChangePasswordCard />
        </StaggerItem>

        <StaggerItem>
          <button
            type="button"
            onClick={async () => {
              // Leave the protected page first; signing out while still on it
              // would make the login send you back here afterwards.
              navigate('/login', { replace: true })
              await signOut()
            }}
            className="min-h-12 w-full rounded-2xl bg-aka px-4 font-display text-sm uppercase tracking-wide text-shiro shadow-[0_12px_24px_-12px_color-mix(in_srgb,var(--color-aka)_90%,transparent)] transition-transform active:scale-[0.98]"
          >
            {t('profilePage.logout')}
          </button>
        </StaggerItem>

        <StaggerItem>
          <LegalLinks className="pt-4" />
        </StaggerItem>
      </Stagger>
    </div>
  )
}
