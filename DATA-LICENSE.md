# Datenquellen und Nutzungsbedingungen

Die GPL-3.0-only in `LICENSE` gilt für den selbst entwickelten Programmcode.
Sie erteilt keine Nutzungsrechte an übernommenen Daten oder Inhalten Dritter.
Dateiformate wie CSV oder JSON bestimmen keine Lizenz; maßgeblich sind die
jeweilige Quelle, gesetzliche Nutzungsgrundlagen und gegebenenfalls deren
Nutzungsbedingungen.

## Darmstädter Haushaltsdaten (in der Anwendung)

Bereitstellerin: **Wissenschaftsstadt Darmstadt**. Die Anwendung verwendet
ausschließlich öffentlich zugängliche Unterlagen:

| Datei in `vue-project/src/data/` | Quelle |
| --- | --- |
| `darmstadt.ts` | [Änderungsvorlage 2026/0036, Anlage 2](https://mandari.de/insight/dokumente/cfaefd7c-d21b-5c6f-aec3-ed2d49a8508e/preview/) (Ansatz 2026, Finanzplanung 2027–2029) |
| `da-bereiche.json`, `da-gruppen.json` | Haushaltsdaten nach IKVS-Produktbereichen, [Haushalt und Finanzen der Stadt Darmstadt](https://www.darmstadt.de/rathaus/politik/haushalt-und-finanzen) |
| `da-produkte.json` | [Produktbuch 2025/26](https://mandari.de/insight/dokumente/b69a3f00-ee86-5866-8369-9051347364d0/preview/) (Stand vor Magistrat) |
| `da-zuschuesse.json` | [Zuschussübersicht zur Vorlage 2025/0018](https://mandari.de/insight/dokumente/1838cc35-ffbd-5415-9d33-d961412d63f0/preview/) |
| Einwohnerzahlen der Stadtteile | Wissenschaftsstadt Darmstadt, *Zahlen in Kürze 2026*, S. 2 |

Für die rechtliche Einordnung gilt sinngemäß das, was unten für die
Münsteraner Daten ausgeführt ist: Haushaltssatzung und Haushaltsplan werden
nach § 97 HGO
öffentlich bekannt gemacht und zur Einsichtnahme ausgelegt; das Projekt ordnet
sie als amtliche Werke nach § 5 UrhG ein. Das ist die Einschätzung des
Projekts, keine abschließende rechtliche Feststellung.

Bearbeitung: Übertragung aus den PDF-Unterlagen, Bereinigung, Zusammenfassung
und Aufbereitung für die Anwendung. Die Bearbeitungen sind keine amtliche
Veröffentlichung; maßgeblich sind die Originaldokumente.

> Quelle: Wissenschaftsstadt Darmstadt – Haushaltsunterlagen (MV 2026/0036,
> Produktbuch 2025/26, Vorlage 2025/0018). Für Darmstadt Money übertragen,
> bereinigt und teilweise aggregiert; keine amtliche Veröffentlichung.

## Darmstädter Stadtteil-Geodaten

`vue-project/src/data/da-karte.json` ist eine vereinfachte, in SVG-Pfade
umgerechnete Fassung des Datensatzes
[Statistische Stadtteile Darmstadt](https://opendata.darmstadt.de/dataset/statistische-stadtteile-darmstadt)
aus dem Open-Data-Portal der Wissenschaftsstadt Darmstadt.

Bereitstellerin: Wissenschaftsstadt Darmstadt, Amt für Statistik und
Stadtentwicklung. Lizenz: **[Datenlizenz Deutschland – Zero – Version 2.0
(dl-zero-de/2.0)](https://www.govdata.de/dl-de/zero-2-0)**, abgerufen am 13.12.2026.
Die Lizenz verlangt keine Namensnennung; wir nennen die Quelle trotzdem:

> Wissenschaftsstadt Darmstadt – [Statistische Stadtteile Darmstadt](https://opendata.darmstadt.de/dataset/statistische-stadtteile-darmstadt),
> dl-zero-de/2.0. Für Darmstadt Money vereinfacht und für die Kartendarstellung aufbereitet.

## Übernommene Daten aus Münster Money (nur im Ordner `daten/`)

Darmstadt Money ist aus [Münster Money](https://github.com/codeformuenster/haushalt-muenster-2026)
hervorgegangen. Dessen Rohdaten, Pipeline und Prüfberichte liegen weiterhin in
`daten/`, `preprocessing/` und `scripts/`, werden aber **nicht** in die
veröffentlichte Anwendung eingebaut. Für sie gilt:

### Haushaltsdaten 2026/2027: gesetzliche Nutzungsgrundlage

Bereitstellerin: **Stadt Münster, Amt für Finanzen und Beteiligungen**.
Quelle: [Haushaltssatzung und Haushaltsplan](https://www.stadt-muenster.de/finanzen/muensters-haushalt/der-haushaltsplan),
Haushaltsplan 2026/2027, Band 1 und Band 2, jeweils Stand 20.05.2026.
Die direkten PDF-Links und die Seitenzuordnung stehen in `README.md`.

Daraus stammen insbesondere:

- `daten/raw_table_extraction/`: automatisch extrahierte Tabellen einschließlich Textpassagen;
- `daten/manuell/`: manuell übertragene Tabellen;
- `daten/agg_tables/` und `daten/produkte.json`: bereinigte bzw. aggregierte Haushaltsdaten;
- mitgelieferte Originaldokumente und erzeugte PDF-Seitenausschnitte, soweit vorhanden.

Bearbeitung durch das Projekt Münster Money: PDF-Tabellenextraktion, manuelle
Übertragung, Bereinigung, Zusammenfassung und Aufbereitung für die Anwendung.
Die Bearbeitungen sind keine amtliche Veröffentlichung; die Original-PDFs sind
für die Prüfung der Angaben maßgeblich.

#### Rechtliche Einordnung

**Stand 06.10.2026:** Die Nutzung der amtlichen Haushaltszahlen und Tabellen
stützt das Projekt auf folgende gesetzliche Grundlagen, ohne ihnen eine eigene
GPL- oder Open-Data-Lizenz zuzuschreiben:

- [§ 80 Abs. 3, 5 und 6 GO NRW](https://recht.nrw.de/lrgv/gesetz/01012026-gemeindeordnung-fuer-das-land-nordrhein-westfalen-bekanntmachung-der/?suchbegriff=gemeindeordnung)
  regelt die Bekanntgabe und Einsichtnahme des Entwurfs sowie die öffentliche
  Bekanntmachung der Haushaltssatzung und die Einsichtnahme in ihre Anlagen.
  Diese Öffentlichkeitspflicht ist für sich genommen keine allgemeine Datenlizenz.
- Die Haushaltssatzung selbst ist als kommunale Rechtsnorm grundsätzlich
  urheberrechtsfrei nach [§ 5 Abs. 1 UrhG](https://www.gesetze-im-internet.de/urhg/__5.html).
  Für den amtlichen Haushaltsplan und seine Tabellen spricht die gesetzlich
  vorgesehene Veröffentlichung für eine Einordnung unter § 5 Abs. 2 UrhG:
  amtliche Werke, die im amtlichen Interesse zur allgemeinen Kenntnisnahme
  veröffentlicht werden. Das ist die rechtliche Einschätzung des Projekts,
  keine abschließende Feststellung für jeden Bestandteil der PDF-Bände.
- Einzelne Haushaltszahlen und Tatsachen sind grundsätzlich keine persönlichen
  geistigen Schöpfungen im Sinne von [§ 2 Abs. 2 UrhG](https://www.gesetze-im-internet.de/urhg/__2.html).
  Bei umfangreichen Zusammenstellungen sind mögliche Rechte an Datenbankwerken
  oder Datenbanken gesondert zu berücksichtigen
  ([§ 4 UrhG](https://www.gesetze-im-internet.de/urhg/__4.html),
  [§§ 87a ff. UrhG](https://www.gesetze-im-internet.de/urhg/__87a.html)).

Bei amtlichen Werken nach § 5 Abs. 2 UrhG gelten die dort genannten Regeln zu
Änderungen und Quellenangaben (§§ 62 und 63 UrhG) entsprechend. Quellen werden
deshalb angegeben und Übertragungen, Bereinigungen und Aggregationen als eigene
Bearbeitung kenntlich gemacht. Diese Kennzeichnung ersetzt nicht die Prüfung,
ob eine konkrete Änderung nach den gesetzlichen Regeln zulässig ist.

Diese Einordnung ist kein pauschaler Freigabevermerk für sämtliche Inhalte der
PDFs: längere Erläuterungstexte, Fotos, Grafiken und beigefügte Werke Dritter
sind gesondert zu beurteilen. Das betrifft auch PDF-Ausschnitte, soweit sie solche
Inhalte enthalten, und Textpassagen in den Roh-CSVs.

Eine ausdrückliche Datenlizenz für die verwendeten Bände 2026/2027 konnte auf
der geprüften Downloadseite nicht verifiziert werden. Das allein bedeutet nicht,
dass eine zusätzliche Erlaubnis für die Nutzung urheberrechtsfreier Inhalte
erforderlich ist.

#### Quellenvermerk für aufbereitete Haushaltsdaten

> Quelle: Stadt Münster, Amt für Finanzen und Beteiligungen –
> [Haushaltsplan 2026/2027](https://www.stadt-muenster.de/finanzen/muensters-haushalt/der-haushaltsplan),
> Band 1 und Band 2, Stand 20.05.2026.
> Von Münster Money aus den PDF-Tabellen übertragen, bereinigt und teilweise
> aggregiert; keine amtliche Veröffentlichung. Die jeweilige Seitenzuordnung
> steht in den Dateinamen bzw. Quellenangaben der Anwendung.

### Stadtbezirks-Geodaten

Für `daten/geo/stadtbezirke-muenster.geojson` ist im Repository die
**Datenlizenz Deutschland – Namensnennung – Version 2.0 (dl-de/by-2-0)**
dokumentiert. Quelle, Stand und Abrufdatum stehen in
[`daten/geo/README.md`](daten/geo/README.md).

Die [Lizenz](https://www.govdata.de/dl-de/by-2-0) erlaubt auch kommerzielle
Nutzung und Bearbeitung. Der Quellenvermerk muss Bereitstellerin, Lizenz mit
Link und einen Verweis auf den Datensatz enthalten; Veränderungen sind zu kennzeichnen.

Quellenvermerk für die bearbeitete Kartengrundlage:

> Stadt Münster – [Geokoordinaten der Stadtbezirke Münster](https://opendata.stadt-muenster.de/dataset/geokoordinaten-der-stadtbezirke-m%C3%BCnster),
> [Datenlizenz Deutschland – Namensnennung – Version 2.0](https://www.govdata.de/dl-de/by-2-0).
> Für Münster Money vereinfacht und für die Kartendarstellung aufbereitet.

## Icons

Die Icons stammen aus [Font Awesome Free](https://fontawesome.com) 7.3.1,
© Fonticons, Inc., Lizenz [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Sie werden unverändert aus dem npm-Paket `@fortawesome/fontawesome-free` in die
Anwendung gebündelt (`vue-project/src/lib/icons.ts`).

## Weitere Fremdinhalte

Weitere Quellen, etwa Besoldungs- und Tariftabellen, Bilder oder Dokumente,
benötigen jeweils einen eigenen Herkunfts- und gegebenenfalls Lizenznachweis.
Die Code-Lizenz ersetzt diese Nachweise nicht. Für neue Datenquellen bitte
Bereitsteller, Quelllink, Stand, Lizenznachweis und Bearbeitung dokumentieren.
