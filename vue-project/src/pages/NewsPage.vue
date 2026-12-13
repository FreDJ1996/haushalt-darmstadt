<script setup lang="ts">
/**
 * Aktuelle Meldungen und Chronologie zum Planungsstand des Darmstädter
 * Haushalts sowie Überblick über die Datenbasis der Demo-Ansichten.
 */
import { RouterLink } from 'vue-router'
import PageIntro from '@/components/ui/PageIntro.vue'
import GlossarBegriff from '@/components/ui/GlossarBegriff.vue'
import { source } from '@/data/darmstadt'

const PRESSE_URL =
  'https://www.darmstadt.de/presseportal/pressemitteilungen/einzelansicht/haushaltsberatungen-2027-werden-zeitlich-angepasst'
const IKVS_URL = 'https://www.darmstadt.de/rathaus/politik/haushalt-und-finanzen'
const PRODUKTBUCH_URL =
  'https://mandari.de/insight/dokumente/b69a3f00-ee86-5866-8369-9051347364d0/preview/'
const ZUSCHUSS_URL =
  'https://mandari.de/insight/dokumente/1838cc35-ffbd-5415-9d33-d961412d63f0/preview/'

const chronologie = [
  {
    datum: '15.12.2026',
    tag: 'Stavo · TOP 9',
    tagVariant: 'brand' as const,
    titel: 'Einbringung und 1. Lesung des Haushaltsentwurfs 2027 in der Stadtverordnetenversammlung',
    text: 'Für die Sitzung der Stadtverordnetenversammlung am 15. Dezember 2026 (TOP 9) war die Einbringung und 1. Lesung des Haushalts 2027 angesetzt. Damit treten die neuen Entwurfszahlen für 2027 an die Stelle der älteren mittelfristigen Finanzplanung aus dem Doppelhaushalt 2025/26.',
  },
  {
    datum: '22.09.2026',
    tag: 'Pressemitteilung',
    tagVariant: 'warning' as const,
    titel: 'Haushaltsberatungen 2027 werden zeitlich angepasst — Zwischenstand rund 110 Mio. € Defizit',
    text: 'Am 22. September 2026 teilte die Wissenschaftsstadt Darmstadt mit, dass die Einbringung des Haushalts 2027 auf den 15. Dezember 2026 verschoben wird. Zugleich wurde ein vorläufiger Zwischenstand von rund 110 Mio. € Plandefizit genannt — deutlich schlechter als die ältere Finanzplanung 2027 (−21,8 Mio. €).',
    link: PRESSE_URL,
    linkLabel: 'Pressemitteilung der Stadt Darmstadt lesen',
  },
  {
    datum: 'Doppelhaushalt 2025/26',
    tag: 'Ausgangsbasis',
    tagVariant: 'neutral' as const,
    titel: 'Änderungsvorlage 2026/0036 und Produktbuch 2025/26',
    text: 'Die öffentlichen Detaildaten dieser Anwendung stützen sich auf die Anlage 2 zur Änderungsvorlage 2026/0036 (Ansatz 2026 und frühere Finanzplanung 2027–2029) sowie auf das Produktbuch 2025/26 (Stand vor Magistrat) und die Zuschussübersicht zur Vorlage 2025/0018.',
    link: source,
    linkLabel: 'Änderungsvorlage 2026/0036 (Anlage 2) öffnen',
  },
]

const datenquellen = [
  {
    bereich: 'Gesamthaushalt & Jahresergebnis',
    stand: 'Ansatz 2026 / FiPla 2027–2029',
    beschreibung:
      'Erträge, Aufwendungen, ordentliches Ergebnis, Zahlungsmittelsaldo und Rücklagen aus der Änderungsvorlage 2026/0036, Anlage 2.',
    link: source,
    linkLabel: 'Vorlage 2026/0036 (PDF)',
    route: { name: 'jahresergebnis' },
  },
  {
    bereich: '16 Aufgabenbereiche (IKVS)',
    stand: 'Ansatz 2026 / FiPla 2027',
    beschreibung:
      'Erträge, Aufwendungen und ordentliches Ergebnis je Produktbereich für Überblick, Ein- & Ausgaben und das Schätzduell.',
    link: IKVS_URL,
    linkLabel: 'Haushalt & Finanzen Darmstadt',
    route: { name: 'ueberblick' },
  },
  {
    bereich: '68 Produktgruppen & 157 Produkte',
    stand: 'Produktbuch 2025/26 (vor Magistrat)',
    beschreibung:
      'Personalaufwendungen je Produktgruppe, Produktbeschreibungen und Salden sowie die drei Bezirksverwaltungen.',
    link: PRODUKTBUCH_URL,
    linkLabel: 'Produktbuch 2025/26 (PDF)',
    route: { name: 'stellenplan' },
  },
  {
    bereich: 'Zuschüsse an Vereine & Träger',
    stand: 'Ansatz 2025 (Vorlage 2025/0018)',
    beschreibung:
      '337 eindeutig zuordenbare Zuschusspositionen mit Empfänger, Zweck, Bindung und direktem Verweis auf die PDF-Seite.',
    link: ZUSCHUSS_URL,
    linkLabel: 'Zuschussliste 2025 (PDF)',
    route: { name: 'zuschuesse' },
  },
]
</script>

<template>
  <div class="mm-seite">
    <PageIntro
      titel="Neuigkeiten und Planungsstand"
      beschreibung="Chronologie der Darmstädter Haushaltsberatungen 2027 und Einordnung, auf welchem öffentlichen Stand die einzelnen Ansichten beruhen."
    />

    <section class="nw-abschnitt" aria-labelledby="nw-chrono-titel">
      <h2 id="nw-chrono-titel">Chronologie der Haushaltsberatungen</h2>
      <div class="nw-liste">
        <wa-card v-for="eintrag in chronologie" :key="eintrag.datum" class="mm-card">
          <div slot="header" class="nw-card-kopf">
            <div class="nw-tags">
              <wa-tag :variant="eintrag.tagVariant" size="small">{{ eintrag.datum }}</wa-tag>
              <wa-tag variant="neutral" size="small">{{ eintrag.tag }}</wa-tag>
            </div>
            <h3>{{ eintrag.titel }}</h3>
          </div>
          <p class="nw-text">{{ eintrag.text }}</p>
          <div v-if="eintrag.link" slot="footer" class="nw-footer">
            <a :href="eintrag.link" target="_blank" rel="noopener">
              {{ eintrag.linkLabel }}
              <span class="mm-visually-hidden">(öffnet in neuem Tab)</span>
              <wa-icon name="arrow-up-right-from-square" aria-hidden="true"></wa-icon>
            </a>
          </div>
        </wa-card>
      </div>
    </section>

    <section class="nw-abschnitt" aria-labelledby="nw-basis-titel">
      <h2 id="nw-basis-titel">Datenbasis der Demo-Ansichten</h2>
      <p class="nw-intro">
        Nicht alle Teilberichte liegen öffentlich zum selben Stichtag vor. Wo ein Entwurf 2027
        noch fehlt, zeigt diese Anwendung den jeweils jüngsten öffentlich belegten Stand — zwischen
        <GlossarBegriff id="ansatz">Ansatz</GlossarBegriff> und älterer
        <GlossarBegriff id="finanzplanung">Finanzplanung</GlossarBegriff> wird ausdrücklich
        unterschieden.
      </p>

      <div class="mm-raster">
        <wa-card v-for="q in datenquellen" :key="q.bereich" class="mm-card">
          <div slot="header" class="nw-card-kopf">
            <wa-tag variant="neutral" size="small">{{ q.stand }}</wa-tag>
            <h3>{{ q.bereich }}</h3>
          </div>
          <p class="nw-text">{{ q.beschreibung }}</p>
          <div slot="footer" class="nw-footer nw-footer--split">
            <RouterLink :to="q.route">Zur Ansicht →</RouterLink>
            <a :href="q.link" target="_blank" rel="noopener">
              {{ q.linkLabel }}
              <span class="mm-visually-hidden">(öffnet in neuem Tab)</span>
              <wa-icon name="arrow-up-right-from-square" aria-hidden="true"></wa-icon>
            </a>
          </div>
        </wa-card>
      </div>
    </section>
  </div>
</template>

<style scoped>
.nw-abschnitt {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-m);
}

.nw-abschnitt h2 {
  margin: 0;
  font-size: var(--wa-font-size-xl);
}

.nw-intro {
  margin: 0;
  max-width: var(--mm-lesebreite);
  color: var(--wa-color-text-quiet);
  line-height: 1.6;
}

.nw-liste {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-m);
}

.mm-card {
  width: 100%;
  border-color: var(--wa-color-brand-fill-quiet);
}

.mm-card::part(header),
.mm-card::part(footer) {
  border-color: var(--wa-color-brand-fill-quiet);
}

.mm-card::part(body) {
  flex: 1 1 auto;
}

.nw-card-kopf {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-xs);
}

.nw-card-kopf h3 {
  margin: 0;
  font-size: var(--wa-font-size-l);
  line-height: 1.3;
}

.nw-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wa-space-2xs);
}

.nw-text {
  margin: 0;
  max-width: var(--mm-lesebreite);
  line-height: 1.6;
}

.nw-footer {
  font-size: var(--wa-font-size-s);
}

.nw-footer--split {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--wa-space-s);
}

.nw-footer a {
  color: var(--wa-color-brand-fill-loud);
}

.nw-footer wa-icon {
  font-size: 0.85em;
  margin-left: 0.15em;
}
</style>
