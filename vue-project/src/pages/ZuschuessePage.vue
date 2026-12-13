<script setup lang="ts">
/**
 * Zuschüsse der Wissenschaftsstadt Darmstadt.
 *
 * Öffentlich: Ansatz 2025 aus der Anlage zur Vorlage 2025/0018 (da-zuschuesse.json).
 */
import { computed, ref } from 'vue'
import type { EChartsOption } from 'echarts'
import PageIntro from '@/components/ui/PageIntro.vue'
import ChartCard from '@/components/ui/ChartCard.vue'
import BaseChart from '@/components/ui/BaseChart.vue'
import DatenTabelle from '@/components/ui/DatenTabelle.vue'
import { euro, euroKurz, prozent, zahl } from '@/charts/format'
import { KATEGORIE_FARBEN } from '@/charts/echartsTheme'
import grants from '@/data/da-zuschuesse.json'
import areas from '@/data/da-bereiche.json'

const GRANT_SOURCE =
  'https://mandari.de/insight/dokumente/1838cc35-ffbd-5415-9d33-d961412d63f0/preview/'
const QUELLE_2025 = 'Vorlage 2025/0018, Zuschussübersicht Ansatz 2025 (Stand vor Magistrat)'

const suche = ref('')
const bereichFilter = ref('alle')
const sortierung = ref<'betrag' | 'name'>('betrag')

const wertVon = (ereignis: Event): string => (ereignis.target as HTMLInputElement).value ?? ''

const bereichName = new Map(areas.map((a) => [a.code, a.name]))

/** Normalisiert Produktbereichs-Codes wie "1", "01" oder "01 Innere Verwaltung" auf "01". */
function normPb(wert: string): string {
  const m = /^\s*(\d{1,2})/.exec(wert)
  return m ? m[1]!.padStart(2, '0') : wert.trim()
}

interface ZuschussZeile {
  key: string
  bereichCode: string
  bereichLabel: string
  produkt: string
  empfaenger: string
  zweck: string
  betrag: number
  bindung: string
  seite?: number
}

const zeilen = computed<ZuschussZeile[]>(() =>
  grants.map((g, index) => ({
    key: `2025-${index}-${g.produkt}`,
    bereichCode: normPb(g.area),
    bereichLabel: bereichName.get(normPb(g.area)) ?? g.area,
    produkt: g.produkt,
    empfaenger: g.name,
    zweck: g.zweck,
    betrag: g.wert,
    bindung: g.bindung,
    seite: g.seite,
  })),
)

const gefiltert = computed(() => {
  const q = suche.value.toLocaleLowerCase('de').trim()
  return zeilen.value
    .filter((z) => {
      if (bereichFilter.value !== 'alle' && z.bereichCode !== bereichFilter.value) return false
      if (!q) return true
      return `${z.empfaenger} ${z.zweck} ${z.produkt} ${z.bereichLabel}`
        .toLocaleLowerCase('de')
        .includes(q)
    })
    .sort((a, b) =>
      sortierung.value === 'betrag'
        ? b.betrag - a.betrag
        : a.empfaenger.localeCompare(b.empfaenger, 'de'),
    )
})

const gesamtSumme = computed(() => zeilen.value.reduce((s, z) => s + z.betrag, 0))
const auswahlSumme = computed(() => gefiltert.value.reduce((s, z) => s + z.betrag, 0))

const hatAktiveFilter = computed(
  () => suche.value.trim() !== '' || bereichFilter.value !== 'alle',
)

function filterZuruecksetzen(): void {
  suche.value = ''
  bereichFilter.value = 'alle'
}

const bereichsSummen = computed(() => {
  const summen = new Map<string, { code: string; name: string; summe: number; anzahl: number }>()
  for (const z of gefiltert.value) {
    const eintrag = summen.get(z.bereichCode) ?? {
      code: z.bereichCode,
      name: z.bereichLabel,
      summe: 0,
      anzahl: 0,
    }
    eintrag.summe += z.betrag
    eintrag.anzahl += 1
    summen.set(z.bereichCode, eintrag)
  }
  return [...summen.values()].sort((a, b) => b.summe - a.summe).slice(0, 8)
})

const bereichsChart = computed<EChartsOption>(() => {
  const top = [...bereichsSummen.value].reverse()
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: unknown) => {
        const p = (Array.isArray(params) ? params[0] : params) as { dataIndex?: number }
        const eintrag = top[p.dataIndex ?? 0]
        if (!eintrag) return ''
        return `<strong>${eintrag.code} · ${eintrag.name}</strong><br>${euro(eintrag.summe)} (${zahl(eintrag.anzahl)} Positionen)`
      },
    },
    grid: { left: 12, right: 20, top: 12, bottom: 20, containLabel: true },
    xAxis: {
      type: 'value',
      axisLabel: { formatter: (v: number) => euroKurz(v) },
    },
    yAxis: {
      type: 'category',
      data: top.map((b) => `${b.code} · ${b.name}`),
      axisLabel: { width: 210, overflow: 'truncate' },
    },
    series: [
      {
        type: 'bar',
        data: top.map((b) => b.summe),
        itemStyle: { color: KATEGORIE_FARBEN[0], borderRadius: [0, 4, 4, 0] },
      },
    ],
  }
})

const chartHoehe = computed(() => `${Math.max(200, bereichsSummen.value.length * 36 + 50)}px`)
</script>

<template>
  <div class="mm-seite">
    <PageIntro
      titel="Zuschüsse durchsuchen"
      beschreibung="Wohin fließen Förderungen und Zuwendungen an Vereine, freie Träger und Initiativen? Die Tabelle macht Empfänger, Zweck und Produktzuordnung durchsuchbar."
    />

    <wa-callout variant="neutral" appearance="outlined">
      <wa-icon slot="icon" name="circle-info" aria-hidden="true"></wa-icon>
      <div>
        <strong>Ansatz 2025 (öffentliche Vorlage 2025/0018, Stand vor Magistrat).</strong> Gezeigt
        werden eindeutig zuordenbare Tabellenzeilen. Für 2027 liegt noch keine öffentliche
        Empfängerliste vor.
        <a :href="GRANT_SOURCE" target="_blank" rel="noopener">
          Originaltabelle öffnen
          <span class="mm-visually-hidden">(öffnet in neuem Tab)</span>
          <wa-icon name="arrow-up-right-from-square" aria-hidden="true"></wa-icon>
        </a>
      </div>
    </wa-callout>

    <wa-card class="mm-kennzahlen-band">
      <dl class="mm-kennzahlen">
        <div class="mm-kennzahl">
          <dt>Auswahl (gefiltert)</dt>
          <dd>{{ euroKurz(auswahlSumme) }}</dd>
          <dd class="mm-kennzahl__zusatz">
            {{ euro(auswahlSumme) }} · {{ zahl(gefiltert.length) }} Positionen
          </dd>
        </div>
        <div class="mm-kennzahl">
          <dt>Gesamtsumme (Ansatz 2025)</dt>
          <dd>{{ euroKurz(gesamtSumme) }}</dd>
          <dd class="mm-kennzahl__zusatz">
            {{ euro(gesamtSumme) }} · {{ zahl(zeilen.length) }} Positionen gesamt
          </dd>
        </div>
        <div class="mm-kennzahl">
          <dt>Anteil der Auswahl</dt>
          <dd>{{ gesamtSumme > 0 ? prozent(auswahlSumme / gesamtSumme) : '0 %' }}</dd>
          <dd class="mm-kennzahl__zusatz">
            {{ hatAktiveFilter ? 'auf Basis der aktiven Filter' : 'alle Positionen angezeigt' }}
          </dd>
        </div>
      </dl>
    </wa-card>

    <ChartCard
      v-if="bereichsSummen.length"
      titel="Größte Aufgabenbereiche in der Auswahl"
      beschreibung="Summierte Zuschüsse der aktuell gefilterten Positionen nach Aufgabenbereich (Top 8)."
      :quelle="QUELLE_2025"
    >
      <BaseChart
        :option="bereichsChart"
        :hoehe="chartHoehe"
        beschreibung="Balkendiagramm der größten Aufgabenbereiche nach Zuschusssumme in der aktuellen Auswahl."
      />
    </ChartCard>

    <ChartCard
      titel="Zuschussliste im Detail"
      beschreibung="Alle erfassten Positionen aus dem Ansatz 2025 mit direktem Link auf die jeweilige PDF-Seite."
      :quelle="QUELLE_2025"
    >
      <div class="mm-filter">
        <wa-input
          label="Suche (Empfänger, Zweck, Produkt)"
          placeholder="z. B. Sport, Theater, Kita"
          :value="suche"
          clearable
          @input="suche = wertVon($event)"
        ></wa-input>

        <wa-select
          label="Aufgabenbereich"
          :value="bereichFilter"
          @change="bereichFilter = wertVon($event)"
        >
          <wa-option value="alle">Alle Aufgabenbereiche</wa-option>
          <wa-option v-for="a in areas" :key="a.code" :value="a.code">
            {{ a.code }} · {{ a.name }}
          </wa-option>
        </wa-select>

        <wa-select
          label="Sortierung"
          :value="sortierung"
          @change="sortierung = wertVon($event) === 'name' ? 'name' : 'betrag'"
        >
          <wa-option value="betrag">Höchster Betrag</wa-option>
          <wa-option value="name">Empfänger (A–Z)</wa-option>
        </wa-select>
      </div>

      <div class="zu-treffer" role="status">
        <span>
          {{ zahl(gefiltert.length) }} Positionen · Summe {{ euro(auswahlSumme) }}
        </span>
        <wa-button
          v-if="hatAktiveFilter"
          size="small"
          variant="neutral"
          appearance="outlined"
          @click="filterZuruecksetzen"
        >
          Filter zurücksetzen
        </wa-button>
      </div>

      <DatenTabelle v-if="gefiltert.length" beschriftung="Zuschüsse Ansatz 2025">
        <thead>
          <tr>
            <th scope="col">Empfänger</th>
            <th scope="col">Zweck &amp; Bereich</th>
            <th scope="col">Bindung</th>
            <th scope="col" class="mm-zahl">Ansatz 2025</th>
            <th scope="col">Beleg</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="z in gefiltert" :key="z.key">
            <th scope="row">{{ z.empfaenger }}</th>
            <td>
              <div>{{ z.zweck }}</div>
              <small class="zu-subinfo">{{ z.bereichCode }} {{ z.bereichLabel }} · {{ z.produkt }}</small>
            </td>
            <td>
              <wa-tag v-if="z.bindung" size="small" variant="neutral">{{ z.bindung }}</wa-tag>
            </td>
            <td class="mm-zahl">{{ euro(z.betrag) }}</td>
            <td>
              <a
                v-if="z.seite"
                :href="`${GRANT_SOURCE}#page=${z.seite}`"
                target="_blank"
                rel="noopener"
              >
                S. {{ z.seite }}
                <span class="mm-visually-hidden">(PDF, öffnet in neuem Tab)</span>
              </a>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colspan="3">Summe der Auswahl ({{ zahl(gefiltert.length) }} Positionen)</th>
            <td class="mm-zahl">{{ euro(auswahlSumme) }}</td>
            <td></td>
          </tr>
        </tfoot>
      </DatenTabelle>

      <wa-callout v-else variant="neutral" appearance="outlined">
        Keine Zuschusspositionen für diese Filterkombination gefunden.
      </wa-callout>
    </ChartCard>
  </div>
</template>

<style scoped>
.mm-kennzahlen-band {
  width: 100%;
  border-color: var(--wa-color-brand-fill-quiet);
}

.mm-kennzahlen {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: var(--wa-space-l);
  margin: 0;
}

.mm-kennzahl dt {
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-s);
}

.mm-kennzahl dd {
  margin: var(--wa-space-2xs) 0 0;
  font-size: var(--wa-font-size-2xl);
  font-weight: var(--wa-font-weight-bold);
  font-variant-numeric: tabular-nums;
}

.mm-kennzahl dd.mm-kennzahl__zusatz {
  font-size: var(--wa-font-size-s);
  font-weight: var(--wa-font-weight-normal);
  color: var(--wa-color-text-quiet);
}

.mm-filter {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: var(--wa-space-m);
  margin-bottom: var(--wa-space-m);
}

.zu-treffer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wa-space-s);
  margin-bottom: var(--wa-space-m);
  font-size: var(--wa-font-size-s);
  color: var(--wa-color-text-quiet);
}

.zu-subinfo {
  display: block;
  margin-top: var(--wa-space-3xs);
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-xs);
}
</style>
