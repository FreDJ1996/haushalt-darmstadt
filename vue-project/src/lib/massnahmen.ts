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
    x.id.trim().length > 0 &&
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

export function validMeasures(list: unknown): list is Measure[] {
  return Array.isArray(list) && list.every(valid)
}

export function impact(m: Measure) {
  if (m.kind === 'invest') return { result: 0, cash: -m.amount, annual: 0 }
  const annual = m.kind === 'ausgabe' || m.kind === 'minderertrag' ? -m.amount : m.amount
  const result = Math.sign(annual) * Math.round((Math.abs(annual) * (13 - m.month)) / 12)
  return { result, cash: result, annual }
}

/** Exportiert eigene Maßnahmen als formatiertes JSON für den Szenario-Austausch. */
export function exportMeasuresJson(measures: readonly Measure[]): string {
  const clean = measures.filter(valid).map((m) => ({
    id: m.id,
    name: m.name.trim(),
    kind: m.kind,
    amount: m.amount,
    month: m.month,
    active: m.active,
  }))
  return JSON.stringify(clean, null, 2)
}

export type ImportMeasuresResult =
  | { ok: true; measures: Measure[] }
  | { ok: false; error: string }

/**
 * Parst und validiert ein JSON-Szenario (`Measure[]` oder `{ measures: Measure[] }`).
 * Doppelte IDs werden durch neue UUIDs ersetzt, damit keine Kollisionen entstehen.
 */
export function importMeasuresJson(raw: string): ImportMeasuresResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { ok: false, error: 'Die Datei enthält kein gültiges JSON.' }
  }

  const candidate =
    parsed && typeof parsed === 'object' && !Array.isArray(parsed) && 'measures' in parsed
      ? (parsed as { measures: unknown }).measures
      : parsed

  if (!Array.isArray(candidate)) {
    return {
      ok: false,
      error: 'Erwartet wird eine JSON-Liste von Maßnahmen (oder ein Objekt mit Feld „measures“).',
    }
  }

  if (!validMeasures(candidate)) {
    return {
      ok: false,
      error:
        'Mindestens eine Maßnahme ist ungültig (erforderlich: id, name, gültige Art, Betrag 1–10 Mrd., Monat 1–12, active).',
    }
  }

  const seenIds = new Set<string>()
  const normalized: Measure[] = candidate.map((m) => {
    let id = m.id.trim()
    if (seenIds.has(id)) {
      id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${id}-${seenIds.size}`
    }
    seenIds.add(id)
    return {
      id,
      name: m.name.trim(),
      kind: m.kind,
      amount: m.amount,
      month: m.month,
      active: m.active,
    }
  })

  return { ok: true, measures: normalized }
}
