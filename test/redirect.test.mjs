import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as file} from 'node:fs'
import {runInNewContext} from 'node:vm'

import {routes} from '../routes.js'
import {sources} from '../sources.js'
const lookup = new Map(routes.map(r=>[r.slug,r]))
const code=file('go.js','utf8')
function follow(slug, overrides={},origin='https://sunnev.github.io',blocked=false,from='') {
  const calls=[],visits=[]
  const page=file((from&&from+'/')+slug+'/index.html','utf8')
  const [,,source,url,event,textContent]=page.match(/id="target"( data-source="([^"]+)")? href="([^"]+)" data-event="([^"]+)">([^<]+)</)
  const href=url.replaceAll('&amp;','&')
  assert.ok(page.includes('url='+url+'"'))
  runInNewContext(code, {
    document:{getElementById:()=>({href,textContent,dataset:{event,source}})}, navigator:overrides, URLSearchParams,
    location:{origin,pathname:'/go/'+(from&&from+'/')+slug+'/',search:'?target=https://invalid.example/',hash:'#test',replace:u=>visits.push(u)},
    fetch:(url,opts)=>{
      calls.push({url,opts})
      return blocked?Promise.reject(new Error('blocked')):Promise.resolve()
    }
  })
  assert.deepEqual(visits,[lookup.get(slug).url])
  return calls
}
for (const {slug,event} of routes) {
  test(slug+' uses its own event and a fixed destination',()=>{
    const calls=follow(slug)
    assert.equal(calls.length,1)
    const {url,opts}=calls[0], hit=new URL(url)
    assert.equal(hit.origin,'https://sunnev.goatcounter.com')
    assert.equal(hit.searchParams.get('p'),event)
    assert.equal(hit.searchParams.get('e'),'true')
    assert.equal(hit.searchParams.get('ns'),'true')
    assert.ok(hit.searchParams.has('rnd'))
    assert.equal(hit.searchParams.has('q'),event.startsWith('yt-'))
    assert.equal(opts.credentials,'omit')
    assert.equal(opts.referrerPolicy,'no-referrer')
    assert.equal(opts.keepalive,true)
    // Browsers refuse a no-cors request with any other redirect mode.
    assert.equal(new Request(url,opts).redirect,'follow')
    assert.ok(!url.includes('invalid.example'))
    assert.equal(follow(slug,{},undefined,true).length,1)
  })
  test(slug+' counts the service it was opened from',()=>{
    for (const [from,{utm}] of Object.entries(sources)) {
      const hits=follow(slug,{},undefined,false,from).map(({url})=>new URL(url).searchParams)
      assert.deepEqual(hits.map(h=>h.get('p')),[event,from+'-'+slug,from+'-all'])
      assert.ok(hits.every(h=>new URLSearchParams(h.get('q')).get('utm_source')===utm))
      assert.equal(follow(slug,{doNotTrack:'1'},undefined,false,from).length,0)
    }
  })
  test(slug+' works without a counter when privacy controls apply',()=>{
    for (const flags of [{doNotTrack:'1'},{globalPrivacyControl:true},{webdriver:true}]) {
      assert.equal(follow(slug,flags).length,0)
    }
    assert.equal(follow(slug,{},'http://localhost').length,0)
  })
}
