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
const PM_BASIS = 'https://www.darmstadt.de/presseportal/pressemitteilungen/einzelansicht/'
const ENTWURF_URL = `${PM_BASIS}magistrat-der-wissenschaftsstadt-darmstadt-beschliesst-haushaltsentwurf-fuer-das-jahr-2027`
const KRISE_URL = `${PM_BASIS}diese-krise-ist-nicht-in-den-rathaeusern-entstanden-ueberstehen-werden-wir-sie-nur-gemeinsam`
const SCHULBAU_URL = `${PM_BASIS}langfristige-perspektive-der-wissenschaftsstadt-darmstadt-fuer-schulbau-und-sanierungen-bis-2035`
const GSI_URL = `${PM_BASIS}aufwendungen-im-rahmen-der-brandbekaempfung-auf-dem-gsi-gelaende`
const IKVS_URL = 'https://www.darmstadt.de/rathaus/politik/haushalt-und-finanzen'
const PRODUKTBUCH_URL =
  'https://mandari.de/insight/dokumente/b69a3f00-ee86-5866-8369-9051347364d0/preview/'
const ZUSCHUSS_URL =
  'https://mandari.de/insight/dokumente/1838cc35-ffbd-5415-9d33-d961412d63f0/preview/'

const chronologie = [
  {
    datum: '18.02.2027',
    tag: 'Geplant',
    tagVariant: 'neutral' as const,
    titel: 'Verabschiedung des Haushalts 2027 in dritter Lesung',
    text: 'Nach der Beratung im Haupt- und Finanzausschuss soll die Stadtverordnetenversammlung den Haushalt 2027 am 18. Februar 2027 verabschieden. Anschließend muss die Kommunalaufsicht beim Regierungspräsidium Darmstadt ihn genehmigen.',
    link: ENTWURF_URL,
    linkLabel: 'Zeitplan in der Pressemitteilung vom 10.12.2026',
  },
  {
    datum: '15.12.2026',
    tag: 'Stavo · TOP 9',
    tagVariant: 'brand' as const,
    titel:
      'Einbringung und 1. Lesung des Haushaltsentwurfs 2027 in der Stadtverordnetenversammlung',
    text: 'In der Sitzung der Stadtverordnetenversammlung am 15. Dezember 2026 (TOP 9) wird der Haushaltsentwurf 2027 eingebracht. Anders als 2025/26 legt die Stadt einen Einzelhaushalt nur für 2027 vor. Seine Zahlen ersetzen die ältere mittelfristige Finanzplanung aus dem Doppelhaushalt 2025/26, auf der die Ansichten dieser Anwendung noch beruhen.',
  },
  {
    datum: '10.12.2026',
    tag: 'Pressemitteilung',
    tagVariant: 'warning' as const,
    titel:
      'Magistrat beschließt Haushaltsentwurf 2027: Defizit von rund 110 auf 49,7 Mio. € gesenkt',
    text: 'Der Entwurf sieht ordentliche Erträge von 1,017 Mrd. € und ordentliche Aufwendungen von 1,068 Mrd. € vor. Das im Frühsommer absehbare Plandefizit von rund 110 Mio. € sank laut Stadt zunächst auf 81,4 Mio. € und durch Ertragsverbesserungen (18,6 Mio. €) und Aufwandssenkungen (13,2 Mio. €) weiter auf 49,7 Mio. €. Eine Grundsteuererhöhung ist nicht vorgesehen, könnte aber kommen, falls die Kommunalaufsicht die Genehmigung davon abhängig macht. Geplant sind unter anderem 13,5 Mio. € zusätzliche Ausschüttungen der Stadtwirtschaft, 30 € höhere Elternbeiträge pro Monat für die Kinderbetreuung und eine sechsmonatige Wiederbesetzungssperre für frei werdende Stellen (rund 4 Mio. €). Die Kreditaufnahme für Investitionen soll auf rund 75 Mio. € pro Jahr begrenzt werden, nach einem ursprünglichen Bedarf von rund 142 Mio. € für 2027. Laut Kämmerer reicht das Erreichte möglicherweise noch nicht für eine Genehmigung.',
    link: ENTWURF_URL,
    linkLabel: 'Pressemitteilung der Stadt Darmstadt lesen',
  },
  {
    datum: '08.12.2026',
    tag: 'Pressemitteilung',
    tagVariant: 'neutral' as const,
    titel: 'Oberbürgermeister beim kommunalen Spitzengespräch im Bundeskanzleramt',
    text: 'Oberbürgermeister Hanno Benz fordert mehr Unterstützung von Bund und Ländern. Für die zehn größten übertragenen Aufgaben, vom Kita-Rechtsanspruch bis zum Nahverkehr, bringe Darmstadt 274 Mio. € aus eigener Kraft auf. Wären sie ausreichend finanziert, hätte der Haushalt einen Überschuss. Zugleich rief Benz die Fraktionen der Stadtverordnetenversammlung zu Geschlossenheit bei den Beratungen auf.',
    link: KRISE_URL,
    linkLabel: 'Pressemitteilung der Stadt Darmstadt lesen',
  },
  {
    datum: '27.11.2026',
    tag: 'Pressemitteilung',
    tagVariant: 'neutral' as const,
    titel: 'Schulbau bleibt trotz Haushaltslage zentrale Investitionsaufgabe',
    text: 'Der Sanierungsfahrplan für die 44 städtischen Schulen reicht bis 2035. 2026 sind 25 Gebäude im Bau oder in der Sanierung, 2027 sollen vier weitere Maßnahmen in eine erste Planungsphase gehen. Ein Schwerpunkt ist der sommerliche Hitzeschutz.',
    link: SCHULBAU_URL,
    linkLabel: 'Pressemitteilung der Stadt Darmstadt lesen',
  },
  {
    datum: '06.10.2026',
    tag: 'Pressemitteilung',
    tagVariant: 'neutral' as const,
    titel: '80.000 € überplanmäßig für den Feuerwehreinsatz auf dem GSI-Gelände',
    text: 'Der Magistrat stellt überplanmäßige Haushaltsmittel von 80.000 € für die Brandbekämpfung auf dem GSI-Gelände im Februar 2026 bereit, unter anderem für Lohnfortzahlungen und Ersatzbeschaffungen.',
    link: GSI_URL,
    linkLabel: 'Pressemitteilung der Stadt Darmstadt lesen',
  },
  {
    datum: '22.09.2026',
    tag: 'Pressemitteilung',
    tagVariant: 'warning' as const,
    titel:
      'Haushaltsberatungen 2027 werden zeitlich angepasst — Zwischenstand rund 110 Mio. € Defizit',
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
        Nicht alle Teilberichte liegen öffentlich zum selben Stichtag vor. Wo ein Entwurf 2027 noch
        fehlt, zeigt diese Anwendung den jeweils jüngsten öffentlich belegten Stand — zwischen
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
