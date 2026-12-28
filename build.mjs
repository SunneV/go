import {readFileSync, mkdirSync, writeFileSync} from 'node:fs'
import {routes} from './routes.js'

const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const seen = new Set()
for (const {slug, label, url, event} of routes) {
  if (!/^[a-z0-9][a-z0-9-]{0,13}$/.test(slug) || seen.has(slug)) throw Error('Invalid slug '+slug)
  if (!/^yt-(starfield|vfx)-[a-z0-9-]+$/.test(event) || seen.has(event)) throw Error('Invalid event '+slug)
  seen.add(slug)
  seen.add(event)
  const target = new URL(url)
  if (target.origin !== 'https://sunnev.github.io' || target.pathname !== '/Eteru-ThreeJS-VFX/' ||
      target.username || target.password || target.hash) throw Error('Invalid URL '+slug)
  const page = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="referrer" content="no-referrer">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#080f18">
  <title>${esc(label)} · Eteru</title>
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="../style.css">
  <meta http-equiv="refresh" content="3; url=${esc(url)}">
  <script defer src="../go.js?links=2"></script>
</head>
<body>
  <main>
    <p>ETERU VFX</p>
    <h1><a id="target" href="${esc(url)}" data-event="${event}">${esc(label)}</a></h1>
    <span>If the page stays here, select the title to continue.</span>
  </main>
</body>
</html>
`
  const file = slug + '/index.html'
  if (process.argv.includes('--check')) {
    if (readFileSync(file, 'utf8').replaceAll('\r\n', '\n') !== page) throw Error('Stale route '+slug)
  } else {
    mkdirSync(slug,{recursive:true})
    writeFileSync(file,page)
  }
}
console.log(routes.length + ' fixed routes')
