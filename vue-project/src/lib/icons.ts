/**
 * Eigene Icon-Bibliothek für <wa-icon>.
 *
 * Web Awesome lädt Icons standardmäßig vom Font-Awesome-CDN. Damit beim Besuch
 * keine Daten an Dritte gehen, bündeln wir die verwendeten Icons aus
 * Font Awesome Free (CC BY 4.0) direkt ins JavaScript.
 *
 * Wer ein neues Icon braucht, ergänzt seinen Namen in der Liste unten. Fehlt eines, warnt die
 * Konsole im Entwicklungsmodus.
 */
import { registerIconLibrary } from '@awesome.me/webawesome/dist/components/icon/library.js'

// Vite verlangt hier einen festen Text; neue Icons in die Liste in geschweiften Klammern.
const svgs = import.meta.glob<string>(
  '/node_modules/@fortawesome/fontawesome-free/svgs/solid/{arrow-down,arrow-left,arrow-right,arrow-up,arrow-up-right-from-square,arrows-up-down,bars,book-open,chart-pie,check,chess-knight,circle,circle-info,compass,download,flask,hand-holding-heart,house,info,map-location-dot,piggy-bank,scale-balanced,scale-unbalanced,triangle-exclamation,upload,users,xmark}.svg',
  { query: '?raw', import: 'default', eager: true },
)

const icons = new Map(
  Object.entries(svgs).map(([pfad, svg]) => [pfad.split('/').pop()!.replace('.svg', ''), svg]),
)

registerIconLibrary('default', {
  resolver: (name) => {
    const svg = icons.get(name)
    if (!svg) {
      if (import.meta.env.DEV) console.warn(`Icon „${name}“ fehlt in src/lib/icons.ts`)
      return ''
    }
    return `data:image/svg+xml,${encodeURIComponent(svg)}`
  },
  mutator: (svg) => svg.setAttribute('fill', 'currentColor'),
})
