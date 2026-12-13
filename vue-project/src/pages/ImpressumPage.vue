<script setup lang="ts">
/** Impressum und Datenschutzhinweise für das private Hobbyprojekt Darmstadt Money. */
import PageIntro from '@/components/ui/PageIntro.vue'

const ISSUES_URL = 'https://github.com/FreDJ1996/haushalt-darmstadt/issues'
</script>

<template>
  <div class="mm-seite">
    <PageIntro
      titel="Impressum und Datenschutz"
      beschreibung="Wer hinter Darmstadt Money steht und welche Daten beim Besuch dieser Seite anfallen."
    />

    <section class="mm-impressum" aria-labelledby="impressum-anbieter">
      <h2 id="impressum-anbieter">Angaben gemäß § 5 DDG und § 18 Abs. 2 MStV</h2>
      <p>
        Frederik Jobst<br />
        Jahnstraße 63<br />
        64285 Darmstadt
      </p>
      <p>
        Darmstadt Money ist ein privates, nicht-kommerzielles Hobbyprojekt. Es steht in keiner
        Verbindung zu einer Partei, Fraktion oder Organisation und wird weder gefördert noch
        beauftragt. Verantwortlich für den Inhalt ist die oben genannte Person.
      </p>

      <h3>Kontakt</h3>
      <p>
        Fragen, Hinweise auf Fehler und Korrekturen bitte über die
        <a :href="ISSUES_URL" target="_blank" rel="noopener"
          >Issues im GitHub-Repository
          <span class="mm-visually-hidden">(öffnet in neuem Tab)</span></a
        >.
      </p>

      <h3>Hinweis</h3>
      <p>
        Darmstadt Money ist kein offizielles Angebot der Wissenschaftsstadt Darmstadt. Die Zahlen
        stammen aus öffentlichen Haushaltsunterlagen der Stadt; maßgeblich sind allein die amtlichen
        Dokumente. Trotz sorgfältiger Aufbereitung können Übertragungs- oder Rechenfehler nicht
        ausgeschlossen werden.
      </p>
    </section>

    <section class="mm-impressum" aria-labelledby="impressum-datenschutz">
      <h2 id="impressum-datenschutz">Datenschutz</h2>
      <p>
        Verantwortlich im Sinne der DSGVO ist der oben genannte Anbieter. Diese Seite setzt keine
        Cookies, verwendet keine Analyse- oder Tracking-Werkzeuge und bindet keine Inhalte von
        Drittanbietern wie Schriftarten oder Karten-Dienste ein. Ihr Planspiel-Szenario und Ihr
        Schätzduell-Rekord werden nur im lokalen Speicher Ihres Browsers abgelegt und nicht
        übertragen; Sie können sie über die Browser-Einstellungen jederzeit löschen.
      </p>
      <h3>Hosting über GitHub Pages</h3>
      <p>
        Die Seite wird über GitHub Pages der GitHub Inc. (88 Colin P. Kelly Jr. St., San Francisco,
        CA 94107, USA) ausgeliefert. Beim Aufruf verarbeitet GitHub technisch notwendige Daten wie
        die IP-Adresse, um die Seite auszuliefern und die Sicherheit des Dienstes zu gewährleisten.
        Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Eine Übermittlung in die USA erfolgt auf
        Grundlage des EU-US Data Privacy Framework. Details:
        <a
          href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement"
          target="_blank"
          rel="noopener"
          >Datenschutzerklärung von GitHub
          <span class="mm-visually-hidden">(öffnet in neuem Tab)</span></a
        >.
      </p>
      <h3>Ihre Rechte</h3>
      <p>
        Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung,
        Widerspruch sowie auf Beschwerde bei einer Datenschutz-Aufsichtsbehörde, etwa dem Hessischen
        Beauftragten für Datenschutz und Informationsfreiheit.
      </p>
    </section>
  </div>
</template>

<style scoped>
.mm-impressum {
  max-width: var(--mm-lesebreite);
  margin-block-end: var(--wa-space-xl);
}

.mm-impressum h3 {
  margin-block: var(--wa-space-m) var(--wa-space-2xs);
  font-size: var(--wa-font-size-m);
}

.mm-impressum p {
  margin-block: 0 var(--wa-space-s);
}
</style>
