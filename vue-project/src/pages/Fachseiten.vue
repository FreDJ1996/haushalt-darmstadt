<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import type { EChartsOption } from 'echarts'
import { euro } from '@/charts/format'
import BaseChart from '@/components/ui/BaseChart.vue'
import groups from '@/data/da-gruppen.json'
import products from '@/data/da-produkte.json'
import grants from '@/data/da-zuschuesse.json'
import areas from '@/data/da-bereiche.json'
import map from '@/data/da-karte.json'
import { source } from '@/data/darmstadt'
const book = 'https://mandari.de/insight/dokumente/b69a3f00-ee86-5866-8369-9051347364d0/preview/'
const grantSource =
  'https://mandari.de/insight/dokumente/1838cc35-ffbd-5415-9d33-d961412d63f0/preview/'
const route = useRoute(),
  query = ref(''),
  filter = ref('alle'),
  sort = ref('betrag'),
  district = ref(map[0]!.name)
watch(
  () => route.name,
  () => {
    query.value = ''
    filter.value = 'alle'
  },
)
const matches = (text: string) =>
  text.toLocaleLowerCase('de').includes(query.value.toLocaleLowerCase('de').trim())
const grantRows = computed(() =>
  grants
    .filter(
      (g) =>
        matches(g.name + ' ' + g.zweck + ' ' + g.produkt) &&
        (filter.value === 'alle' || g.area === filter.value),
    )
    .sort((a, b) =>
      sort.value === 'betrag' ? b.wert - a.wert : a.name.localeCompare(b.name, 'de'),
    ),
)
const personRows = computed(() =>
  groups
    .filter(
      (g) => matches(g.name + ' ' + g.code) && (filter.value === 'alle' || g.area === filter.value),
    )
    .sort((a, b) => (b.personal ?? 0) - (a.personal ?? 0)),
)
const place = computed(() => map.find((d) => d.name === district.value)!)
const timeline = [
  { year: 2023, stage: 'Vorläufiges Ist', value: -56775828 },
  { year: 2024, stage: 'Ansatz', value: -29507333 },
  { year: 2025, stage: 'Ansatz', value: -36076029 },
  { year: 2026, stage: 'Ansatz', value: -30797003 },
  { year: 2027, stage: 'Finanzplanung', value: -21841782 },
  { year: 2028, stage: 'Finanzplanung', value: -14898366 },
  { year: 2029, stage: 'Finanzplanung', value: 4496092 },
]
const chart = computed<EChartsOption>(() => ({
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: timeline.map((r) => String(r.year)) },
  yAxis: { type: 'value', name: 'Mio. €' },
  series: [
    {
      type: 'bar',
      data: timeline.map((r) => ({
        value: r.value / 1e6,
        itemStyle: { color: r.value < 0 ? '#ab452a' : '#008456' },
      })),
    },
  ],
}))
const words = [
  ['Ansatz', 'Betrag, mit dem ein Haushaltsjahr geplant wird.'],
  ['Finanzplanung', 'Mehrjähriger Ausblick im jeweiligen Haushaltsplan.'],
  ['Ertrag', 'Wertzuwachs des Haushaltsjahres. Die Zahlung kann in einem anderen Jahr erfolgen.'],
  ['Aufwand', 'Werteverzehr in einem Haushaltsjahr, etwa durch Personal oder Abschreibungen.'],
  [
    'Ordentliches Ergebnis',
    'Saldo der ordentlichen Erträge und Aufwendungen einschließlich Finanzergebnis.',
  ],
  ['Jahresergebnis', 'Ordentliches und außerordentliches Ergebnis zusammen.'],
  [
    'Rücklage',
    'Bestand auf der Eigenkapitalseite der Bilanz. Die Verfügbarkeit von Zahlungsmitteln wird gesondert geplant.',
  ],
  [
    'Produktbereich',
    'Fasst verwandte kommunale Aufgaben zusammen. Produktgruppen gliedern diese weiter.',
  ],
  [
    'Vollzeitäquivalent (VZÄ)',
    'Arbeitszeit in Einheiten einer Vollzeitstelle. Zwei halbe Stellen entsprechen einem VZÄ.',
  ],
  [
    'Zuschussbedarf',
    'In den Spielen die Differenz aus höheren ordentlichen Aufwendungen und niedrigeren ordentlichen Erträgen.',
  ],
  [
    'Investition',
    'Auszahlung für einen Vermögenswert. Abschreibungen verteilen den Werteverzehr über seine Nutzungsdauer.',
  ],
]
const pool = areas
  .map((a) => ({ name: a.name, bedarf: -(a.values['Ordentliches Ergebnis'][1] ?? 0) }))
  .filter((a) => a.bedarf > 0)
const left = ref(pool[0]!),
  right = ref(pool[1]!),
  streak = ref(0),
  answered = ref<boolean | null>(null)
function next() {
  const other = pool.filter((x) => x !== right.value && x.bedarf !== right.value.bedarf)
  left.value = right.value
  right.value = other[Math.floor(Math.random() * other.length)]!
  answered.value = null
}
function guess(more: boolean) {
  answered.value = more === right.value.bedarf > left.value.bedarf
  streak.value = answered.value ? streak.value + 1 : 0
}
next()
</script>
<template>
  <section class="mm-seite da-catalog">
    <template v-if="route.name === 'jahresergebnis'"
      ><h1>Jahresergebnis und Rücklagen</h1>
      <p>
        Ergebnis vor internen Leistungsbeziehungen. 2027–2029 sind frühere Planungen aus dem
        Doppelhaushalt.
      </p>
      <BaseChart
        :option="chart"
        beschreibung="Jahresergebnis in Millionen Euro; Einzelwerte in der Tabelle."
      />
      <div class="da-scroll">
        <table>
          <thead>
            <tr>
              <th>Jahr</th>
              <th>Stand</th>
              <th>Jahresergebnis</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in timeline" :key="r.year">
              <td>{{ r.year }}</td>
              <td>{{ r.stage }}</td>
              <td>{{ euro(r.value) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>Ordentliche Ergebnisrücklage</h2>
      <p>
        Anfang 2024 waren 26,685 Mio. € ausgewiesen. Für Anfang und Ende 2026 wurde jeweils ein
        Stand von 0 € erwartet. Eine belastbare Fortschreibung für 2027 liegt hier nicht vor.
      </p>
      <a :href="source">Änderungsvorlage 2026/0036 · Anlage 2, PDF-Seiten 8 und 27 ↗</a></template
    >
    <template v-else-if="String(route.name).startsWith('stellenplan')"
      ><h1>Personal und Stellenplan</h1>
      <p>
        Produktbuch 2025/26, ursprünglicher Stand vor Magistrat. Die Planung 2026 nennt 2.707 VZÄ in
        der Kernverwaltung und 420 VZÄ in den Eigenbetrieben ohne EAD. Für dieselbe Abgrenzung sind
        3.360 Personen angegeben.
      </p>
      <p><a :href="book + '#page=64'">Personalbestand · Produktbuch, PDF-Seite 64 ↗</a></p>
      <h2>Personalaufwand nach Produktgruppe · 2026</h2>
      <p>
        Aus dem Teilergebnishaushalt, Zeile 11. Für eine Gliederung nach Besoldungs- und
        Entgeltgruppen 2027 fehlt ein öffentlich belegter aggregierter Stellenplan.
      </p>
      <label>Produktgruppe suchen<input v-model="query" type="search" /></label
      ><label
        >Bereich<select v-model="filter">
          <option value="alle">Alle Bereiche</option>
          <option v-for="a in areas" :value="a.code" :key="a.code">{{ a.name }}</option>
        </select></label
      >
      <div class="da-scroll">
        <table>
          <thead>
            <tr>
              <th>Gruppe</th>
              <th>Personalaufwand</th>
              <th>Beleg</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="g in personRows" :key="g.code">
              <th>{{ g.code }} · {{ g.name }}</th>
              <td>{{ g.personal == null ? 'Keine Betragsangabe' : euro(g.personal) }}</td>
              <td>
                <a :href="book + '#page=' + g.page">S. {{ g.page }}</a>
              </td>
            </tr>
          </tbody>
        </table>
      </div></template
    >
    <template v-else-if="route.name === 'zuschuesse'"
      ><h1>Zuschüsse durchsuchen</h1>
      <p>
        Ansatz 2025, öffentliche Anlage zur Vorlage 2025/0018, Stand vor Magistrat. Gezeigt werden
        eindeutig zuordenbare Tabellenzeilen. Die vollständige Liste steht im Original. Für 2027
        fehlt eine öffentliche Empfängerliste.
      </p>
      <label>Empfänger, Zweck oder Produkt<input v-model="query" type="search" /></label
      ><label
        >Aufgabenbereich<select v-model="filter">
          <option value="alle">Alle</option>
          <option v-for="a in areas" :key="a.code" :value="a.code">{{ a.name }}</option>
        </select></label
      ><label
        >Sortierung<select v-model="sort">
          <option value="betrag">Höchster Betrag</option>
          <option value="name">Name</option>
        </select></label
      >
      <p>
        {{ grantRows.length }} Positionen · Summe der Auswahl
        {{ euro(grantRows.reduce((s, g) => s + g.wert, 0)) }}
      </p>
      <div class="da-scroll">
        <table>
          <thead>
            <tr>
              <th>Empfänger</th>
              <th>Zweck</th>
              <th>Ansatz 2025</th>
              <th>Beleg</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(g, i) in grantRows" :key="i">
              <th>{{ g.name }}</th>
              <td>{{ g.zweck }}</td>
              <td>{{ euro(g.wert) }}</td>
              <td>
                <a :href="grantSource + '#page=' + g.seite">S. {{ g.seite }}</a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <a :href="grantSource">Originaltabelle öffnen ↗</a></template
    >
    <template v-else-if="route.name === 'bezirke'"
      ><h1>Die neun Stadtteile</h1>
      <p>
        Stadtteil auswählen, um Bevölkerung und belegte Ansätze der örtlichen Bezirksverwaltung zu
        sehen.
      </p>
      <label
        >Stadtteil<select v-model="district">
          <option v-for="d in map" :key="d.name">{{ d.name }}</option>
        </select></label
      ><svg viewBox="162 127 282 357" width="520" aria-label="Karte der statistischen Stadtteile">
        <path
          v-for="d in map"
          :key="d.name"
          :d="d.path"
          :fill="district === d.name ? '#b0440a' : '#87b8cb'"
          stroke="white"
          fill-rule="evenodd"
          style="cursor: pointer"
          @click="district = d.name"
        >
          <title>{{ d.name }}</title>
        </path>
      </svg>
      <h2>{{ place.name }}</h2>
      <p>Bevölkerung 2025: {{ place.population.toLocaleString('de-DE') }} Menschen.</p>
      <p v-if="place.cost != null">
        Aufwand des Produkts Bezirksverwaltung im ursprünglichen Ansatz 2026:
        {{ euro(place.cost) }}.
        <a :href="book + '#page=' + place.page">Produktbuch S. {{ place.page }}</a>
      </p>
      <p v-else>Kein gesonderter Ansatz einer Bezirksverwaltung in der erfassten Tabelle.</p>
      <p>
        Stadtweite Leistungen sind nicht räumlich aufgeteilt. Die Zahlen bilden daher keinen
        gesamten Stadtteilhaushalt.
      </p>
      <a href="https://opendata.darmstadt.de/dataset/statistische-stadtteile-darmstadt"
        >Geometrien: Wissenschaftsstadt Darmstadt ↗</a
      >
      ·
      <a
        href="https://github.com/FreDJ1996/darmstadt-kommunaldaten/blob/main/data/statistik/pdfs/ZahlenInKuerze2026.pdf"
        >Zahlen in Kürze 2026, S. 2 ↗</a
      ></template
    >
    <template v-else-if="route.name === 'mehr-oder-weniger'"
      ><h1>Schätzduell</h1>
      <p>
        Welcher Aufgabenbereich braucht laut mittelfristiger Planung 2027 mehr Geld aus allgemeinen
        Mitteln?
      </p>
      <div class="keyfig">
        <article>
          {{ left.name }}<strong>{{ euro(left.bedarf) }}</strong>
        </article>
        <article>
          {{ right.name }}<strong>{{ answered === null ? '?' : euro(right.bedarf) }}</strong>
        </article>
      </div>
      <div v-if="answered === null">
        <button @click="guess(true)">Rechts mehr</button>
        <button @click="guess(false)">Rechts weniger</button>
      </div>
      <div v-else role="status">
        <p>{{ answered ? 'Richtig!' : 'Diesmal daneben.' }} Serie: {{ streak }}</p>
        <button @click="next">Nächste Runde →</button>
      </div>
      <p>
        Grundlage: negatives ordentliches Ergebnis je Produktbereich.
        <a href="https://www.darmstadt.de/rathaus/politik/haushalt-und-finanzen"
          >IKVS Darmstadt ↗</a
        >
      </p></template
    >
    <template v-else-if="route.name === 'glossar'"
      ><h1>Haushaltsglossar</h1>
      <label>Begriff oder Aufgabe suchen<input type="search" v-model="query" /></label>
      <dl>
        <template
          v-for="[word, definition] in words.filter((r) => matches(r.join(' ')))"
          :key="word"
          ><dt>
            <strong>{{ word }}</strong>
          </dt>
          <dd>{{ definition }}</dd></template
        >
      </dl>
      <h2>Produktkatalog · 68 Gruppen und 157 Produkte</h2>
      <details
        v-for="g in groups.filter(
          (g) =>
            matches(g.name + ' ' + g.code) ||
            products.some((p) => p.group === g.code && matches(p.name + ' ' + p.code)),
        )"
        :key="g.code"
      >
        <summary>{{ g.code }} · {{ g.name }}</summary>
        <ul>
          <li v-for="p in products.filter((p) => p.group === g.code)" :key="p.code">
            <a :href="book + '#page=' + p.page">{{ p.code }} · {{ p.name }} (S. {{ p.page }})</a>
          </li>
        </ul>
      </details>
    </template>
    <template v-else
      ><h1>Neuigkeiten zum Haushalt</h1>
      <h2>Haushaltsberatungen 2027</h2>
      <p>
        Am 22. September 2026 kündigte die Stadt eine Einbringung am 15. Dezember an. Der damalige
        Zwischenstand von rund 110 Mio. € Plandefizit ist separat von der früheren Finanzplanung zu
        lesen.
      </p>
      <a
        href="https://www.darmstadt.de/presseportal/pressemitteilungen/einzelansicht/haushaltsberatungen-2027-werden-zeitlich-angepasst"
        >Städtische Mitteilung ↗</a
      ></template
    >
  </section>
</template>
