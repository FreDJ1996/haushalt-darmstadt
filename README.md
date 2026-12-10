# Darmstadt Money

Öffentliche Haushaltswerkstatt für den Strategietag 2027, aufgebaut auf [Münster Money](https://github.com/codeformuenster/haushalt-muenster-2026). Die Startseite vergleicht den Ansatz 2026 mit der mittelfristigen Planung 2027 aus der Detailtabelle der Änderungsvorlage 2026. Die Daten stammen aus [Anlage 2 zu 2026/0036, PDF-Seiten 7–10](https://mandari.de/insight/dokumente/cfaefd7c-d21b-5c6f-aec3-ed2d49a8508e/preview/).

Eigene Maßnahmen lassen sich erfassen, bearbeiten, ausschalten und löschen. Die Anwendung speichert das Szenario im lokalen Browserspeicher. Angabe und Einordnung des Planstands stehen direkt auf der Seite.

[Öffentliche Demo](https://fredj1996.github.io/haushalt-darmstadt/)

## Lokal starten

In `vue-project/` mit Node 24 erst `npm ci`, dann `npm run dev` ausführen. Für den Pages-Build dienen `npm run type-check` und `npm run build-only -- --base /haushalt-darmstadt/`. Die Daten stehen in `src/data/darmstadt.ts`, die Szenariorechnung in `src/lib/massnahmen.ts`. Die statische Ausgabe enthält ausschließlich die Darmstädter Oberfläche und ihre eingebundenen Daten. Hinweise zu übernommenen Münsteraner Quellen stehen in DATA-LICENSE.md.
