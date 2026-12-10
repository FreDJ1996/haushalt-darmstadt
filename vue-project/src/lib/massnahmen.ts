export const kinds = {
  ausgabe: 'Laufende Mehrausgabe',
  minderertrag: 'Laufender Minderertrag',
  sparen: 'Laufende Einsparung',
  ertrag: 'Zusätzlicher Ertrag',
  invest: 'Einmalige Investitionsauszahlung',
} as const
export type Kind = keyof typeof kinds
export interface Measure {
  id: string
  name: string
  kind: Kind
  amount: number
  month: number
  active: boolean
}
export function valid(m: unknown): m is Measure {
  if (!m || typeof m !== 'object') return false
  const x = m as Measure
  return (
    typeof x.id === 'string' &&
    typeof x.name === 'string' &&
    x.name.trim().length > 0 &&
    Object.hasOwn(kinds, x.kind) &&
    Number.isSafeInteger(x.amount) &&
    x.amount > 0 &&
    x.amount <= 1e10 &&
    Number.isInteger(x.month) &&
    x.month >= 1 &&
    x.month <= 12 &&
    typeof x.active === 'boolean'
  )
}
export function impact(m: Measure) {
  if (m.kind === 'invest') return { result: 0, cash: -m.amount, annual: 0 }
  const annual = m.kind === 'ausgabe' || m.kind === 'minderertrag' ? -m.amount : m.amount
  const result = Math.sign(annual) * Math.round((Math.abs(annual) * (13 - m.month)) / 12)
  return { result, cash: result, annual }
}
