<script setup lang="ts">
/**
 * Glossar und Produktbuch für Darmstadt:
 * oben das durchsuchbare Fachwörter-Glossar (mit Sprungzielen für <GlossarBegriff>),
 * darunter das durchsuchbare Produktbuch mit allen 68 Produktgruppen und 157 Produkten.
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import PageIntro from '@/components/ui/PageIntro.vue'
import { eintrag, GLOSSAR, type BegriffId } from '@/data/glossar'
import { euro, zahl } from '@/charts/format'
import areas from '@/data/da-bereiche.json'
import groups from '@/data/da-gruppen.json'
import products from '@/data/da-produkte.json'

const PRODUCT_BOOK_PDF =
  'https://mandari.de/insight/dokumente/b69a3f00-ee86-5866-8369-9051347364d0/preview/'

const wertVon = (ereignis: Event): string => (ereignis.target as HTMLInputElement).value ?? ''

// ---------------------------------------------------------------- Glossar

const glossarSuche = ref('')
const route = useRoute()
const markiert = ref<BegriffId | null>(null)
let zeitgeber: ReturnType<typeof setTimeout> | undefined

const alleBegriffe = (Object.keys(GLOSSAR) as BegriffId[])
  .map((id) => {
    const e = eintrag(id)
    return { ...e, id, siehe: e.siehe ?? [] }
  })
  .sort((a, b) => a.begriff.localeCompare(b.begriff, 'de'))

const gefilterteBegriffe = computed(() => {
  const q = glossarSuche.value.toLocaleLowerCase('de').trim()
  if (!q) return alleBegriffe
  return alleBegriffe.filter((b) =>
    `${b.begriff} ${b.abkuerzung ?? ''} ${b.kurz} ${b.lang ?? ''}`
      .toLocaleLowerCase('de')
      .includes(q),
  )
})

function anfangsbuchstabe(wort: string): string {
  return wort.normalize('NFD').charAt(0).toUpperCase()
}

const begriffsGruppen = computed(() =>
  gefilterteBegriffe.value.reduce<
    { zeichen: string; eintraege: typeof alleBegriffe }[]
  >((liste, b) => {
    const zeichen = anfangsbuchstabe(b.begriff)
    const letzte = liste.at(-1)
    if (letzte?.zeichen === zeichen) letzte.eintraege.push(b)
    else liste.push({ zeichen, eintraege: [b] })
    return liste
  }, []),
)

watch(
  () => route.hash,
  (hash) => {
    const id = hash.slice(1)
    if (!(id in GLOSSAR)) return
    glossarSuche.value = ''
    clearTimeout(zeitgeber)
    markiert.value = id as BegriffId
    zeitgeber = setTimeout(() => (markiert.value = null), 2200)
  },
  { immediate: true },
)

onBeforeUnmount(() => clearTimeout(zeitgeber))

// ------------------------------------------------------------ Produktbuch

const produktSuche = ref('')
const bereichFilter = ref('alle')

const bereichName = new Map(areas.map((a) => [a.code, a.name]))

const produkteJeGruppe = new Map<string, typeof products>()
for (const p of products) {
  const liste = produkteJeGruppe.get(p.group) ?? []
  liste.push(p)
  produkteJeGruppe.set(p.group, liste)
}

const gefilterteProduktgruppen = computed(() => {
  const q = produktSuche.value.toLocaleLowerCase('de').trim()
  return groups
    .filter((g) => {
      if (bereichFilter.value !== 'alle' && g.area !== bereichFilter.value) return false
      if (!q) return true
      const bereich = bereichName.get(g.area) ?? ''
      if (`${g.code} ${g.name} ${bereich}`.toLocaleLowerCase('de').includes(q)) return true
      const kinder = produkteJeGruppe.get(g.code) ?? []
      return kinder.some((p) => `${p.code} ${p.name}`.toLocaleLowerCase('de').includes(q))
    })
    .map((g) => {
      const alleKinder = produkteJeGruppe.get(g.code) ?? []
      const gruppePasst =
        !q ||
        `${g.code} ${g.name} ${bereichName.get(g.area) ?? ''}`
          .toLocaleLowerCase('de')
          .includes(q)
      const sichtbareProdukte = gruppePasst
        ? alleKinder
        : alleKinder.filter((p) => `${p.code} ${p.name}`.toLocaleLowerCase('de').includes(q))
      return {
        ...g,
        bereich: bereichName.get(g.area) ?? g.area,
        produkte: sichtbareProdukte,
      }
    })
})

const anzahlSichtbareProdukte = computed(() =>
  gefilterteProduktgruppen.value.reduce((sum, g) => sum + g.produkte.length, 0),
)

const hatProduktFilter = computed(
  () => produktSuche.value.trim() !== '' || bereichFilter.value !== 'alle',
)
</script>

<template>
  <div class="mm-seite">
    <PageIntro
      titel="Haushaltsglossar und Produktbuch"
      beschreibung="Was bedeuten Begriffe wie Ansatz, Finanzplanung oder Ergebnisrücklage im hessischen NKHR? Und welche 68 Produktgruppen und 157 Produkte stecken hinter dem Darmstädter Produktbuch?"
    />

    <section class="gl-abschnitt" aria-labelledby="gl-begriffe-titel">
      <div class="gl-kopf">
        <div>
          <h2 id="gl-begriffe-titel">Begriffe zum Kommunalhaushalt</h2>
          <p class="gl-untertitel">
            {{ zahl(gefilterteBegriffe.length) }} von {{ zahl(alleBegriffe.length) }} Fachwörtern
            (Hessische Doppik / NKHR).
          </p>
        </div>
        <wa-input
          class="gl-suche"
          label="Begriff durchsuchen"
          placeholder="z. B. Rücklage, FiPla, VZÄ"
          :value="glossarSuche"
          clearable
          @input="glossarSuche = wertVon($event)"
        ></wa-input>
      </div>

      <div v-if="begriffsGruppen.length">
        <div v-for="gruppe in begriffsGruppen" :key="gruppe.zeichen" class="mm-buchstabe">
          <span class="mm-buchstabe__zeichen" aria-hidden="true">{{ gruppe.zeichen }}</span>
          <div class="mm-buchstabe__eintraege">
            <article
              v-for="b in gruppe.eintraege"
              :id="b.id"
              :key="b.id"
              class="mm-begriff"
              :class="{ 'mm-begriff--markiert': markiert === b.id }"
            >
              <h3>
                {{ b.begriff
                }}<span v-if="b.abkuerzung" class="mm-begriff__abkuerzung">
                  ({{ b.abkuerzung }})</span
                >
              </h3>
              <p>{{ b.kurz }}</p>
              <p v-if="b.lang" class="mm-begriff__lang">{{ b.lang }}</p>
              <p v-if="b.siehe.length" class="mm-begriff__siehe">
                Siehe auch:
                <template v-for="(andere, i) in b.siehe" :key="andere">
                  <RouterLink :to="{ path: '/glossar', hash: `#${andere}` }">{{
                    GLOSSAR[andere as BegriffId].begriff
                  }}</RouterLink
                  ><template v-if="i < b.siehe.length - 1">, </template>
                </template>
              </p>
            </article>
          </div>
        </div>
      </div>

      <wa-callout v-else variant="neutral" appearance="outlined">
        Kein Glossareintrag passt zur Suche „{{ glossarSuche }}“.
      </wa-callout>
    </section>

    <section class="gl-abschnitt" aria-labelledby="mm-produkte-titel">
      <div class="gl-kopf">
        <div>
          <h2 id="mm-produkte-titel">Produktbuch · 68 Produktgruppen und 157 Produkte</h2>
          <p class="gl-untertitel">
            Produktbuch 2025/26 (ursprünglicher Stand vor Magistrat). Aufklappen zeigt die
            zugehörigen Produkte mit ihrem geplanten Saldo 2026 und dem direkten PDF-Seitenlink.
          </p>
        </div>
      </div>

      <div class="gl-produkt-filter">
        <wa-input
          label="Produktgruppe oder Produkt suchen"
          placeholder="z. B. 365, Bibliothek, Straßen"
          :value="produktSuche"
          clearable
          @input="produktSuche = wertVon($event)"
        ></wa-input>

        <wa-select
          label="Produktbereich"
          :value="bereichFilter"
          @change="bereichFilter = wertVon($event)"
        >
          <wa-option value="alle">Alle 16 Produktbereiche</wa-option>
          <wa-option v-for="a in areas" :key="a.code" :value="a.code">
            {{ a.code }} · {{ a.name }}
          </wa-option>
        </wa-select>
      </div>

      <div class="gl-treffer" role="status">
        <span>
          {{ zahl(gefilterteProduktgruppen.length) }} von {{ zahl(groups.length) }} Produktgruppen ·
          {{ zahl(anzahlSichtbareProdukte) }} Produkte
        </span>
        <wa-button
          v-if="hatProduktFilter"
          size="small"
          variant="neutral"
          appearance="outlined"
          @click="
            () => {
              produktSuche = ''
              bereichFilter = 'alle'
            }
          "
        >
          Filter zurücksetzen
        </wa-button>
      </div>

      <wa-accordion
        v-if="gefilterteProduktgruppen.length"
        class="gl-akkordeon"
        appearance="outlined"
      >
        <wa-accordion-item
          v-for="g in gefilterteProduktgruppen"
          :id="`pg-${g.code}`"
          :key="g.code"
        >
          <span slot="label" class="gl-akkordeon__titel">
            <code>{{ g.code }}</code>
            <span class="gl-akkordeon__name">{{ g.name }}</span>
            <small class="gl-akkordeon__meta">
              {{ g.area }} {{ g.bereich }} · {{ zahl(g.produkte.length) }} Produkte
            </small>
          </span>

          <div class="gl-gruppe-body">
            <div class="gl-gruppe-kennzahlen">
              <wa-tag v-if="g.cost != null" size="small" variant="neutral">
                Aufwendungen 2026: {{ euro(g.cost) }}
              </wa-tag>
              <wa-tag v-if="g.income != null" size="small" variant="neutral">
                Erträge 2026: {{ euro(g.income) }}
              </wa-tag>
              <wa-tag v-if="g.personal != null" size="small" variant="neutral">
                Personal: {{ euro(g.personal) }}
              </wa-tag>
              <a
                class="gl-pdf-link"
                :href="`${PRODUCT_BOOK_PDF}#page=${g.page}`"
                target="_blank"
                rel="noopener"
              >
                Produktgruppe im Produktbuch (S. {{ g.page }})
                <span class="mm-visually-hidden">(öffnet in neuem Tab)</span>
                <wa-icon name="arrow-up-right-from-square" aria-hidden="true"></wa-icon>
              </a>
            </div>

            <ul v-if="g.produkte.length" class="gl-produktliste">
              <li v-for="p in g.produkte" :key="p.code" class="gl-produktzeile">
                <div class="gl-produktzeile__info">
                  <code>{{ p.code }}</code>
                  <span>{{ p.name }}</span>
                </div>
                <div class="gl-produktzeile__rechts">
                  <span v-if="p.balance != null" class="gl-produktzeile__saldo">
                    Saldo {{ euro(p.balance) }}
                  </span>
                  <a :href="`${PRODUCT_BOOK_PDF}#page=${p.page}`" target="_blank" rel="noopener">
                    PDF S. {{ p.page }}
                    <span class="mm-visually-hidden">(öffnet in neuem Tab)</span>
                    <wa-icon name="arrow-up-right-from-square" aria-hidden="true"></wa-icon>
                  </a>
                </div>
              </li>
            </ul>
            <p v-else class="gl-leer">Keine passenden Einzelprodukte in dieser Produktgruppe.</p>
          </div>
        </wa-accordion-item>
      </wa-accordion>

      <wa-callout v-else variant="neutral" appearance="outlined">
        Keine Produktgruppe und kein Produkt passt zu dieser Auswahl.
      </wa-callout>
    </section>
  </div>
</template>

<style scoped>
.gl-abschnitt {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-m);
}

.gl-kopf {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--wa-space-m);
}

.gl-kopf h2 {
  margin: 0;
  font-size: var(--wa-font-size-xl);
}

.gl-untertitel {
  margin: var(--wa-space-2xs) 0 0;
  max-width: var(--mm-lesebreite);
  color: var(--wa-color-text-quiet);
  line-height: 1.5;
}

.gl-suche {
  min-width: min(100%, 20rem);
}

.mm-buchstabe {
  display: grid;
  grid-template-columns: 3.5rem minmax(0, 1fr);
  gap: var(--wa-space-m);
  padding-block: var(--wa-space-l);
  border-top: 1px solid var(--wa-color-surface-border);
}

.mm-buchstabe__zeichen {
  color: var(--wa-color-brand-on-quiet);
  font-size: var(--wa-font-size-3xl);
  font-weight: var(--wa-font-weight-bold);
  line-height: 1;
}

.mm-buchstabe__eintraege {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-l);
}

.mm-begriff {
  max-width: var(--mm-lesebreite);
  margin: calc(-1 * var(--wa-space-s));
  padding: var(--wa-space-s);
  border-radius: var(--wa-border-radius-m);
  scroll-margin-top: 5rem;
  transition: background-color var(--wa-transition-slow);
}

.mm-begriff--markiert {
  background-color: var(--wa-color-brand-fill-quiet);
}

.mm-begriff h3 {
  margin: 0 0 var(--wa-space-2xs);
  font-size: var(--wa-font-size-l);
  line-height: 1.3;
}

.mm-begriff__abkuerzung {
  color: var(--wa-color-text-quiet);
  font-weight: var(--wa-font-weight-body);
}

.mm-begriff p {
  margin: 0 0 var(--wa-space-xs);
  line-height: 1.6;
}

.mm-begriff p:last-child {
  margin-bottom: 0;
}

.mm-begriff__lang {
  color: var(--wa-color-text-quiet);
}

.mm-begriff__siehe {
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-s);
}

.gl-produkt-filter {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
  gap: var(--wa-space-m);
}

.gl-treffer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wa-space-s);
  font-size: var(--wa-font-size-s);
  color: var(--wa-color-text-quiet);
}

.gl-akkordeon {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-xs);
}

.gl-akkordeon__titel {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--wa-space-xs) var(--wa-space-s);
}

.gl-akkordeon__titel code {
  font-family: var(--wa-font-family-code);
  color: var(--wa-color-brand-on-quiet);
  font-weight: var(--wa-font-weight-semibold);
}

.gl-akkordeon__name {
  font-weight: var(--wa-font-weight-semibold);
}

.gl-akkordeon__meta {
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-xs);
}

.gl-gruppe-body {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-m);
}

.gl-gruppe-kennzahlen {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wa-space-xs);
}

.gl-pdf-link {
  margin-left: auto;
  font-size: var(--wa-font-size-s);
  color: var(--wa-color-brand-fill-loud);
}

.gl-pdf-link wa-icon,
.gl-produktzeile__rechts wa-icon {
  font-size: 0.85em;
  margin-left: 0.15em;
}

.gl-produktliste {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--wa-color-surface-border);
}

.gl-produktzeile {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wa-space-xs) var(--wa-space-m);
  padding: var(--wa-space-xs) 0;
  border-bottom: 1px solid var(--wa-color-surface-border);
}

.gl-produktzeile:last-child {
  border-bottom: none;
}

.gl-produktzeile__info {
  display: flex;
  align-items: baseline;
  gap: var(--wa-space-s);
}

.gl-produktzeile__info code {
  font-family: var(--wa-font-family-code);
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-s);
}

.gl-produktzeile__rechts {
  display: flex;
  align-items: center;
  gap: var(--wa-space-m);
  font-size: var(--wa-font-size-s);
}

.gl-produktzeile__saldo {
  color: var(--wa-color-text-quiet);
  font-variant-numeric: tabular-nums;
}

.gl-produktzeile__rechts a {
  color: var(--wa-color-brand-fill-loud);
  white-space: nowrap;
}

.gl-leer {
  margin: 0;
  color: var(--wa-color-text-quiet);
}

@media (max-width: 40rem) {
  .mm-buchstabe {
    grid-template-columns: 2rem minmax(0, 1fr);
    gap: var(--wa-space-s);
  }

  .mm-buchstabe__zeichen {
    font-size: var(--wa-font-size-2xl);
  }

  .gl-pdf-link {
    margin-left: 0;
  }
}
</style>
