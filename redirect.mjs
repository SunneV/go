import {readFileSync} from 'node:fs'

const text = name => readFileSync(new URL(name,import.meta.url), 'utf8').replaceAll('\r\n','\n')
const template = text('redirect.template')
const {categories,reserved,fields} = JSON.parse(text('link-policy.json'))
const site = 'https://sunnev.github.io/Eteru-ThreeJS-VFX/'
const code = 'https://github.com/SunneV/Eteru-ThreeJS-VFX'

function publicAddress(url) {
  if (url === site || url === code) return true
  if (url.length > 2000 || !url.startsWith(site+'?') || !/^[a-zA-Z0-9._,~%=&+-]+$/.test(url.slice(site.length+1))) return false
  const keys = new Set()
  for (const [field,value] of new URL(url).searchParams) {
    if (!fields.includes(field) || keys.has(field) || !/^[\p{L}\p{N}.,~_ -]*$/u.test(value)) return false
    keys.add(field)
  }
  return keys.size > 0
}

const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

export function redirectPage({slug,label,url,event,category}) {
  if (!/^[a-z0-9][a-z0-9-]{0,13}$/.test(slug) || reserved.includes(slug)) throw Error('Invalid slug '+slug)
  if (event !== 'go-'+slug && !/^yt-(starfield|vfx)-[a-z0-9-]+$/.test(event)) throw Error('Invalid event '+slug)
  if (!publicAddress(url)) throw Error('Invalid URL '+slug)
  if (!categories.includes(category) || !label.trim() || Array.from(label).length > 64 || /\p{C}/u.test(label)) throw Error('Invalid label or category '+slug)
  const data = {LABEL:esc(label),URL:esc(url),EVENT:event}
  return template.replace(/\{\{(LABEL|URL|EVENT)\}\}/g, (_,key)=>data[key])
}
