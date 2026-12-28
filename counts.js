import {routes} from './routes.js'

const base = 'https://sunnev.goatcounter.com/counter/'
const parallel = 5
const requestLimit = 5000
const totalLimit = 25000

export function parseCount(value) {
  const raw = String(value).trim()
  if (!/^(?:\d+|\d{1,3}(?:[,.\s]\d{3})+)$/.test(raw)) return null
  const count = Number(raw.replace(/\D/g, ''))
  return Number.isSafeInteger(count) ? count : null
}

// The public endpoint returns HTTP 404 with an explicit zero for unseen paths.
// Network failures, service errors and non-JSON responses must stay unknown.
async function read(row, get, stop, range) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), requestLimit)
  try {
    const response = await get(base + encodeURIComponent(row.event) + '.json' + range, {
      mode: 'cors', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
      signal: controller.signal
    })
    if (response.status === 429 || response.status === 403) stop()
    if (response.status !== 200 && response.status !== 404) return null
    const count = parseCount((await response.json()).count)
    return response.status === 404 && count !== 0 ? null : count
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

export async function loadCounts(onUpdate, {get = globalThis.fetch, list = routes, period = 'all'} = {}) {
  if (!['all', 'week', 'month', 'year'].includes(period)) throw Error('Unsupported period')
  const range = period === 'all' ? '' : '?start=' + period
  const rows = list.map(row => ({...row, count: null}))
  onUpdate(rows)
  let next = 0, settled = 0, failures = 0, stopped = false
  const deadline = Date.now() + totalLimit
  async function worker() {
    while (next < rows.length && !stopped && Date.now() < deadline) {
      const row = rows[next++]
      row.count = await read(row, get, () => { stopped = true }, range)
      if (row.count === null && ++failures >= 10 && failures > settled / 2) stopped = true
      settled++
      if (settled % parallel === 0) onUpdate(rows)
    }
  }
  await Promise.all(Array.from({length: Math.min(parallel, rows.length)}, worker))
  onUpdate(rows)
  return rows
}
