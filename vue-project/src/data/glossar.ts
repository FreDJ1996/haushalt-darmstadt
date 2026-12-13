/**
 * Glossar: kurze Erklärungen zu den Fachwörtern rund um den Haushalt der
 * Wissenschaftsstadt Darmstadt (hessisches NKHR / kommunale Doppik).
 *
 * Die Einträge erscheinen an zwei Stellen: `kurz` im Aufklappfenster von
 * <GlossarBegriff id="..."> direkt im Text, `kurz` und `lang` zusammen auf der
 * Glossar-Seite.
 *
 * Neuer Begriff: einen Eintrag unten ergänzen. Der Schlüssel ist die ID, in
 * Kleinbuchstaben ohne Umlaute und mit Bindestrichen (z. B. `freiwillige-leistung`).
 * Tippfehler in IDs, sowohl in `siehe` als auch in <GlossarBegriff id="...">,
 * lassen die Typprüfung (vue-tsc) scheitern.
 */

export interface Begriff {
  /** So wie der Begriff als Überschrift erscheint. */
  begriff: string
  /** Gängige Abkürzung, erscheint in Klammern hinter dem Begriff. */
  abkuerzung?: string
  /** Ein bis zwei Sätze für das Aufklappfenster. */
  kurz: string
  /** Zwei bis vier weitere Sätze, nur auf der Glossar-Seite. */
  lang?: string
  /** IDs verwandter Begriffe. Geprüft wird das über `eintrag()` unten. */
  siehe?: readonly string[]
}

export const GLOSSAR = {
  haushalt: {
    begriff: 'Haushalt',
    kurz: 'Der Haushalt, genauer der Haushaltsplan, legt fest, mit welchen Erträgen die Stadt rechnet und wofür sie Geld ausgeben darf. Die Stadtverordnetenversammlung beschließt ihn als Teil der Haushaltssatzung.',
    lang: 'Für den Magistrat und die Verwaltung ist der Haushaltsplan verbindlich: Ausgaben dürfen grundsätzlich nur geleistet werden, wenn Mittel dafür veranschlagt sind. In Hessen gliedert sich der Haushalt nach dem Neuen Kommunalen Haushalts- und Rechnungswesen (NKHR) in den Ergebnishaushalt, den Finanzhaushalt und die Teilhaushalte für die Produktbereiche und Produktgruppen. Hinzu kommen Anlagen wie der Stellenplan und die Übersicht über Verpflichtungsermächtigungen.',
    siehe: ['doppelhaushalt', 'ansatz', 'ergebnisplan', 'finanzplan', 'stellenplan'],
  },
  doppelhaushalt: {
    begriff: 'Doppelhaushalt',
    kurz: 'Ein Doppelhaushalt regelt zwei Haushaltsjahre in einer gemeinsamen Haushaltssatzung, etwa in Darmstadt für 2025 und 2026. Die Stadtverordnetenversammlung beschließt beide Jahre zusammen, die Ansätze stehen jedoch getrennt je Jahr.',
    lang: 'Das spart Beratungsaufwand und gibt Verwaltung und Trägern Planungssicherheit über zwei Jahre. Die Werte für das zweite Jahr beruhen allerdings auf früheren Schätzungen und können sich verändern. Ändern sich Rahmenbedingungen deutlich, wird eine Nachtragssatzung oder ein neuer Entwurf nötig.',
    siehe: ['haushalt', 'ansatz', 'finanzplanung', 'haushaltssperre'],
  },
  ansatz: {
    begriff: 'Ansatz',
    kurz: 'Der Ansatz ist der verbindlich geplante Betrag für ein bestimmtes Haushaltsjahr. Er steht im beschlossenen Haushaltsplan oder im Entwurf für dieses Jahr.',
    lang: 'Vom Ansatz zu unterscheiden sind das spätere tatsächliche Ist-Ergebnis im Jahresabschluss sowie die bloßen Ausblicke in der mittelfristigen Finanzplanung für spätere Jahre. In den Darmstädter Tabellen stammen die Ansätze 2024 bis 2026 aus dem Doppelhaushalt beziehungsweise der Änderungsvorlage.',
    siehe: ['haushalt', 'finanzplanung', 'jahresergebnis'],
  },
  finanzplanung: {
    begriff: 'Finanzplanung',
    kurz: 'Die mittelfristige Ergebnis- und Finanzplanung (FiPla) blickt auf die drei Jahre nach dem laufenden Planjahr voraus. Sie zeigt erwartete Entwicklungen, begründet aber noch keine unmittelbare Ausgabeermächtigung.',
    lang: 'Im Darmstädter Doppelhaushalt 2025/26 umfasst die Finanzplanung die Jahre 2027 bis 2029. Diese Zahlen bilden den damals absehbaren Trend ab, werden bei der Aufstellung des eigentlichen Haushalts für 2027 jedoch vollständig neu berechnet und können durch aktuelle Steuer- oder Tarifentwicklungen stark abweichen.',
    siehe: ['ansatz', 'doppelhaushalt', 'ergebnisplan', 'finanzplan'],
  },
  nkhr: {
    begriff: 'Neues Kommunales Haushalts- und Rechnungswesen',
    abkuerzung: 'NKHR',
    kurz: 'Das NKHR ist das doppische Rechnungswesen der hessischen Kommunen nach der Hessischen Gemeindeordnung (HGO) und der GemHVO. Es orientiert sich an der kaufmännischen doppelten Buchführung.',
    lang: 'Im Gegensatz zur früheren Kameralistik betrachtet die Doppik nicht nur den Geldfluss (Einzahlungen und Auszahlungen), sondern bildet auch den Ressourcenverbrauch und den Wertverzehr ab. Dazu gehören insbesondere Abschreibungen auf Infrastruktur und Gebäude sowie Rückstellungen für künftige Verpflichtungen.',
    siehe: ['ergebnisplan', 'finanzplan', 'investitionen', 'ergebnisruecklage'],
  },
  ergebnisplan: {
    begriff: 'Ergebnishaushalt',
    kurz: 'Der Ergebnishaushalt (auch Ergebnisplan) stellt alle geplanten Erträge und Aufwendungen eines Haushaltsjahres gegenüber. Er entspricht im Aufbau der Gewinn- und Verlustrechnung eines Unternehmens.',
    lang: 'Im Ergebnishaushalt stehen auch nicht zahlungswirksame Vorgänge wie Abschreibungen auf Gebäude oder Zuführungen zu Pensionsrückstellungen. Die Differenz aus Erträgen und Aufwendungen bildet das ordentliche Ergebnis und zusammen mit dem außerordentlichen Ergebnis das Jahresergebnis. Für jeden Aufgabenbereich gibt es eigene Teilergebnishaushalte.',
    siehe: ['ertraege', 'aufwendungen', 'ordentliches-ergebnis', 'jahresergebnis', 'finanzplan'],
  },
  finanzplan: {
    begriff: 'Finanzhaushalt',
    kurz: 'Der Finanzhaushalt (auch Finanzplan) erfasst alle tatsächlichen Geldflüsse in die Stadtkasse und aus ihr heraus: alle Einzahlungen und Auszahlungen eines Jahres, inklusive Investitionen und Krediten.',
    lang: 'Buchhalterische Posten ohne Geldfluss wie Abschreibungen kommen hier nicht vor. Er gliedert sich in die laufende Verwaltungstätigkeit, die Investitionstätigkeit und die Finanzierungstätigkeit. Daraus lässt sich ablesen, ob die laufenden Einnahmen für Investitionen reichen oder wie hoch der Kreditbedarf ist.',
    siehe: [
      'einzahlungen-auszahlungen',
      'zahlungsmittelsaldo',
      'investitionen',
      'ergebnisplan',
    ],
  },
  ertraege: {
    begriff: 'Ertrag',
    kurz: 'Erträge sind alle Wertzuwächse, die der Stadt in einem Haushaltsjahr zuzurechnen sind — etwa Steuern, Schlüsselzuweisungen, Gebühren oder aufgelöste Sonderposten.',
    lang: 'Erträge stehen im Ergebnishaushalt und müssen nicht im selben Jahr zu einem Geldeingang führen. Erhält die Stadt etwa Fördermittel für ein Schulgebäude, wird der Ertrag oft über die Nutzungsdauer des Gebäudes verteilt gebucht, während das Geld bereits beim Bau eingezahlt wird.',
    siehe: ['aufwendungen', 'ergebnisplan', 'einzahlungen-auszahlungen'],
  },
  aufwendungen: {
    begriff: 'Aufwand',
    kurz: 'Aufwendungen sind der gesamte Werteverbrauch der Stadt in einem Haushaltsjahr — darunter Personal, Sach- und Dienstleistungen, Transferaufwendungen (wie Sozialleistungen und Zuschüsse), Zinsen und Abschreibungen.',
    lang: 'Auch wenn bei Abschreibungen oder Rückstellungen im selben Jahr kein Geld abfließt, belasten sie das Jahresergebnis im Ergebnishaushalt. Die tatsächlichen Geldabflüsse stehen im Finanzhaushalt als Auszahlungen.',
    siehe: ['ertraege', 'ergebnisplan', 'einzahlungen-auszahlungen'],
  },
  'einzahlungen-auszahlungen': {
    begriff: 'Einzahlungen und Auszahlungen',
    kurz: 'Einzahlungen und Auszahlungen sind reale Geldbewegungen auf den Konten der Stadt. Sie werden vollständig im Finanzhaushalt abgebildet.',
    lang: 'Kauft die Stadt ein neues Feuerwehrfahrzeug oder baut eine Kita, fällt die gesamte Kauf- oder Bausumme sofort als Investitionsauszahlung an. Im Ergebnishaushalt erscheint derselbe Vorgang hingegen verteilt über viele Jahre als Abschreibung.',
    siehe: ['finanzplan', 'zahlungsmittelsaldo', 'ertraege', 'aufwendungen'],
  },
  zahlungsmittelsaldo: {
    begriff: 'Zahlungsmittelsaldo',
    kurz: 'Der Zahlungsmittelsaldo (vor Finanzierung) zeigt, ob alle Einzahlungen aus laufender Tätigkeit und Investitionen die entsprechenden Auszahlungen decken oder eine Liquiditätslücke entsteht.',
    lang: 'Ein negativer Zahlungsmittelsaldo vor Finanzierungstätigkeit bedeutet, dass die Stadt die Lücke über Kreditaufnahmen, Kassenkredite oder vorhandene liquide Mittel schließen muss. In Investitionsjahren mit hohen Bauausgaben fällt dieser Saldo oft deutlich negativer aus als das Jahresergebnis.',
    siehe: ['finanzplan', 'einzahlungen-auszahlungen', 'investitionen'],
  },
  'ordentliches-ergebnis': {
    begriff: 'Ordentliches Ergebnis',
    kurz: 'Das ordentliche Ergebnis ist der Saldo aus allen ordentlichen Erträgen und ordentlichen Aufwendungen eines Jahres — in den Darmstädter Übersichten einschließlich Finanzerträgen und Zinsaufwendungen.',
    lang: 'Es zeigt, ob die Stadt ihre laufenden Aufgaben aus den laufenden Erträgen (Steuern, Gebühren, Zuweisungen, Finanzerträge) finanzieren kann. Zusammen mit dem außerordentlichen Ergebnis ergibt es das Jahresergebnis.',
    siehe: ['jahresergebnis', 'finanzergebnis', 'ertraege', 'aufwendungen'],
  },
  finanzergebnis: {
    begriff: 'Finanzergebnis',
    kurz: 'Das Finanzergebnis stellt Finanzerträge (z. B. Gewinnabführungen städtischer Beteiligungen) den Zinsen und ähnlichen Finanzaufwendungen für Kredite gegenüber.',
    lang: 'Steigt die Verschuldung oder steigen die Zinsen, wächst der Zinsaufwand und belastet sowohl das ordentliche Ergebnis als auch das Jahresergebnis. Bei manchen Übersichten werden Finanzerträge und Zinsen als Teil der ordentlichen Positionen direkt mitausgewiesen.',
    siehe: ['ordentliches-ergebnis', 'jahresergebnis'],
  },
  jahresergebnis: {
    begriff: 'Jahresergebnis',
    kurz: 'Das Jahresergebnis fasst das ordentliche und das außerordentliche Ergebnis eines Haushaltsjahres zusammen. Ist es negativ, entsteht ein Fehlbetrag (Defizit).',
    lang: 'Nach § 92 Abs. 4 HGO soll der Haushalt in jedem Jahr in Planung und Rechnung ausgeglichen sein. Reichen die ordentlichen Erträge nicht aus, gilt der Ergebnishaushalt nach § 92 Abs. 5 Nr. 1 HGO als ausgeglichen, wenn der Fehlbedarf durch Rücklagenmittel gedeckt werden kann — ansonsten greifen die Regeln zum Haushaltssicherungskonzept.',
    siehe: [
      'ordentliches-ergebnis',
      'ergebnisruecklage',
      'haushaltssicherungskonzept',
      'finanzergebnis',
    ],
  },
  ergebnisruecklage: {
    begriff: 'Ergebnisrücklage',
    kurz: 'Die ordentliche Ergebnisrücklage ist ein bilanzielles Eigenkapitalpolster aus Überschüssen früherer Jahre, mit dem ein Defizit im Ergebnishaushalt ausgeglichen werden darf.',
    lang: 'Wichtig: Rücklagen sind kein Bargeld auf einem Konto, sondern Rechengrößen auf der Passivseite der Bilanz. Ist die Ergebnisrücklage aufgebraucht — wie in Darmstadt laut Änderungsvorlage 2026 mit einem erwarteten Stand von 0 € —, steht kein bilanzielles Ausgleichspolster mehr zur Verfügung.',
    siehe: ['jahresergebnis', 'haushaltssicherungskonzept', 'ausgleichsruecklage'],
  },
  ausgleichsruecklage: {
    begriff: 'Rücklage zum Haushaltsausgleich',
    kurz: 'Ein Eigenkapitalpolster aus Überschüssen der Vorjahre, das Fehlbeträge im Ergebnishaushalt abfedert. In Hessen wird sie als ordentliche Ergebnisrücklage geführt.',
    lang: 'Solange ein Defizit durch Entnahme aus der Rücklage gedeckt werden kann, lässt sich der Haushaltsausgleich rechnerisch herstellen. Ist sie aufgezehrt, drohen strikte Vorgaben der Kommunalaufsicht.',
    siehe: ['ergebnisruecklage', 'allgemeine-ruecklage', 'jahresergebnis'],
  },
  'allgemeine-ruecklage': {
    begriff: 'Basiskapital und Rücklagen',
    kurz: 'Das Eigenkapital einer Kommune setzt sich aus Nettovermögen (Basiskapital) und verschiedenen Rücklagen auf der Passivseite der Bilanz zusammen.',
    lang: 'Dauerhafte Fehlbeträge ohne vorhandene Ergebnisrücklage zehren schrittweise am Eigenkapital und lösen nach der Hessischen Gemeindeordnung Pflichten zur Haushaltskonsolidierung aus.',
    siehe: ['ergebnisruecklage', 'jahresergebnis', 'haushaltssicherungskonzept'],
  },
  investitionen: {
    begriff: 'Investition',
    kurz: 'Investitionen sind Auszahlungen für langlebige Vermögensgegenstände wie Schulen, Straßen, Kitas, Grundstücke oder Fahrzeuge. Sie stehen im Finanzhaushalt.',
    lang: 'Im Ergebnishaushalt tauchen Investitionen nicht auf einmal als Aufwand auf, sondern über ihre Nutzungsdauer verteilt als jährliche Abschreibungen. Finanziert werden sie aus laufenden Überschüssen, Fördermitteln oder Investitionskrediten.',
    siehe: ['finanzplan', 'einzahlungen-auszahlungen', 'zahlungsmittelsaldo'],
  },
  produktbereich: {
    begriff: 'Produktbereich',
    kurz: 'Ein Produktbereich (Aufgabenbereich) bündelt verwandte kommunale Aufgaben — etwa Schulträgeraufgaben, Soziale Leistungen oder Verkehrsflächen. Der Darmstädter Haushalt umfasst 16 Produktbereiche.',
    lang: 'Die Produktbereiche sind die oberste fachliche Gliederungsebene im NKHR. Jeder Produktbereich besitzt einen eigenen Teilergebnishaushalt und Teilfinanzhaushalt und gliedert sich weiter in Produktgruppen und einzelne Produkte.',
    siehe: ['produktgruppe', 'produkt', 'zuschussbedarf'],
  },
  produktgruppe: {
    begriff: 'Produktgruppe',
    kurz: 'Eine Produktgruppe ist die mittlere Ebene unterhalb des Produktbereichs — etwa Kindertagesbetreuung oder Feuerwehr und Brandschutz. Das Darmstädter Produktbuch zählt 68 Produktgruppen.',
    lang: 'Im Produktbuch sind für jede Produktgruppe die verantwortlichen Leistungen, Erträge, Aufwendungen (darunter der Personalaufwand) und Kennzahlen ausgewiesen.',
    siehe: ['produktbereich', 'produkt'],
  },
  produkt: {
    begriff: 'Produkt',
    kurz: 'Ein Produkt beschreibt eine konkrete Leistung der Stadt für Bürgerinnen, Bürger oder die Verwaltung selbst — etwa das Meldewesen oder die Volkshochschule. In Darmstadt sind 157 Produkte erfasst.',
    lang: 'Mehrere Produkte bilden zusammen eine Produktgruppe. Im Produktbuch stehen bei jedem Produkt die Beschreibung, Ziele und der geplante Zuschussbedarf bzw. Saldo.',
    siehe: ['produktgruppe', 'produktbereich'],
  },
  zuschussbedarf: {
    begriff: 'Zuschussbedarf',
    kurz: 'Der Zuschussbedarf (oft als negatives ordentliches Ergebnis sichtbar) zeigt, wie viel Geld aus allgemeinen Mitteln wie Steuern in eine Aufgabe fließen muss, weil ihre Aufwendungen höher sind als ihre eigenen Erträge.',
    lang: 'Bereiche wie Schulen, Kitas, Soziales oder Kultur erzielen nur begrenzte eigene Gebühren oder Zuweisungen und weisen daher einen hohen Zuschussbedarf auf. Demgegenüber stehen Überschussbereiche wie die Allgemeine Finanzwirtschaft, in der die Steuereinnahmen verbucht werden.',
    siehe: ['ordentliches-ergebnis', 'produktbereich', 'zuschuss'],
  },
  stellenplan: {
    begriff: 'Stellenplan',
    kurz: 'Der Stellenplan ist eine verbindliche Anlage zum Haushaltsplan und legt fest, wie viele Stellen für Beamtinnen, Beamte und Tarifbeschäftigte eingerichtet sind — getrennt nach Kernverwaltung und Eigenbetrieben.',
    lang: 'Er zählt Stellenanteile in Vollzeitäquivalenten (VZÄ), nicht einzelne Köpfe: Eine volle Stelle kann etwa mit zwei Teilzeitkräften besetzt sein, und nicht jede geplante Stelle ist zu jedem Zeitpunkt besetzt.',
    siehe: ['vzae', 'beamte', 'tarifbeschaeftigte'],
  },
  vzae: {
    begriff: 'Vollzeitäquivalent',
    abkuerzung: 'VZÄ',
    kurz: 'Ein Vollzeitäquivalent (VZÄ) entspricht der Arbeitszeit einer Vollzeitstelle. Zwei halbe Stellen (je 50 %) ergeben zusammen 1,0 VZÄ.',
    lang: 'Durch VZÄ lassen sich Stellenumfänge zwischen Ämtern und Jahren sauber vergleichen, unabhängig davon, wie viele Personen in Voll- oder Teilzeit arbeiten.',
    siehe: ['stellenplan'],
  },
  beamte: {
    begriff: 'Beamtinnen und Beamte',
    kurz: 'Beamtinnen und Beamte stehen in einem öffentlich-rechtlichen Dienst- und Treueverhältnis. Ihre Besoldung regelt das Hessische Besoldungsgesetz (HBesG) nach Besoldungsgruppen.',
    lang: 'Für spätere Pensionsansprüche muss die Stadt bereits während der aktiven Dienstzeit Rückstellungen bilden. Die jährlichen Zuführungen belasten den Personal- bzw. Versorgungsaufwand im Ergebnishaushalt.',
    siehe: ['tarifbeschaeftigte', 'stellenplan'],
  },
  tarifbeschaeftigte: {
    begriff: 'Tarifbeschäftigte',
    kurz: 'Tarifbeschäftigte arbeiten auf Basis eines Arbeitsvertrags bei der Stadt. Ihre Bezahlung richtet sich nach dem Tarifvertrag für den öffentlichen Dienst (TVöD / VKA).',
    lang: 'Der TVöD unterscheidet Entgeltgruppen (z. B. E 5 bis E 15) sowie eigene Tabellen für Sozial- und Erziehungsdienste (S-Gruppen) und Pflegekräfte (P-Gruppen). Tarifabschlüsse schlagen unmittelbar auf den Personalaufwand durch.',
    siehe: ['beamte', 'stellenplan'],
  },
  zuschuss: {
    begriff: 'Zuschuss',
    kurz: 'Ein Zuschuss (Zuwendung) ist eine finanzielle Förderung der Stadt an Dritte — etwa Vereine, Kulturinitiativen, Wohlfahrtsverbände oder freie Kitaträger — ohne unmittelbare marktübliche Gegenleistung.',
    lang: 'Manche Zuschüsse sind durch Gesetz oder bestehende Verträge gebunden, andere gewährt die Stadt freiwillig auf Beschluss der Stadtverordnetenversammlung. In den Darmstädter Übersichten werden Empfänger, Zweck, Produktzuordnung und rechtliche Bindung ausgewiesen.',
    siehe: ['freiwillige-leistung', 'pflichtaufgabe', 'zuschussbedarf'],
  },
  pflichtaufgabe: {
    begriff: 'Pflichtaufgabe',
    kurz: 'Pflichtaufgaben muss die Stadt aufgrund von Bundes-, Landesrecht oder vertraglichen Verpflichtungen erfüllen — etwa Kinderbetreuung, Sozialleistungen, Schulträgerschaft oder Brandschutz.',
    lang: 'Der finanzielle Spielraum der Stadtverordnetenversammlung ist bei Pflichtaufgaben stark begrenzt: Zum Teil steht bereits der Leistungsumfang gesetzlich fest, zum Teil mindestens das grundsätzliche Ob der Aufgabenerfüllung.',
    siehe: ['freiwillige-leistung', 'zuschuss'],
  },
  'freiwillige-leistung': {
    begriff: 'Freiwillige Leistung',
    kurz: 'Freiwillige Leistungen erbringt die Stadt aus eigener Entscheidung ohne gesetzlichen Zwang — etwa viele Förderungen in Kultur, Sport, Ehrenamt oder Stadtteilarbeit.',
    lang: 'In Konsolidierungsphasen oder unter einem Haushaltssicherungskonzept geraten freiwillige Leistungen besonders unter Druck, obwohl sie oft nur einen kleinen Teil des Gesamthaushalts ausmachen.',
    siehe: ['pflichtaufgabe', 'zuschuss', 'haushaltssicherungskonzept'],
  },
  schluesselzuweisungen: {
    begriff: 'Schlüsselzuweisungen',
    kurz: 'Schlüsselzuweisungen sind allgemeine Finanzzuweisungen des Landes Hessen im Rahmen des Kommunalen Finanzausgleichs (KFA), die die Stadt frei zur Deckung ihres Haushalts einsetzen darf.',
    lang: 'Ihre Höhe hängt davon ab, wie hoch der rechnerische Finanzbedarf der Kommune im Vergleich zu ihrer eigenen Steuerkraft ausfällt. Änderungen in der KFA-Berechnung oder bei den Steuereinnahmen wirken sich direkt auf die Ertragsplanung aus.',
    siehe: ['ertraege', 'haushalt'],
  },
  haushaltssperre: {
    begriff: 'Haushaltssperre',
    kurz: 'Mit einer haushaltswirtschaftlichen Sperre (nach § 107 HGO) hält der Magistrat vorgesehene Mittel zurück, wenn sich im laufenden Jahr erhebliche Einnahmeausfälle oder Mehrausgaben abzeichnen.',
    lang: 'Rechtlich zwingende Verpflichtungen (Gehälter, gesetzliche Sozialleistungen, laufende Verträge) werden weiter bedient. Freiwillige Ausgaben und noch nicht begonnene Maßnahmen können vorübergehend blockiert oder gekürzt werden.',
    siehe: ['freiwillige-leistung', 'pflichtaufgabe', 'haushalt'],
  },
  'globaler-minderaufwand': {
    begriff: 'Globaler Minderaufwand',
    kurz: 'Ein globaler Minderaufwand ist eine pauschale Einsparvorgabe über den Haushalt hinweg, ohne im Plan vorab festzulegen, bei welcher konkreten Position gekürzt wird.',
    lang: 'Er verbessert rechnerisch das geplante Jahresergebnis, muss im Haushaltsvollzug aber tatsächlich durch Minderausgaben erwirtschaftet werden — gelingt das nicht, fällt das Ist-Ergebnis schlechter aus.',
    siehe: ['jahresergebnis', 'aufwendungen'],
  },
  haushaltssicherungskonzept: {
    begriff: 'Haushaltssicherungskonzept',
    abkuerzung: 'HSK',
    kurz: 'Ein Haushaltssicherungskonzept (nach § 92a HGO) muss eine hessische Kommune aufstellen, wenn der Ergebnishaushalt nicht ausgeglichen werden kann und auch vorhandene Rücklagen zur Deckung nicht ausreichen.',
    lang: 'Im HSK legt die Stadt verbindliche Konsolidierungsmaßnahmen fest, um innerhalb eines vorgegebenen Zeitraums wieder zu einem ausgeglichenen Haushalt zurückzukehren (§ 92a Abs. 2 HGO). Ausnahmsweise kann auf ein HSK verzichtet werden, wenn der Ausgleich innerhalb von bis zu zwei Jahren wieder erreicht werden soll (§ 92a Abs. 1a HGO). Das Konzept unterliegt der Genehmigung durch die Kommunalaufsicht (Regierungspräsidium Darmstadt) und schränkt den Spielraum bei neuen freiwilligen Ausgaben und Stellen spürbar ein.',
    siehe: ['jahresergebnis', 'ergebnisruecklage', 'freiwillige-leistung', 'haushaltssperre'],
  },
} as const satisfies Record<string, Begriff>

export type BegriffId = keyof typeof GLOSSAR

/**
 * Eintrag zu einer ID. Der Rückgabetyp lässt vue-tsc zugleich jeden
 * `siehe`-Verweis gegen die vorhandenen IDs prüfen.
 */
export function eintrag(id: BegriffId): Begriff & { siehe?: readonly BegriffId[] } {
  return GLOSSAR[id]
}
