import assert from 'node:assert/strict'
import {test} from 'node:test'
import {loadCounts, parseCount} from '../counts.js'

test('supports the public formatted counts and rejects malformed values', () => {
  for (const n of ['7 347','7347','7,347','7.347','7 347',7347]) assert.equal(parseCount(n),7347)
  for (const n of ['5a',-3,null,'',Infinity,'1.2','2 3','—',' ',2**54]) assert.equal(parseCount(n),null)
  assert.equal(parseCount('0'),0)
})
test('unseen, blocked and unavailable counts stay distinct',async () => {
  const cases = [[404,'0'],[403,'0'],[404,'12'],[200,'750'],[200,'bad']]
  const list = cases.map((x,i) => ({event:String(i)}))
  const get = async (url,options) => {
    assert.equal(options.credentials,'omit')
    assert.equal(options.referrerPolicy,'no-referrer')
    const [status,count]=cases[Number(url.split('/').pop().split('.')[0])]
    return {status,json:async()=>({count})}
  }
  const snapshots=[]
  const rows=await loadCounts(r=>snapshots.push(r.map(x=>x.count)),{list,get})
  assert.deepEqual(snapshots[0],cases.map(()=>null))
  assert.deepEqual(rows.map(x=>x.count),[0,null,null,750,null])
})
test('public loads are bounded and handle throttling',async()=>{
  let calls=0
  const get=async()=>{calls++;return {status:429}}
  const rows = await loadCounts(()=>{},{get})
  assert.ok(calls<=5)
  assert.equal(rows.every(r=>r.count===null),true)
})
test('every destination has its own counter URL, including failures',async()=>{
  const keys=new Set()
  const get=async url=>{
    assert.equal(new URL(url).origin,'https://sunnev.goatcounter.com')
    keys.add(url)
    if(url.endsWith('-fly.json'))throw new Error('test unavailable')
    return {status:200,json:async()=>({count:'4'})}
  }
  const rows=await loadCounts(()=>{},{get})
  assert.equal(keys.size,rows.length)
  assert.equal(rows.filter(row=>row.count===null).length,1)
  assert.equal(rows.filter(row=>row.count===4).length,rows.length-1)
})

test('use the same reporting period for every link and keep the default all-time URL',async()=>{
  const list = [{event:'go-vfx'},{event:'yt-starfield-rail'}]
  for(const period of ['all','week','month','year']){
    const seen = []
    const get = async url=>{
      seen.push(url)
      return {status:200,json:async()=>({count:'2'})}
    }
    await loadCounts(()=>{},{get,list,period})
    const range = period==='all'?'':'?start='+period
    assert.deepEqual(seen,list.map(r=>'https://sunnev.goatcounter.com/counter/'+r.event+'.json'+range))
  }
  await assert.rejects(loadCounts(()=>{},{list,period:'week&other=1'}),/period/)
})
