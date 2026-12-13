<script setup lang="ts">
/**
 * Darmstädter Planspiel & Haushaltswerkstatt:
 * Kombiniert öffentliche Planspiel-Mechanik (Basiswahl 2026/2027, Produktbereichs-
 * Regler, Beispiel-Stellschrauben) und die eigene Maßnahmen-Werkstatt (inkl.
 * Investitions-Zahlungswirkung & JSON-Export/-Import).
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref, useTemplateRef, watch } from 'vue'
import type { EChartsOption } from 'echarts'
import PageIntro from '@/components/ui/PageIntro.vue'
import GlossarBegriff from '@/components/ui/GlossarBegriff.vue'
import ChartCard from '@/components/ui/ChartCard.vue'
import BaseChart from '@/components/ui/BaseChart.vue'
import DatenTabelle from '@/components/ui/DatenTabelle.vue'
import { euro, euroKurz } from '@/charts/format'
import { KATEGORIE_FARBEN, POL_FARBEN } from '@/charts/echartsTheme'
import { cash, expenses, income, result, source } from '@/data/darmstadt'
import {
  BEISPIEL_KARTEN,
  HAUSHALTSBLOECKE,
  PRODUKTBEREICHE,
  type BeispielKarte,
  type KartenJahr,
} from '@/components/planspiel/karten'
import {
  exportMeasuresJson,
  impact,
  importMeasuresJson,
  kinds,
  valid,
  type Kind,
  type Measure,
} from '@/lib/massnahmen'

type BasisId = '2026' | '2027-fipla'

const basis = ref<BasisId>('2027-fipla')
const kartenJahr = computed<KartenJahr>(() => (basis.value === '2026' ? 2026 : 2027))

function onBasisSelect(event: Event): void {
  const wert = (event.target as { value?: string }).value
  if (wert === '2026' || wert === '2027-fipla') {
    basis.value = wert
  }
}

const basisMeta = computed(() => {
  if (basis.value === '2026') {
    return {
      titel: 'Ansatz 2026',
      ertraege: income.a,
      aufwendungen: expenses.a,
      ergebnis: result.a,
      zahlung: cash.a,
    }
  }
  return {
    titel: 'Bisherige Finanzplanung 2027',
    ertraege: income.b,
    aufwendungen: expenses.b,
    ergebnis: result.b,
    zahlung: cash.b,
  }
})

// ------------------------------------------------------------------ Prozentregler

const REGLER_GRENZE = 15
const ertragProzent = ref(0)
const bereichProzent = reactive<number[]>(PRODUKTBEREICHE.map(() => 0))

function bereichBasisAufwand(index: number): number {
  const pb = PRODUKTBEREICHE[index]
  if (!pb) return 0
  return basis.value === '2026' ? pb.aufwendungen2026 : pb.aufwendungen2027
}

function bereichAufwandDelta(index: number): number {
  return Math.round((bereichBasisAufwand(index) * (bereichProzent[index] ?? 0)) / 100)
}

/** Ergebniswirkung eines Produktbereichs: Weniger Aufwand = positive Ergebniswirkung. */
function bereichErgebnisDelta(index: number): number {
  return -bereichAufwandDelta(index)
}

const ertragErgebnisDelta = computed(() =>
  Math.round((basisMeta.value.ertraege * ertragProzent.value) / 100),
)

const reglerDelta = computed(
  () =>
    ertragErgebnisDelta.value +
    PRODUKTBEREICHE.reduce((sum, _, i) => sum + bereichErgebnisDelta(i), 0),
)

function onErtragSlider(event: Event): void {
  ertragProzent.value = Number((event.target as { value?: number }).value ?? 0)
}

function onBereichSlider(index: number, event: Event): void {
  bereichProzent[index] = Number((event.target as { value?: number }).value ?? 0)
}

// ------------------------------------------------------------------ Beispiel-Karten

const kartenAktiv = reactive<Record<string, boolean>>({})

const KARTEN_GRUPPEN: {
  id: BeispielKarte['kategorie']
  titel: string
  untertitel: string
}[] = [
  {
    id: 'Einnahmen (Beispiel)',
    titel: 'Mehr einnehmen (Beispiel-Stellschrauben)',
    untertitel: 'Rechenbeispiele auf Basis der Steuer- und Ertragsgrößen 2027.',
  },
  {
    id: 'Sparen (Beispiel)',
    titel: 'Sparen (Beispiel-Stellschrauben)',
    untertitel: 'Pauschale Einspar-Rechenbeispiele bei Personal, Sachkosten und Bereichen.',
  },
  {
    id: 'Mehrbedarf (Beispiel)',
    titel: 'Mehrbedarf & Risiken (Beispiel-Stellschrauben)',
    untertitel: 'Typische Ausgabensteigerungen in wachsenden Pflicht- und Zinsbereichen.',
  },
]

const beispielKartenNachGruppe = KARTEN_GRUPPEN.map((g) => ({
  ...g,
  karten: BEISPIEL_KARTEN.filter((k) => k.kategorie === g.id),
}))

const beispielDelta = computed(() =>
  BEISPIEL_KARTEN.filter((k) => kartenAktiv[k.id]).reduce(
    (sum, k) => sum + k.wirkung[kartenJahr.value],
    0,
  ),
)

// ------------------------------------------------------------------ Eigene Maßnahmen-Werkstatt

const STORAGE_KEY = 'darmstadt-money:planung-2027:v1'
const werkstattMeldung = ref('')
const werkstattFehler = ref('')

function ladeMassnahmen(): Measure[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.every(valid)) return parsed
  } catch {
    /* Das Szenario bleibt auch ohne Browserspeicher nutzbar. */
  }
  werkstattFehler.value = 'Gespeicherte Maßnahmen im Browser konnten nicht gelesen werden.'
  return []
}

const measures = ref<Measure[]>(ladeMassnahmen())

watch(
  measures,
  (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    } catch {
      werkstattFehler.value = 'Speichern im Browserspeicher ist in diesem Browser nicht möglich.'
    }
  },
  { deep: true, flush: 'sync' },
)

const customTotals = computed(() =>
  measures.value
    .filter((m) => m.active)
    .reduce(
      (sum, m) => {
        const x = impact(m)
        return {
          result: sum.result + x.result,
          cash: sum.cash + x.cash,
          annual: sum.annual + x.annual,
        }
      },
      { result: 0, cash: 0, annual: 0 },
    ),
)

const months = Array.from({ length: 12 }, (_, i) =>
  new Date(2027, i, 1).toLocaleString('de-DE', { month: 'long' }),
)

const name = ref('')
const kind = ref<Kind>('sparen')
const amount = ref<number | ''>('')
const month = ref(1)
const editId = ref<string | null>(null)
const formInput = useTemplateRef<HTMLElement>('formInput')
const importInput = useTemplateRef<HTMLInputElement>('importInput')

function clearForm(): void {
  name.value = ''
  kind.value = 'sparen'
  amount.value = ''
  month.value = 1
  editId.value = null
}

function onNameInput(event: Event): void {
  name.value = (event.target as { value?: string | null }).value ?? ''
}

function onKindSelect(event: Event): void {
  const wert = (event.target as { value?: string }).value
  if (wert && Object.hasOwn(kinds, wert)) {
    kind.value = wert as Kind
  }
}

function onAmountInput(event: Event): void {
  const raw = ((event.target as { value?: string | null }).value ?? '').trim()
  amount.value = raw === '' ? '' : Number(raw)
}

function onMonthSelect(event: Event): void {
  const m = Number((event.target as { value?: string }).value ?? 1)
  month.value = Number.isInteger(m) && m >= 1 && m <= 12 ? m : 1
}

function onMeasureToggle(id: string, event: Event): void {
  const checked = Boolean((event.target as { checked?: boolean }).checked)
  measures.value = measures.value.map((m) => (m.id === id ? { ...m, active: checked } : m))
}

function saveMeasure(): void {
  werkstattFehler.value = ''
  const neu = {
    id:
      editId.value ??
      (typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `m-${Date.now()}`),
    name: name.value.trim(),
    kind: kind.value,
    amount: amount.value,
    month: month.value,
    active: measures.value.find((v) => v.id === editId.value)?.active ?? true,
  }
  if (!valid(neu)) {
    werkstattFehler.value =
      'Bitte Bezeichnung und einen ganzen positiven Euro-Betrag (1 bis 10 Mrd. €) eingeben.'
    return
  }
  measures.value = editId.value
    ? measures.value.map((v) => (v.id === editId.value ? neu : v))
    : [...measures.value, neu]
  werkstattMeldung.value = editId.value ? 'Maßnahme aktualisiert.' : 'Maßnahme hinzugefügt.'
  clearForm()
}

function editMeasure(m: Measure): void {
  werkstattFehler.value = ''
  editId.value = m.id
  name.value = m.name
  kind.value = m.kind
  amount.value = m.amount
  month.value = m.month
  formInput.value?.focus()
}

function removeMeasure(id: string): void {
  measures.value = measures.value.filter((m) => m.id !== id)
  if (editId.value === id) clearForm()
  werkstattMeldung.value = 'Maßnahme entfernt.'
}

function exportSzenario(): void {
  werkstattFehler.value = ''
  const json = exportMeasuresJson(measures.value)
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const datum = new Date().toISOString().slice(0, 10)
  link.href = url
  link.download = `darmstadt-szenario-2027-${datum}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
  werkstattMeldung.value = `${measures.value.length} eigene Maßnahme(n) als JSON exportiert.`
}

function triggerImport(): void {
  werkstattFehler.value = ''
  importInput.value?.click()
}

async function onImportFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  try {
    const text = await file.text()
    const res = importMeasuresJson(text)
    if (!res.ok) {
      werkstattFehler.value = res.error
      return
    }
    measures.value = res.measures
    clearForm()
    werkstattMeldung.value = `${res.measures.length} Maßnahme(n) aus „${file.name}“ importiert.`
  } catch {
    werkstattFehler.value = 'Die gewählte Datei konnte nicht gelesen werden.'
  }
}

// ------------------------------------------------------------------ Gesamtrechnung & Sticky-Box

const gesamtErgebnisDelta = computed(
  () => reglerDelta.value + beispielDelta.value + customTotals.value.result,
)

/**
 * Zahlungswirkung: Laufende Ergebnisveränderungen aus Reglern, Karten und
 * Maßnahmen werden vereinfacht 1:1 zahlungswirksam angesetzt; Investitionen aus
 * der Werkstatt wirken zusätzlich nur auf den Zahlungsmittelsaldo.
 */
const gesamtZahlungDelta = computed(
  () => reglerDelta.value + beispielDelta.value + customTotals.value.cash,
)

const ergebnis = computed(() => basisMeta.value.ergebnis + gesamtErgebnisDelta.value)
const zahlungssaldo = computed(() => basisMeta.value.zahlung + gesamtZahlungDelta.value)
const geschafft = computed(() => ergebnis.value >= 0)

const fortschritt = computed(() => {
  const start = basisMeta.value.ergebnis
  if (start >= 0) return ergebnis.value >= 0 ? 1 : 0
  return Math.min(1, Math.max(0, gesamtErgebnisDelta.value / -start))
})

const bilanzText = computed(() =>
  geschafft.value
    ? `Geschafft: Das Ergebnis erreicht ${mitVorzeichen(ergebnis.value)}.`
    : `Noch ${euroKurz(-ergebnis.value)} bis zur Null im Ergebnis.`,
)

const bilanzAnsage = ref('')
let ansageTimer: ReturnType<typeof setTimeout> | undefined
watch(bilanzText, (text) => {
  clearTimeout(ansageTimer)
  ansageTimer = setTimeout(() => (bilanzAnsage.value = text), 400)
})
onBeforeUnmount(() => clearTimeout(ansageTimer))

const diagramme = useTemplateRef<HTMLElement>('diagramme')
const bilanz = useTemplateRef<HTMLElement>('bilanz')
const kompakt = ref(false)
let beobachter: IntersectionObserver | undefined
let hoehenBeobachter: ResizeObserver | undefined

onMounted(() => {
  if (!bilanz.value) return
  const box = bilanz.value
  hoehenBeobachter = new ResizeObserver(() => {
    document.documentElement.style.setProperty('--mm-kopf-extra', `${box.offsetHeight}px`)
  })
  hoehenBeobachter.observe(box)

  if (!diagramme.value) return
  const kante = parseFloat(getComputedStyle(bilanz.value).top) || 0
  beobachter = new IntersectionObserver(
    ([eintrag]) => {
      if (eintrag) kompakt.value = !eintrag.isIntersecting && eintrag.boundingClientRect.top < 0
    },
    { rootMargin: `-${kante}px 0px 0px 0px` },
  )
  beobachter.observe(diagramme.value)
})

onBeforeUnmount(() => {
  beobachter?.disconnect()
  hoehenBeobachter?.disconnect()
  document.documentElement.style.removeProperty('--mm-kopf-extra')
})

function zuruecksetzen(): void {
  ertragProzent.value = 0
  bereichProzent.fill(0)
  for (const id of Object.keys(kartenAktiv)) kartenAktiv[id] = false
  measures.value = measures.value.map((m) => ({ ...m, active: false }))
  werkstattFehler.value = ''
  werkstattMeldung.value =
    'Alle Regler, Karten und Aktiv-Schalter wurden auf null zurückgesetzt.'
}

// ------------------------------------------------------------------ Formatierung & Diagramme

function mitVorzeichen(wert: number): string {
  return `${wert > 0 ? '+' : ''}${euroKurz(wert)}`
}

function mitVorzeichenVoll(wert: number): string {
  return `${wert > 0 ? '+' : ''}${euro(wert)}`
}

function prozentText(wert: number): string {
  if (wert === 0) return '±0 %'
  const z = wert.toLocaleString('de-DE', { maximumFractionDigits: 1 })
  return `${wert > 0 ? '+' : ''}${z} %`
}

const bereicheAktuellesJahr = computed(() =>
  PRODUKTBEREICHE.map((pb) => ({
    code: pb.code,
    name: pb.name,
    betrag: basis.value === '2026' ? pb.aufwendungen2026 : pb.aufwendungen2027,
  })),
)

const bereicheSortiert = computed(() =>
  [...bereicheAktuellesJahr.value].sort((a, b) => b.betrag - a.betrag),
)

const bloeckeChartOption = computed<EChartsOption>(() => {
  const sortiert = [...HAUSHALTSBLOECKE].reverse()
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (wert) => euro(Number(wert)),
    },
    legend: { bottom: 0 },
    grid: { left: 155, right: 24, top: 12, bottom: 44 },
    xAxis: {
      type: 'value',
      axisLabel: { formatter: (wert: number) => euroKurz(wert), hideOverlap: true },
    },
    yAxis: {
      type: 'category',
      data: sortiert.map((b) => b.kurzname),
      axisLabel: { width: 145, overflow: 'break', lineHeight: 14 },
    },
    series: [
      {
        name: 'Ansatz 2026',
        type: 'bar',
        data: sortiert.map((b) => b.a),
        itemStyle: { color: KATEGORIE_FARBEN[0], borderRadius: [0, 4, 4, 0] },
      },
      {
        name: 'FiPla 2027',
        type: 'bar',
        data: sortiert.map((b) => b.b),
        itemStyle: { color: KATEGORIE_FARBEN[1], borderRadius: [0, 4, 4, 0] },
      },
    ],
  }
})

const bereicheChartOption = computed<EChartsOption>(() => {
  const aufsteigend = [...bereicheSortiert.value].reverse()
  const jahrLabel = basis.value === '2026' ? 'Ansatz 2026' : 'FiPla 2027'
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (wert) => euro(Number(wert)),
    },
    grid: { left: 170, right: 24, top: 8, bottom: 32 },
    xAxis: {
      type: 'value',
      axisLabel: { formatter: (wert: number) => euroKurz(wert), hideOverlap: true },
    },
    yAxis: {
      type: 'category',
      data: aufsteigend.map((b) => `${b.code} ${b.name}`),
      axisLabel: { width: 160, overflow: 'break', lineHeight: 13 },
    },
    series: [
      {
        name: jahrLabel,
        type: 'bar',
        barMaxWidth: 22,
        data: aufsteigend.map((b) => b.betrag),
        itemStyle: { color: POL_FARBEN.negativ, borderRadius: [0, 4, 4, 0] },
      },
    ],
  }
})
</script>

<template>
  <div class="mm-seite">
    <PageIntro
      titel="Planspiel & Haushaltswerkstatt Darmstadt"
      beschreibung="Wie lässt sich das Defizit im Darmstädter Haushalt schließen? Wähle die Ausgangsbasis, teste Prozentregler und Beispiel-Stellschrauben und rechne eigene Maßnahmen bis hin zur Investitionswirkung durch."
    />

    <wa-callout variant="brand" appearance="filled">
      <wa-icon slot="icon" name="info" aria-hidden="true"></wa-icon>
      <strong>Ein Modell zum Durchrechnen, keine Rechtsprognose.</strong>
      Alle öffentlichen Beträge stammen aus der Änderungsvorlage 2026 (MV 2026/0036) und den 16
      IKVS-Produktbereichen. Viele Ausgaben sind
      <GlossarBegriff id="pflichtaufgabe">gesetzlich vorgeschrieben</GlossarBegriff>. Regler,
      Beispiel-Karten und eigene Maßnahmen wirken additiv auf das
      <GlossarBegriff id="ordentliches-ergebnis">ordentliche Ergebnis</GlossarBegriff> bzw. den
      <GlossarBegriff id="finanzplan">Zahlungsmittelsaldo</GlossarBegriff>.
      <RouterLink to="/jahresergebnis">Wie das Ergebnis entsteht</RouterLink>
    </wa-callout>

    <!-- Ausgangsbasis & Vergleichsleiste -->
    <section class="pl-basis-panel" aria-label="Ausgangsbasis und Planvergleich">
      <div class="pl-basis-panel__kopf">
        <wa-select
          class="pl-basis-select"
          label="Ausgangsbasis für dein Szenario"
          :value="basis"
          @change="onBasisSelect"
        >
          <wa-option value="2026">Ansatz 2026 ({{ euroKurz(result.a) }})</wa-option>
          <wa-option value="2027-fipla">
            Bisherige Finanzplanung 2027 ({{ euroKurz(result.b) }})
          </wa-option>
        </wa-select>

        <div class="pl-basis-panel__aktionen">
          <wa-button appearance="outlined" size="small" @click="zuruecksetzen">
            Alles zurücksetzen
          </wa-button>
        </div>
      </div>

      <div class="pl-vergleichsleiste" aria-label="Vergleich der Haushaltsstände">
        <div
          class="pl-vergleichs-schritt"
          :class="{ 'pl-vergleichs-schritt--aktiv': basis === '2026' }"
        >
          <span class="pl-vergleichs-schritt__label">Ansatz 2026</span>
          <strong class="pl-vergleichs-schritt__wert schlecht">{{ euroKurz(result.a) }}</strong>
          <small>{{ euro(result.a) }}</small>
        </div>

        <span class="pl-vergleichs-pfeil" aria-hidden="true">→</span>

        <div
          class="pl-vergleichs-schritt"
          :class="{ 'pl-vergleichs-schritt--aktiv': basis === '2027-fipla' }"
        >
          <span class="pl-vergleichs-schritt__label">Frühere FiPla 2027</span>
          <strong class="pl-vergleichs-schritt__wert schlecht">{{ euroKurz(result.b) }}</strong>
          <small>{{ euro(result.b) }}</small>
        </div>

        <span class="pl-vergleichs-pfeil" aria-hidden="true">→</span>

        <div
          class="pl-vergleichs-schritt pl-vergleichs-schritt--szenario"
          :class="{ 'pl-vergleichs-schritt--geschafft': geschafft }"
        >
          <span class="pl-vergleichs-schritt__label">Dein Szenario</span>
          <strong class="pl-vergleichs-schritt__wert" :class="geschafft ? 'gut' : 'schlecht'">
            {{ mitVorzeichen(ergebnis) }}
          </strong>
          <small>
            Zahlungssaldo: {{ euroKurz(zahlungssaldo) }}
            <template v-if="customTotals.cash !== customTotals.result">
              (inkl. {{ euroKurz(customTotals.cash - customTotals.result) }} Invest.)
            </template>
          </small>
        </div>
      </div>
    </section>

    <!-- Öffentliche Orientierungsdiagramme -->
    <div ref="diagramme" class="mm-raster">
      <ChartCard
        titel="Zentrale Ertrags- und Aufwandsblöcke"
        beschreibung="Die fünf großen Steuerungsblöcke im Vergleich 2026 zu 2027."
        quelle="MV 2026/0036, Anlage 2, PDF-S. 7"
      >
        <BaseChart
          :option="bloeckeChartOption"
          hoehe="420px"
          beschreibung="Balkendiagramm der fünf großen Ertrags- und Aufwandsblöcke 2026 und 2027. Alle Zahlen stehen auch in der Tabelle darunter."
        />
        <wa-details summary="Werte als Tabelle">
          <DatenTabelle beschriftung="Zentrale Ertrags- und Aufwandsblöcke 2026 und 2027">
            <thead>
              <tr>
                <th scope="col">Position</th>
                <th scope="col" class="mm-zahl">Ansatz 2026 (€)</th>
                <th scope="col" class="mm-zahl">FiPla 2027 (€)</th>
                <th scope="col" class="mm-zahl">Veränderung (€)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="b in HAUSHALTSBLOECKE" :key="b.id">
                <th scope="row">{{ b.label }}</th>
                <td class="mm-zahl">{{ euro(b.a) }}</td>
                <td class="mm-zahl">{{ euro(b.b) }}</td>
                <td class="mm-zahl">{{ mitVorzeichenVoll(b.b - b.a) }}</td>
              </tr>
            </tbody>
          </DatenTabelle>
        </wa-details>
      </ChartCard>

      <ChartCard
        titel="Wohin geht das Geld? (16 Produktbereiche)"
        :beschreibung="`Geplante ordentliche Aufwendungen ${basis === '2026' ? '2026' : '2027 (FiPla)'} je Aufgabenbereich.`"
        quelle="IKVS Darmstadt, Teilergebnispläne der Produktbereiche (2026/2027)"
      >
        <BaseChart
          :option="bereicheChartOption"
          hoehe="420px"
          beschreibung="Balkendiagramm der geplanten Aufwendungen nach den 16 Darmstädter Produktbereichen. Alle Werte stehen in der Tabelle darunter."
        />
        <wa-details summary="Werte als Tabelle">
          <DatenTabelle beschriftung="Aufwendungen nach Produktbereich">
            <thead>
              <tr>
                <th scope="col">Produktbereich</th>
                <th scope="col" class="mm-zahl">2026 (€)</th>
                <th scope="col" class="mm-zahl">FiPla 2027 (€)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="pb in PRODUKTBEREICHE" :key="pb.code">
                <th scope="row">{{ pb.code }} {{ pb.name }}</th>
                <td class="mm-zahl">{{ euro(pb.aufwendungen2026) }}</td>
                <td class="mm-zahl">{{ euro(pb.aufwendungen2027) }}</td>
              </tr>
            </tbody>
          </DatenTabelle>
        </wa-details>
      </ChartCard>
    </div>

    <!-- Sticky Ergebnisbalken -->
    <section
      ref="bilanz"
      class="pl-bilanz"
      :class="{ 'pl-bilanz--geschafft': geschafft, 'pl-bilanz--kompakt': kompakt }"
      aria-label="Ergebnis deines Szenarios"
    >
      <div class="pl-bilanz__kopf">
        <div>
          <div class="pl-bilanz__label">Dein Ergebnis ({{ basisMeta.titel }})</div>
          <output class="pl-bilanz__zahl" aria-live="off">{{ mitVorzeichen(ergebnis) }}</output>
        </div>
        <div class="pl-bilanz__info">
          <div>Ausgangsbasis: {{ euroKurz(basisMeta.ergebnis) }}</div>
          <div>Ergebniswirkung gesamt: {{ mitVorzeichen(gesamtErgebnisDelta) }}</div>
          <div>
            Zahlungsmittelsaldo: {{ euroKurz(zahlungssaldo) }} ({{
              mitVorzeichen(gesamtZahlungDelta)
            }})
          </div>
        </div>
      </div>

      <div class="pl-bilanz__balken" role="presentation">
        <div class="pl-bilanz__fuellung" :style="{ width: `${fortschritt * 100}%` }" />
      </div>

      <div class="pl-bilanz__fuss">
        <p class="pl-bilanz__text">{{ bilanzText }}</p>
        <div v-if="!kompakt" class="pl-bilanz__aufschluesselung">
          <wa-tag size="small" variant="neutral" appearance="outlined">
            Regler: {{ mitVorzeichen(reglerDelta) }}
          </wa-tag>
          <wa-tag size="small" variant="neutral" appearance="outlined">
            Beispiel-Karten: {{ mitVorzeichen(beispielDelta) }}
          </wa-tag>
          <wa-tag size="small" variant="brand" appearance="outlined">
            Eigene Maßnahmen: {{ mitVorzeichen(customTotals.result) }}
          </wa-tag>
        </div>
      </div>

      <p class="mm-visually-hidden" aria-live="polite">{{ bilanzAnsage }}</p>
    </section>

    <!-- Prozentregler (alle 16 Produktbereiche + globale Ertrags-Stellschraube) -->
    <section class="pl-entscheidungen" aria-label="Prozentregler">
      <div class="pl-kopf">
        <h2>Prozentregler: Erträge &amp; alle 16 Produktbereiche</h2>
        <p>
          Drehe global an allen ordentlichen Erträgen und an den Aufwendungen der einzelnen
          Produktbereiche (±15 %, in 0,5-%-Schritten). Weniger Ausgaben (− %) verbessern das
          Ergebnis (+ €).
        </p>
      </div>

      <wa-card class="pl-ertrag-card">
        <div class="pl-ertrag-zeile">
          <div class="pl-ertrag-zeile__info">
            <h3>Globale Ertrags-Stellschraube (alle ordentlichen Erträge)</h3>
            <p class="pl-leise">
              Basis ({{ basisMeta.titel }}): {{ euroKurz(basisMeta.ertraege) }} gesamte ordentliche
              Erträge (inkl. Steuern, Zuweisungen, Gebühren, Kostenerstattungen und Finanzerträgen
              — nicht nur Steuern).
            </p>
          </div>
          <div
            class="pl-regler__wert"
            :class="{ gut: ertragErgebnisDelta > 0, schlecht: ertragErgebnisDelta < 0 }"
          >
            <strong>{{ prozentText(ertragProzent) }}</strong>
            <small>{{ mitVorzeichen(ertragErgebnisDelta) }} Ergebnis</small>
          </div>
        </div>
        <wa-slider
          label="Globale Ertragsänderung (%)"
          :min="-REGLER_GRENZE"
          :max="REGLER_GRENZE"
          :step="0.5"
          :value="ertragProzent"
          :indicator-offset="0"
          :value-formatter="(v: number) => prozentText(v)"
          with-tooltip
          @input="onErtragSlider"
          @change="onErtragSlider"
        ></wa-slider>
      </wa-card>

      <div class="pl-regler-grid">
        <wa-card v-for="(pb, i) in PRODUKTBEREICHE" :key="pb.code" class="pl-regler-card">
          <div class="pl-regler-card__kopf">
            <div class="pl-regler-card__titel">
              <strong>{{ pb.code }} {{ pb.name }}</strong>
              <small>Aufwand {{ basis === '2026' ? '2026' : 'FiPla 2027' }}: {{ euroKurz(bereichBasisAufwand(i)) }}</small>
            </div>
            <div
              class="pl-regler__wert"
              :class="{ gut: bereichErgebnisDelta(i) > 0, schlecht: bereichErgebnisDelta(i) < 0 }"
            >
              <strong>{{ prozentText(bereichProzent[i] ?? 0) }}</strong>
              <small>{{ mitVorzeichen(bereichErgebnisDelta(i)) }}</small>
            </div>
          </div>
          <wa-slider
            :label="`Aufwendungen ${pb.code} ${pb.name} (%)`"
            :min="-REGLER_GRENZE"
            :max="REGLER_GRENZE"
            :step="0.5"
            :value="bereichProzent[i] ?? 0"
            :indicator-offset="0"
            :value-formatter="(v: number) => prozentText(v)"
            with-tooltip
            @input="onBereichSlider(i, $event)"
            @change="onBereichSlider(i, $event)"
          ></wa-slider>
        </wa-card>
      </div>
    </section>

    <!-- Öffentliche Beispiel-Karten -->
    <section class="pl-entscheidungen" aria-label="Beispiel-Stellschrauben">
      <div class="pl-kopf">
        <div class="pl-kopf__zeile">
          <h2>Öffentliche Beispiel-Stellschrauben</h2>
          <wa-tag size="small" variant="neutral" appearance="filled">Rechenbeispiele</wa-tag>
        </div>
        <p>
          Klicke eine Karte an, um die jeweilige Beispiel-Stellschraube auf Basis der öffentlichen
          Haushaltsgrößen ({{ kartenJahr === 2026 ? 'Ansatz 2026' : 'Finanzplanung 2027' }}) ein-
          oder auszuschalten.
        </p>
      </div>

      <div v-for="gruppe in beispielKartenNachGruppe" :key="gruppe.id" class="pl-gruppe">
        <h3>{{ gruppe.titel }}</h3>
        <p class="pl-gruppe__untertitel">{{ gruppe.untertitel }}</p>
        <div class="mm-raster">
          <article
            v-for="karte in gruppe.karten"
            :key="karte.id"
            class="pl-karte"
            :class="{ 'pl-karte--aktiv': kartenAktiv[karte.id] }"
          >
            <label class="pl-karte__haupt">
              <input
                v-model="kartenAktiv[karte.id]"
                type="checkbox"
                class="pl-karte__schalter"
                :aria-labelledby="`pl-karte-${karte.id}`"
                :aria-describedby="`pl-wirkung-${karte.id}`"
              />
              <span class="pl-karte__meta">
                <wa-tag size="xs" variant="neutral" appearance="outlined">
                  Beispiel-Stellschraube
                </wa-tag>
                <wa-tag size="xs" variant="neutral" appearance="filled">
                  {{ karte.richtung === 'einnahme' ? 'Einnahme-Hebel' : 'Ausgabe-Hebel' }}
                </wa-tag>
              </span>
              <span :id="`pl-karte-${karte.id}`" class="pl-karte__titel">{{ karte.titel }}</span>
              <span>{{ karte.beschreibung }}</span>
              <span
                :id="`pl-wirkung-${karte.id}`"
                class="pl-karte__wirkung"
                :class="{
                  gut: karte.wirkung[kartenJahr] > 0,
                  schlecht: karte.wirkung[kartenJahr] < 0,
                }"
              >
                {{ mitVorzeichen(karte.wirkung[kartenJahr]) }}
              </span>
              <span class="pl-karte__rechnung">{{ karte.rechnung[kartenJahr] }}</span>
            </label>
            <div class="pl-karte__mehr">
              <p class="pl-wissen">
                <strong>Einordnung</strong>
                {{ karte.hinweis }}
              </p>
            </div>
            <details class="pl-rechnung">
              <summary>Datengrundlage</summary>
              <p class="pl-leise">Quelle: {{ karte.quelle }}</p>
            </details>
          </article>
        </div>
      </div>
    </section>

    <!-- Eigene Maßnahmen-Werkstatt -->
    <section id="werkstatt" class="pl-entscheidungen" aria-label="Eigene Maßnahmen-Werkstatt">
      <div class="pl-kopf">
        <div class="pl-kopf__zeile">
          <h2>Eigene Maßnahmen-Werkstatt</h2>
          <div class="pl-werkstatt-export">
            <wa-button size="small" appearance="outlined" @click="exportSzenario">
              <wa-icon slot="start" name="download" aria-hidden="true"></wa-icon>
              Szenario exportieren (.json)
            </wa-button>
            <wa-button size="small" appearance="outlined" @click="triggerImport">
              <wa-icon slot="start" name="upload" aria-hidden="true"></wa-icon>
              Szenario importieren (.json)
            </wa-button>
            <wa-button size="small" appearance="outlined" variant="danger" @click="zuruecksetzen">
              Alles zurücksetzen
            </wa-button>
            <input
              ref="importInput"
              type="file"
              accept=".json,application/json"
              class="mm-visually-hidden"
              @change="onImportFile"
            />
          </div>
        </div>
        <p>
          Lege eigene Haushaltsmaßnahmen oder Investitionen an. Sie werden lokal im Browser
          gespeichert (Schlüssel <code>{{ STORAGE_KEY }}</code>) und können per JSON-Datei geteilt
          werden.
        </p>
      </div>

      <wa-callout v-if="werkstattFehler" variant="danger" appearance="outlined" role="alert">
        <wa-icon slot="icon" name="triangle-exclamation" aria-hidden="true"></wa-icon>
        {{ werkstattFehler }}
      </wa-callout>

      <div class="mm-raster">
        <wa-card>
          <div slot="header" class="pl-kopf">
            <h3>{{ editId ? 'Maßnahme bearbeiten' : 'Neue Maßnahme hinzufügen' }}</h3>
            <p>Laufende Beträge wirken ab dem Startmonat anteilig bis Dezember.</p>
          </div>

          <form class="pl-werkstatt-form" @submit.prevent="saveMeasure">
            <wa-input
              ref="formInput"
              label="Bezeichnung"
              placeholder="z. B. Digitalisierungsprogramm oder Zuschuss Kürzung"
              maxlength="120"
              required
              :value="name"
              @input="onNameInput"
            ></wa-input>

            <wa-select label="Art der Maßnahme" :value="kind" @change="onKindSelect">
              <wa-option v-for="(label, k) in kinds" :key="k" :value="k">{{ label }}</wa-option>
            </wa-select>

            <div class="pl-werkstatt-paar">
              <wa-input
                type="number"
                step="1"
                min="1"
                max="10000000000"
                required
                :label="kind === 'invest' ? 'Einmalbetrag (€)' : 'Jahresbetrag (€)'"
                placeholder="120000"
                :value="amount === '' ? '' : String(amount)"
                @input="onAmountInput"
              ></wa-input>

              <wa-select
                :label="kind === 'invest' ? 'Auszahlungsmonat' : 'Wirksam ab'"
                :value="String(month)"
                @change="onMonthSelect"
              >
                <wa-option v-for="(label, i) in months" :key="i" :value="String(i + 1)">
                  {{ label }}
                </wa-option>
              </wa-select>
            </div>

            <div class="pl-werkstatt-form__buttons">
              <wa-button type="submit" variant="brand">
                {{ editId ? 'Änderung übernehmen' : '+ Maßnahme hinzufügen' }}
              </wa-button>
              <wa-button v-if="editId" type="button" appearance="outlined" @click="clearForm">
                Abbrechen
              </wa-button>
            </div>

            <p v-if="werkstattMeldung" class="pl-leise" role="status">{{ werkstattMeldung }}</p>
          </form>
        </wa-card>

        <wa-card>
          <div slot="header" class="pl-kopf">
            <h3>Bilanz deiner eigenen Maßnahmen</h3>
            <p>Auswirkung auf Ergebnis 2027, Folgejahr und Zahlungsmittelsaldo.</p>
          </div>

          <dl class="pl-werkstatt-kennzahlen">
            <div>
              <dt>Ergebniswirkung im Planjahr (anteilig)</dt>
              <dd :class="{ gut: customTotals.result > 0, schlecht: customTotals.result < 0 }">
                {{ mitVorzeichenVoll(customTotals.result) }}
              </dd>
            </div>
            <div>
              <dt>Ergebniswirkung im vollen Folgejahr</dt>
              <dd :class="{ gut: customTotals.annual > 0, schlecht: customTotals.annual < 0 }">
                {{ mitVorzeichenVoll(customTotals.annual) }}
              </dd>
            </div>
            <div>
              <dt>Zahlungswirkung eigene Maßnahmen (inkl. Invest.)</dt>
              <dd :class="{ gut: customTotals.cash > 0, schlecht: customTotals.cash < 0 }">
                {{ mitVorzeichenVoll(customTotals.cash) }}
              </dd>
            </div>
            <div>
              <dt>
                Gesamter Zahlungsmittelsaldo (mit Reglern &amp; Karten)
              </dt>
              <dd :class="{ gut: zahlungssaldo >= 0, schlecht: zahlungssaldo < 0 }">
                {{ euro(zahlungssaldo) }}
              </dd>
            </div>
          </dl>

          <wa-details summary="Wie rechnet die Werkstatt?">
            <p class="pl-leise">
              Laufende Maßnahmen wirken ab dem gewählten Startmonat anteilig bis Dezember (auf volle
              Euro gerundet) und im Folgejahr zwölf Monate lang. Eine einmalige
              Investitionsauszahlung verändert im Modell unmittelbar den Zahlungsmittelsaldo, nicht
              aber direkt das laufende Ergebnis (Abschreibungen und Zinsen sind ggf. separat als
              laufende Ausgabe anzulegen).
            </p>
          </wa-details>
        </wa-card>
      </div>

      <wa-card v-if="measures.length > 0">
        <div slot="header" class="pl-kopf">
          <h3>Meine Maßnahmen ({{ measures.length }})</h3>
          <p>Einzeln ein- und ausschalten, bearbeiten oder entfernen.</p>
        </div>

        <ul class="pl-massnahmen-liste">
          <li
            v-for="m in measures"
            :key="m.id"
            class="pl-massnahme-zeile"
            :class="{ 'pl-massnahme-zeile--inaktiv': !m.active }"
          >
            <div class="pl-massnahme-zeile__links">
              <wa-switch :checked="m.active" @change="onMeasureToggle(m.id, $event)">
                <strong>{{ m.name }}</strong>
              </wa-switch>
              <div class="pl-massnahme-zeile__meta">
                <wa-tag size="xs" variant="neutral" appearance="outlined">{{ kinds[m.kind] }}</wa-tag>
                <wa-tag size="xs" variant="neutral" appearance="filled">
                  {{ euro(m.amount) }} · {{ months[m.month - 1] }}
                </wa-tag>
                <wa-tag
                  size="xs"
                  :variant="
                    (m.kind === 'invest' ? impact(m).cash : impact(m).result) >= 0
                      ? 'success'
                      : 'danger'
                  "
                  appearance="filled"
                >
                  {{
                    m.kind === 'invest'
                      ? `Zahlung ${mitVorzeichen(impact(m).cash)}`
                      : `Ergebnis ${mitVorzeichen(impact(m).result)}`
                  }}
                </wa-tag>
              </div>
            </div>

            <div class="pl-massnahme-zeile__aktionen">
              <wa-button size="small" appearance="outlined" @click="editMeasure(m)">
                Bearbeiten
              </wa-button>
              <wa-button
                size="small"
                appearance="plain"
                variant="danger"
                @click="removeMeasure(m.id)"
              >
                Entfernen
              </wa-button>
            </div>
          </li>
        </ul>
      </wa-card>
    </section>

    <section id="quellen" class="pl-quellen">
      <h2>Quellen und Planungsstand</h2>
      <p>
        Die öffentlichen Zahlen stammen aus den Detailtabellen des Ergebnis- und Finanzhaushalts
        (PDF-Seiten 7–10 der Anlage 2 zur Magistratsvorlage 2026/0036) sowie den IKVS-Produktbereichen
        für Darmstadt.
      </p>
      <a :href="source" target="_blank" rel="noopener">
        Haushaltsplan 2025/26 zur Änderungsvorlage öffnen
        <wa-icon name="arrow-up-right-from-square" aria-hidden="true"></wa-icon>
      </a>
    </section>
  </div>
</template>

<style scoped>
.gut {
  color: v-bind('POL_FARBEN.positiv');
}

.schlecht {
  color: v-bind('POL_FARBEN.negativ');
}

.pl-leise {
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-s);
}

.pl-kopf :is(h2, h3) {
  margin: 0;
  font-size: var(--wa-font-size-l);
}

.pl-kopf p {
  margin: var(--wa-space-2xs) 0 0;
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-s);
}

.pl-kopf__zeile {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wa-space-s);
}

/* Ausgangsbasis & Vergleichsleiste */
.pl-basis-panel {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-m);
  padding: var(--wa-space-m) var(--wa-space-l);
  border: 1px solid var(--wa-color-surface-border);
  border-radius: var(--wa-border-radius-l);
  background-color: var(--wa-color-surface-raised);
}

.pl-basis-panel__kopf {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--wa-space-m);
}

.pl-basis-select {
  flex: 1 1 20rem;
  max-width: 34rem;
}

.pl-vergleichsleiste {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wa-space-s);
}

.pl-vergleichs-schritt {
  flex: 1 1 11rem;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: var(--wa-space-s) var(--wa-space-m);
  border: 1px solid var(--wa-color-surface-border);
  border-radius: var(--wa-border-radius-m);
  background-color: var(--wa-color-surface-default);
}

.pl-vergleichs-schritt--aktiv {
  border-color: var(--wa-color-brand-border-loud);
  background-color: var(--wa-color-brand-fill-quiet);
}

.pl-vergleichs-schritt--szenario {
  border-width: 2px;
  border-color: v-bind('POL_FARBEN.negativ');
}

.pl-vergleichs-schritt--geschafft {
  border-color: v-bind('POL_FARBEN.positiv');
}

.pl-vergleichs-schritt__label {
  display: flex;
  align-items: center;
  gap: var(--wa-space-2xs);
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-xs);
  font-weight: var(--wa-font-weight-semibold);
}

.pl-vergleichs-schritt__wert {
  font-size: var(--wa-font-size-l);
  font-variant-numeric: tabular-nums;
}

.pl-vergleichs-schritt small {
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-xs);
  font-variant-numeric: tabular-nums;
}

.pl-vergleichs-pfeil {
  color: var(--wa-color-text-quiet);
  font-weight: var(--wa-font-weight-bold);
}

@media (max-width: 48rem) {
  .pl-vergleichs-pfeil {
    display: none;
  }
}

/* Sticky Ergebnisbox */
.pl-bilanz {
  position: sticky;
  top: calc(var(--mm-kopf-hoehe, var(--header-height, 0px)) + var(--wa-space-s));
  z-index: 2;
  padding: var(--wa-space-m) var(--wa-space-l);
  border: 2px solid v-bind('POL_FARBEN.negativ');
  border-radius: var(--wa-border-radius-l);
  background-color: var(--wa-color-surface-raised);
  box-shadow: 0 4px 16px rgb(0 0 0 / 0.08);
  transition:
    border-color 0.3s,
    padding 0.3s;
}

.pl-bilanz__kopf {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--wa-space-s) var(--wa-space-l);
}

.pl-bilanz__label,
.pl-bilanz__info {
  max-height: 4.5rem;
  overflow: hidden;
  transition:
    max-height 0.3s,
    opacity 0.3s;
}

.pl-bilanz__label {
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-s);
}

.pl-bilanz__zahl {
  display: block;
  color: v-bind('POL_FARBEN.negativ');
  font-size: var(--wa-font-size-3xl);
  font-weight: var(--wa-font-weight-bold);
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  transition:
    color 0.3s,
    font-size 0.3s;
}

.pl-bilanz__info {
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-s);
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.pl-bilanz__balken {
  position: relative;
  height: 0.75rem;
  margin-top: var(--wa-space-s);
  border-radius: 999px;
  background-color: var(--wa-color-neutral-fill-quiet);
  overflow: hidden;
  transition:
    height 0.3s,
    margin-top 0.3s;
}

.pl-bilanz__fuellung {
  height: 100%;
  border-radius: inherit;
  background-color: v-bind('POL_FARBEN.negativ');
  transition:
    width 0.3s,
    background-color 0.3s;
}

.pl-bilanz__fuss {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wa-space-xs) var(--wa-space-m);
  margin-top: var(--wa-space-xs);
}

.pl-bilanz__text {
  margin: 0;
  font-size: var(--wa-font-size-s);
  transition: font-size 0.3s;
}

.pl-bilanz__aufschluesselung {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wa-space-2xs);
}

.pl-bilanz--geschafft {
  border-color: v-bind('POL_FARBEN.positiv');
  animation: pl-feiern 0.6s ease-out;
}

.pl-bilanz--geschafft .pl-bilanz__zahl {
  color: v-bind('POL_FARBEN.positiv');
}

.pl-bilanz--geschafft .pl-bilanz__fuellung {
  background-color: v-bind('POL_FARBEN.positiv');
}

.pl-bilanz--geschafft .pl-bilanz__text {
  font-weight: var(--wa-font-weight-bold);
  color: v-bind('POL_FARBEN.positiv');
}

.pl-bilanz--kompakt {
  padding: var(--wa-space-xs) var(--wa-space-m);
}

.pl-bilanz--kompakt .pl-bilanz__label,
.pl-bilanz--kompakt .pl-bilanz__info {
  max-height: 0;
  opacity: 0;
}

.pl-bilanz--kompakt .pl-bilanz__zahl {
  font-size: var(--wa-font-size-l);
}

.pl-bilanz--kompakt .pl-bilanz__balken {
  height: 0.4rem;
  margin-top: var(--wa-space-2xs);
}

.pl-bilanz--kompakt .pl-bilanz__fuss {
  margin-top: var(--wa-space-2xs);
}

.pl-bilanz--kompakt .pl-bilanz__text {
  font-size: var(--wa-font-size-xs);
}

@media (max-width: 40rem) {
  .pl-bilanz {
    padding: var(--wa-space-s) var(--wa-space-m);
  }

  .pl-bilanz--kompakt {
    padding: var(--wa-space-xs) var(--wa-space-m);
  }

  .pl-bilanz__zahl {
    font-size: var(--wa-font-size-2xl);
  }

  .pl-bilanz__info {
    display: none;
  }
}

@keyframes pl-feiern {
  50% {
    transform: scale(1.02);
  }
}

/* Prozentregler */
.pl-ertrag-card {
  width: 100%;
}

.pl-ertrag-zeile {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--wa-space-s);
  margin-bottom: var(--wa-space-s);
}

.pl-ertrag-zeile__info h3 {
  margin: 0;
  font-size: var(--wa-font-size-m);
}

.pl-ertrag-zeile__info p {
  margin: var(--wa-space-3xs) 0 0;
}

.pl-regler-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wa-space-m);
}

@media (max-width: 48rem) {
  .pl-regler-grid {
    grid-template-columns: 1fr;
  }
}

.pl-regler-card {
  width: 100%;
}

.pl-regler-card__kopf {
  display: flex;
  justify-content: space-between;
  gap: var(--wa-space-s);
  margin-bottom: var(--wa-space-xs);
}

.pl-regler-card__titel {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: var(--wa-font-size-s);
}

.pl-regler-card__titel small {
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-xs);
}

.pl-regler__wert {
  flex-shrink: 0;
  font-size: var(--wa-font-size-s);
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.pl-regler__wert small {
  display: block;
  font-size: var(--wa-font-size-xs);
}

/* Maßnahmen-Karten */
.pl-entscheidungen {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-l);
}

.pl-gruppe h3 {
  margin: 0;
  font-size: var(--wa-font-size-l);
}

.pl-gruppe__untertitel {
  margin: var(--wa-space-3xs) 0 var(--wa-space-s);
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-s);
}

.pl-karte {
  display: flex;
  flex-direction: column;
  border: 2px solid var(--wa-color-brand-fill-quiet);
  border-radius: var(--wa-border-radius-l);
  background-color: var(--wa-color-surface-raised);
  transition:
    border-color 0.2s,
    background-color 0.2s;
}

.pl-karte:hover {
  border-color: var(--wa-color-brand-border-normal);
}

.pl-karte--aktiv {
  border-color: var(--wa-color-brand-border-loud);
  background-color: var(--wa-color-brand-fill-quiet);
}

.pl-karte__haupt {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-xs);
  padding: var(--wa-space-l) var(--wa-space-l) 0;
  cursor: pointer;
}

.pl-karte__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wa-space-2xs);
  padding-right: var(--wa-space-2xl);
}

.pl-karte__mehr {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--wa-space-xs);
  padding: var(--wa-space-xs) var(--wa-space-l) var(--wa-space-s);
}

.pl-karte__schalter {
  position: absolute;
  top: var(--wa-space-l);
  right: var(--wa-space-l);
  width: 1.25rem;
  height: 1.25rem;
  accent-color: var(--wa-color-brand-fill-loud);
}

.pl-karte__titel {
  padding-right: var(--wa-space-2xl);
  font-size: var(--wa-font-size-l);
  font-weight: var(--wa-font-weight-semibold);
}

.pl-karte__wirkung {
  font-size: var(--wa-font-size-xl);
  font-weight: var(--wa-font-weight-bold);
  font-variant-numeric: tabular-nums;
}

.pl-karte__rechnung {
  margin-top: calc(-1 * var(--wa-space-2xs));
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-s);
  font-variant-numeric: tabular-nums;
}

.pl-wissen {
  margin: var(--wa-space-2xs) 0 0;
  padding: var(--wa-space-s) var(--wa-space-m);
  border-left: 3px solid var(--wa-color-brand-border-loud);
  border-radius: var(--wa-border-radius-s);
  background-color: var(--wa-color-neutral-fill-quiet);
  font-size: var(--wa-font-size-s);
  line-height: 1.5;
}

.pl-wissen strong {
  display: block;
  margin-bottom: var(--wa-space-3xs);
  color: var(--wa-color-text-normal);
  font-size: var(--wa-font-size-xs);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.pl-rechnung,
.pl-rechnung[open] {
  padding: 0 var(--wa-space-l) var(--wa-space-m);
  border: none;
  background: none;
  font-size: var(--wa-font-size-xs);
}

.pl-rechnung summary {
  justify-content: flex-start;
  gap: var(--wa-space-2xs);
  width: fit-content;
  margin: 0;
  padding: 0;
  color: var(--wa-color-brand-fill-loud);
}

.pl-rechnung p {
  margin: var(--wa-space-xs) 0 0;
  overflow-wrap: anywhere;
}

/* Werkstatt */
.pl-werkstatt-export {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wa-space-xs);
}

.pl-werkstatt-form {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-m);
}

.pl-werkstatt-paar {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
  gap: var(--wa-space-m);
}

.pl-werkstatt-form__buttons {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wa-space-s);
}

.pl-werkstatt-kennzahlen {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-s);
  margin: 0 0 var(--wa-space-m);
}

.pl-werkstatt-kennzahlen > div {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--wa-space-m);
  padding-bottom: var(--wa-space-xs);
  border-bottom: 1px solid var(--wa-color-surface-border);
}

.pl-werkstatt-kennzahlen dt {
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-s);
}

.pl-werkstatt-kennzahlen dd {
  margin: 0;
  font-size: var(--wa-font-size-l);
  font-weight: var(--wa-font-weight-bold);
  font-variant-numeric: tabular-nums;
}

.pl-massnahmen-liste {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-s);
  list-style: none;
  margin: 0;
  padding: 0;
}

.pl-massnahme-zeile {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wa-space-s);
  padding: var(--wa-space-s) var(--wa-space-m);
  border: 1px solid var(--wa-color-surface-border);
  border-radius: var(--wa-border-radius-m);
  background-color: var(--wa-color-surface-default);
}

.pl-massnahme-zeile--inaktiv {
  opacity: 0.65;
}

.pl-massnahme-zeile__links {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-2xs);
}

.pl-massnahme-zeile__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wa-space-2xs);
}

.pl-massnahme-zeile__aktionen {
  display: flex;
  gap: var(--wa-space-xs);
}

.pl-quellen {
  padding-top: var(--wa-space-m);
  border-top: 1px solid var(--wa-color-surface-border);
}

.pl-quellen h2 {
  margin: 0 0 var(--wa-space-xs);
  font-size: var(--wa-font-size-l);
}

.pl-quellen p {
  max-width: var(--mm-lesebreite);
  margin: 0 0 var(--wa-space-s);
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-s);
}
</style>
