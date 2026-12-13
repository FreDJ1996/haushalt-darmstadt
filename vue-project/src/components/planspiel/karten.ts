/**
 * Darmstädter Planspiel-Daten und öffentliche Beispiel-Stellschrauben.
 *
 * Alle Werte stammen ausschließlich aus den öffentlichen Datensätzen
 * `da-bereiche.json` (IKVS-Produktbereiche 2026/2027) und `darmstadt.ts`
 * (MV 2026/0036, Anlage 2).
 */
import bereicheRaw from '@/data/da-bereiche.json'
import { topics } from '@/data/darmstadt'
import { euroKurz, zahl } from '@/charts/format'

export interface ProduktbereichWert {
  code: string
  name: string
  ertraege2026: number
  aufwendungen2026: number
  ertraege2027: number
  aufwendungen2027: number
  ergebnis2026: number
  ergebnis2027: number
}

function zahlPaar(paar: (number | null)[] | undefined): [number, number] {
  return [paar?.[0] ?? 0, paar?.[1] ?? 0]
}

export const PRODUKTBEREICHE: ProduktbereichWert[] = bereicheRaw.map((pb) => {
  const [ertraege2026, ertraege2027] = zahlPaar(
    pb.values['Gesamtbetrag der ordentlichen Erträge'],
  )
  const [aufwendungen2026, aufwendungen2027] = zahlPaar(
    pb.values['Gesamtbetrag der ordentlichen Aufwendungen'],
  )
  const [ergebnis2026, ergebnis2027] = zahlPaar(pb.values['Ordentliches Ergebnis'])
  return {
    code: pb.code,
    name: pb.name,
    ertraege2026,
    aufwendungen2026,
    ertraege2027,
    aufwendungen2027,
    ergebnis2026,
    ergebnis2027,
  }
})

export interface HaushaltsBlock {
  id: string
  kurzname: string
  label: string
  /** Ansatz 2026 in €. */
  a: number
  /** Mittelfristige Finanzplanung 2027 in €. */
  b: number
  page: number
  richtung: 'einnahme' | 'ausgabe'
}

function topicOderNull(label: string) {
  return topics.find((t) => t.label === label) ?? { label, a: 0, b: 0, page: 7 }
}

const steuern = topicOderNull('Steuern und steuerähnliche Erträge')
const personal = topicOderNull('Personalaufwendungen')
const sachleistungen = topicOderNull('Sach- und Dienstleistungen')
const transfer = topicOderNull('Transferaufwendungen')
const zinsen = topicOderNull('Zinsen und sonstige Finanzaufwendungen')

export const HAUSHALTSBLOECKE: HaushaltsBlock[] = [
  { id: 'steuern', kurzname: 'Steuern', ...steuern, richtung: 'einnahme' },
  { id: 'personal', kurzname: 'Personal', ...personal, richtung: 'ausgabe' },
  {
    id: 'sachleistungen',
    kurzname: 'Sach- und Dienstleistungen',
    ...sachleistungen,
    richtung: 'ausgabe',
  },
  { id: 'transfer', kurzname: 'Transferaufwendungen', ...transfer, richtung: 'ausgabe' },
  { id: 'zinsen', kurzname: 'Zinsen', ...zinsen, richtung: 'ausgabe' },
]

/** Bezugsjahr der Rechenbeispiele: Ansatz 2026 oder (frühere) Finanzplanung 2027. */
export type KartenJahr = 2026 | 2027

export interface BeispielKarte {
  id: string
  titel: string
  beschreibung: string
  kategorie: 'Einnahmen (Beispiel)' | 'Sparen (Beispiel)' | 'Mehrbedarf (Beispiel)'
  /** Jahreswirkung auf das Ergebnis in € je Bezugsjahr (positiv = Defizit sinkt). */
  wirkung: Record<KartenJahr, number>
  richtung: 'einnahme' | 'ausgabe'
  rechnung: Record<KartenJahr, string>
  hinweis: string
  quelle: string
}

function bereich(code: string): ProduktbereichWert {
  return (
    PRODUKTBEREICHE.find((pb) => pb.code === code) ?? {
      code,
      name: `Produktbereich ${code}`,
      ertraege2026: 0,
      aufwendungen2026: 0,
      ertraege2027: 0,
      aufwendungen2027: 0,
      ergebnis2026: 0,
      ergebnis2027: 0,
    }
  )
}

/**
 * Rechnet ein Prozent-Beispiel für beide Bezugsjahre, damit die Karten zur
 * gewählten Ausgangsbasis passen (Ansatz 2026 bzw. Finanzplanung 2027).
 */
function prozentWirkung(faktor: number, basis2026: number, basis2027: number, bezeichnung: string) {
  const vorzeichen = faktor >= 0 ? '+' : '−'
  const text = (basis: number, jahr: KartenJahr) =>
    `= ${vorzeichen}${zahl(Math.abs(faktor) * 100)} % auf ${euroKurz(basis)} (${bezeichnung} ${jahr})`
  return {
    wirkung: { 2026: Math.round(faktor * basis2026), 2027: Math.round(faktor * basis2027) },
    rechnung: { 2026: text(basis2026, 2026), 2027: text(basis2027, 2027) },
  }
}

const pb01 = bereich('01')
const pb03 = bereich('03')
const pb04 = bereich('04')
const pb05 = bereich('05')
const pb06 = bereich('06')
const pb08 = bereich('08')
const pb12 = bereich('12')

/**
 * 10 exemplarische Darmstädter Beispiel-Stellschrauben auf Basis der
 * öffentlichen Werte 2026/2027 (MV 2026/0036 & IKVS-Produktbereiche).
 */
export const BEISPIEL_KARTEN: BeispielKarte[] = [
  {
    id: 'steuern-plus-1',
    titel: 'Steuerhebesatz-Äquivalent (+1 %)',
    beschreibung: `Beispiel-Stellschraube: +1 % auf die gesamte Position „Steuern und steuerähnliche Erträge“ (${euroKurz(steuern.a)} im Ansatz 2026, ${euroKurz(steuern.b)} in der FiPla 2027).`,
    kategorie: 'Einnahmen (Beispiel)',
    richtung: 'einnahme',
    ...prozentWirkung(0.01, steuern.a, steuern.b, 'Steuern'),
    hinweis:
      'Rechenbeispiel auf Gesamtsteuerbasis (Gewerbe-, Grundsteuer, Gemeindeanteile). Echte Hebesatz-Änderungen wirken nur auf Gewerbe- bzw. Grundsteuer.',
    quelle: 'MV 2026/0036, Anlage 2, PDF-S. 7',
  },
  {
    id: 'steuern-plus-25',
    titel: 'Kräftigeres Steuer-Plus (+2,5 %)',
    beschreibung:
      'Beispiel-Stellschraube: +2,5 % Mehrertrag bei Steuern und steuerähnlichen Erträgen durch Hebesatzanpassung oder konjunkturellen Zuwachs.',
    kategorie: 'Einnahmen (Beispiel)',
    richtung: 'einnahme',
    ...prozentWirkung(0.025, steuern.a, steuern.b, 'Steuern'),
    hinweis:
      'Höhere Hebesätze können die Wettbewerbsfähigkeit bei Gewerbeansiedlungen berühren bzw. über Nebenkosten auch Mietende belasten.',
    quelle: 'MV 2026/0036, Anlage 2, PDF-S. 7',
  },
  {
    id: 'personal-sperre-1',
    titel: 'Personalbesetzungssperre (1 % Personal)',
    beschreibung:
      'Beispiel-Stellschraube: Verzögerte Wiederbesetzung frei werdender Stellen senkt die Personalaufwendungen pauschal um 1 %.',
    kategorie: 'Sparen (Beispiel)',
    richtung: 'ausgabe',
    ...prozentWirkung(0.01, personal.a, personal.b, 'Personal'),
    hinweis:
      'Entlastet kurzfristig das Ergebnis, kann aber Bearbeitungszeiten verlängern und bestehende Teams zusätzlich belasten.',
    quelle: 'MV 2026/0036, Anlage 2, PDF-S. 7',
  },
  {
    id: 'sachkosten-bremse-1',
    titel: 'Pauschale Sachkostenbremse (−1 %)',
    beschreibung:
      'Beispiel-Stellschraube: 1 % weniger Aufwendungen für Sach- und Dienstleistungen (z. B. Bewirtschaftung, externe Dienstleister, Beschaffung).',
    kategorie: 'Sparen (Beispiel)',
    richtung: 'ausgabe',
    ...prozentWirkung(0.01, sachleistungen.a, sachleistungen.b, 'Sach- u. Dienstleistungen'),
    hinweis:
      'Wird Unterhaltung bei Gebäuden oder Straßen verschoben, entsteht langfristig oft ein teurerer Sanierungsstau.',
    quelle: 'MV 2026/0036, Anlage 2, PDF-S. 7',
  },
  {
    id: 'innere-verwaltung-2',
    titel: 'Innere Verwaltung straffen (−2 % PB 01)',
    beschreibung: `Beispiel-Stellschraube: 2 % Einsparung bei den Aufwendungen in Produktbereich 01 (${pb01.name}).`,
    kategorie: 'Sparen (Beispiel)',
    richtung: 'ausgabe',
    ...prozentWirkung(0.02, pb01.aufwendungen2026, pb01.aufwendungen2027, 'Aufwendungen PB 01'),
    hinweis:
      'Umfasst Querschnittsaufgaben wie Steuerung, Personal, IT und zentrales Gebäudemanagement.',
    quelle: 'IKVS Darmstadt, Produktbereich 01 (FiPla 2027)',
  },
  {
    id: 'kultur-sport-bremse-3',
    titel: 'Kultur & Sport deckeln (−3 % PB 04 & 08)',
    beschreibung: `Beispiel-Stellschraube: 3 % geringere Aufwendungen in den Bereichen ${pb04.name} (PB 04) und ${pb08.name} (PB 08).`,
    kategorie: 'Sparen (Beispiel)',
    richtung: 'ausgabe',
    ...prozentWirkung(
      0.03,
      pb04.aufwendungen2026 + pb08.aufwendungen2026,
      pb04.aufwendungen2027 + pb08.aufwendungen2027,
      'Aufwendungen PB 04 + 08',
    ),
    hinweis:
      'Hier liegt ein Schwerpunkt freiwilliger Leistungen; Kürzungen treffen Vereine, Kulturbetriebe und Sportstätten unmittelbar.',
    quelle: 'IKVS Darmstadt, Produktbereiche 04 & 08 (FiPla 2027)',
  },
  {
    id: 'oepnv-mehrbedarf-3',
    titel: 'ÖPNV- & Verkehrs-Mehrbedarf (+3 % PB 12)',
    beschreibung: `Beispiel-Stellschraube: 3 % höhere Aufwendungen im Bereich ${pb12.name} (PB 12), etwa durch ÖPNV-Betriebskosten und Straßenunterhalt.`,
    kategorie: 'Mehrbedarf (Beispiel)',
    richtung: 'ausgabe',
    ...prozentWirkung(-0.03, pb12.aufwendungen2026, pb12.aufwendungen2027, 'Aufwendungen PB 12'),
    hinweis:
      'Steigende Energie-, Personal- und Baukosten im Nahverkehr sowie Straßenerhalt erhöhen den städtischen Zuschussbedarf.',
    quelle: 'IKVS Darmstadt, Produktbereich 12 (FiPla 2027)',
  },
  {
    id: 'schul-mehrbedarf-3',
    titel: 'Schulträger-Mehrbedarf (+3 % PB 03)',
    beschreibung: `Beispiel-Stellschraube: 3 % höhere Aufwendungen bei ${pb03.name} (PB 03), z. B. für Ganztagsbetreuung, Schulgebäude und Ausstattung.`,
    kategorie: 'Mehrbedarf (Beispiel)',
    richtung: 'ausgabe',
    ...prozentWirkung(-0.03, pb03.aufwendungen2026, pb03.aufwendungen2027, 'Aufwendungen PB 03'),
    hinweis:
      'Schulträgeraufgaben gehören überwiegend zu den gesetzlichen Pflichtaufgaben einer kreisfreien Stadt.',
    quelle: 'IKVS Darmstadt, Produktbereich 03 (FiPla 2027)',
  },
  {
    id: 'soziales-jugend-2',
    titel: 'Kostenanstieg Soziales & Jugend (+2 % PB 05 & 06)',
    beschreibung: `Beispiel-Stellschraube: 2 % Aufwuchs bei ${pb05.name} (PB 05) und ${pb06.name} (PB 06).`,
    kategorie: 'Mehrbedarf (Beispiel)',
    richtung: 'ausgabe',
    ...prozentWirkung(
      -0.02,
      pb05.aufwendungen2026 + pb06.aufwendungen2026,
      pb05.aufwendungen2027 + pb06.aufwendungen2027,
      'Aufwendungen PB 05 + 06',
    ),
    hinweis:
      'Beide Produktbereiche binden über 40 % der gesamten Aufwendungen und sind stark durch gesetzliche Leistungsansprüche geprägt.',
    quelle: 'IKVS Darmstadt, Produktbereiche 05 & 06 (FiPla 2027)',
  },
  {
    id: 'zinsen-plus-5',
    titel: 'Zinsanstieg (+5 % Zinsaufwand)',
    beschreibung: `Beispiel-Stellschraube: 5 % höhere Zinsen und sonstige Finanzaufwendungen (${euroKurz(zinsen.a)} im Ansatz 2026, ${euroKurz(zinsen.b)} in der FiPla 2027).`,
    kategorie: 'Mehrbedarf (Beispiel)',
    richtung: 'ausgabe',
    ...prozentWirkung(-0.05, zinsen.a, zinsen.b, 'Zinsen'),
    hinweis:
      'Steigende Zinsen oder höhere Liquiditäts- und Investitionskredite verschlechtern das Finanzergebnis dauerhaft.',
    quelle: 'MV 2026/0036, Anlage 2, PDF-S. 7',
  },
]
