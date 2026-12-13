<script setup lang="ts">
/**
 * Jahresergebnis und Rücklagen der Wissenschaftsstadt Darmstadt.
 *
 * Zeigt die Zeitreihe 2023–2029 aus dem Doppelhaushalt / der Änderungsvorlage
 * 2026/0036 sowie den Stand der ordentlichen Ergebnisrücklage.
 */
import { computed } from 'vue'
import type { EChartsOption } from 'echarts'
import PageIntro from '@/components/ui/PageIntro.vue'
import ChartCard from '@/components/ui/ChartCard.vue'
import BaseChart from '@/components/ui/BaseChart.vue'
import DatenTabelle from '@/components/ui/DatenTabelle.vue'
import GlossarBegriff from '@/components/ui/GlossarBegriff.vue'
import { euro, euroKurz } from '@/charts/format'
import { POL_FARBEN } from '@/charts/echartsTheme'
import { result, source } from '@/data/darmstadt'

interface ZeitreihePunkt {
  year: number
  stage: string
  value: number
}

const TIMELINE: readonly ZeitreihePunkt[] = [
  { year: 2023, stage: 'Vorläufiges Ist', value: -56_775_828 },
  { year: 2024, stage: 'Ansatz', value: -29_507_333 },
  { year: 2025, stage: 'Ansatz', value: -36_076_029 },
  { year: 2026, stage: 'Ansatz', value: -30_797_003 },
  { year: 2027, stage: 'Finanzplanung', value: -21_841_782 },
  { year: 2028, stage: 'Finanzplanung', value: -14_898_366 },
  { year: 2029, stage: 'Finanzplanung', value: 4_496_092 },
]

const FIPLA_2027 = TIMELINE.find((p) => p.year === 2027)!.value
const ZEITREIHE_QUELLE = 'Änderungsvorlage 2026/0036 · Anlage 2, PDF-Seiten 8 und 27'

const vorzeichen = (wert: number): string => (wert > 0 ? `+${euro(wert)}` : euro(wert))

const zeitreiheChart = computed<EChartsOption>(() => ({
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'shadow' },
    formatter: (params: unknown) => {
      const eintrag = (Array.isArray(params) ? params[0] : params) as { dataIndex?: number }
      const punkt = TIMELINE[eintrag.dataIndex ?? 0]
      if (!punkt) return ''
      return `<strong>${punkt.year} (${punkt.stage})</strong><br>Jahresergebnis: ${vorzeichen(punkt.value)}`
    },
  },
  grid: { left: 16, right: 16, top: 28, bottom: 28, containLabel: true },
  xAxis: {
    type: 'category',
    data: TIMELINE.map((r) => `${r.year}\n${r.stage}`),
    axisLabel: { interval: 0, lineHeight: 16 },
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      formatter: (wert: number) => euroKurz(wert),
    },
  },
  series: [
    {
      name: 'Jahresergebnis',
      type: 'bar',
      data: TIMELINE.map((r) => ({
        value: r.value,
        itemStyle: {
          color: r.value < 0 ? POL_FARBEN.negativ : POL_FARBEN.positiv,
          borderRadius: r.value < 0 ? [0, 0, 4, 4] : [4, 4, 0, 0],
        },
      })),
      markLine: {
        silent: true,
        symbol: 'none',
        lineStyle: { color: POL_FARBEN.neutral, type: 'dashed' },
        label: { formatter: 'Ausgleich (0 €)', position: 'insideEndTop' },
        data: [{ yAxis: 0 }],
      },
    },
  ],
}))

const chartBeschreibung =
  'Säulendiagramm des Darmstädter Jahresergebnisses von 2023 (vorläufiges Ist −56,8 Mio. €) bis zur Finanzplanung 2029 (+4,5 Mio. €). Alle Einzelwerte stehen in der Tabelle unter dem Diagramm.'
</script>

<template>
  <div class="mm-seite">
    <PageIntro
      titel="Jahresergebnis und Rücklagen"
      beschreibung="Wie entwickelt sich das Darmstädter Jahresergebnis über die Jahre? Die Zahlen stammen aus dem Doppelhaushalt 2025/26 in der Fassung der Änderungsvorlage 2026/0036 (vor internen Leistungsbeziehungen)."
    />

    <wa-card class="mm-kennzahlen-band">
      <dl class="mm-kennzahlen">
        <div class="mm-kennzahl">
          <dt>Ansatz 2026 (<GlossarBegriff id="jahresergebnis">Jahresergebnis</GlossarBegriff>)</dt>
          <dd class="je-negativ">{{ euro(-30_797_003) }}</dd>
          <dd class="mm-kennzahl__zusatz">
            Ordentliches Ergebnis: {{ euro(result.a) }} (+4.500 € außerordentliches Ergebnis)
          </dd>
        </div>
        <div class="mm-kennzahl">
          <dt>Alte <GlossarBegriff id="finanzplanung">FiPla</GlossarBegriff> 2027</dt>
          <dd class="je-negativ">{{ euro(FIPLA_2027) }}</dd>
          <dd class="mm-kennzahl__zusatz">Ausblick vor Neuaufstellung 2027</dd>
        </div>
        <div class="mm-kennzahl">
          <dt><GlossarBegriff id="ergebnisruecklage">Ergebnisrücklage</GlossarBegriff> 2026</dt>
          <dd>0 €</dd>
          <dd class="mm-kennzahl__zusatz">Anfang 2024 noch 26,685 Mio. €</dd>
        </div>
      </dl>
    </wa-card>

    <ChartCard
      titel="Jahresergebnis 2023 bis 2029"
      beschreibung="Ergebnis vor internen Leistungsbeziehungen. Die Werte für 2027 bis 2029 geben die frühere Finanzplanung aus dem Doppelhaushalt 2025/26 wieder; ab September 2026 meldete die Stadt für 2027 deutlich höhere Defiziterwartungen."
      :quelle="ZEITREIHE_QUELLE"
    >
      <div class="je-legende" aria-hidden="true">
        <span><i :style="{ background: POL_FARBEN.negativ }"></i> Fehlbetrag (Defizit)</span>
        <span><i :style="{ background: POL_FARBEN.positiv }"></i> Überschuss</span>
      </div>

      <BaseChart :option="zeitreiheChart" hoehe="360px" :beschreibung="chartBeschreibung" />

      <p class="je-quelle-link">
        <a :href="source" target="_blank" rel="noopener">
          {{ ZEITREIHE_QUELLE }}
          <span class="mm-visually-hidden">(öffnet in neuem Tab)</span>
          <wa-icon name="arrow-up-right-from-square" aria-hidden="true"></wa-icon>
        </a>
      </p>

      <wa-details summary="Werte als Tabelle" class="mm-tabelle-details">
        <DatenTabelle beschriftung="Darmstädter Jahresergebnis 2023 bis 2029">
          <thead>
            <tr>
              <th scope="col">Jahr</th>
              <th scope="col">Planungsstand</th>
              <th scope="col" class="mm-zahl">Jahresergebnis</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in TIMELINE" :key="r.year">
              <th scope="row">{{ r.year }}</th>
              <td>{{ r.stage }}</td>
              <td class="mm-zahl" :class="r.value < 0 ? 'je-negativ' : 'je-positiv'">
                {{ vorzeichen(r.value) }}
              </td>
            </tr>
          </tbody>
        </DatenTabelle>
      </wa-details>
    </ChartCard>

    <wa-card class="mm-card">
      <div slot="header" class="je-card-kopf">
        <h2>Ordentliche Ergebnisrücklage</h2>
        <p>Eigenkapitalpolster zum Ausgleich von Fehlbeträgen im Ergebnishaushalt</p>
      </div>

      <div class="je-ruecklage">
        <dl class="je-ruecklage__kennzahlen">
          <div>
            <dt>Stand Anfang 2024</dt>
            <dd>26,685 Mio. €</dd>
          </div>
          <div>
            <dt>Erwarteter Stand Anfang 2026</dt>
            <dd>0 €</dd>
          </div>
          <div>
            <dt>Erwarteter Stand Ende 2026</dt>
            <dd>0 €</dd>
          </div>
        </dl>

        <p>
          Die <GlossarBegriff id="ergebnisruecklage">ordentliche Ergebnisrücklage</GlossarBegriff>
          lag Anfang 2024 bei 26,685 Mio. €. Nach den Fehlbeträgen 2024 und 2025 wurde für Anfang
          und Ende 2026 jeweils ein Stand von 0 € erwartet. Eine belastbare öffentliche
          Fortschreibung für das Haushaltsjahr 2027 liegt noch nicht vor.
        </p>

        <wa-callout variant="neutral" appearance="outlined">
          <wa-icon slot="icon" name="circle-info" aria-hidden="true"></wa-icon>
          Ohne verfügbare Ergebnisrücklage können neue Fehlbeträge nicht mehr aus dem Polster
          früherer Überschüsse ausgeglichen werden. Bleibt der Haushalt unausgeglichen, greifen die
          Regeln zum <GlossarBegriff id="haushaltssicherungskonzept">HSK</GlossarBegriff> nach § 92a
          HGO.
        </wa-callout>
      </div>

      <small slot="footer" class="je-footer">
        Quelle:
        <a :href="source" target="_blank" rel="noopener">
          {{ ZEITREIHE_QUELLE }}
          <span class="mm-visually-hidden">(öffnet in neuem Tab)</span>
          <wa-icon name="arrow-up-right-from-square" aria-hidden="true"></wa-icon>
        </a>
      </small>
    </wa-card>
  </div>
</template>

<style scoped>
.mm-card {
  width: 100%;
  border-color: var(--wa-color-brand-fill-quiet);
}

.mm-card::part(header),
.mm-card::part(footer) {
  border-color: var(--wa-color-brand-fill-quiet);
}

.je-card-kopf h2 {
  margin: 0;
  font-size: var(--wa-font-size-l);
  line-height: 1.3;
}

.je-card-kopf p {
  margin: var(--wa-space-2xs) 0 0;
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-s);
}

.mm-kennzahlen-band {
  width: 100%;
  border-color: var(--wa-color-brand-fill-quiet);
}

.mm-kennzahlen {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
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

.je-negativ {
  color: #a63414;
}

.je-positiv {
  color: #006e30;
}

.je-legende {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wa-space-m);
  margin-bottom: var(--wa-space-s);
  font-size: var(--wa-font-size-s);
  color: var(--wa-color-text-quiet);
}

.je-legende span {
  display: inline-flex;
  align-items: center;
  gap: var(--wa-space-2xs);
}

.je-legende i {
  display: inline-block;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 2px;
}

.je-quelle-link {
  margin: var(--wa-space-s) 0 0;
  font-size: var(--wa-font-size-s);
}

.je-quelle-link wa-icon,
.je-footer wa-icon {
  font-size: 0.85em;
  margin-left: 0.2em;
}

.mm-tabelle-details {
  margin-top: var(--wa-space-m);
}

.je-ruecklage {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-m);
}

.je-ruecklage p {
  margin: 0;
  max-width: var(--mm-lesebreite);
  line-height: 1.6;
}

.je-ruecklage__kennzahlen {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
  gap: var(--wa-space-m);
  margin: 0;
  padding: var(--wa-space-m);
  border-radius: var(--wa-border-radius-m);
  background: var(--wa-color-surface-lowered);
}

.je-ruecklage__kennzahlen dt {
  font-size: var(--wa-font-size-s);
  color: var(--wa-color-text-quiet);
}

.je-ruecklage__kennzahlen dd {
  margin: var(--wa-space-3xs) 0 0;
  font-size: var(--wa-font-size-xl);
  font-weight: var(--wa-font-weight-bold);
  font-variant-numeric: tabular-nums;
}

.je-footer {
  color: var(--wa-color-text-quiet);
}

.je-footer a {
  color: var(--wa-color-brand-fill-loud);
}
</style>
