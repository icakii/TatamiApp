import { useState } from 'react'

// Country code + the national number. For Bulgaria: 0 is optional, then up
// to 9 digits (0888 123 456 or 888 123 456). The value sent is "+359 888123456".
type Country = { iso: string; flag: string; dial: string; len: number }

const COUNTRIES: Country[] = [
  { iso: 'BG', flag: '🇧🇬', dial: '+359', len: 9 },
  { iso: 'GR', flag: '🇬🇷', dial: '+30', len: 10 },
  { iso: 'RO', flag: '🇷🇴', dial: '+40', len: 9 },
  { iso: 'MK', flag: '🇲🇰', dial: '+389', len: 8 },
  { iso: 'RS', flag: '🇷🇸', dial: '+381', len: 9 },
  { iso: 'TR', flag: '🇹🇷', dial: '+90', len: 10 },
  { iso: 'DE', flag: '🇩🇪', dial: '+49', len: 11 },
  { iso: 'AT', flag: '🇦🇹', dial: '+43', len: 11 },
  { iso: 'IT', flag: '🇮🇹', dial: '+39', len: 10 },
  { iso: 'ES', flag: '🇪🇸', dial: '+34', len: 9 },
  { iso: 'FR', flag: '🇫🇷', dial: '+33', len: 9 },
  { iso: 'NL', flag: '🇳🇱', dial: '+31', len: 9 },
  { iso: 'GB', flag: '🇬🇧', dial: '+44', len: 10 },
  { iso: 'US', flag: '🇺🇸', dial: '+1', len: 10 },
]

function split(value: string): { country: Country; digits: string } {
  const v = value.replace(/\s+/g, '')
  const country = [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length).find((c) => v.startsWith(c.dial)) ?? COUNTRIES[0]
  return { country, digits: v.startsWith(country.dial) ? v.slice(country.dial.length) : v.replace(/\D/g, '') }
}

// Leading 0 is the trunk prefix: allowed, but not part of the number.
function national(digits: string) {
  return digits.startsWith('0') ? digits.slice(1) : digits
}

export function isValidPhone(value: string): boolean {
  const { country, digits } = split(value)
  const n = national(digits)
  // Bulgarian numbers are exactly 9 digits; elsewhere allow a few less.
  return country.iso === 'BG' ? n.length === 9 : n.length >= Math.min(7, country.len) && n.length <= country.len
}

export function PhoneInput({
  value,
  onChange,
  className,
  invalidMessage,
  required = true,
}: {
  value: string
  onChange: (value: string) => void
  className: string
  invalidMessage: string
  required?: boolean
}) {
  const initial = split(value)
  const [country, setCountry] = useState(initial.country)
  const [digits, setDigits] = useState(initial.digits)

  const emit = (c: Country, d: string) => onChange(d ? `${c.dial} ${national(d)}` : '')

  return (
    <div className="grid grid-cols-[auto_1fr] gap-2">
      <select
        aria-label="Country code"
        value={country.iso}
        onChange={(e) => {
          const c = COUNTRIES.find((x) => x.iso === e.target.value) ?? COUNTRIES[0]
          const d = digits.slice(0, digits.startsWith('0') ? c.len + 1 : c.len)
          setCountry(c)
          setDigits(d)
          emit(c, d)
        }}
        className={`${className} w-auto pr-1`}
      >
        {COUNTRIES.map((c) => (
          <option key={c.iso} value={c.iso}>
            {c.flag} {c.dial}
          </option>
        ))}
      </select>
      <input
        required={required}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder={country.iso === 'BG' ? '0888 123 456' : undefined}
        value={digits}
        onChange={(e) => {
          const raw = e.target.value.replace(/\D/g, '')
          const d = raw.slice(0, raw.startsWith('0') ? country.len + 1 : country.len)
          setDigits(d)
          emit(country, d)
          e.target.setCustomValidity(d && !isValidPhone(`${country.dial}${national(d)}`) ? invalidMessage : '')
        }}
        className={className}
      />
    </div>
  )
}
