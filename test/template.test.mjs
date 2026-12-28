import {test} from 'node:test'
import assert from 'node:assert/strict'
import {redirectPage} from '../redirect.mjs'

const site = 'https://sunnev.github.io/Eteru-ThreeJS-VFX/'
const link = {slug:'demo',label:'Żar <b> & "light" {{EVENT}}',url:site+'?fx=17&seed=7',event:'go-demo',category:'Effects'}

test('one template escapes public fields without interpreting them',()=>{
  const page=redirectPage(link)
  assert.ok(page.includes('Żar &lt;b&gt; &amp; &quot;light&quot; {{EVENT}}'))
  assert.ok(page.includes('href="'+site+'?fx=17&amp;seed=7" data-event="go-demo"'))
  assert.ok(redirectPage({...link,url:'https://github.com/SunneV/Eteru-ThreeJS-VFX'}))
  assert.ok(redirectPage({...link,url:site+'?combat=space&leftArms=5041%2C5032&seed=123'}))
})
test('new links cannot overwrite assets, smuggle user data or redirect off site',()=>{
  for (const slug of ['assets','test','vendor','nul','/fly','../','one-two-three-4']) {
    assert.throws(()=>redirectPage({...link,slug,event:'go-'+slug}))
  }
  for (const url of ['https://sunnev.github.io/','https://example.com/',site+'?token=123',site+'?fx=7#demo',site+'?q=%0d',site+'?fx=7&fx=8',site+'?fx=71&project=local']) {
    assert.throws(()=>redirectPage({...link,url}))
  }
  for (const invalid of [{label:'x\ny'},{label:' '},{category:'test'},{event:'go-fly'}]) {
    assert.throws(()=>redirectPage({...link,...invalid}))
  }
})
