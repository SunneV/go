import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as file} from 'node:fs'
import {runInNewContext} from 'node:vm'

const routes={games:'games=1',fly:'starfield=1',rail:'fx=5041',shield:'fx=5017'}
const code=file('go.js','utf8')
function follow(slug, overrides={},origin='https://sunnev.github.io',blocked=false) {
  const calls=[],visits=[]
  const page=file(slug+'/index.html','utf8')
  const [,href, textContent]=page.match(/id="target" href="([^"]+)">([^<]+)</)
  assert.ok(page.includes('url='+href+'"'))
  runInNewContext(code, {
    document:{getElementById:()=>({href,textContent})}, navigator:overrides, URLSearchParams,
    location:{origin,pathname:'/go/'+slug+'/',search:'?target=https://invalid.example/',hash:'#test',replace:u=>visits.push(u)},
    fetch:(url,opts)=>{
      calls.push({url,opts})
      return blocked?Promise.reject(new Error('blocked')):Promise.resolve()
    }
  })
  assert.deepEqual(visits,['https://sunnev.github.io/Eteru-ThreeJS-VFX/?'+routes[slug]])
  return calls
}
for (const slug of Object.keys(routes)) {
  test(slug+' uses its own event and a fixed destination',()=>{
    const calls=follow(slug)
    assert.equal(calls.length,1)
    const {url,opts}=calls[0], hit=new URL(url)
    assert.equal(hit.origin,'https://sunnev.goatcounter.com')
    assert.equal(hit.searchParams.get('p'),'yt-starfield-'+slug)
    assert.equal(hit.searchParams.get('e'),'true')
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
