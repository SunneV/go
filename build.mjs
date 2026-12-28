import {readFileSync, mkdirSync, writeFileSync} from 'node:fs'
import {routes} from './routes.js'
import {redirectPage} from './redirect.mjs'
import {sources} from './sources.js'

const paths = new Set(), events = new Set(), destinations = new Set()
for (const route of routes) {
  const {slug,event,url} = route
  if (paths.has(slug) || events.has(event) || destinations.has(url)) throw Error('Duplicate route '+slug)
  paths.add(slug)
  events.add(event)
  destinations.add(url)
  for (const source of ['',...Object.keys(sources)]) {
    const folder = source ? source+'/'+slug : slug, file = folder+'/index.html', page = redirectPage(route,source)
    if (process.argv.includes('--check')) {
      if (readFileSync(file, 'utf8').replaceAll('\r\n', '\n') !== page) throw Error('Stale route '+folder)
    } else {
      mkdirSync(folder,{recursive:true})
      writeFileSync(file,page)
    }
  }
}
console.log(routes.length + ' fixed routes')
