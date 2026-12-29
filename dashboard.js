import {loadCounts} from './counts.js?period=1'
import {routes} from './routes.js'
import {sources} from './sources.js'

const labels={
  pl:{
    title:'Otwarcia linków',refresh:'Odśwież',language:'Język',catalog:'Katalog linków',
    source:'Skąd',everywhere:'Wszystkie',
    period:'Zakres czasu',periods:['Cały okres','Tydzień','Miesiąc','Rok'],
    stale:'Nie udało się odświeżyć katalogu. Zostawiliśmy poprzednią listę.',
    name:'Nazwa',slug:'Krótki link',url:'Adres docelowy',count:'Otwarcia',category:'Kategoria',
    all:'Wszystkie',Games:'Gry',Effects:'Efekty',Scenes:'Sceny',Studio:'Studio',Code:'Kod',Other:'Inne',
    ranking:'Najczęściej otwierane',explore:'Odkryj Eteru',loading:'Pobieranie odczytów…',
    coverage:(n,total)=>`Dostępne liczniki: ${n} z ${total}`,unknown:'Brak odczytu',
    missing:'Brak dostępnych odczytów',noLinks:'Nie udało się pobrać katalogu. Spróbuj odświeżyć.',
    query:'Szukaj nazwy lub adresu',clear:'Wyczyść filtry',empty:'Nie znaleziono pasujących linków.',
    sort:'Sortowanie',sorts:['Najwięcej otwarć','Najmniej otwarć','Nazwa A–Z','Nazwa Z–A','Krótki link A–Z','Krótki link Z–A'],
    copy:'Kopiuj krótki link',copied:'Skopiowano',manual:'Skopiuj zaznaczony link',close:'Zamknij',
    about:'Suma obejmuje dostępne odczyty krótkich linków. /x/, /y/ i /t/ w adresie mówią, skąd przyszło otwarcie.',
    delay:'Otwarcia są liczone od 29.12.2026. GoatCounter może pokazać je z opóźnieniem do 4 godzin.',
    legend:'Kreska oznacza brak odczytu. Kliknięcie nazwy otwiera cel bezpośrednio.'
  },
  en:{
    title:'Link opens',refresh:'Refresh',language:'Language',catalog:'Link directory',
    source:'Opened from',everywhere:'All',
    period:'Time range',periods:['All time','Past week','Past month','Past year'],
    stale:'Could not refresh the directory. Showing the previous list.',
    name:'Name',slug:'Short link',url:'Destination',count:'Opens',category:'Category',
    all:'All',Games:'Games',Effects:'Effects',Scenes:'Scenes',Studio:'Studio',Code:'Code',Other:'Other',
    ranking:'Most opened',explore:'Explore Eteru',loading:'Reading counters…',
    coverage:(n,total)=>`Counters available: ${n} of ${total}`,unknown:'Unavailable',
    missing:'No counts available',noLinks:'Could not load the directory. Try refreshing.',
    query:'Find a name or URL',clear:'Clear filters',empty:'No links match your search.',
    sort:'Sort by',sorts:['Most opens','Fewest opens','Name A–Z','Name Z–A','Short link A–Z','Short link Z–A'],
    copy:'Copy short link',copied:'Copied',manual:'Copy the selected link',close:'Close',
    about:'Only available short-link counts are included in the total. /x/, /y/ and /t/ in a link tell where it was opened.',
    delay:'Opens are counted since 29 December 2026. GoatCounter may show them up to 4 hours late.',
    legend:'A dash means no reading. Click a name to open the destination directly.'
  }
}
const categories=['all','Games','Effects','Scenes','Studio','Code','Other']
const periods=['all','week','month','year']
let catalog=routes,period='all',source='',stale=false
const sorts=['count-desc','count-asc','name-asc','name-desc','slug-asc','slug-desc']
const $=id=>document.getElementById(id)
const path=slug=>source?source+'/'+slug:slug
const short=slug=>'https://sunnev.github.io/go/'+path(slug)
const counted=list=>source?list.map(row=>({...row,event:source+'-'+row.slug})):list
const totals=Object.fromEntries(Object.keys(sources).map(key=>[key,null]))
const known=row=>Number.isSafeInteger(row.count)&&row.count>=0
const nodes=new Map()
let rows=[],category='all',sort='count-desc',loading=false,language='pl',t,number,collator,notice

function el(tag,text){
  const node=document.createElement(tag)
  if(text!==undefined)node.textContent=text
  return node
}
function icon(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  const use=document.createElementNS(svg.namespaceURI,'use')
  use.setAttribute('href','#'+name)
  svg.setAttribute('aria-hidden','true')
  svg.append(use)
  return svg
}
function direct(row){
  const link=el('a')
  link.href=row.url
  link.target='_blank'
  link.rel='noopener noreferrer'
  link.title=row.url
  return link
}

async function copy(slug){
  const url=short(slug)
  try{
    await navigator.clipboard.writeText(url)
    clearTimeout(notice)
    $('toast').textContent=t.copied+' · /'+path(slug)
    notice=setTimeout(()=>$('toast').textContent='',2400)
  }catch{
    $('fallback').value=url
    $('manual').showModal()
    $('fallback').select()
  }
}

function createRow(row){
  const tr=el('tr'),link=direct(row),entry=el('div'),mark=el('i')
  tr.dataset.kind=row.category
  link.className='entry'
  mark.append(icon(row.category))
  entry.append(el('b',row.label),el('small',t[row.category]))
  link.append(mark,entry)
  const button=el('button'),hint=t.copy+' · '+short(row.slug)
  button.type='button'
  button.className='copy'
  button.title=hint
  button.setAttribute('aria-label',hint)
  button.append(el('span','/go/'+path(row.slug)),icon('copy-icon'))
  button.onclick=()=>copy(row.slug)
  const target=direct(row)
  target.className='destination'
  const url=new URL(row.url)
  const address=el('span',url.host+'/')
  address.append(el('wbr'),url.pathname.slice(1),el('wbr'),url.search+url.hash)
  target.append(address,icon('external-icon'))
  for(const item of [link,button,target]){
    const cell=el('td')
    cell.append(item)
    tr.append(cell)
  }
  tr.append(el('td'))
  return tr
}

function compare(a,b){
  const [key,direction]=sort.split('-')
  if(key==='count'&&known(a)!==known(b))return known(a)?-1:1
  const difference=key==='count'?(a.count??0)-(b.count??0)
    :key==='name'?collator.compare(a.label,b.label):collator.compare(a.slug,b.slug)
  return direction==='asc'?difference:-difference
}

function directory(){
  const query=$('query').value.trim().toLowerCase()
  const list=rows.filter(row=>(category==='all'||category===row.category)&&
    [row.label,short(row.slug),row.url,t[row.category]].some(value=>value.toLowerCase().includes(query)))
  list.sort(compare)
  const active=document.activeElement,body=$('links')
  const next=list.map(row=>nodes.get(row.slug))
  if(next.length!==body.children.length||next.some((node,i)=>body.children[i]!==node)){
    body.replaceChildren(...next)
    if(body.contains(active))active.focus({preventScroll:true})
  }
  $('matches').textContent=list.length===rows.length?list.length:list.length+' / '+rows.length
  $('empty').textContent=rows.length?t.empty:loading?t.loading:t.noLinks
  $('empty').parentElement.hidden=list.length>0
  $('clear').hidden=!rows.length
  for(const button of $('categories').children)button.setAttribute('aria-pressed',String(button.value===category))
  $('sort').value=sort
  for(const th of document.querySelectorAll('th[data-sort]')){
    if(sort.startsWith(th.dataset.sort+'-'))th.setAttribute('aria-sort',sort.endsWith('asc')?'ascending':'descending')
    else th.removeAttribute('aria-sort')
  }
}

function filters(){
  const available=categories.filter(key=>key==='all'||rows.some(row=>row.category===key))
  if(!available.includes(category))category='all'
  $('categories').replaceChildren(...available.map(key=>{
    const button=el('button',t[key])
    button.type='button'
    button.value=key
    button.onclick=()=>{category=key;directory()}
    return button
  }))
}

function origins(){
  $('sources').replaceChildren(...['',...Object.keys(sources)].map(key=>{
    const button=el('button',key?sources[key].name:t.everywhere)
    button.type='button'
    button.disabled=loading
    button.setAttribute('aria-pressed',String(source===key))
    if(key)button.append(el('b',totals[key]===null?'—':number.format(totals[key])))
    button.onclick=()=>{if(source===key)return;source=key;refresh()}
    return button
  }))
}

function summary(){
  origins()
  const readings=rows.filter(known),sum=readings.reduce((n,row)=>n+row.count,0)
  const display=readings.length?number.format(sum):'—'
  $('total').textContent=display
  $('total').classList.toggle('wide',display.length>7)
  $('stale').hidden=!stale
  $('coverage').textContent=readings.length?t.coverage(readings.length,rows.length):loading?t.loading:t.missing
  const top=readings.filter(row=>row.count>0).sort((a,b)=>b.count-a.count).slice(0,4)
  $('ranking').textContent=top.length?t.ranking:t.explore
  const leaders=$('leaders')
  if(!top.length){
    // When no counter has a positive value, show direct launch links without ranking them.
    const games=rows.filter(row=>row.category==='Games')
    const more=rows.filter(row=>row.category!=='Games')
    leaders.replaceChildren(...[...games,...more].slice(0,4).map(row=>{
      const li=el('li'),link=direct(row)
      li.className='explore'
      link.append(icon(row.category),el('span',row.label),icon('external-icon'))
      li.append(link)
      return li
    }))
    return
  }
  leaders.replaceChildren(...top.map((row,index)=>{
    const li=el('li'),link=direct(row),track=el('i')
    track.style.setProperty('--value',100*row.count/top[0].count+'%')
    link.append(el('small',String(index+1).padStart(2,'0')),el('span',row.label),el('strong',number.format(row.count)),track)
    li.append(link)
    return li
  }))
}

function update(next,reset=false){
  rows=next
  if(reset){nodes.clear();filters()}
  for(const row of rows){
    if(!nodes.has(row.slug))nodes.set(row.slug,createRow(row))
    const cell=nodes.get(row.slug).lastElementChild
    const text=known(row)?number.format(row.count):'—'
    if(cell.textContent===text)continue
    cell.textContent=text
    cell.className=known(row)?'amount':'amount unknown'
    if(known(row))cell.removeAttribute('aria-label')
    else cell.setAttribute('aria-label',t.unknown)
    cell.title=known(row)?t.count:t.unknown
  }
  summary()
  // Keep the link under the pointer still while counts arrive in batches.
  if(reset||!loading)directory()
}

function localize(locale){
  language=locale
  t=labels[language]
  $('toast').textContent=''
  number=new Intl.NumberFormat(language)
  collator=new Intl.Collator(language,{numeric:true,sensitivity:'base'})
  document.documentElement.lang=language
  document.title=t.title+' · Eteru VFX'
  for(const node of document.querySelectorAll('[data-i18n]'))node.textContent=t[node.dataset.i18n]
  for(const button of $('language').children)button.setAttribute('aria-pressed',String(button.lang===language))
  for(const key of ['language','query','sort','close','refresh','period'])$(key).setAttribute('aria-label',t[key])
  $('categories').setAttribute('aria-label',t.category)
  $('sources').setAttribute('aria-label',t.source)
  $('query').placeholder=t.query
  $('period').replaceChildren(...periods.map((key,i)=>new Option(t.periods[i],key)))
  $('period').value=period
  $('sort').replaceChildren(...sorts.map((key,i)=>new Option(t.sorts[i],key)))
  update(rows,true)
}

async function refresh(checkCatalog=false){
  if(loading)return
  loading=true
  $('period').disabled=$('refresh').disabled=true
  $('coverage').setAttribute('aria-busy','true')
  let first=true
  try{
    if(checkCatalog){
      // A new Pages release may have added a link since this tab was opened.
      try{
        const published=await import('./routes.js?updated='+Math.floor(Date.now()/6000))
        if(published.routes.length<catalog.length)throw Error('Stale catalog')
        catalog=published.routes
        stale=false
      }catch{stale=true}
    }
    // The three totals first: they answer the question where people come from.
    const keys=Object.keys(sources),sums=await loadCounts(()=>{},{list:keys.map(key=>({event:key+'-all'})),period})
    keys.forEach((key,i)=>{totals[key]=sums[i].count})
    rows=await loadCounts(next=>{update(next,first);first=false},{list:counted(catalog),period})
  }catch(error){
    console.error(error)
    rows=rows.map(row=>({...row,count:null}))
  }finally{
    loading=false
    $('period').disabled=$('refresh').disabled=false
    update(rows,first)
    $('coverage').setAttribute('aria-busy','false')
  }
}

for(const button of $('language').children)button.onclick=()=>localize(button.lang)
for(const th of document.querySelectorAll('th[data-sort]')){
  th.querySelector('button').onclick=()=>{
    const key=th.dataset.sort
    sort=sort===key+'-asc'?key+'-desc':sort===key+'-desc'?key+'-asc':key+(key==='count'?'-desc':'-asc')
    directory()
  }
}
$('query').oninput=directory
$('sort').onchange=event=>{sort=event.target.value;directory()}
$('clear').onclick=()=>{category='all';$('query').value='';directory();$('query').focus()}
$('close').onclick=()=>$('manual').close()
$('period').onchange=event=>{period=event.target.value;refresh()}
$('refresh').onclick=()=>refresh(true)
localize(language)
refresh()
