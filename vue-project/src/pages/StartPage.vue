<script setup lang="ts">
/**
 * Startseite für Darmstadt Money: führt in den Darmstädter Haushalt 2026/2027
 * ein, zeigt die zentralen Eckwerte und verlinkt auf Entdecken- und
 * Ausprobieren-Werkzeuge.
 */
import { RouterLink, useRouter } from 'vue-router'
import GlossarBegriff from '@/components/ui/GlossarBegriff.vue'
import { euro, euroKurz } from '@/charts/format'
import { expenses, income, result, source as mvSource } from '@/data/darmstadt'

const router = useRouter()

/* Echter Link statt Klick-Handler: per Tastatur, mit Mittelklick und für
   Screenreader als Link erkenbar. */
const ueberblickHref = router.resolve('/ueberblick').href
const planspielHref = router.resolve('/planspiel').href

type Tile = {
  ziel: string
  titel: string
  icon: string
  text: string
}

const entdeckenKacheln: Tile[] = [
  {
    ziel: '/ueberblick',
    titel: 'Überblick',
    icon: 'chart-pie',
    text: 'Das große Ganze: Wie verteilen sich die Aufwendungen auf die 16 Aufgabenbereiche der Wissenschaftsstadt Darmstadt?',
  },
  {
    ziel: '/ein-ausgaben',
    titel: 'Ein- & Ausgaben',
    icon: 'scale-balanced',
    text: 'Woher kommen die Erträge, wohin fließen die Aufwendungen, und wie groß ist die Lücke in jedem Aufgabenbereich?',
  },
  {
    ziel: '/jahresergebnis',
    titel: 'Jahresergebnis',
    icon: 'scale-unbalanced',
    text: 'Entwicklung des Ergebnisses von 2023 bis 2029 und ein Blick auf die ordentliche Ergebnisrücklage.',
  },
  {
    ziel: '/stellenplan',
    titel: 'Stellenplan',
    icon: 'users',
    text: 'Wie viele Vollzeitäquivalente sind in Kernverwaltung und Eigenbetrieben geplant, und wo liegt der Personalaufwand?',
  },
  {
    ziel: '/zuschuesse',
    titel: 'Zuschüsse',
    icon: 'hand-holding-heart',
    text: 'Welche Vereine, Verbände und freien Träger erhalten städtische Zuwendungen? Durchsuchbare Übersicht nach Bereichen.',
  },
  {
    ziel: '/bezirke',
    titel: 'Bezirke',
    icon: 'map-location-dot',
    text: 'Die neun statistischen Stadtteile Darmstadts mit Bevölkerung und ausgewiesenen Ansätzen der Bezirksverwaltung.',
  },
]

const ausprobierenKacheln: Tile[] = [
  {
    ziel: '/planspiel',
    titel: 'Planspiel',
    icon: 'chess-knight',
    text: 'Eigene Spar-, Ertrags- und Investitionsmaßnahmen für 2027 kombinieren und sofort Ergebnis- und Zahlungswirkung prüfen.',
  },
  {
    ziel: '/eine-million',
    titel: '1 Million Euro',
    icon: 'piggy-bank',
    text: 'Was kostet eine Million Euro im Vergleich? Mit dem Regler testen, welche Aufgaben sich ein ganzes Jahr finanzieren ließen.',
  },
  {
    ziel: '/mehr-oder-weniger',
    titel: 'Schätzduell',
    icon: 'arrows-up-down',
    text: 'Welcher Aufgabenbereich braucht in der Planung 2027 mehr Zuschuss aus allgemeinen Mitteln? Teste dein Gefühl.',
  },
  {
    ziel: '/glossar',
    titel: 'Glossar & Produktkatalog',
    icon: 'book-open',
    text: 'Begriffe rund um den kommunalen Haushalt verständlich erklärt – plus alle 68 Produktgruppen und 157 Produkte.',
  },
]

function diffText(wert2026: number, wert2027: number): string {
  const delta = wert2027 - wert2026
  return `${delta >= 0 ? '+' : ''}${euroKurz(delta)} ggü. 2026`
}

const eckwertKarten = [
  {
    titel: income.label,
    wert2026: income.a,
    wert2027: income.b,
    breit: false,
    ziel: '/ein-ausgaben',
    linkText: 'Alle 16 Aufgabenbereiche im Detail',
  },
  {
    titel: expenses.label,
    wert2026: expenses.a,
    wert2027: expenses.b,
    breit: false,
    ziel: undefined,
    linkText: undefined,
  },
  {
    titel: result.label,
    wert2026: result.a,
    wert2027: result.b,
    breit: true,
    ziel: '/jahresergebnis',
    linkText: 'Mehrjahresverlauf und Rücklagen ansehen',
  },
]
</script>

<template>
  <div class="mm-seite">
    <section class="mm-hero">
      <div class="mm-hero__inhalt">
        <div class="mm-hero__text">
          <p class="mm-hero__subhead">Darmstadt Money · Haushaltswerkstatt 2026/2027</p>
          <h1>Wofür gibt Darmstadt Geld aus?</h1>
          <p class="mm-hero__lead">
            Wie nimmt Darmstadt Geld ein, wofür wird es ausgegeben – und welche Spielräume gibt es
            2027?
          </p>
          <p class="mm-hero__lead">
            Der <GlossarBegriff id="haushalt">Haushaltsplan</GlossarBegriff> der Wissenschaftsstadt
            Darmstadt umfasst hunderte Seiten an Tabellen und Vorlagen. Darmstadt Money bereitet die
            öffentlichen Zahlen visuell und interaktiv auf – zum Nachschlagen und Durchrechnen.
          </p>
          <div class="mm-hero__aktionen">
            <wa-button variant="brand" :href="ueberblickHref">
              <wa-icon slot="start" name="chart-pie" aria-hidden="true"></wa-icon>
              Zum Überblick
            </wa-button>
            <wa-button appearance="outlined" variant="brand" :href="planspielHref">
              <wa-icon slot="start" name="chess-knight" aria-hidden="true"></wa-icon>
              Zum Planspiel 2027
            </wa-button>
          </div>
        </div>

        <aside class="mm-hero__teaser" aria-label="Planspiel-Hinweis">
          <wa-card appearance="outlined" class="mm-hero__teaser-karte">
            <div slot="header" class="mm-hero__teaser-kopf">
              <wa-tag variant="brand" appearance="filled" size="small">Werkstatt 2027</wa-tag>
              <strong>Haushaltslücke durchrechnen</strong>
            </div>
            <p class="mm-hero__teaser-wert">{{ euroKurz(result.b) }}</p>
            <p class="mm-hero__teaser-meta">
              Ordentliches Ergebnis in der mittleren Finanzplanung 2027 (MV 2026/0036) · exakt
              {{ euro(result.b) }}
            </p>
            <p class="mm-hero__claim">
              Welche Maßnahmen schließen die Lücke? Teste eigene Ideen direkt im
              <RouterLink to="/planspiel">Planspiel</RouterLink> oder erkunde die
              <RouterLink to="/ein-ausgaben">Ein- und Ausgaben</RouterLink>.
            </p>
          </wa-card>
        </aside>
      </div>
    </section>

    <section class="mm-dashboard" aria-labelledby="mm-kennzahlen-titel">
      <div class="mm-dashboard__spalte">
        <h2 id="mm-kennzahlen-titel" class="mm-visually-hidden">
          Darmstädter Haushalt 2026 und FiPla 2027 in Zahlen
        </h2>
        <div class="dashboard-cards">
          <wa-card
            v-for="karte in eckwertKarten"
            :key="karte.titel"
            appearance="outlined"
            class="mm-dashboard-card"
            :class="{ 'mm-dashboard-card--breit': karte.breit }"
          >
            <div class="mm-dashboard-card__kopf">
              <h3>{{ karte.titel }}</h3>
            </div>
            <div class="mm-dashboard-card__jahre">
              <div>
                <span class="mm-dashboard-card__label">Ansatz 2026</span>
                <p class="mm-dashboard-card__wert">{{ euroKurz(karte.wert2026) }}</p>
                <p class="mm-dashboard-card__exakt">{{ euro(karte.wert2026) }}</p>
              </div>
              <div>
                <span class="mm-dashboard-card__label">FiPla 2027</span>
                <p class="mm-dashboard-card__wert">{{ euroKurz(karte.wert2027) }}</p>
                <p class="mm-dashboard-card__exakt">{{ euro(karte.wert2027) }}</p>
              </div>
            </div>
            <p class="mm-dashboard-card__trend">
              Veränderung 2026 → 2027: {{ diffText(karte.wert2026, karte.wert2027) }}
            </p>
            <p v-if="karte.ziel" class="mm-dashboard-card__link">
              <RouterLink :to="karte.ziel">{{ karte.linkText }}</RouterLink>
            </p>
          </wa-card>
        </div>

        <div class="mm-dashboard__fuss">
          <p class="mm-dashboard__hinweis">
            Gegenüberstellung von Ansatz 2026 und mittelfristiger Finanzplanung 2027 (Stand
            Änderungsvorlage MV 2026/0036).
          </p>
          <p class="mm-dashboard__quelle">
            Quelle: Öffentliche Magistratsvorlage 2026/0036, Anlage 2, PDF-Seiten 7–8
          </p>
        </div>
      </div>

      <div class="mm-dashboard__erklaerung">
        <h2 class="mm-abschnitt-titel">Was ist eigentlich ein Haushalt?</h2>
        <p class="mm-fliesstext">
          Der kommunale Haushalt legt fest, mit welchen Erträgen die Stadt im Jahr rechnet und wofür
          sie Geld aufwenden darf. Aus ihm werden unter anderem Kitas und Schulen, Verkehr und ÖPNV,
          Soziales, Kultur, Sport sowie Feuerwehr und Verwaltung finanziert.
        </p>
        <p class="mm-fliesstext mm-fliesstext--folge">
          Über den Haushaltsplan berät und beschließt die Stadtverordnetenversammlung der
          Wissenschaftsstadt Darmstadt; der Magistrat und die städtischen Ämter setzen ihn um.
        </p>
      </div>
    </section>

    <section aria-labelledby="mm-planungsstand-titel">
      <h2 id="mm-planungsstand-titel" class="mm-abschnitt-titel">Planungsstand &amp; Quellen</h2>
      <p class="mm-fliesstext">
        Die hier dargestellten Gesamtzahlen zeigen den beschlossenen bzw. geänderten Ansatz 2026 und
        den mittelfristigen Ausblick für 2027 aus der
        <a :href="mvSource" target="_blank" rel="noopener">
          Magistratsvorlage 2026/0036<span class="mm-visually-hidden"> (öffnet in neuem Tab)</span>
        </a>
        ergänzt um Daten aus dem IKVS Darmstadt und dem Produktbuch 2025/26.
      </p>
      <p class="mm-fliesstext mm-fliesstext--folge">
        Fachbegriffe wie
        <GlossarBegriff id="ordentliches-ergebnis">ordentliches Ergebnis</GlossarBegriff> sind
        gepunktet unterstrichen und öffnen beim Klick eine Kurzerklärung.
      </p>

      <wa-callout variant="brand" appearance="filled" class="mm-hinweis-callout">
        <wa-icon slot="icon" name="triangle-exclamation" aria-hidden="true"></wa-icon>
        <div>
          <strong>Hinweis zum Planungsstand 2027:</strong> Die 2027er Werte dieser Seite stammen aus
          der mittelfristigen Finanzplanung (FiPla) der MV 2026/0036. Laut Mitteilung der Stadt vom
          22. September 2026 soll der eigenständige Haushaltsentwurf 2027 am
          <strong>15.12.2026</strong> eingebracht werden (damals erwarteter vorläufiger Fehlbetrag:
          rund 110 Mio. €).
          <a
            href="https://www.darmstadt.de/presseportal/pressemitteilungen/einzelansicht/haushaltsberatungen-2027-werden-zeitlich-angepasst"
            target="_blank"
            rel="noopener"
            >Pressemitteilung der Stadt Darmstadt<span class="mm-visually-hidden">
              (öffnet in neuem Tab)</span
            ></a
          >
          · <RouterLink to="/news">Planungsstand &amp; Quellen</RouterLink>
        </div>
      </wa-callout>
    </section>

    <section aria-labelledby="mm-entdecken-titel">
      <h2 id="mm-entdecken-titel" class="mm-abschnitt-titel">Haushalt entdecken</h2>
      <div class="mm-raster">
        <RouterLink
          v-for="kachel in entdeckenKacheln"
          :key="kachel.ziel"
          :to="kachel.ziel"
          class="mm-kachel"
        >
          <wa-card appearance="outlined">
            <div class="mm-kachel__kopf">
              <wa-icon :name="kachel.icon" class="mm-kachel__icon" aria-hidden="true"></wa-icon>
              <h3>{{ kachel.titel }}</h3>
            </div>
            <p>{{ kachel.text }}</p>
          </wa-card>
        </RouterLink>
      </div>
    </section>

    <section aria-labelledby="mm-ausprobieren-titel">
      <h2 id="mm-ausprobieren-titel" class="mm-abschnitt-titel">Ausprobieren</h2>
      <div class="mm-raster">
        <RouterLink
          v-for="kachel in ausprobierenKacheln"
          :key="kachel.ziel"
          :to="kachel.ziel"
          class="mm-kachel"
        >
          <wa-card appearance="outlined">
            <div class="mm-kachel__kopf">
              <wa-icon :name="kachel.icon" class="mm-kachel__icon" aria-hidden="true"></wa-icon>
              <h3>{{ kachel.titel }}</h3>
            </div>
            <p>{{ kachel.text }}</p>
          </wa-card>
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.mm-seite {
  gap: 5rem;
}

.mm-hero h1 {
  margin: 0;
  max-width: var(--mm-lesebreite);
  font-size: var(--wa-font-size-3xl);
  line-height: 1.15;
}

.mm-hero__subhead {
  margin: 0 0 var(--wa-space-2xs);
  font-size: var(--wa-font-size-s);
  font-weight: var(--wa-font-weight-semibold);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--wa-color-brand-on-quiet);
}

.mm-hero__inhalt {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(17rem, 1fr);
  gap: var(--wa-space-xl);
  align-items: start;
}

.mm-hero__lead {
  max-width: var(--mm-lesebreite);
  margin: var(--wa-space-m) 0 0;
  font-size: var(--wa-font-size-l);
  line-height: 1.6;
  color: var(--wa-color-text-quiet);
}

.mm-hero__aktionen {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wa-space-s);
  margin-top: var(--wa-space-l);
}

.mm-hero__teaser-karte {
  width: 100%;
  border-color: var(--wa-color-brand-fill-quiet);
}

.mm-hero__teaser-karte::part(header) {
  border-color: var(--wa-color-brand-fill-quiet);
}

.mm-hero__teaser-kopf {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wa-space-xs);
}

.mm-hero__teaser-wert {
  margin: 0;
  font-size: var(--wa-font-size-2xl);
  font-weight: var(--wa-font-weight-bold);
  color: var(--wa-color-text-normal);
  font-variant-numeric: tabular-nums;
}

.mm-hero__teaser-meta {
  margin: var(--wa-space-2xs) 0 0;
  font-size: var(--wa-font-size-xs);
  color: var(--wa-color-text-quiet);
  line-height: 1.45;
}

.mm-hero__claim {
  margin: var(--wa-space-m) 0 0;
  font-size: var(--wa-font-size-s);
  line-height: 1.55;
  color: var(--wa-color-text-normal);
}

.mm-dashboard {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.95fr);
  gap: var(--wa-space-xl);
  align-items: start;
}

.mm-dashboard__spalte {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-m);
}

.dashboard-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wa-space-m);
}

.mm-dashboard-card {
  height: 100%;
  border-color: var(--wa-color-brand-fill-quiet);
}

.mm-dashboard-card__kopf {
  margin-bottom: var(--wa-space-xs);
}

.mm-dashboard-card__kopf h3 {
  margin: 0;
  font-size: var(--wa-font-size-m);
  color: var(--wa-color-brand-on-quiet);
}

.mm-dashboard-card__jahre {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wa-space-s);
}

.mm-dashboard-card__label {
  display: block;
  font-size: var(--wa-font-size-xs);
  color: var(--wa-color-text-quiet);
}

.mm-dashboard-card p {
  margin: 0;
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-s);
  line-height: 1.45;
}

.mm-dashboard-card .mm-dashboard-card__wert {
  font-size: var(--wa-font-size-xl);
  font-weight: var(--wa-font-weight-semibold);
  line-height: 1.2;
  color: var(--wa-color-text-normal);
  font-variant-numeric: tabular-nums;
}

.mm-dashboard-card .mm-dashboard-card__exakt {
  font-size: var(--wa-font-size-2xs);
  font-variant-numeric: tabular-nums;
}

.mm-dashboard-card .mm-dashboard-card__trend {
  margin-top: var(--wa-space-xs);
  font-size: var(--wa-font-size-xs);
}

.mm-dashboard-card .mm-dashboard-card__link {
  margin-top: var(--wa-space-2xs);
  font-size: var(--wa-font-size-s);
}

.mm-dashboard-card--breit {
  grid-column: 1 / -1;
}

.mm-dashboard__fuss p {
  margin: 0;
  color: var(--wa-color-text-quiet);
}

.mm-dashboard__fuss p + p {
  margin-top: var(--wa-space-2xs);
}

.mm-dashboard__hinweis {
  font-size: var(--wa-font-size-xs);
}

.mm-dashboard__quelle {
  font-size: var(--wa-font-size-2xs);
}

.mm-abschnitt-titel {
  margin: 0 0 var(--wa-space-m);
  font-size: var(--wa-font-size-xl);
}

.mm-fliesstext {
  max-width: var(--mm-lesebreite);
  margin: 0;
  line-height: 1.6;
  color: var(--wa-color-text-quiet);
}

.mm-fliesstext--folge {
  margin-top: var(--wa-space-s);
}

.mm-hinweis-callout {
  margin-top: var(--wa-space-l);
  max-width: var(--mm-lesebreite);
}

.mm-kachel {
  display: block;
  border-radius: var(--wa-panel-border-radius);
  text-decoration: none;
  color: inherit;
}

.mm-kachel:focus-visible {
  outline: var(--wa-focus-ring);
  outline-offset: 2px;
}

.mm-kachel wa-card {
  height: 100%;
  border-color: var(--wa-color-brand-fill-quiet);
}

.mm-kachel__kopf {
  display: flex;
  align-items: center;
  gap: var(--wa-space-xs);
  margin-bottom: var(--wa-space-2xs);
}

.mm-kachel__icon {
  color: var(--wa-color-brand-on-quiet);
  font-size: 1.1em;
}

.mm-kachel h3 {
  margin: 0;
  font-size: var(--wa-font-size-l);
  color: var(--wa-color-brand-on-quiet);
}

.mm-kachel p {
  margin: 0;
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-s);
  line-height: 1.5;
}

@media (max-width: 56rem) {
  .mm-seite {
    gap: var(--wa-space-4xl);
  }

  .mm-hero__inhalt,
  .mm-dashboard {
    grid-template-columns: 1fr;
  }

  .dashboard-cards {
    grid-template-columns: 1fr;
  }
}
</style>
