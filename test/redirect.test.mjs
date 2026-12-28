import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as file} from 'node:fs'
import {runInNewContext} from 'node:vm'

import {routes} from '../routes.js'
const lookup = new Map(routes.map(r=>[r.slug,r]))
const code=file('go.js','utf8')
function follow(slug, overrides={},origin='https://sunnev.github.io',blocked=false) {
  const calls=[],visits=[]
  const page=file(slug+'/index.html','utf8')
  const [,url,event,textContent]=page.match(/id="target" href="([^"]+)" data-event="([^"]+)">([^<]+)</)
  const href=url.replaceAll('&amp;','&')
  assert.ok(page.includes('url='+url+'"'))
  runInNewContext(code, {
    document:{getElementById:()=>({href,textContent,dataset:{event}})}, navigator:overrides, URLSearchParams,
    location:{origin,pathname:'/go/'+slug+'/',search:'?target=https://invalid.example/',hash:'#test',replace:u=>visits.push(u)},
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
    assert.ok(!url.includes('invalid.example'))
    assert.equal(follow(slug,{},undefined,true).length,1)
  })
  test(slug+' works without a counter when privacy controls apply',()=>{
    for (const flags of [{doNotTrack:'1'},{globalPrivacyControl:true},{webdriver:true}]) {
      assert.equal(follow(slug,flags).length,0)
    }
    assert.equal(follow(slug,{},'http://localhost').length,0)
  })
}
