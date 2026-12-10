<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { cash, income, expenses, result, source, topics } from '../data/darmstadt'
import { kinds, impact, valid, type Kind, type Measure } from '../lib/massnahmen'

const key = 'darmstadt-money:planung-2027:v1'
const notice = ref('')
function load(): Measure[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) || '[]')
    if (Array.isArray(saved) && saved.every(valid)) return saved
  } catch {
    /* Das Szenario bleibt auch ohne Browserspeicher nutzbar. */
  }
  notice.value = 'Lokale Maßnahmen konnten nicht geladen werden.'
  return []
}
const measures = ref(load())
watch(
  measures,
  (value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      notice.value = 'Speichern ist in diesem Browser nicht möglich.'
    }
  },
  { deep: true, flush: 'sync' },
)
const totals = computed(() =>
  measures.value
    .filter((m) => m.active)
    .reduce(
      (sum, m) => {
        const x = impact(m)
        return {
          result: sum.result + x.result,
          cash: sum.cash + x.cash,
          annual: sum.annual + x.annual,
        }
      },
      { result: 0, cash: 0, annual: 0 },
    ),
)
const euro = (n: number) =>
  n.toLocaleString('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
const signed = (n: number) => (n > 0 ? '+' : '') + euro(n)
const million = (n: number) =>
  (n / 1e6).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const months = Array.from({ length: 12 }, (_, i) =>
  new Date(2027, i, 1).toLocaleString('de-DE', { month: 'long' }),
)
const name = ref(''),
  kind = ref<Kind>('ausgabe'),
  amount = ref<number | ''>(''),
  month = ref(1)
const editId = ref<string | null>(null)
function clearForm() {
  name.value = ''
  kind.value = 'ausgabe'
  amount.value = ''
  month.value = 1
  editId.value = null
}
const lever = ref(0)
const levers = topics.slice(3, 8)
const percent = ref(1)
function applyLever() {
  const item = levers[lever.value]!
  const change = Math.round((item.b * percent.value) / 100)
  if (!change) return
  const improves = lever.value === 0 ? change > 0 : change < 0
  clearForm()
  kind.value = improves
    ? lever.value === 0
      ? 'ertrag'
      : 'sparen'
    : lever.value === 0
      ? 'minderertrag'
      : 'ausgabe'
  name.value = item.label + ' ' + (percent.value > 0 ? '+' : '') + percent.value + ' %'
  amount.value = Math.abs(change)
  document.getElementById('massnahme')?.focus()
}
function save() {
  const m = {
    id: editId.value ?? crypto.randomUUID(),
    name: name.value.trim(),
    kind: kind.value,
    amount: amount.value,
    month: month.value,
    active: measures.value.find((v) => v.id === editId.value)?.active ?? true,
  }
  if (!valid(m)) {
    notice.value = 'Bitte Bezeichnung und gültigen Betrag eingeben.'
    return
  }
  measures.value = editId.value
    ? measures.value.map((v) => (v.id === editId.value ? m : v))
    : [...measures.value, m]
  notice.value = 'Maßnahme übernommen.'
  clearForm()
}
function edit(m: Measure) {
  editId.value = m.id
  name.value = m.name
  kind.value = m.kind
  amount.value = m.amount
  month.value = m.month
  document.getElementById('massnahme')?.focus()
}
function remove(id: string) {
  measures.value = measures.value.filter((m) => m.id !== id)
  if (editId.value === id) clearForm()
}
</script>

<template>
  <div class="da-work">
    <main id="start" class="shell">
      <section class="intro">
        <div>
          <p class="eyebrow">HAUSHALTSWERKSTATT · DARMSTADT</p>
          <h1>Haushalt 2027</h1>
          <p>Den Plan mit 2026 vergleichen und eigene Maßnahmen durchrechnen.</p>
        </div>
        <a class="primary" href="#/planspiel#werkstatt">Zur Werkstatt ↓</a>
      </section>
      <div class="stand">
        <strong>Planungsstand</strong> Mittelfristige Finanzplanung aus dem Doppelhaushalt 2025/26,
        Stand der Änderungsvorlage 2026. Der eigenständige Entwurf 2027 ist in dieser Demo noch
        offen.
        <a href="#/planspiel#quellen">Quellen ansehen ↗</a>
      </div>
      <section class="overview" aria-label="Haushaltsüberblick">
        <article class="hero">
          <p class="eyebrow">FINANZPLANUNG 2027</p>
          <h2>Ordentliches Ergebnis</h2>
          <p class="big">{{ million(result.b) }} <small>Mio. €</small></p>
          <div class="rule"></div>
          <div class="compare">
            <span
              >Ansatz 2026<br /><b>{{ million(result.a) }} Mio. €</b></span
            ><span
              >Differenz<br /><b>+{{ million(result.b - result.a) }} Mio. €</b></span
            >
          </div>
        </article>
        <article class="box chart">
          <p class="eyebrow">GESAMTHAUSHALT</p>
          <h2>Erträge und Aufwendungen</h2>
          <div class="legend"><span>● Ansatz 2026</span><span>● Planung 2027</span></div>
          <div v-for="(row, i) in [income, expenses]" :key="row.label" class="barset">
            <strong
              >{{ i === 0 ? 'Erträge' : 'Aufwendungen' }}
              <small>inkl. Finanzpositionen</small></strong
            >
            <div v-for="year in ['a', 'b'] as const" :key="year" class="barrow">
              <i :class="year" :style="{ width: (row[year] / 1100000000) * 100 + '%' }"></i
              ><span>{{ million(row[year]) }} Mio. €</span>
            </div>
          </div>
        </article>
      </section>
      <section id="werkstatt">
        <p class="eyebrow">SZENARIO · 2027</p>
        <h2 class="section-title">Deine Haushaltswerkstatt</h2>
        <p>Aktiviere Maßnahmen einzeln oder gemeinsam. Dein Szenario bleibt in diesem Browser.</p>
        <details class="box">
          <summary>Feinsteuerung mit Prozentregler</summary>
          <p>
            Wähle eine Planposition. Der Prozentsatz bezieht sich auf ihren Ansatz 2027. Übernimm
            den Vorschlag ins Formular, um Startmonat und Betrag anzupassen.
          </p>
          <label
            >Planposition
            <select v-model.number="lever">
              <option v-for="(row, i) in levers" :key="row.label" :value="i">
                {{ row.label }}
              </option>
            </select></label
          >
          <label
            >Änderung {{ percent }} %
            <input type="range" min="-10" max="10" step=".1" v-model.number="percent"
          /></label>
          <p>Betragsänderung: {{ signed(Math.round((levers[lever]!.b * percent) / 100)) }}</p>
          <button type="button" :disabled="percent === 0" @click="applyLever">
            Ins Formular übernehmen
          </button>
        </details>
        <div class="work">
          <form class="box" @submit.prevent="save">
            <h3>{{ editId ? 'Maßnahme bearbeiten' : 'Eigene Maßnahme' }}</h3>
            <label
              >Bezeichnung<input
                id="massnahme"
                v-model="name"
                required
                maxlength="120"
                placeholder="z. B. Zuschuss für Vereinsarbeit"
            /></label>
            <label
              >Art der Maßnahme<select v-model="kind">
                <option v-for="(label, k) in kinds" :key="k" :value="k">{{ label }}</option>
              </select></label
            >
            <div class="pair">
              <label
                >{{ kind === 'invest' ? 'Einmalbetrag (€)' : 'Jahresbetrag (€)'
                }}<input
                  v-model.number="amount"
                  type="number"
                  step="1"
                  min="1"
                  max="10000000000"
                  required
                  placeholder="120000" /></label
              ><label
                >{{ kind === 'invest' ? 'Auszahlung' : 'Wirksam ab'
                }}<select v-model="month">
                  <option v-for="(label, i) in months" :key="i" :value="i + 1">{{ label }}</option>
                </select></label
              >
            </div>
            <button class="primary">
              {{ editId ? 'Änderung übernehmen' : '+ Maßnahme hinzufügen' }}
            </button>
            <button v-if="editId" type="button" @click="clearForm">Abbrechen</button
            ><small role="status">{{ notice }}</small>
          </form>
          <article class="box balance">
            <p class="eyebrow">DEIN SZENARIO</p>
            <h3>Ergebnis nach Maßnahmen</h3>
            <div class="total">{{ euro(result.b + totals.result) }}</div>
            <dl>
              <div>
                <dt>Ergebniswirkung 2027</dt>
                <dd>{{ signed(totals.result) }}</dd>
              </div>
              <div>
                <dt>Ergebniswirkung im vollen Folgejahr</dt>
                <dd>{{ signed(totals.annual) }}</dd>
              </div>
              <div>
                <dt>Zahlungswirkung 2027</dt>
                <dd>{{ signed(totals.cash) }}</dd>
              </div>
              <div>
                <dt>Zahlungsmittelsaldo vor Finanzierung mit Maßnahmen</dt>
                <dd>{{ euro(cash.b + totals.cash) }}</dd>
              </div>
            </dl>
          </article>
        </div>
        <div v-if="measures.length" class="box list">
          <h3>Meine Maßnahmen</h3>
          <div v-for="m in measures" :key="m.id" class="item">
            <label><input v-model="m.active" type="checkbox" />{{ m.name }}</label
            ><span>{{ kinds[m.kind] }} · {{ euro(m.amount) }} · {{ months[m.month - 1] }}</span
            ><button @click="edit(m)">Bearbeiten</button
            ><button @click="remove(m.id)">Entfernen</button>
          </div>
        </div>
        <details>
          <summary>Wie wird gerechnet?</summary>
          <p>
            Laufende Beträge wirken ab dem Startmonat anteilig bis Dezember, auf volle Euro
            gerundet. Im Folgejahr wirken sie zwölf Monate. Die Demo nimmt für laufende Maßnahmen
            eine gleichzeitige Zahlung an. Eine Investition verändert im Modell nur den
            Zahlungsmittelsaldo 2027 um den Einmalbetrag. Abschreibung, Finanzierung und Folgekosten
            sind separat zu modellieren.
          </p>
        </details>
      </section>
      <section id="vergleich">
        <p class="eyebrow">PLANVERGLEICH</p>
        <h2 class="section-title">2026 und 2027 im Detail</h2>
        <div class="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Haushaltsposition</th>
                <th>Ansatz 2026</th>
                <th>Planung 2027</th>
                <th>Differenz</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in topics" :key="r.label">
                <th>{{ r.label }}</th>
                <td>{{ euro(r.a) }}</td>
                <td>{{ euro(r.b) }}</td>
                <td>{{ signed(r.b - r.a) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <section id="quellen">
        <p class="eyebrow">DATENGRUNDLAGE</p>
        <h2 class="section-title">Quellen und Planungsstand</h2>
        <p>
          Die Werte stammen aus den Detailtabellen des Ergebnis- und Finanzhaushalts, PDF-Seiten
          7–10 der Anlage 2 zur öffentlichen Magistratsvorlage 2026/0036. Die Spalte 2027 ist der
          damalige Ausblick. Für 2026 wird einheitlich die Detailtabelle verwendet. Die
          Satzungsübersicht auf PDF-Seite 4 weicht bei den Aufwendungen um 347 € ab.
        </p>
        <a :href="source">Haushaltsplan 2025/26 zur Änderungsvorlage öffnen ↗</a>
        <p>
          Im September meldete die Stadt für die neueren Beratungen 2027 ein vorläufiges Plandefizit
          von rund 110 Mio. €. Die Szenariorechnung nutzt ausschließlich die oben belegte
          Finanzplanung. Datenprüfung am 10. Dezember 2026.
        </p>
        <a
          href="https://www.darmstadt.de/presseportal/pressemitteilungen/einzelansicht/haushaltsberatungen-2027-werden-zeitlich-angepasst"
          >Mitteilung der Stadt vom 22. September 2026 ↗</a
        >
      </section>
    </main>
  </div>
</template>
