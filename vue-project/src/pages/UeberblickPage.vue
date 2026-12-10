<script setup lang="ts">
/**
 * Das große Ganze: Einstieg in den Haushalt mit Drilldown in die einzelnen
 * Bereiche. Diese Seite ist der Ausgangspunkt für alle anderen.
 */
import { computed, nextTick, ref } from 'vue'
import type { EChartsOption } from 'echarts'
import PageIntro from '@/components/ui/PageIntro.vue'
import ChartCard from '@/components/ui/ChartCard.vue'
import BaseChart from '@/components/ui/BaseChart.vue'
import DatenTabelle from '@/components/ui/DatenTabelle.vue'
import { euro, euroKurz, prozent, zahl } from '@/charts/format'
import { KATEGORIE_FARBEN } from '@/charts/echartsTheme'
import areas from '@/data/da-bereiche.json'
import groups from '@/data/da-gruppen.json'

const year = ref(2027)
const model = computed(() =>
  areas.map((area, index) => {
    const values = area.values
    const children =
      year.value === 2027
        ? [
            {
              name: 'Ordentliche Aufwendungen ohne Zinsen',
              value: values['Ordentliche Aufwendungen'][1] ?? 0,
            },
            {
              name: 'Zinsen und ähnliche Aufwendungen',
              value: values['Zinsen und ähnliche Aufwendungen'][1] ?? 0,
            },
          ]
        : groups
            .filter((g) => g.area === area.code)
            .map((g) => ({ name: g.code + ' · ' + g.name, value: g.cost ?? 0 }))
    return {
      code: area.code,
      name: area.name,
      value: children.reduce((sum, c) => sum + c.value, 0),
      children: children.filter((c) => c.value > 0),
      farbe: KATEGORIE_FARBEN[index % KATEGORIE_FARBEN.length],
    }
  }),
)
const bereiche = model
const gesamt = computed(() => bereiche.value.reduce((summe, bereich) => summe + bereich.value, 0))

// ------------------------------------------------------------- Drilldown

/*
 * Welcher Bereich aufgeklappt ist, hält die Seite selbst — nicht der
 * Treemap-Zoom von ECharts. So wirken Klick ins Diagramm, die Auswahl
 * und die Brotkrumen über der Karte alle auf denselben Zustand, und alles
 * davon ist auch per Tastatur bedienbar.
 */
const ausgewaehlterBereich = ref<string | null>(null)
const bereichDaten = computed(() =>
  bereiche.value.find((bereich) => bereich.name === ausgewaehlterBereich.value),
)

/** Text für die Live-Region: sagt den Wechsel für Screenreader an. */
const ansage = ref('')

const bereichsAuswahl = ref<HTMLElement | null>(null)

function waehleBereich(name: string | null): void {
  ausgewaehlterBereich.value = name
  const bereich = bereichDaten.value
  ansage.value = bereich
    ? `${bereich.name}: ${zahl(bereich.children.length)} Positionen, zusammen ${euroKurz(bereich.value)}.`
    : `Alle ${zahl(bereiche.value.length)} Aufgabenbereiche, zusammen ${euroKurz(gesamt.value)}.`
}

/**
 * Bereich aus dem <wa-select> übernehmen. Die Optionen tragen den Bereichscode
 * als Wert: Leerzeichen in den Namen würde Web Awesome als Wertetrenner lesen.
 */
function bereichGewaehlt(ereignis: Event): void {
  const code = (ereignis.target as HTMLInputElement).value
  waehleBereich(bereiche.value.find((bereich) => bereich.code === code)?.name ?? null)
}

/** Brotkrume „Alle Bereiche“: verschwindet beim Klick, der Fokus springt zur Auswahl. */
async function zurueckZurGesamtansicht(): Promise<void> {
  waehleBereich(null)
  await nextTick()
  bereichsAuswahl.value?.focus()
}

function diagrammKlick(ereignis: unknown): void {
  // In der Gesamtansicht öffnet ein Klick den Bereich; eine Produktgruppe
  // hat keine weitere Ebene.
  if (ausgewaehlterBereich.value !== null) return
  const { name } = ereignis as { name?: string }
  if (name && bereiche.value.some((bereich) => bereich.name === name)) waehleBereich(name)
}

// --------------------------------------------------------------- Diagramm

const treemap = computed<EChartsOption>(() => {
  const bereich = bereichDaten.value

  /*
   * levels[i] gilt für die Knoten der Tiefe i — levels[0] ist die unsichtbare
   * Wurzel. Die Produktgruppen behalten die Farbe ihres Bereichs: eine eigene
   * Abstufung würde den Kontrast zur weißen Beschriftung verlieren, die
   * Kacheln trennen die Zwischenräume.
   */
  const bereichsEbene = { label: { fontSize: 13, formatter: '{b}' } }
  const gruppenEbene = {
    label: {
      fontSize: 12,
      lineHeight: 16,
      formatter: (params: { name: string; value: unknown }) =>
        `${params.name}\n${euroKurz(params.value as number)}`,
    },
    itemStyle: { gapWidth: 2 },
  }

  return {
    tooltip: {
      formatter: (info: unknown) => {
        const { name, value } = info as { name: string; value: number }
        return [
          `<strong>${name}</strong>`,
          bereich ? `in ${bereich.name}` : undefined,
          euro(value),
          `${prozent(value / gesamt.value)} des Haushalts`,
          bereich ? `${prozent(value / bereich.value)} des Bereichs` : undefined,
        ]
          .filter(Boolean)
          .join('<br>')
      },
    },
    series: [
      {
        type: 'treemap',
        // Gesamtansicht: die Bereiche. Drilldown: nur die Gruppen des Bereichs.
        data: bereich
          ? bereich.children.map((gruppe) => ({ ...gruppe, itemStyle: { color: bereich.farbe } }))
          : bereiche.value.map(({ name, value, farbe }) => ({
              name,
              value,
              itemStyle: { color: farbe },
            })),
        // Fläche der Karte ausnutzen; den Abstand gibt schon die Karte vor.
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        roam: false,
        // Zoomen übernimmt die Seite (siehe oben), die Brotkrumen stehen als
        // HTML über dem Diagramm.
        nodeClick: false,
        breadcrumb: { show: false },
        label: { show: true, color: '#fff', overflow: 'truncate' },
        itemStyle: { borderColor: 'transparent', borderWidth: 2, gapWidth: 2 },
        levels: [{}, bereich ? gruppenEbene : bereichsEbene],
      },
    ],
  }
})
</script>

<template>
  <div class="mm-seite">
    <PageIntro
      titel="Der Haushalt im Überblick"
      beschreibung="Wie verteilen sich die Aufwendungen auf die Darmstädter Aufgabenbereiche? Die Fläche zeigt den Anteil. Einen Bereich anklicken, um die Details zu öffnen."
    />

    <ChartCard
      titel="Ausgaben nach Aufgabenbereich"
      :beschreibung="
        year === 2027
          ? 'Mittelfristige Planung 2027 aus IKVS. Die zweite Ebene trennt laufende Aufwendungen und Zinsen.'
          : 'Produktgruppen im ursprünglichen Entwurf 2025/26 vor Magistrat. Dieser frühere Stand weicht von der Änderungsvorlage 2026 ab.'
      "
    >
      <label
        >Datengrundlage
        <select v-model.number="year" @change="waehleBereich(null)">
          <option :value="2027">Finanzplanung 2027 · IKVS</option>
          <option :value="2026">Produktgruppen 2026 · ursprüngliche Vorlage</option>
        </select></label
      >
      <p>
        <a
          :href="
            year === 2027
              ? 'https://www.darmstadt.de/rathaus/politik/haushalt-und-finanzen'
              : 'https://mandari.de/insight/dokumente/b69a3f00-ee86-5866-8369-9051347364d0/preview/'
          "
          >Öffentliche Datenquelle ↗</a
        >
      </p>
      <wa-select
        ref="bereichsAuswahl"
        class="mm-bereichswahl"
        label="Aufgabenbereich"
        :value="bereichDaten?.code ?? 'alle'"
        @change="bereichGewaehlt"
      >
        <wa-option value="alle">Alle Bereiche</wa-option>
        <wa-option v-for="bereich in bereiche" :key="bereich.code" :value="bereich.code">
          {{ bereich.name }}
        </wa-option>
      </wa-select>

      <nav class="mm-brotkrumen" aria-label="Ebene im Diagramm">
        <ol>
          <li>
            <button v-if="ausgewaehlterBereich" type="button" @click="zurueckZurGesamtansicht">
              Alle Bereiche
            </button>
            <span v-else aria-current="location">Alle Bereiche</span>
          </li>
          <li v-if="ausgewaehlterBereich">
            <span aria-current="location">{{ ausgewaehlterBereich }}</span>
          </li>
        </ol>
      </nav>

      <BaseChart :option="treemap" hoehe="480px" @chart-click="diagrammKlick" />

      <!-- Bleibt immer im DOM; nur der Text wechselt. -->
      <p class="mm-visually-hidden" role="status">{{ ansage }}</p>

      <wa-details summary="Werte als Tabelle" class="mm-tabelle-details">
        <DatenTabelle beschriftung="Geplante Aufwendungen nach Aufgabenbereich und Unterposition">
          <thead>
            <tr>
              <th scope="col">Bereich / Produktgruppe</th>
              <th scope="col" class="mm-zahl">Aufwendungen {{ year }}</th>
              <th scope="col" class="mm-zahl">Anteil am Haushalt</th>
            </tr>
          </thead>
          <tbody v-for="bereich in bereiche" :key="bereich.name">
            <tr class="mm-summe">
              <th scope="row">{{ bereich.name }}</th>
              <td class="mm-zahl">{{ euro(bereich.value) }}</td>
              <td class="mm-zahl">{{ prozent(bereich.value / gesamt) }}</td>
            </tr>
            <tr v-for="gruppe in bereich.children" :key="gruppe.name">
              <th scope="row" class="mm-gruppe">{{ gruppe.name }}</th>
              <td class="mm-zahl">{{ euro(gruppe.value) }}</td>
              <td class="mm-zahl">{{ prozent(gruppe.value / gesamt) }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Gesamt</th>
              <td class="mm-zahl">{{ euro(gesamt) }}</td>
              <td class="mm-zahl">{{ prozent(1) }}</td>
            </tr>
          </tfoot>
        </DatenTabelle>
      </wa-details>
    </ChartCard>
  </div>
</template>

<style scoped>
/* Breit genug für lange Bereichsnamen, auf dem Handy nie breiter als die Karte. */
.mm-bereichswahl {
  max-width: min(100%, 28rem);
  margin-bottom: var(--wa-space-m);
}

.mm-brotkrumen ol {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wa-space-2xs);
  margin: 0 0 var(--wa-space-s);
  padding: 0;
  list-style: none;
  font-size: var(--wa-font-size-s);
}

.mm-brotkrumen li + li::before {
  content: '›';
  margin-right: var(--wa-space-2xs);
  color: var(--wa-color-text-quiet);
}

.mm-brotkrumen button {
  padding: 0;
  border: none;
  background: none;
  color: var(--wa-color-text-link);
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}

.mm-brotkrumen button:focus-visible {
  outline: var(--wa-focus-ring);
  outline-offset: 2px;
}

.mm-brotkrumen [aria-current] {
  font-weight: var(--wa-font-weight-semibold);
}

.mm-tabelle-details {
  margin-top: var(--wa-space-l);
}

/* Produktgruppen eingerückt unter ihrem Bereich. */
.mm-gruppe {
  padding-left: var(--wa-space-xl);
}
</style>
