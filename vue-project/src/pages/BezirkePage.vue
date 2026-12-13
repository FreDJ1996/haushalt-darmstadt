<script setup lang="ts">
/**
 * Die neun statistischen Stadtteile Darmstadts: interaktive SVG-Karte,
 * Detailkarte zum ausgewählten Stadtteil sowie Vergleichstabelle.
 */
import { computed, ref } from 'vue'
import PageIntro from '@/components/ui/PageIntro.vue'
import ChartCard from '@/components/ui/ChartCard.vue'
import DatenTabelle from '@/components/ui/DatenTabelle.vue'
import { euro, prozent, zahl } from '@/charts/format'
import { SEQUENZ_FARBEN } from '@/charts/echartsTheme'
import map from '@/data/da-karte.json'

const PRODUCT_BOOK_PDF =
  'https://mandari.de/insight/dokumente/b69a3f00-ee86-5866-8369-9051347364d0/preview/'
const OPENDATA_URL = 'https://opendata.darmstadt.de/dataset/statistische-stadtteile-darmstadt'
const ZAHLEN_IN_KUERZE_URL =
  'https://github.com/FreDJ1996/darmstadt-kommunaldaten/blob/main/data/statistik/pdfs/ZahlenInKuerze2026.pdf'

const ausgewaehlt = ref(map[0]!.name)
const schwebend = ref<string | null>(null)
const ansage = ref('')

const gesamtBevoelkerung = map.reduce((sum, d) => sum + d.population, 0)
const minPop = Math.min(...map.map((d) => d.population))
const maxPop = Math.max(...map.map((d) => d.population))

const place = computed(() => map.find((d) => d.name === ausgewaehlt.value) ?? map[0]!)
const sortiert = computed(() => [...map].sort((a, b) => b.population - a.population))

function waehle(name: string): void {
  ausgewaehlt.value = name
  const ziel = map.find((d) => d.name === name)
  if (!ziel) return
  const kostenInfo =
    ziel.cost != null
      ? `Bezirksverwaltungskosten 2026: ${euro(ziel.cost)}.`
      : 'Kein gesonderter Ansatz für eine Bezirksverwaltung.'
  ansage.value = `${ziel.name}: ${zahl(ziel.population)} Einwohnerinnen und Einwohner. ${kostenInfo}`
}

function auswahlGeaendert(ereignis: Event): void {
  const wert = (ereignis.target as HTMLInputElement).value
  if (wert) waehle(wert)
}

function bevoelkerungsFarbe(population: number): string {
  const anteil = maxPop === minPop ? 0 : (population - minPop) / (maxPop - minPop)
  const index = Math.min(SEQUENZ_FARBEN.length - 1, Math.floor(anteil * SEQUENZ_FARBEN.length))
  return SEQUENZ_FARBEN[index] ?? SEQUENZ_FARBEN[0]
}
</script>

<template>
  <div class="mm-seite">
    <PageIntro
      titel="Die neun Stadtteile"
      beschreibung="Wie verteilen sich die Einwohnerinnen und Einwohner auf die neun statistischen Stadtteile Darmstadts, und wo weist der Haushalt eigene Ansätze für Bezirksverwaltungen aus?"
    />

    <wa-callout variant="brand" appearance="filled">
      <wa-icon slot="icon" name="circle-info" aria-hidden="true"></wa-icon>
      <div>
        <strong>Kein vollständiger Stadtteilhaushalt.</strong> Stadtweite Leistungen wie Schulen,
        Verkehr oder Soziales werden im Darmstädter Haushalt nicht räumlich auf Stadtteile
        aufgeteilt. Eigenständige Ansätze für Bezirksverwaltungen existieren nur in den drei
        Stadtteilen mit eigener Bezirksverwaltung (Arheilgen, Eberstadt, Wixhausen).
      </div>
    </wa-callout>

    <p class="mm-visually-hidden" aria-live="polite">{{ ansage }}</p>

    <div class="bz-hauptbereich">
      <ChartCard
        titel="Statistische Stadtteile im Überblick"
        beschreibung="Stadtteil in der Karte anklicken oder über die Auswahlliste wechseln. Die Blautöne zeigen die Bevölkerung 2025."
        quelle="Open Data Darmstadt (Geometrien) · Zahlen in Kürze 2026, S. 2"
      >
        <div class="bz-steuerung">
          <wa-select
            label="Stadtteil auswählen"
            :value="ausgewaehlt"
            @change="auswahlGeaendert"
          >
            <wa-option v-for="d in map" :key="d.name" :value="d.name">{{ d.name }}</wa-option>
          </wa-select>
        </div>

        <div class="bz-karte-rahmen">
          <svg
            viewBox="162 127 282 357"
            class="bz-svg"
            role="group"
            aria-label="Interaktive Karte der neun statistischen Stadtteile Darmstadts"
          >
            <path
              v-for="d in map"
              :key="d.name"
              :d="d.path"
              :fill="
                ausgewaehlt === d.name
                  ? '#b34700'
                  : schwebend === d.name
                    ? '#0077b6'
                    : bevoelkerungsFarbe(d.population)
              "
              :stroke="ausgewaehlt === d.name ? '#03045e' : '#ffffff'"
              :stroke-width="ausgewaehlt === d.name ? 2.4 : 1.2"
              fill-rule="evenodd"
              tabindex="0"
              role="button"
              :aria-pressed="ausgewaehlt === d.name"
              :aria-label="`${d.name}, Bevölkerung ${zahl(d.population)}`"
              class="bz-pfad"
              @click="waehle(d.name)"
              @keydown.enter.prevent="waehle(d.name)"
              @keydown.space.prevent="waehle(d.name)"
              @mouseenter="schwebend = d.name"
              @mouseleave="schwebend = null"
            >
              <title>{{ d.name }} · {{ zahl(d.population) }} EW</title>
            </path>
          </svg>
        </div>

        <div class="bz-legende" aria-label="Legende der Karte">
          <div class="bz-legende__skala">
            <span>Weniger Bevölkerung ({{ zahl(minPop) }})</span>
            <span class="bz-legende__stufen" aria-hidden="true">
              <i v-for="f in SEQUENZ_FARBEN" :key="f" :style="{ background: f }"></i>
            </span>
            <span>Mehr ({{ zahl(maxPop) }})</span>
          </div>
          <div class="bz-legende__auswahl">
            <i aria-hidden="true"></i>
            <span>Ausgewählter Stadtteil ({{ place.name }})</span>
          </div>
        </div>
      </ChartCard>

      <wa-card class="mm-card bz-detail">
        <div slot="header" class="bz-detail__kopf">
          <wa-tag variant="brand" size="small">Ausgewählt</wa-tag>
          <h2>{{ place.name }}</h2>
        </div>

        <dl class="bz-kennzahlen">
          <div>
            <dt>Bevölkerung (2025)</dt>
            <dd>{{ place.population.toLocaleString('de-DE') }}</dd>
            <dd class="bz-zusatz">
              {{ prozent(place.population / gesamtBevoelkerung) }} der Gesamtstadt
            </dd>
          </div>
          <div>
            <dt>Bezirksverwaltung (Ansatz 2026)</dt>
            <dd v-if="place.cost != null">{{ euro(place.cost) }}</dd>
            <dd v-else class="bz-leerwert">Kein eigener Ansatz</dd>
            <dd v-if="place.cost != null && place.page != null" class="bz-zusatz">
              <a :href="`${PRODUCT_BOOK_PDF}#page=${place.page}`" target="_blank" rel="noopener">
                Produktbuch S. {{ place.page }}
                <span class="mm-visually-hidden">(öffnet in neuem Tab)</span>
                <wa-icon name="arrow-up-right-from-square" aria-hidden="true"></wa-icon>
              </a>
            </dd>
            <dd v-else class="bz-zusatz">
              In der erfassten Tabelle ohne gesonderte Bezirksverwaltung
            </dd>
          </div>
        </dl>

        <p class="bz-hinweis">
          Die Ausgaben für Bezirksverwaltungen betreffen den Aufwand des jeweiligen Produkts
          „Bezirksverwaltung“ im ursprünglichen Ansatz 2026 (Stand vor Magistrat).
        </p>

        <small slot="footer" class="bz-quellen">
          Quellen:
          <a :href="OPENDATA_URL" target="_blank" rel="noopener">
            Open Data Darmstadt
            <wa-icon name="arrow-up-right-from-square" aria-hidden="true"></wa-icon>
          </a>
          ·
          <a :href="ZAHLEN_IN_KUERZE_URL" target="_blank" rel="noopener">
            Zahlen in Kürze 2026, S. 2
            <wa-icon name="arrow-up-right-from-square" aria-hidden="true"></wa-icon>
          </a>
        </small>
      </wa-card>
    </div>

    <ChartCard
      titel="Alle neun Stadtteile im Vergleich"
      beschreibung="Sortiert nach Einwohnerzahl 2025. Ein Klick auf einen Stadtteil wählt ihn auch auf der Karte aus."
      quelle="Open Data Darmstadt · Zahlen in Kürze 2026 · Produktbuch 2025/26"
    >
      <DatenTabelle beschriftung="Vergleich der neun statistischen Stadtteile Darmstadts">
        <thead>
          <tr>
            <th scope="col">Stadtteil</th>
            <th scope="col" class="mm-zahl">Bevölkerung 2025</th>
            <th scope="col" class="mm-zahl">Anteil</th>
            <th scope="col" class="mm-zahl">Bezirksverwaltung 2026</th>
            <th scope="col">Beleg</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="d in sortiert"
            :key="d.name"
            :class="{ 'bz-zeile-aktiv': d.name === ausgewaehlt }"
          >
            <th scope="row">
              <button type="button" class="bz-zeilenknopf" @click="waehle(d.name)">
                {{ d.name }}
              </button>
            </th>
            <td class="mm-zahl">{{ d.population.toLocaleString('de-DE') }}</td>
            <td class="mm-zahl">{{ prozent(d.population / gesamtBevoelkerung) }}</td>
            <td class="mm-zahl">
              {{ d.cost != null ? euro(d.cost) : '—' }}
            </td>
            <td>
              <a
                v-if="d.page != null"
                :href="`${PRODUCT_BOOK_PDF}#page=${d.page}`"
                target="_blank"
                rel="noopener"
              >
                S. {{ d.page }}
                <span class="mm-visually-hidden">(öffnet in neuem Tab)</span>
              </a>
              <span v-else class="bz-keine-angabe">—</span>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Darmstadt gesamt (9 Stadtteile)</th>
            <td class="mm-zahl">{{ gesamtBevoelkerung.toLocaleString('de-DE') }}</td>
            <td class="mm-zahl">100 %</td>
            <td class="mm-zahl">
              {{ euro(map.reduce((s, d) => s + (d.cost ?? 0), 0)) }}
            </td>
            <td></td>
          </tr>
        </tfoot>
      </DatenTabelle>
    </ChartCard>
  </div>
</template>

<style scoped>
.bz-hauptbereich {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: var(--wa-space-l);
  align-items: start;
}

.bz-steuerung {
  max-width: 24rem;
  margin-bottom: var(--wa-space-m);
}

.bz-karte-rahmen {
  display: flex;
  justify-content: center;
  padding: var(--wa-space-s);
  border-radius: var(--wa-border-radius-m);
  background: var(--wa-color-surface-lowered);
}

.bz-svg {
  width: 100%;
  max-width: 26rem;
  height: auto;
  display: block;
}

.bz-pfad {
  cursor: pointer;
  transition: fill 150ms ease, stroke-width 150ms ease;
}

.bz-pfad:focus-visible {
  outline: var(--wa-focus-ring);
  outline-offset: 2px;
}

.bz-legende {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wa-space-s) var(--wa-space-l);
  margin-top: var(--wa-space-m);
  font-size: var(--wa-font-size-xs);
  color: var(--wa-color-text-quiet);
}

.bz-legende__skala,
.bz-legende__auswahl {
  display: flex;
  align-items: center;
  gap: var(--wa-space-xs);
}

.bz-legende__stufen {
  display: inline-flex;
  border-radius: var(--wa-border-radius-s);
  overflow: hidden;
  border: 1px solid var(--wa-color-surface-border);
}

.bz-legende__stufen i {
  display: block;
  width: 1.1rem;
  height: 0.75rem;
}

.bz-legende__auswahl i {
  display: inline-block;
  width: 0.85rem;
  height: 0.85rem;
  border-radius: 2px;
  background: #b34700;
  border: 1.5px solid #03045e;
}

.mm-card {
  width: 100%;
  border-color: var(--wa-color-brand-fill-quiet);
}

.mm-card::part(header),
.mm-card::part(footer) {
  border-color: var(--wa-color-brand-fill-quiet);
}

.bz-detail__kopf {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wa-space-2xs);
}

.bz-detail__kopf h2 {
  margin: 0;
  font-size: var(--wa-font-size-xl);
}

.bz-kennzahlen {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-l);
  margin: 0 0 var(--wa-space-m);
}

.bz-kennzahlen dt {
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-s);
}

.bz-kennzahlen dd {
  margin: var(--wa-space-3xs) 0 0;
  font-size: var(--wa-font-size-2xl);
  font-weight: var(--wa-font-weight-bold);
  font-variant-numeric: tabular-nums;
}

.bz-kennzahlen dd.bz-leerwert {
  font-size: var(--wa-font-size-l);
  color: var(--wa-color-text-quiet);
}

.bz-kennzahlen dd.bz-zusatz {
  font-size: var(--wa-font-size-s);
  font-weight: var(--wa-font-weight-normal);
  color: var(--wa-color-text-quiet);
}

.bz-hinweis {
  margin: 0;
  font-size: var(--wa-font-size-s);
  color: var(--wa-color-text-quiet);
  line-height: 1.55;
}

.bz-quellen {
  color: var(--wa-color-text-quiet);
}

.bz-quellen a,
.bz-zusatz a {
  color: var(--wa-color-brand-fill-loud);
}

.bz-quellen wa-icon,
.bz-zusatz wa-icon {
  font-size: 0.85em;
  margin-left: 0.15em;
}

.bz-zeile-aktiv th,
.bz-zeile-aktiv td {
  background: var(--mm-auswahl-flaeche);
}

.bz-zeilenknopf {
  padding: 0;
  border: 0;
  background: none;
  color: var(--wa-color-text-link);
  font: inherit;
  font-weight: var(--wa-font-weight-semibold);
  text-align: left;
  text-decoration: underline;
  cursor: pointer;
}

.bz-zeilenknopf:focus-visible {
  outline: var(--wa-focus-ring);
  outline-offset: 2px;
}

.bz-keine-angabe {
  color: var(--wa-color-text-quiet);
}

@media (max-width: 56rem) {
  .bz-hauptbereich {
    grid-template-columns: 1fr;
  }
}
</style>
