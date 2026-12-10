// MV 2026/0036, Anlage 2. PDF-Seiten (ab eins), Beträge in Euro.
// 2026 = Ansatz aus der Detailtabelle; 2027 = mittelfristige Planung derselben Fassung.
export const source =
  'https://mandari.de/insight/dokumente/cfaefd7c-d21b-5c6f-aec3-ed2d49a8508e/preview/'
export const income = {
  label: 'Ordentliche Erträge inkl. Finanzerträgen',
  a: 990614716,
  b: 1023181067,
  page: 7,
}
export const expenses = {
  label: 'Ordentliche Aufwendungen inkl. Finanzaufwand',
  a: 1021416219,
  b: 1045027349,
  page: 7,
}
export const result = { label: 'Ordentliches Ergebnis', a: -30801503, b: -21846282, page: 8 }
export const cash = {
  label: 'Zahlungsmittelsaldo vor Finanzierung',
  a: -63705387,
  b: -160578802,
  page: 10,
}
export const topics = [
  income,
  expenses,
  result,
  { label: 'Steuern und steuerähnliche Erträge', a: 445375000, b: 470115000, page: 7 },
  { label: 'Personalaufwendungen', a: 179751643, b: 180698990, page: 7 },
  { label: 'Sach- und Dienstleistungen', a: 190469786, b: 184706661, page: 7 },
  { label: 'Transferaufwendungen', a: 236430825, b: 242661130, page: 7 },
  { label: 'Zinsen und sonstige Finanzaufwendungen', a: 27331985, b: 30727490, page: 7 },
  { label: 'Saldo laufende Verwaltung', a: 11151563, b: 26162796, page: 9 },
  { label: 'Saldo Investitionen', a: -74856950, b: -186741598, page: 10 },
  cash,
]
