<script setup lang="ts">
import { computed, ref } from 'vue'
import type { EChartsOption } from 'echarts'
import BaseChart from '@/components/ui/BaseChart.vue'
import areas from '@/data/da-bereiche.json'
import { euro } from '@/charts/format'
const year = ref(2027),
  area = ref('alle')
const rows = computed(() =>
  areas
    .filter((a) => area.value === 'alle' || a.code === area.value)
    .map((a) => ({
      code: a.code,
      name: a.name,
      inc: a.values['Gesamtbetrag der ordentlichen Erträge'][year.value - 2026] ?? 0,
      exp: a.values['Gesamtbetrag der ordentlichen Aufwendungen'][year.value - 2026] ?? 0,
    })),
)
const option = computed<EChartsOption>(() => {
  const nodes = new Set<string>(),
    links: { source: string; target: string; value: number }[] = []
  function link(source: string, target: string, value: number) {
    if (value > 0) {
      nodes.add(source)
      nodes.add(target)
      links.push({ source, target, value })
    }
  }
  for (const r of rows.value) {
    link('Ertrag ' + r.code, 'Gesamthaushalt', r.inc)
    link('Gesamthaushalt', 'Aufwand ' + r.code, r.exp)
  }
  const balance = rows.value.reduce((sum, r) => sum + r.inc - r.exp, 0)
  if (balance < 0) link('Fehlbetrag', 'Gesamthaushalt', -balance)
  else link('Gesamthaushalt', 'Überschuss', balance)
  return {
    tooltip: { trigger: 'item' },
    series: [
      {
        type: 'sankey',
        left: 8,
        right: 95,
        data: [...nodes].map((name) => ({ name })),
        links,
        lineStyle: { color: 'gradient', opacity: 0.45 },
        emphasis: { focus: 'adjacency' },
      },
    ],
  }
})
function selectNode(e: unknown) {
  const name = (e as { name?: string }).name ?? ''
  const m = /^(Ertrag|Aufwand) (\d{2})$/.exec(name)
  if (m) area.value = m[2]!
}
</script>
<template>
  <section class="mm-seite da-catalog">
    <h1>Einnahmen und Ausgaben</h1>
    <p>
      Erträge und Aufwendungen einschließlich Finanzpositionen. Die Breite zeigt den Betrag. Klicke
      einen Bereich im Diagramm oder wähle ihn aus.
    </p>
    <label
      >Jahr<select v-model.number="year">
        <option :value="2027">Finanzplanung 2027</option>
        <option :value="2026">Ansatz 2026</option>
      </select></label
    ><label
      >Aufgabenbereich<select v-model="area">
        <option value="alle">Alle Bereiche</option>
        <option v-for="a in areas" :key="a.code" :value="a.code">
          {{ a.code }} · {{ a.name }}
        </option>
      </select></label
    ><BaseChart
      :option="option"
      hoehe="460px"
      beschreibung="Ertrags- und Aufwandsströme; Beträge in der folgenden Tabelle."
      @chart-click="selectNode"
    />
    <div class="da-scroll">
      <table>
        <thead>
          <tr>
            <th>Aufgabenbereich</th>
            <th>Erträge</th>
            <th>Aufwendungen</th>
            <th>Saldo</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.code">
            <th>{{ r.code }} · {{ r.name }}</th>
            <td>{{ euro(r.inc) }}</td>
            <td>{{ euro(r.exp) }}</td>
            <td>{{ euro(r.inc - r.exp) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <a href="https://www.darmstadt.de/rathaus/politik/haushalt-und-finanzen"
      >Quelle: Interaktiver Haushalt Darmstadt 2025/26 ↗</a
    >
  </section>
</template>
