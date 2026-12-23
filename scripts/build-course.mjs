import { execFileSync } from 'node:child_process'
import { access, readdir, rename, rm, mkdir, readFile, writeFile } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'

const baseFlag = process.argv.indexOf('--base')
const requestedBase = baseFlag >= 0 ? process.argv[baseFlag + 1] : '/'

if (!requestedBase) {
  throw new Error('Falta el valor de --base. Ejemplo: --base /Bioinformatica/')
}

const rootBase = `/${requestedBase}/`.replace(/\/+/g, '/')
const slideFiles = (await readdir('slides'))
  .filter(file => file.endsWith('.md') && !file.startsWith('_'))
  .sort()

const allDecks = slideFiles.map(file => {
  const slug = basename(file, '.md')
  const week = Number.parseInt(slug.slice(0, 2), 10)
  const label = week === 14 ? "Variantes y anotación"
    : week === 15 ? "Interpretación del docking molecular"
    : slug
    .replace(/^\d+-/, '')
    .replaceAll('-', ' ')
    .replace(/^./, letter => letter.toUpperCase())

  return {
    entry: join('slides', file),
    slug,
    title: slug.startsWith('00-') ? 'Sílabo del curso' : label,
    tag: slug.slice(0, 2),
    published: week <= 7 || (week >= 9 && week <= 15),
    externalUrl: week === 8 ? 'http://evaluacion.asvi.org.pe/' : null,
  }
})

// Solo estos mazos se publican por ahora. Los demás aparecen en el índice
// como próximos contenidos, pero no se compilan ni se incluyen en dist/.
const decks = allDecks.filter(deck => deck.published)

const outputRoot = resolve('.dist-building')
const distRoot = resolve('dist')
const previousRoot = resolve('.dist-previous')

await rm(outputRoot, { recursive: true, force: true })
await mkdir(outputRoot, { recursive: true })

const slidevCli = resolve('node_modules/@slidev/cli/bin/slidev.mjs')

for (const [index, deck] of decks.entries()) {
  const deckBase = `${rootBase}${deck.slug}/`.replace(/\/+/g, '/')
  // Slidev interpreta --out respecto del directorio del archivo de entrada.
  // Una ruta absoluta mantiene todos los mazos dentro del mismo dist/ raíz.
  const output = join(outputRoot, deck.slug)
  console.log(`[${index + 1}/${decks.length}] ${deck.entry} → ${deckBase}`)

  try {
    execFileSync(process.execPath, [
      slidevCli,
      'build',
      deck.entry,
      '--out',
      output,
      '--base',
      deckBase,
      '--without-notes',
    ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  }
  catch (error) {
    process.stderr.write(error.stdout ?? '')
    process.stderr.write(error.stderr ?? '')
    throw error
  }
}

// GitHub Pages no reescribe rutas de una SPA hacia index.html. Si alguien
// recarga una diapositiva como /00-silabo/4, el 404 raíz guarda esa URL y
// vuelve al index del mazo. Este script restaura la ruta antes de iniciar
// Slidev, manteniendo el sitio completamente estático.
const restoreRouteScript = `<script>
(() => {
  const key = 'slidev:requested-route'
  const requestedRoute = sessionStorage.getItem(key)
  if (!requestedRoute) return
  sessionStorage.removeItem(key)
  const target = new URL(requestedRoute)
  history.replaceState(null, '', target.pathname + target.search + target.hash)
})()
</script>`

for (const deck of decks) {
  const indexPath = join(outputRoot, deck.slug, 'index.html')
  const html = await readFile(indexPath, 'utf8')
  await writeFile(indexPath, html.replace('</head>', `${restoreRouteScript}\n</head>`), 'utf8')
}

const cards = allDecks.map(deck => deck.published || deck.externalUrl ? `
        <a class="card" href="${deck.externalUrl ?? `./${deck.slug}/`}">
          <span>${deck.tag}</span>
          <strong>${deck.title}</strong>
          <small>${deck.externalUrl ? 'Abrir evaluación ↗' : 'Abrir diapositivas →'}</small>
        </a>` : `
        <div class="card pending" aria-disabled="true">
          <span>${deck.tag}</span>
          <strong>${deck.title}</strong>
          <small>Próximamente</small>
        </div>`).join('')

const indexHtml = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Análisis Bioinformático</title>
    <style>
      :root { color-scheme: dark; font-family: Inter, ui-sans-serif, system-ui, sans-serif; color: #e8eef3; background: #090d12; }
      * { box-sizing: border-box; }
      body { margin: 0; min-height: 100vh; background: radial-gradient(circle at 80% 0%, #102736 0, #090d12 38rem); }
      header, main { width: min(920px, calc(100% - 2.5rem)); margin-inline: auto; }
      header { padding: 5rem 0 2.5rem; border-bottom: 1px solid #26333d; }
      .eyebrow, .card span { color: #62c7f2; font-size: .68rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
      h1 { margin: .45rem 0 .75rem; font-size: clamp(2.3rem, 6vw, 4.6rem); font-weight: 470; letter-spacing: -.055em; line-height: 1; }
      header p { color: #9babb7; font-size: 1rem; margin: 0; }
      header nav { display: flex; gap: 1.2rem; margin-top: 1.4rem; }
      header nav a { color: #62c7f2; font-size: .72rem; text-decoration: none; }
      header nav a:hover { text-decoration: underline; }
      main { display: grid; grid-template-columns: 1fr 1fr; column-gap: 2.5rem; padding: 2.5rem 0 5rem; }
      .card { align-items: baseline; display: grid; grid-template-columns: 2.4rem 1fr auto; gap: .7rem; padding: .85rem 0; color: inherit; text-decoration: none; border-bottom: 1px solid #26333d; }
      a.card:hover, a.card:focus-visible { color: #62c7f2; outline: none; }
      .card strong { font-size: .92rem; font-weight: 580; text-transform: capitalize; }
      .card small { color: #82919c; font-size: .65rem; }
      .card.pending { color: #73808a; opacity: .48; cursor: not-allowed; }
      .card.pending span, .card.pending small { color: #73808a; }
      @media (max-width: 720px) { main { grid-template-columns: 1fr; } .card { grid-template-columns: 2.4rem 1fr; } .card small { display: none; } }
    </style>
  </head>
  <body>
    <header>
      <div class="eyebrow">UNSAAC · 2026-II</div>
      <h1>Análisis Bioinformático</h1>
      <p>Material disponible: sílabo, semanas 01–07 y 09–15 · parcial en línea</p>
      <nav><a href="https://asvi.org.pe/projects/">Proyectos y datos ↗</a><a href="https://github.com/FranciscoAscue/bioinformatics-course">GitHub ↗</a></nav>
    </header>
    <main>${cards}
    </main>
  </body>
</html>
`

await writeFile(join(outputRoot, 'index.html'), indexHtml, 'utf8')

const knownDecks = JSON.stringify(decks.map(deck => deck.slug)).replaceAll('<', '\\u003c')
const fallbackHtml = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex">
    <title>Abriendo diapositivas…</title>
  </head>
  <body>
    <p>Abriendo diapositivas…</p>
    <script>
      (() => {
        const base = ${JSON.stringify(rootBase)}
        const decks = ${knownDecks}
        const relativePath = location.pathname.startsWith(base)
          ? location.pathname.slice(base.length)
          : ''
        const [deck, ...route] = relativePath.split('/').filter(Boolean)

        if (decks.includes(deck) && route.length) {
          sessionStorage.setItem('slidev:requested-route', location.href)
          location.replace(base + deck + '/')
          return
        }

        location.replace(base)
      })()
    </script>
  </body>
</html>
`

await writeFile(join(outputRoot, '404.html'), fallbackHtml, 'utf8')
await writeFile(join(outputRoot, '.nojekyll'), '', 'utf8')

// Conserva el último sitio funcional mientras se compilan todos los mazos.
// Solo intercambia directorios cuando el build completo terminó correctamente.
await rm(previousRoot, { recursive: true, force: true })
try {
  await access(distRoot)
  await rename(distRoot, previousRoot)
}
catch (error) {
  if (error.code !== 'ENOENT') throw error
}

try {
  await rename(outputRoot, distRoot)
  await rm(previousRoot, { recursive: true, force: true })
}
catch (error) {
  try {
    await access(previousRoot)
    await rename(previousRoot, distRoot)
  }
  catch {
    // El error original contiene la causa relevante.
  }
  throw error
}

console.log(`Curso compilado en dist/ con base ${rootBase}`)
