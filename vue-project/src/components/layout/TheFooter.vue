<script setup lang="ts">
/** Fußzeile für alle Seiten: Darmstädter Datenherkunft, Planungsstand und Projektkontext. */
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="mm-footer">
    <div class="mm-footer__quellen">
      <p>
        Datengrundlage: Öffentliche Haushaltsdaten der Wissenschaftsstadt Darmstadt (MV 2026/0036,
        Produktbuch 2025/26, IKVS Darmstadt).
      </p>
    </div>

    <nav aria-label="Weiterführende Links">
      <RouterLink to="/news">Planungsstand &amp; Quellen</RouterLink>
      <RouterLink to="/impressum">Impressum &amp; Datenschutz</RouterLink>
      <a
        href="https://www.darmstadt.de/rathaus/politik/haushalt-und-finanzen"
        target="_blank"
        rel="noopener"
        >Haushalt Stadt Darmstadt <span class="mm-visually-hidden">(öffnet in neuem Tab)</span></a
      >
      <a href="https://github.com/FreDJ1996/haushalt-darmstadt" target="_blank" rel="noopener"
        >Quellcode <span class="mm-visually-hidden">(öffnet in neuem Tab)</span></a
      >
    </nav>

    <p class="mm-footer__hinweis">
      Open-Source-Anpassung auf Basis von Münster Money (GPL-3.0) · Kein offizielles Angebot der
      Wissenschaftsstadt Darmstadt
    </p>
  </div>
</template>

<style scoped>
.mm-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: start;
  gap: var(--wa-space-s) var(--wa-space-xl);
  max-width: 72rem;
  margin-inline: auto;
  padding: var(--wa-space-m) var(--wa-space-l);
  color: var(--wa-color-text-quiet);
  font-size: var(--wa-font-size-s);
}

.mm-footer__quellen {
  display: flex;
  flex-direction: column;
  gap: var(--wa-space-xs);
  max-width: var(--mm-lesebreite);
}

.mm-footer p {
  margin: 0;
}

/* Eigene Zeile unter Datengrundlage und Links. */
.mm-footer .mm-footer__hinweis {
  flex-basis: 100%;
  max-width: none;
  font-size: var(--wa-font-size-xs);
}

.mm-footer nav {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wa-space-s) var(--wa-space-l);
}
</style>
