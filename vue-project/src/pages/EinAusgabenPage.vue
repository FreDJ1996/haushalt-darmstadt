<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { EChartsOption } from 'echarts'
import PageIntro from '@/components/ui/PageIntro.vue'
import ChartCard from '@/components/ui/ChartCard.vue'
import BaseChart from '@/components/ui/BaseChart.vue'
import DatenTabelle from '@/components/ui/DatenTabelle.vue'
import GlossarBegriff from '@/components/ui/GlossarBegriff.vue'
import { euro, euroKurz } from '@/charts/format'
import { useSchmalerBildschirm } from '@/lib/bildschirm'
import areas from '@/data/da-bereiche.json'

type AreaRow = {
  code: string
  name: string
  ordErtraege: number
  finanzErtraege: number
  ertraege: number
  ordAufwendungen: number
  zinsen: number
  aufwendungen: number
  saldo: number
}

type SankeyNode = {
  name: string
  displayName: string
  code?: string
  direction?: 'einnahme' | 'ausgabe'
  nodeType: 'area' | 'haushalt' | 'saldo' | 'position'
  itemStyle?: { color?: string; borderColor?: string; borderWidth?: number }
  label?: Record<string, unknown>
}

type SankeyLink = {
  source: string
  target: string
  value: number
  code: string
  displayName: string
}

const KNOTEN_RAND = { borderColor: '#31333d', borderWidth: 1 }
const MINUS_FARBE = '#d4d5db'
const QUELLE =
  'IKVS Darmstadt & öffentliche Magistratsvorlage 2026/0036 (Anlage 2) · 16 Aufgabenbereiche (Gesamtbetrag der ordentlichen Erträge und Aufwendungen)'

const selectedYear = ref<2026 | 2027>(2027)
const selectedArea = ref<string>('alle')
const bereichAuswahl = ref<HTMLElement | null>(null)
const ansichtAnsage = ref('')
const schmal = useSchmalerBildschirm()

const allRows = computed<AreaRow[]>(() => {
  const idx = selectedYear.value - 2026
  return areas.map((a) => {
    const ordErtraege = a.values['Ordentliche Erträge'][idx] ?? 0
    const finanzErtraege = a.values['Finanzerträge'][idx] ?? 0
    const ertraege = a.values['Gesamtbetrag der ordentlichen Erträge'][idx] ?? 0
    const ordAufwendungen = a.values['Ordentliche Aufwendungen'][idx] ?? 0
    const zinsen = a.values['Zinsen und ähnliche Aufwendungen'][idx] ?? 0
    const aufwendungen = a.values['Gesamtbetrag der ordentlichen Aufwendungen'][idx] ?? 0
    return {
      code: a.code,
      name: a.name,
      ordErtraege,
      finanzErtraege,
      ertraege,
      ordAufwendungen,
      zinsen,
      aufwendungen,
      saldo: ertraege - aufwendungen,
    }
  })
})

const filteredRows = computed<AreaRow[]>(() =>
  selectedArea.value === 'alle'
    ? allRows.value
    : allRows.value.filter((r) => r.code === selectedArea.value),
)

const gesamt = computed(() => {
  const ertraege = filteredRows.value.reduce((s, r) => s + r.ertraege, 0)
  const aufwendungen = filteredRows.value.reduce((s, r) => s + r.aufwendungen, 0)
  return {
    ertraege,
    aufwendungen,
    saldo: ertraege - aufwendungen,
  }
})

const alleSummen = computed(() => {
  const ertraege = allRows.value.reduce((s, r) => s + r.ertraege, 0)
  const aufwendungen = allRows.value.reduce((s, r) => s + r.aufwendungen, 0)
  return {
    ertraege,
    aufwendungen,
    saldo: ertraege - aufwendungen,
  }
})

const selectedAreaObj = computed(
  () => allRows.value.find((r) => r.code === selectedArea.value) ?? null,
)

watch([selectedArea, selectedYear], () => {
  ansichtAnsage.value = selectedAreaObj.value
    ? `Aufgabenbereich ${selectedAreaObj.value.code} ${selectedAreaObj.value.name}, ${selectedYear.value}`
    : `Gesamtansicht aller 16 Aufgabenbereiche, ${selectedYear.value}`
})

function onYearSelect(event: Event): void {
  selectedYear.value = (event.target as HTMLInputElement).value === '2026' ? 2026 : 2027
}

function onAreaSelect(event: Event): void {
  const wert = (event.target as HTMLInputElement).value
  selectedArea.value = wert || 'alle'
}

async function clearAreaSelection(): Promise<void> {
  selectedArea.value = 'alle'
  await nextTick()
  bereichAuswahl.value?.focus()
}

function onChartClick(params: unknown): void {
  const payload = params as { dataType?: string; data?: { code?: string } }
  const code = payload?.data?.code
  if (!code) return
  selectedArea.value = selectedArea.value === code ? 'alle' : code
}

function buildSankeyLabel(direction: 'einnahme' | 'ausgabe', istSchmal: boolean) {
  const position = direction === 'ausgabe' ? ('left' as const) : ('right' as const)
  return {
    position,
    align: position === 'left' ? ('right' as const) : ('left' as const),
    distance: 4,
    ...(istSchmal ? { width: 96, overflow: 'break' as const, lineHeight: 12 } : {}),
  }
}

const sankeyOption = computed<EChartsOption>(() => {
  const istSchmal = schmal.value
  const nodes: SankeyNode[] = []
  const links: SankeyLink[] = []
  const einzel = selectedAreaObj.value

  const zentrumName = einzel ? `bereich:${einzel.code}` : `haushalt:${selectedYear.value}`
  const zentrumLabel = einzel
    ? `${einzel.code} · ${einzel.name}`
    : `Gesamthaushalt ${selectedYear.value}`

  nodes.push({
    name: zentrumName,
    displayName: zentrumLabel,
    nodeType: 'haushalt',
    label: { show: false },
  })

  if (einzel) {
    const addPos = (
      id: string,
      displayName: string,
      direction: 'einnahme' | 'ausgabe',
      value: number,
    ) => {
      if (value <= 0) return
      const name = `pos:${id}`
      nodes.push({
        name,
        displayName,
        direction,
        nodeType: 'position',
        label: buildSankeyLabel(direction, istSchmal),
      })
      links.push({
        source: direction === 'einnahme' ? name : zentrumName,
        target: direction === 'einnahme' ? zentrumName : name,
        value,
        code: '',
        displayName,
      })
    }

    addPos('ord-ertraege', 'Ordentliche Erträge', 'einnahme', einzel.ordErtraege)
    addPos('finanzertraege', 'Finanzerträge', 'einnahme', einzel.finanzErtraege)
    addPos('ord-aufwendungen', 'Ordentliche Aufwendungen', 'ausgabe', einzel.ordAufwendungen)
    addPos('zinsen', 'Zinsen und ähnliche Aufwendungen', 'ausgabe', einzel.zinsen)

    if (einzel.saldo < 0) {
      nodes.push({
        name: 'saldo:fehlbetrag',
        displayName: 'Zuschussbedarf / Fehlbetrag',
        direction: 'einnahme',
        nodeType: 'saldo',
        itemStyle: { color: MINUS_FARBE, ...KNOTEN_RAND },
        label: buildSankeyLabel('einnahme', istSchmal),
      })
      links.push({
        source: 'saldo:fehlbetrag',
        target: zentrumName,
        value: -einzel.saldo,
        code: '',
        displayName: 'Zuschussbedarf / Fehlbetrag',
      })
    } else if (einzel.saldo > 0) {
      nodes.push({
        name: 'saldo:ueberschuss',
        displayName: 'Überschuss des Bereichs',
        direction: 'ausgabe',
        nodeType: 'saldo',
        itemStyle: { color: MINUS_FARBE, ...KNOTEN_RAND },
        label: buildSankeyLabel('ausgabe', istSchmal),
      })
      links.push({
        source: zentrumName,
        target: 'saldo:ueberschuss',
        value: einzel.saldo,
        code: '',
        displayName: 'Überschuss des Bereichs',
      })
    }
  } else {
    for (const r of allRows.value) {
      const displayName = `${r.code} · ${r.name}`
      if (r.ertraege > 0) {
        const name = `ertrag:${r.code}`
        nodes.push({
          name,
          displayName,
          code: r.code,
          direction: 'einnahme',
          nodeType: 'area',
          label: buildSankeyLabel('einnahme', istSchmal),
        })
        links.push({
          source: name,
          target: zentrumName,
          value: r.ertraege,
          code: r.code,
          displayName: `Erträge ${displayName}`,
        })
      }
      if (r.aufwendungen > 0) {
        const name = `aufwand:${r.code}`
        nodes.push({
          name,
          displayName,
          code: r.code,
          direction: 'ausgabe',
          nodeType: 'area',
          label: buildSankeyLabel('ausgabe', istSchmal),
        })
        links.push({
          source: zentrumName,
          target: name,
          value: r.aufwendungen,
          code: r.code,
          displayName: `Aufwendungen ${displayName}`,
        })
      }
    }

    const balance = alleSummen.value.saldo
    if (balance < 0) {
      nodes.push({
        name: 'saldo:fehlbetrag',
        displayName: 'Ordentlicher Fehlbetrag',
        direction: 'einnahme',
        nodeType: 'saldo',
        itemStyle: { color: MINUS_FARBE, ...KNOTEN_RAND },
        label: buildSankeyLabel('einnahme', istSchmal),
      })
      links.push({
        source: 'saldo:fehlbetrag',
        target: zentrumName,
        value: -balance,
        code: '',
        displayName: 'Ordentlicher Fehlbetrag',
      })
    } else if (balance > 0) {
      nodes.push({
        name: 'saldo:ueberschuss',
        displayName: 'Ordentlicher Überschuss',
        direction: 'ausgabe',
        nodeType: 'saldo',
        itemStyle: { color: MINUS_FARBE, ...KNOTEN_RAND },
        label: buildSankeyLabel('ausgabe', istSchmal),
      })
      links.push({
        source: zentrumName,
        target: 'saldo:ueberschuss',
        value: balance,
        code: '',
        displayName: 'Ordentlicher Überschuss',
      })
    }
  }

  return {
    tooltip: {
      trigger: 'item',
      triggerOn: 'mousemove',
      formatter: (params: unknown) => {
        const payload = params as { dataType?: string; data?: unknown }
        if (payload?.dataType === 'edge') {
          const edge = payload.data as SankeyLink | undefined
          return `${edge?.displayName ?? ''}<br>${euro(Number(edge?.value) || 0)}`
        }
        const node = payload.data as SankeyNode | undefined
        return node?.displayName ?? ''
      },
    },
    series: [
      {
        type: 'sankey',
        layout: 'none',
        left: istSchmal ? 6 : undefined,
        right: istSchmal ? 6 : undefined,
        emphasis: { focus: 'adjacency' },
        data: nodes,
        links,
        levels: [
          {
            depth: 0,
            itemStyle: { color: '#ccebc5', ...KNOTEN_RAND },
            lineStyle: { color: 'source', opacity: 0.6 },
          },
          {
            depth: 1,
            itemStyle: { color: '#fbb4ae', ...KNOTEN_RAND },
            lineStyle: { color: 'source', opacity: 0.6 },
          },
          {
            depth: 2,
            itemStyle: { color: '#fbb4ae', ...KNOTEN_RAND },
            lineStyle: { color: 'source', opacity: 0.6 },
          },
        ],
        lineStyle: { color: 'source', curveness: 0.5 },
        nodeWidth: 14,
        nodeGap: istSchmal ? 8 : 11,
        labelLayout: { hideOverlap: true },
        label: {
          fontSize: istSchmal ? 10 : 12,
          formatter: (params: unknown) => {
            const payload = params as { data?: { displayName?: string } }
            return payload.data?.displayName ?? ''
          },
        },
      },
    ],
  }
})
</script>

<template>
  <div class="mm-seite">
    <PageIntro
      titel="Ein- und Ausgaben"
      beschreibung="Woher nimmt die Wissenschaftsstadt Darmstadt ihre Erträge, und in welche 16 Aufgabenbereiche fließen die Aufwendungen?"
    />

    <wa-callout variant="brand" appearance="filled">
      <wa-icon slot="icon" name="info" aria-hidden="true"></wa-icon>
      <div>
        Im {{ selectedYear === 2027 ? 'Finanzplanungsjahr 2027' : 'Ansatz 2026' }} stehen
        ordentlichen Erträgen von <strong>{{ euroKurz(alleSummen.ertraege) }}</strong> ordentliche
        Aufwendungen von <strong>{{ euroKurz(alleSummen.aufwendungen) }}</strong> gegenüber
        (inklusive Finanzerträgen und Zinsen). Das
        <GlossarBegriff id="ordentliches-ergebnis">ordentliche Ergebnis</GlossarBegriff> liegt bei
        <strong>{{ euroKurz(alleSummen.saldo) }}</strong
        >. <RouterLink to="/jahresergebnis">Mehr zum Jahresergebnis und den Rücklagen</RouterLink>.
      </div>
    </wa-callout>

    <ChartCard
      :titel="
        selectedAreaObj
          ? `Erträge und Aufwendungen: ${selectedAreaObj.code} · ${selectedAreaObj.name} (${selectedYear})`
          : `Erträge und Aufwendungen nach Aufgabenbereich (${selectedYear})`
      "
      :beschreibung="
        selectedAreaObj
          ? 'Detailfluss aus ordentlichen Erträgen, Finanzerträgen, Aufwendungen, Zinsen und dem Saldo des gewählten Bereichs.'
          : 'Links fließen die Erträge der 16 Aufgabenbereiche in den Gesamthaushalt, rechts verteilen sich die Aufwendungen. Klicken Sie auf einen Bereich im Diagramm oder wählen Sie ihn oben aus.'
      "
      :quelle="QUELLE"
    >
      <div class="eingaben-ausgaben-toolbar">
        <wa-select
          ref="bereichAuswahl"
          class="bereich-auswahl"
          label="Aufgabenbereich"
          :value="selectedArea"
          @change="onAreaSelect"
        >
          <wa-option value="alle">Alle 16 Aufgabenbereiche</wa-option>
          <wa-option v-for="a in allRows" :key="a.code" :value="a.code">
            {{ a.code }} · {{ a.name }}
          </wa-option>
        </wa-select>

        <wa-button v-if="selectedArea !== 'alle'" appearance="outlined" @click="clearAreaSelection">
          <wa-icon slot="start" name="arrow-left" aria-hidden="true"></wa-icon>
          Alle Bereiche
        </wa-button>

        <wa-select
          class="jahr-auswahl"
          label="Haushaltsjahr"
          :value="String(selectedYear)"
          @change="onYearSelect"
        >
          <wa-option value="2027">2027 · FiPla</wa-option>
          <wa-option value="2026">2026 · Ansatz</wa-option>
        </wa-select>
      </div>

      <p class="mm-visually-hidden" aria-live="polite">{{ ansichtAnsage }}</p>

      <BaseChart
        :option="sankeyOption"
        :hoehe="selectedAreaObj ? '380px' : '640px'"
        beschreibung="Sankey-Diagramm der ordentlichen Erträge und Aufwendungen je Aufgabenbereich; genaue Euro-Beträge in der Tabelle darunter."
        @chart-click="onChartClick"
      />
    </ChartCard>

    <ChartCard
      :titel="`Tabellarische Übersicht nach Aufgabenbereich (${selectedYear})`"
      beschreibung="Gesamtbetrag der ordentlichen Erträge, ordentlichen Aufwendungen und ordentliches Ergebnis je Aufgabenbereich."
      :quelle="QUELLE"
    >
      <DatenTabelle
        :beschriftung="`Erträge, Aufwendungen und Saldo nach Aufgabenbereich (${selectedYear})`"
      >
        <thead>
          <tr>
            <th scope="col">Aufgabenbereich</th>
            <th scope="col" class="mm-zahl">Ordentliche Erträge</th>
            <th scope="col" class="mm-zahl">Ordentliche Aufwendungen</th>
            <th scope="col" class="mm-zahl">Saldo (Ergebnis)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in filteredRows" :key="r.code">
            <th scope="row">{{ r.code }} · {{ r.name }}</th>
            <td class="mm-zahl">{{ euro(r.ertraege) }}</td>
            <td class="mm-zahl">{{ euro(r.aufwendungen) }}</td>
            <td class="mm-zahl">{{ euro(r.saldo) }}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">
              {{ selectedArea === 'alle' ? 'Gesamtsumme (16 Bereiche)' : 'Summe Auswahl' }}
            </th>
            <td class="mm-zahl">{{ euro(gesamt.ertraege) }}</td>
            <td class="mm-zahl">{{ euro(gesamt.aufwendungen) }}</td>
            <td class="mm-zahl">{{ euro(gesamt.saldo) }}</td>
          </tr>
        </tfoot>
      </DatenTabelle>
    </ChartCard>
  </div>
</template>

<style scoped>
.eingaben-ausgaben-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: var(--wa-space-m);
  margin-bottom: var(--wa-space-m);
}

.bereich-auswahl {
  flex: 1 1 20rem;
  max-width: 34rem;
}

.jahr-auswahl {
  width: 11rem;
}
</style>
