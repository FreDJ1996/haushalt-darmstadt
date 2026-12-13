<script setup lang="ts">
/**
 * Personal und Stellenplan der Wissenschaftsstadt Darmstadt.
 *
 * Zeigt die Eckwerte aus dem Produktbuch 2025/26 (Stand vor Magistrat),
 * ein Ranking der 15 personalintensivsten Produktgruppen sowie die
 * durchsuchbare Tabelle aller 68 Produktgruppen nach Personalaufwand.
 */
import { computed, ref } from 'vue'
import type { EChartsOption } from 'echarts'
import PageIntro from '@/components/ui/PageIntro.vue'
import ChartCard from '@/components/ui/ChartCard.vue'
import BaseChart from '@/components/ui/BaseChart.vue'
import DatenTabelle from '@/components/ui/DatenTabelle.vue'
import GlossarBegriff from '@/components/ui/GlossarBegriff.vue'
import { euro, euroKurz, zahl } from '@/charts/format'
import { KATEGORIE_FARBEN } from '@/charts/echartsTheme'
import groups from '@/data/da-gruppen.json'
import areas from '@/data/da-bereiche.json'

const PRODUCT_BOOK_PDF =
  'https://mandari.de/insight/dokumente/b69a3f00-ee86-5866-8369-9051347364d0/preview/'
const QUELLE_PRODUKTBUCH =
  'Produktbuch 2025/26 (Stand vor Magistrat) · Teilergebnishaushalt Zeile 11'

const areaNames = new Map(areas.map((a) => [a.code, a.name]))

const suche = ref('')
const bereichFilter = ref('alle')
const sortierung = ref<'personal' | 'code'>('personal')

const wertVon = (ereignis: Event): string => (ereignis.target as HTMLInputElement).value ?? ''

const top15 = computed(() =>
  [...groups]
    .filter((g) => g.personal != null && g.personal > 0)
    .sort((a, b) => (b.personal ?? 0) - (a.personal ?? 0))
    .slice(0, 15),
)

const top15Chart = computed<EChartsOption>(() => {
  const umgekehrt = [...top15.value].reverse()
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: unknown) => {
        const p = (Array.isArray(params) ? params[0] : params) as { dataIndex?: number }
        const g = umgekehrt[p.dataIndex ?? 0]
        if (!g) return ''
        const bereich = areaNames.get(g.area) ?? g.area
        return `<strong>${g.code} · ${g.name}</strong><br>${bereich}<br>Personalaufwand 2026: ${euro(g.personal ?? 0)}`
      },
    },
    grid: { left: 12, right: 24, top: 12, bottom: 24, containLabel: true },
    xAxis: {
      type: 'value',
      axisLabel: { formatter: (v: number) => euroKurz(v) },
    },
    yAxis: {
      type: 'category',
      data: umgekehrt.map((g) => `${g.code} · ${g.name}`),
      axisLabel: { width: 220, overflow: 'truncate' },
    },
    series: [
      {
        name: 'Personalaufwand 2026',
        type: 'bar',
        data: umgekehrt.map((g) => g.personal ?? 0),
        itemStyle: { color: KATEGORIE_FARBEN[0], borderRadius: [0, 4, 4, 0] },
      },
    ],
  }
})

const gefilterteGruppen = computed(() => {
  const q = suche.value.toLocaleLowerCase('de').trim()
  return groups
    .filter((g) => {
      if (bereichFilter.value !== 'alle' && g.area !== bereichFilter.value) return false
      if (!q) return true
      const bereich = areaNames.get(g.area) ?? ''
      return `${g.code} ${g.name} ${bereich}`.toLocaleLowerCase('de').includes(q)
    })
    .sort((a, b) =>
      sortierung.value === 'code'
        ? a.code.localeCompare(b.code, 'de')
        : (b.personal ?? -1) - (a.personal ?? -1),
    )
})

const gesamtPersonal = computed(() =>
  groups.reduce((sum, g) => sum + (g.personal ?? 0), 0),
)
const auswahlPersonal = computed(() =>
  gefilterteGruppen.value.reduce((sum, g) => sum + (g.personal ?? 0), 0),
)

const hatAktiveFilter = computed(() => suche.value.trim() !== '' || bereichFilter.value !== 'alle')

function filterZuruecksetzen(): void {
  suche.value = ''
  bereichFilter.value = 'alle'
}
</script>

<template>
  <div class="mm-seite">
    <PageIntro
      titel="Personal und Stellenplan"
      beschreibung="Wie verteilt sich der Personalaufwand der Stadt auf die 68 Produktgruppen, und welche Eckdaten nennt das Produktbuch zum Personalbestand?"
    />

    <wa-card class="mm-kennzahlen-band">
      <dl class="mm-kennzahlen">
        <div class="mm-kennzahl">
          <dt>Kernverwaltung (Planung 2026)</dt>
          <dd>2.707 <GlossarBegriff id="vzae">VZÄ</GlossarBegriff></dd>
          <dd class="mm-kennzahl__zusatz">Produktbuch 2025/26, Stand vor Magistrat</dd>
        </div>
        <div class="mm-kennzahl">
          <dt>Eigenbetriebe ohne EAD</dt>
          <dd>420 VZÄ</dd>
          <dd class="mm-kennzahl__zusatz">zusammen 3.127 VZÄ in dieser Abgrenzung</dd>
        </div>
        <div class="mm-kennzahl">
          <dt>Beschäftigte Personen</dt>
          <dd>3.360</dd>
          <dd class="mm-kennzahl__zusatz">
            <a :href="`${PRODUCT_BOOK_PDF}#page=64`" target="_blank" rel="noopener">
              Personalbestand · Produktbuch, PDF-Seite 64
              <span class="mm-visually-hidden">(öffnet in neuem Tab)</span>
              <wa-icon name="arrow-up-right-from-square" aria-hidden="true"></wa-icon>
            </a>
          </dd>
        </div>
      </dl>
    </wa-card>

    <wa-callout variant="neutral" appearance="outlined">
      <wa-icon slot="icon" name="circle-info" aria-hidden="true"></wa-icon>
      <div>
        <strong>Kein detaillierter Stellenplan 2026/2027 nach Entgeltgruppen:</strong> Ein
        aggregierter <GlossarBegriff id="stellenplan">Stellenplan</GlossarBegriff> 2026/2027 nach
        Besoldungs- und Entgeltgruppen liegt öffentlich noch nicht vor. Ausgewiesen werden daher die
        Personalaufwendungen je <GlossarBegriff id="produktgruppe">Produktgruppe</GlossarBegriff>
        aus dem Teilergebnishaushalt (Zeile 11, Ansatz 2026 vor Magistrat, Summe über alle
        Produktgruppen: {{ euroKurz(gesamtPersonal) }}).
      </div>
    </wa-callout>

    <ChartCard
      titel="Top 15 Produktgruppen nach Personalaufwand (2026)"
      beschreibung="Die 15 Produktgruppen mit den höchsten geplanten Personalaufwendungen laut Teilergebnishaushalt, Zeile 11."
      :quelle="QUELLE_PRODUKTBUCH"
    >
      <BaseChart
        :option="top15Chart"
        hoehe="500px"
        beschreibung="Waagerechtes Balkendiagramm der 15 Produktgruppen mit dem höchsten Personalaufwand 2026."
      />
    </ChartCard>

    <ChartCard
      titel="Alle 68 Produktgruppen im Überblick"
      beschreibung="Durchsuchbare Übersicht aller Produktgruppen aus dem Produktbuch 2025/26 mit Personalaufwand 2026 und direktem PDF-Beleg."
      :quelle="QUELLE_PRODUKTBUCH"
    >
      <div class="mm-filter">
        <wa-input
          label="Produktgruppe oder Code suchen"
          placeholder="z. B. 365, Kita, Feuerwehr"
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
          @change="sortierung = wertVon($event) === 'code' ? 'code' : 'personal'"
        >
          <wa-option value="personal">Höchster Personalaufwand</wa-option>
          <wa-option value="code">Produktgruppen-Nr.</wa-option>
        </wa-select>
      </div>

      <div class="sp-treffer" role="status">
        <span>
          {{ zahl(gefilterteGruppen.length) }} von {{ zahl(groups.length) }} Produktgruppen ·
          Personalaufwand {{ euro(auswahlPersonal) }}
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

      <DatenTabelle
        v-if="gefilterteGruppen.length"
        beschriftung="Personalaufwand 2026 nach Produktgruppe"
      >
        <thead>
          <tr>
            <th scope="col">Produktgruppe</th>
            <th scope="col">Aufgabenbereich</th>
            <th scope="col" class="mm-zahl">Personalaufwand 2026</th>
            <th scope="col">Beleg</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="g in gefilterteGruppen" :key="g.code">
            <th scope="row">
              <span class="sp-code">{{ g.code }}</span> {{ g.name }}
            </th>
            <td>{{ g.area }} · {{ areaNames.get(g.area) ?? g.area }}</td>
            <td class="mm-zahl">
              {{ g.personal == null ? 'Keine Betragsangabe' : euro(g.personal) }}
            </td>
            <td>
              <a :href="`${PRODUCT_BOOK_PDF}#page=${g.page}`" target="_blank" rel="noopener">
                S. {{ g.page }}
                <span class="mm-visually-hidden">(PDF, öffnet in neuem Tab)</span>
              </a>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colspan="2">
              Summe der Auswahl ({{ zahl(gefilterteGruppen.length) }} Produktgruppen)
            </th>
            <td class="mm-zahl">{{ euro(auswahlPersonal) }}</td>
            <td></td>
          </tr>
        </tfoot>
      </DatenTabelle>

      <wa-callout v-else variant="neutral" appearance="outlined">
        Keine Produktgruppe passt zu dieser Suche.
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

.mm-kennzahl__zusatz a {
  color: var(--wa-color-brand-fill-loud);
}

.mm-kennzahl__zusatz wa-icon {
  font-size: 0.85em;
  margin-left: 0.15em;
}

.mm-filter {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: var(--wa-space-m);
  margin-bottom: var(--wa-space-m);
}

.sp-treffer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wa-space-s);
  margin-bottom: var(--wa-space-m);
  font-size: var(--wa-font-size-s);
  color: var(--wa-color-text-quiet);
}

.sp-code {
  display: inline-block;
  min-width: 2.5rem;
  font-family: var(--wa-font-family-code);
  color: var(--wa-color-text-quiet);
}
</style>
