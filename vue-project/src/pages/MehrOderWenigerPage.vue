<script setup lang="ts">
/**
 * Schätzduell „Mehr oder weniger?“ auf Basis der Darmstädter Aufgabenbereiche
 * (mittelfristige Finanzplanung 2027 aus IKVS / da-bereiche.json).
 */
import { computed, nextTick, ref } from 'vue'
import { RouterLink } from 'vue-router'
import PageIntro from '@/components/ui/PageIntro.vue'
import ChartCard from '@/components/ui/ChartCard.vue'
import GlossarBegriff from '@/components/ui/GlossarBegriff.vue'
import { euro, euroKurz, zahl } from '@/charts/format'
import areas from '@/data/da-bereiche.json'

interface BereichDuell {
  code: string
  name: string
  bedarf: number
  ertraege: number
  aufwendungen: number
}

type Phase = 'frage' | 'aufloesung' | 'ende'

const REKORD_SESSION_KEY = 'dm-mehr-oder-weniger-session-rekord'

function ladeRekord(): number {
  try {
    return Number(sessionStorage.getItem(REKORD_SESSION_KEY)) || 0
  } catch {
    return 0
  }
}

function speichereRekord(wert: number): void {
  try {
    sessionStorage.setItem(REKORD_SESSION_KEY, String(wert))
  } catch {
    // Im privaten Kontext ohne sessionStorage bleibt der Rekord flüchtig.
  }
}

const pool: BereichDuell[] = areas
  .map((a) => ({
    code: a.code,
    name: a.name,
    bedarf: -(a.values['Ordentliches Ergebnis'][1] ?? 0),
    ertraege: a.values['Gesamtbetrag der ordentlichen Erträge'][1] ?? 0,
    aufwendungen: a.values['Gesamtbetrag der ordentlichen Aufwendungen'][1] ?? 0,
  }))
  .filter((a) => a.bedarf > 0)

const ueberschussBereiche = areas
  .filter((a) => (a.values['Ordentliches Ergebnis'][1] ?? 0) >= 0)
  .map((a) => `${a.code} ${a.name}`)

const links = ref<BereichDuell>(pool[0]!)
const rechts = ref<BereichDuell>(pool[1]!)
const phase = ref<Phase>('frage')
const serie = ref(0)
const bestscore = ref(ladeRekord())
const letzteRichtig = ref(false)
const durchgespielt = ref(false)
let gesehen = new Set<string>()

const mehrButton = ref<HTMLElement | null>(null)
const weiterButton = ref<HTMLElement | null>(null)
const ergebnis = ref<HTMLElement | null>(null)

async function fokussierePhase(): Promise<void> {
  await nextTick()
  if (phase.value === 'frage') mehrButton.value?.focus()
  else if (phase.value === 'aufloesung') weiterButton.value?.focus()
  else ergebnis.value?.focus()
}

function waehleZufallsGegner(aktuell: BereichDuell): BereichDuell | null {
  const ungesehen = pool.filter(
    (x) => !gesehen.has(x.code) && x.code !== aktuell.code && x.bedarf !== aktuell.bedarf,
  )
  const kandidaten =
    ungesehen.length > 0
      ? ungesehen
      : pool.filter((x) => x.code !== aktuell.code && x.bedarf !== aktuell.bedarf)
  if (ungesehen.length === 0) return null
  return kandidaten[Math.floor(Math.random() * kandidaten.length)] ?? null
}

function neuesSpiel(): void {
  const gemischt = [...pool].sort(() => Math.random() - 0.5)
  gesehen = new Set()
  serie.value = 0
  durchgespielt.value = false
  links.value = gemischt[0]!
  gesehen.add(links.value.code)
  const ersterGegner = waehleZufallsGegner(links.value)
  if (ersterGegner) {
    rechts.value = ersterGegner
    gesehen.add(ersterGegner.code)
    phase.value = 'frage'
  } else {
    durchgespielt.value = true
    phase.value = 'ende'
  }
}

function tippen(rechtsMehr: boolean): void {
  if (phase.value !== 'frage') return
  const tatsaechlichMehr = rechts.value.bedarf > links.value.bedarf
  letzteRichtig.value = rechtsMehr === tatsaechlichMehr
  if (letzteRichtig.value) {
    serie.value += 1
    if (serie.value > bestscore.value) {
      bestscore.value = serie.value
      speichereRekord(bestscore.value)
    }
  }
  phase.value = 'aufloesung'
  fokussierePhase()
}

function naechsteRunde(): void {
  if (!letzteRichtig.value) {
    phase.value = 'ende'
    fokussierePhase()
    return
  }
  links.value = rechts.value
  const gegner = waehleZufallsGegner(links.value)
  if (gegner) {
    rechts.value = gegner
    gesehen.add(gegner.code)
    phase.value = 'frage'
  } else {
    durchgespielt.value = true
    phase.value = 'ende'
  }
  fokussierePhase()
}

function nochmal(): void {
  neuesSpiel()
  fokussierePhase()
}

function verhaeltnisText(a: BereichDuell, b: BereichDuell): string {
  const groesser = a.bedarf > b.bedarf ? a : b
  const kleiner = a.bedarf > b.bedarf ? b : a
  const differenz = groesser.bedarf - kleiner.bedarf
  const faktor = groesser.bedarf / kleiner.bedarf
  const faktorText =
    faktor >= 1.95 ? `rund das ${zahl(faktor)}-Fache` : `${zahl((faktor - 1) * 100)} % mehr`
  return `${groesser.name} braucht ${euroKurz(differenz)} bzw. ${faktorText} als ${kleiner.name}.`
}

const frageText = computed(
  () =>
    `Braucht der Aufgabenbereich „${rechts.value.name}“ laut Finanzplanung 2027 mehr oder weniger Zuschuss aus allgemeinen Mitteln als „${links.value.name}“ (${euro(links.value.bedarf)})?`,
)

const erklaerungText = computed(() => verhaeltnisText(links.value, rechts.value))

const ansage = computed(() => {
  if (phase.value === 'frage') return frageText.value
  if (phase.value === 'aufloesung') {
    return `${letzteRichtig.value ? 'Richtig!' : 'Daneben.'} ${rechts.value.name}: ${euro(rechts.value.bedarf)}. ${erklaerungText.value} Serie: ${serie.value}.`
  }
  return `Runde beendet. Erreichte Serie: ${serie.value}. Bestscore in dieser Sitzung: ${bestscore.value}.`
})

neuesSpiel()
</script>

<template>
  <div class="mm-seite">
    <PageIntro
      titel="Schätzduell: Mehr oder weniger?"
      beschreibung="Welcher Darmstädter Aufgabenbereich braucht laut Finanzplanung 2027 mehr Geld aus allgemeinen Mitteln? Schätze gegen den bekannten Referenzbereich."
    />

    <ChartCard
      titel="Darmstädter Aufgabenbereiche im Vergleich (FiPla 2027)"
      beschreibung="Grundlage ist der Zuschussbedarf, also das negative ordentliche Ergebnis je Produktbereich in der mittelfristigen Planung 2027."
      quelle="IKVS Darmstadt · Haushalt und Finanzen (16 Aufgabenbereiche)"
    >
      <div class="mow-statusleiste">
        <div class="mow-tags">
          <wa-tag variant="brand">Serie: {{ serie }}</wa-tag>
          <wa-tag variant="neutral">Bestscore (Sitzung): {{ bestscore }}</wa-tag>
          <wa-tag variant="neutral">
            Runde {{ Math.min(gesehen.size - 1, pool.length - 1) }} von {{ pool.length - 1 }}
          </wa-tag>
        </div>
        <wa-button size="small" variant="neutral" appearance="outlined" @click="nochmal">
          Neu starten
        </wa-button>
      </div>

      <template v-if="phase !== 'ende'">
        <div class="mow-arena">
          <wa-card class="mow-karte mow-karte--bekannt">
            <div class="mow-karte__inhalt">
              <div class="mow-karte__kopf">
                <wa-tag size="small" variant="brand">Produktbereich {{ links.code }}</wa-tag>
                <span class="mow-karte__rolle">Referenz</span>
              </div>
              <h3 class="mow-karte__titel">{{ links.name }}</h3>
              <p class="mow-karte__label">
                <GlossarBegriff id="zuschussbedarf">Zuschussbedarf</GlossarBegriff> 2027
              </p>
              <p class="mow-karte__wert" :title="euro(links.bedarf)">
                <span aria-hidden="true">{{ euroKurz(links.bedarf) }}</span>
                <span class="mm-visually-hidden">{{ euro(links.bedarf) }}</span>
              </p>
              <p class="mow-karte__detail">
                Aufwendungen {{ euroKurz(links.aufwendungen) }} · Erträge
                {{ euroKurz(links.ertraege) }}
              </p>
            </div>
          </wa-card>

          <div class="mow-vs" aria-hidden="true">vs.</div>

          <wa-card
            class="mow-karte"
            :class="{ 'mow-karte--verdeckt': phase === 'frage' }"
          >
            <div class="mow-karte__inhalt">
              <div class="mow-karte__kopf">
                <wa-tag size="small" variant="neutral">Produktbereich {{ rechts.code }}</wa-tag>
                <span class="mow-karte__rolle">Schätzung</span>
              </div>
              <h3 class="mow-karte__titel">{{ rechts.name }}</h3>
              <p class="mow-karte__label">Zuschussbedarf 2027</p>
              <p v-if="phase === 'frage'" class="mow-karte__wert mow-karte__wert--offen">
                <span aria-hidden="true">?</span>
                <span class="mm-visually-hidden">Betrag noch verdeckt</span>
              </p>
              <p v-else class="mow-karte__wert" :title="euro(rechts.bedarf)">
                <span aria-hidden="true">{{ euroKurz(rechts.bedarf) }}</span>
                <span class="mm-visually-hidden">{{ euro(rechts.bedarf) }}</span>
              </p>
              <p class="mow-karte__detail">
                <template v-if="phase === 'frage'">
                  Braucht dieser Bereich mehr oder weniger als {{ euroKurz(links.bedarf) }}?
                </template>
                <template v-else>
                  Aufwendungen {{ euroKurz(rechts.aufwendungen) }} · Erträge
                  {{ euroKurz(rechts.ertraege) }}
                </template>
              </p>
            </div>
          </wa-card>
        </div>

        <div v-if="phase === 'frage'" class="mow-aktionen">
          <p id="mow-frage-text" class="mm-visually-hidden">{{ frageText }}</p>
          <wa-button
            ref="mehrButton"
            variant="brand"
            size="large"
            aria-describedby="mow-frage-text"
            @click="tippen(true)"
          >
            <wa-icon slot="start" name="arrow-up" aria-hidden="true"></wa-icon>
            Rechts braucht mehr
          </wa-button>
          <wa-button
            variant="brand"
            appearance="outlined"
            size="large"
            aria-describedby="mow-frage-text"
            @click="tippen(false)"
          >
            <wa-icon slot="start" name="arrow-down" aria-hidden="true"></wa-icon>
            Rechts braucht weniger
          </wa-button>
        </div>

        <div v-else class="mow-aufloesung">
          <wa-callout :variant="letzteRichtig ? 'success' : 'danger'" appearance="outlined">
            <wa-icon
              slot="icon"
              :name="letzteRichtig ? 'check' : 'xmark'"
              aria-hidden="true"
            ></wa-icon>
            <div>
              <strong>{{ letzteRichtig ? 'Richtig geschätzt!' : 'Diesmal daneben.' }}</strong>
              {{ erklaerungText }}
              <div class="mow-aufloesung__werte">
                {{ links.name }}: {{ euro(links.bedarf) }} · {{ rechts.name }}:
                {{ euro(rechts.bedarf) }}
              </div>
            </div>
          </wa-callout>
          <wa-button ref="weiterButton" variant="brand" size="large" @click="naechsteRunde">
            {{ letzteRichtig ? 'Nächste Runde' : 'Zur Auswertung' }}
          </wa-button>
        </div>
      </template>

      <div v-else ref="ergebnis" tabindex="-1" class="mow-ende">
        <p class="mow-ende__zahl">{{ serie }}</p>
        <p class="mow-ende__text">
          <template v-if="durchgespielt">
            Alle {{ pool.length }} Zuschussbereiche durchgespielt — starke Leistung!
          </template>
          <template v-else-if="serie === 1">richtige Antwort in Folge.</template>
          <template v-else>richtige Antworten in Folge.</template>
          <template v-if="serie > 0 && serie === bestscore"> Neuer Sitzungsrekord!</template>
        </p>
        <wa-button variant="brand" size="large" @click="nochmal">Nochmal spielen</wa-button>
        <p class="mow-ende__links">
          Alle Zahlen ansehen:
          <RouterLink :to="{ name: 'ueberblick' }">Überblick</RouterLink> ·
          <RouterLink :to="{ name: 'ein-ausgaben' }">Ein- &amp; Ausgaben</RouterLink>
        </p>
      </div>

      <p class="mow-hinweis">
        Hinweis: Aus den 16 Aufgabenbereichen gehen {{ pool.length }} Bereiche mit negativem
        <GlossarBegriff id="ordentliches-ergebnis">ordentlichen Ergebnis</GlossarBegriff> in das
        Duell ein. Die drei Überschussbereiche ({{ ueberschussBereiche.join(', ') }}) erzielen
        planmäßig mehr Erträge als Aufwendungen und haben keinen Zuschussbedarf.
        <a
          href="https://www.darmstadt.de/rathaus/politik/haushalt-und-finanzen"
          target="_blank"
          rel="noopener"
        >
          IKVS Darmstadt
          <span class="mm-visually-hidden">(öffnet in neuem Tab)</span>
          <wa-icon name="arrow-up-right-from-square" aria-hidden="true"></wa-icon>
        </a>
      </p>

      <p class="mm-visually-hidden" aria-live="polite">{{ ansage }}</p>
    </ChartCard>
  </div>
</template>

<style scoped>
.mow-statusleiste {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wa-space-s);
  margin-bottom: var(--wa-space-l);
}

.mow-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wa-space-xs);
}

.mow-arena {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  gap: var(--wa-space-m);
  align-items: stretch;
}

.mow-karte {
  width: 100%;
  border-color: var(--wa-color-brand-border-quiet);
}

.mow-karte--bekannt {
  background: var(--wa-color-brand-fill-quiet);
}

.mow-karte--verdeckt {
  background: var(--wa-color-surface-lowered);
  border-color: var(--wa-color-surface-border);
}

.mow-karte__inhalt {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-xs);
  height: 100%;
}

.mow-karte__kopf {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wa-space-xs);
}

.mow-karte__rolle {
  font-size: var(--wa-font-size-xs);
  color: var(--wa-color-text-quiet);
}

.mow-karte__titel {
  margin: var(--wa-space-2xs) 0 0;
  font-size: var(--wa-font-size-xl);
  line-height: 1.25;
}

.mow-karte__label {
  margin: var(--wa-space-xs) 0 0;
  font-size: var(--wa-font-size-s);
  color: var(--wa-color-text-quiet);
}

.mow-karte__wert {
  margin: 0;
  font-size: var(--wa-font-size-3xl);
  font-weight: var(--wa-font-weight-bold);
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}

.mow-karte__wert--offen {
  color: var(--wa-color-brand-on-quiet);
}

.mow-karte__detail {
  margin: auto 0 0;
  padding-top: var(--wa-space-s);
  font-size: var(--wa-font-size-xs);
  color: var(--wa-color-text-quiet);
}

.mow-vs {
  align-self: center;
  font-weight: var(--wa-font-weight-bold);
  color: var(--wa-color-text-quiet);
}

.mow-aktionen,
.mow-aufloesung {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--wa-space-m);
  margin-top: var(--wa-space-l);
}

.mow-aufloesung wa-callout {
  flex: 1 1 100%;
}

.mow-aufloesung__werte {
  margin-top: var(--wa-space-2xs);
  font-size: var(--wa-font-size-s);
  color: var(--wa-color-text-quiet);
}

.mow-ende {
  text-align: center;
  padding-block: var(--wa-space-l);
}

.mow-ende__zahl {
  margin: 0;
  font-size: var(--wa-font-size-4xl);
  font-weight: var(--wa-font-weight-bold);
  color: var(--wa-color-brand-on-quiet);
}

.mow-ende__text {
  margin: var(--wa-space-xs) 0 var(--wa-space-l);
  font-size: var(--wa-font-size-l);
}

.mow-ende__links {
  margin: var(--wa-space-l) 0 0;
  color: var(--wa-color-text-quiet);
}

.mow-hinweis {
  margin: var(--wa-space-xl) 0 0;
  padding-top: var(--wa-space-m);
  border-top: 1px solid var(--wa-color-surface-border);
  font-size: var(--wa-font-size-s);
  color: var(--wa-color-text-quiet);
  line-height: 1.55;
}

.mow-hinweis wa-icon {
  font-size: 0.85em;
  margin-left: 0.15em;
}

@media (max-width: 46rem) {
  .mow-arena {
    grid-template-columns: 1fr;
  }

  .mow-vs {
    justify-self: center;
  }
}
</style>
