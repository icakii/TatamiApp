import { useState } from 'react'
import { useTranslation } from 'react-i18next'

// Date of birth as three dropdowns (day, month, year): quicker on a phone
// than a calendar and no ЕГН needed. Value: "YYYY-MM-DD", or "" until complete.
export function isValidBirthDate(value: string) {
  const m = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return false
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3]) && d <= new Date() && d.getFullYear() >= 1920
}

export function birthDateToDate(value: string): Date | null {
  return isValidBirthDate(value) ? new Date(`${value}T00:00:00`) : null
}

export function BirthDateInput({ value, onChange, className }: { value: string; onChange: (value: string) => void; className: string }) {
  const { t } = useTranslation()
  const [y0, m0, d0] = value ? value.split('-') : ['', '', '']
  const [parts, setParts] = useState({ d: d0 ? String(Number(d0)) : '', m: m0 ? String(Number(m0)) : '', y: y0 ?? '' })
  const months = t('birthDate.months', { returnObjects: true }) as string[]
  const thisYear = new Date().getFullYear()

  function set(key: 'd' | 'm' | 'y', v: string) {
    const next = { ...parts, [key]: v }
    setParts(next)
    onChange(next.d && next.m && next.y ? `${next.y}-${next.m.padStart(2, '0')}-${next.d.padStart(2, '0')}` : '')
  }

  return (
    <div className="grid grid-cols-[1fr_1.5fr_1.35fr] gap-2 [&_select]:px-2">
      <select aria-label={t('birthDate.day')} value={parts.d} onChange={(e) => set('d', e.target.value)} className={className}>
        <option value="">{t('birthDate.day')}</option>
        {Array.from({ length: 31 }, (_, i) => (
          <option key={i} value={String(i + 1)}>
            {i + 1}
          </option>
        ))}
      </select>
      <select aria-label={t('birthDate.month')} value={parts.m} onChange={(e) => set('m', e.target.value)} className={className}>
        <option value="">{t('birthDate.month')}</option>
        {months.map((name, i) => (
          <option key={name} value={String(i + 1)}>
            {name}
          </option>
        ))}
      </select>
      <select aria-label={t('birthDate.year')} value={parts.y} onChange={(e) => set('y', e.target.value)} className={className}>
        <option value="">{t('birthDate.year')}</option>
        {Array.from({ length: thisYear - 1930 + 1 }, (_, i) => String(thisYear - i)).map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  )
}
