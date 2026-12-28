import {readFileSync, mkdirSync, writeFileSync} from 'node:fs'
import {routes} from './routes.js'
import {redirectPage} from './redirect.mjs'

const paths = new Set(), events = new Set(), destinations = new Set()
for (const route of routes) {
  const {slug,event,url} = route
  const page = redirectPage(route)
  if (paths.has(slug) || events.has(event) || destinations.has(url)) throw Error('Duplicate route '+slug)
  paths.add(slug)
  events.add(event)
  destinations.add(url)
  const file = slug + '/index.html'
  if (process.argv.includes('--check')) {
    if (readFileSync(file, 'utf8').replaceAll('\r\n', '\n') !== page) throw Error('Stale route '+slug)
  } else {
    mkdirSync(slug,{recursive:true})
    writeFileSync(file,page)
  }
}
console.log(routes.length + ' fixed routes')
