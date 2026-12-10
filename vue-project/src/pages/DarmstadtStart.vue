<script setup lang="ts">
import { topics, result } from '@/data/darmstadt'
import { euroKurz } from '@/charts/format'
</script>
<template>
  <div class="mm-seite da-catalog">
    <p class="kicker">Darmstadt Money · Haushaltswerkstatt</p>
    <h1>Wofür plant Darmstadt 2027 Geld ein?</h1>
    <p class="lead">
      Entdecke den Haushalt nach Aufgaben, vergleiche ihn mit 2026 und spiele eigene Maßnahmen
      durch.
    </p>
    <div class="hero-actions">
      <RouterLink to="/ueberblick">Haushalt entdecken →</RouterLink
      ><RouterLink to="/planspiel">Planspiel starten →</RouterLink>
    </div>
    <div class="keyfig">
      <article v-for="k in [topics[0]!, topics[1]!, result]" :key="k.label">
        <strong>{{ euroKurz(k.b) }}</strong
        ><span>{{ k.label }}</span>
      </article>
    </div>
    <h2>Planungsstand</h2>
    <p>
      Die Zahlen für 2027 sind die mittelfristige Finanzplanung aus dem Doppelhaushalt 2025/26. Der
      eigenständige Entwurf 2027 ist noch nicht eingepflegt. Ältere Detailquellen tragen ihren
      eigenen Stand.
    </p>
    <h2>Themen entdecken</h2>
    <div class="tiles">
      <RouterLink
        v-for="r in $router.options.routes.filter((x) => x.meta?.nav && x.path !== '/')"
        :key="r.path"
        :to="r.path"
        >{{ r.meta?.nav }} ↗</RouterLink
      >
    </div>
    <RouterLink to="/news">Neuigkeiten und Quellen →</RouterLink>
  </div>
</template>
