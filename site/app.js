const $=s=>document.querySelector(s)
const icons={
share:'<path d="M12 15V2m-5 5 5-5 5 5M5 10H3v11h18V10h-2"/>',
search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
dice:'<g transform="rotate(-14 12 12)"><rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3" d="M8 8h.1M12 12h.1M16 16h.1"/></g>',
heart:'<path d="M12 21 3.5 12C-2 5 7 0 12 6c5-6 14-1 8.5 6Z"/>',
grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
x:'<path d="M5 5 19 19M5 19 19 5"/>',save:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5"/>',
left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round">'+icons[k]+'</svg>'
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const grid=$('#cards'),box=$('dialog'),art=$('#art'),more=$('#more'),search=$('#search')
const first=[1,26,3,4,8,77]
const seasonal=catalog.filter(d=>d.holiday)
const holidays=[...new Set(seasonal.map(d=>d.group))]
const ordered=[...seasonal,...first.map(i=>catalog[i-1]),...catalog.filter(d=>!d.holiday&&!first.includes(d.n)).reverse()]
let holiday=seasonal.find(d=>location.hash==='#holiday-'+d.n)?.group||''
for(const name of holidays){
 const b=document.createElement('button')
 b.textContent=name
 b.onclick=()=>{
  holiday=holiday===name?'':name
  tab=1
  render()
 }
 $('#holidays').append(b)
}
const num=d=>'#'+String(d.n).padStart(3,'0')
const path=(v,s)=>'img/'+v[0]+'-'+s+'.webp'
let likes=new Set()
try{likes=new Set(JSON.parse(localStorage.oddHearts||'[]'))}catch{}
let list=[],tab=holiday?1:0,only=false,index=0,variant=0,version=0,timer,debounce
const pick=d=>d.v[0]
function like(b,d){
 b.classList.toggle('liked',likes.has(d.n))
 b.setAttribute('aria-pressed',likes.has(d.n))
 b.setAttribute('aria-label',(likes.has(d.n)?'取消收藏':'收藏')+d.name)
}
function toggle(d){
 if(likes.has(d.n))likes.delete(d.n);else likes.add(d.n)
 try{localStorage.oddHearts=JSON.stringify([...likes])}catch{}
 const b=$('#fav'+d.n)
 if(b)like(b,d)
 if(box.open)like($('#star'),d)
 else if(only)render()
}
const observe='IntersectionObserver' in window
const lazy=observe&&new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){lazy.unobserve(e.target);e.target.src=e.target.dataset.src}
},{rootMargin:'110px'})
const pages=observe&&new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&!more.hidden)append()},{rootMargin:'280px'})
function thumb(v){
 const width=grid.firstElementChild?.offsetWidth||innerWidth*.44
 return path(v,width*devicePixelRatio>385&&!navigator.connection?.saveData?544:320)
}
function append(){
 const start=grid.childElementCount
 const frag=document.createDocumentFragment()
 list.slice(start,start+12).forEach((d,j)=>{
  const a=document.createElement('article')
  a.innerHTML='<button class="tile" aria-label="'+num(d)+' '+d.name+'"><img width="544" height="544" decoding="async" alt="'+d.t+'"></button><div class="info"><em>'+num(d)+'</em><span>'+d.name+'</span><button id="fav'+d.n+'">'+icon('heart')+'</button></div>'
  a.firstChild.onclick=()=>show(start+j)
  const b=a.lastChild.lastChild
  like(b,d);b.onclick=()=>toggle(d)
  frag.append(a)
 })
 grid.append(frag)
 const w=grid.firstElementChild?.offsetWidth||0
 const size=w*devicePixelRatio>385&&!navigator.connection?.saveData?544:320
 for(let i=start;i<grid.children.length;i++){
  const img=grid.children[i].querySelector('img'),v=pick(list[i])
  const url=path(v,size)
  img.onerror=()=>{img.onerror=null;img.src=path(v,size===320?544:320)}
  if(i<2||!observe){if(i<2)img.fetchPriority='high';img.src=url}
  else{img.loading='lazy';img.dataset.src=url;lazy.observe(img)}
 }
 more.hidden=grid.children.length>=list.length
 if(pages){pages.disconnect();if(!more.hidden)pages.observe(more)}
}
function render(){
 if(lazy)lazy.disconnect()
 const q=search.value.trim().toLowerCase()
 if((holiday||location.hash.startsWith('#holiday-'))&&location.protocol!=='file:'){
  const target=holiday?'#holiday-'+seasonal.find(d=>d.group===holiday).n:''
  if(target!==location.hash)history.replaceState(null,'',location.pathname+location.search+target)
 }
 const source=[ordered,seasonal,catalog][tab]
 for(const b of $('#holidays').children)b.setAttribute('aria-pressed',b.textContent===holiday)
 $('#shareGallery').lastChild.textContent=holiday?'分享节日':'分享图鉴'
 list=source.filter(d=>(!holiday||holiday===d.group)&&(!only||likes.has(d.n))&&(!q||(/^#?\d+$/.test(q)?d.n===Number(q.replace('#','')):[d.name,d.t,d.group,d.holiday?'节日':'',d.group==='元旦'?'新年 跨年':'',d.group==='春节'?'农历新年 过年 除夕':''].join(' ').toLowerCase().includes(q))))
 grid.replaceChildren()
 $('#result').hidden=!(q||only)
 $('#result span').textContent=(only?'我的收藏':'搜索结果')+(list.length?' · '+list.length+' 件':only&&!likes.size?' 还没有收藏，点作品旁的爱心即可保存':' 没有匹配的作品')
 $('#random').disabled=!list.length
 $('#total').textContent=list.length+' 件作品 · Odd Stitches'
 $('#favorites').setAttribute('aria-pressed',only)
 $('#tabs').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===tab))
 append()
 window.scrollTo(0,0)
}
$('#tabs').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(tab!==i||holiday){holiday='';tab=i;render()}})
$('#favorites').onclick=()=>{only=!only;render()}
$('#density').onclick=e=>{e.currentTarget.setAttribute('aria-pressed',grid.classList.toggle('tight'));render()}
$('#random').onclick=()=>show(Math.floor(Math.random()*list.length))
$('#find').onclick=()=>{if(!$('#query').hidden)return $('#cancel').click();$('#query').hidden=false;search.focus()}
search.oninput=()=>{clearTimeout(debounce);debounce=setTimeout(render,120)}
$('#cancel').onclick=()=>{clearTimeout(debounce);search.value='';$('#query').hidden=true;render()}
$('#reset').onclick=()=>{tab=0;holiday='';only=false;$('#cancel').click()}
more.onclick=append
$('#top').onclick=()=>window.scrollTo(0,0)
function show(i,k){
 swiped=false
 const token=++version
 clearTimeout(timer)
 index=(i+list.length)%list.length
 const d=list[index]
 variant=k??d.v.indexOf(pick(d))
 const v=d.v[variant]
 if(!box.open)box.showModal()
 art.className=''
 const img=new Image()
 img.alt=d.t
 img.src=$('#fav'+d.n)?.closest('article').querySelector('img').currentSrc&&v===pick(d)?$('#fav'+d.n).closest('article').querySelector('img').currentSrc:thumb(v)
 art.replaceChildren(img)
 $('#pos').textContent=(index+1)+' / '+list.length+(d.holiday?' · '+d.group:'')
 $('#caption').innerHTML=d.name+'<small>'+num(d)+' · '+d.t+'</small>'
 $('#save').href='img/'+v[0]+'.png'
 $('#save').download=d.n+'-'+d.name+'-'+v[1]+'.png'
 like($('#star'),d)
 $('#versions').replaceChildren()
 if(d.v.length>1)d.v.forEach((a,j)=>{
  const b=document.createElement('button');b.textContent=a[1]
  b.setAttribute('aria-pressed',j===variant);b.onclick=()=>show(index,j)
  $('#versions').append(b)
 })
 $('#status').textContent=''
 timer=setTimeout(async()=>{
  const large=new Image()
  large.alt=d.t
  try{
   const loaded=large.decode?null:new Promise((ok,no)=>{large.onload=ok;large.onerror=no})
   large.src=path(v,0)
   await (loaded||large.decode())
   if(token===version&&box.open)art.replaceChildren(large)
  }catch{if(token===version)$('#status').textContent='高清图加载失败，已保留预览'}
 },125)
}
$('#star').onclick=()=>toggle(list[index])
$('#back').onclick=()=>box.close()
box.onclose=()=>{version++;clearTimeout(timer);art.replaceChildren();if(only&&list.some(d=>!likes.has(d.n)))render()}
box.onclick=e=>{if(e.target===box)box.close()}
$('#prev').onclick=()=>show(index-1)
$('#next').onclick=()=>show(index+1)
box.onkeydown=e=>{if(e.key==='ArrowRight')show(index+1);if(e.key==='ArrowLeft')show(index-1)}
let start,swiped
art.ontouchstart=e=>{swiped=false;start=e.touches.length===1?e.touches[0]:null}
art.ontouchend=e=>{
 if(!start||art.className)return
 const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY
 if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.4){show(index+(x<0?1:-1));swiped=true}
}
art.onclick=e=>{
 if(swiped&&e.detail){swiped=false;return}
 const rect=art.getBoundingClientRect()
 if(art.classList.toggle('zoom'))art.scrollTo((e.clientX-rect.x)*2-rect.width/2,(e.clientY-rect.y)*2-rect.height/2)
}
render()

// A shared URL restores the exact artwork and rendering.
function restoreArtwork(){
 const group=seasonal.find(d=>location.hash==='#holiday-'+d.n)
 if(group){
  if(cardBox.open)cardBox.close()
  if(box.open)box.close()
  holiday=group.group
  tab=1
  only=false
  $('#cancel').click()
  return
 }
 const target=location.hash.match(/^#art-(\d+)-(\d+)$/)
 if(!target)return
 const d=catalog.find(item=>item.n===Number(target[1]))
 // Archived unframed studies now resolve to the framed original.
 const k=d?.n===1 && /^[1-5]$/.test(target[2]) ? 0 : Number(target[2])
 if(!d?.v[k])return
 if(cardBox.open)cardBox.close()
 if(!list.includes(d))$('#reset').click()
 show(list.indexOf(d),k)
}
const cardBox=$('#cardBox'), preview=$('#preview'), notice=$('#notice')
let currentCard
function shareData(d,k){
 if(!d&&holiday){
  const id='holiday-'+seasonal.find(item=>item.group===holiday).n
  const url='https://odd-stitches.xiaosang.cc/#'+id
  return {id,url,qrUrl:url,scope:'holiday',brand:'Odd Stitches',title:holiday+' · 怪诞刺绣社',
   description:'5 枚节日刺绣章 · 扫码翻看全组',
   result:seasonal.filter(item=>item.group===holiday).slice(0,4).map(item=>path(pick(item),544))}
 }
 const id=d?'art-'+d.n+'-'+k:'gallery'
 const url='https://odd-stitches.xiaosang.cc/'+(d?'#'+id:'')
 return {id,url,qrUrl:url,scope:d?'art':'gallery',brand:'Odd Stitches',
  title:d?num(d)+'  '+d.name+(k?' · '+d.v[k][1]:''):'怪诞刺绣社',
  description:d?'怪诞刺绣社 · 扫码查看这幅作品':catalog.length+' 幅超现实刺绣章 · 扫码翻看图鉴',
  result:d?[path(d.v[k],0)]:ordered.slice(0,4).map(o=>path(pick(o),544))}
}
function track(event,data){
 try{window.umami?.track(event,{scope:data.scope,result_id:data.id,format:'png'})}catch{}
}
async function drawCard(data){
 const images=await Promise.all([...data.result,'qr/'+data.id+'.png'].map(async src=>{
  const img=new Image()
  img.src=src
  await img.decode()
  return img
 }))
 await document.fonts.ready
 const qr=images.pop()
 const canvas=document.createElement('canvas')
 canvas.width=1080
 canvas.height=1440
 const c=canvas.getContext('2d')
 const gold='#ffc340',cream='#fff4dc'
 c.fillStyle='#090909'
 c.fillRect(0,0,1080,1440)
 c.font='italic 900 94px Odd, Georgia'
 c.textAlign='center'
 c.fillStyle='#b53b21'
 c.fillText(data.brand,540,113)
 c.fillStyle=gold
 c.fillText(data.brand,540,109)
 const size=images.length===1?984:482
 images.forEach((img,i)=>c.drawImage(img,48+i%2*502,154+Math.floor(i/2)*502,size,size))
 c.strokeStyle=gold
 c.lineWidth=3
 c.setLineDash([10,10])
 c.strokeRect(32,138,1016,1016)
 c.textAlign='left'
 c.fillStyle=cream
 c.font='bold 54px system-ui'
 c.fillText(data.title,46,1246,715)
 c.fillStyle=gold
 c.font='32px system-ui'
 c.fillText(data.description,46,1314,715)
 c.fillStyle=cream
 c.font='27px monospace'
 c.fillText(data.qrUrl,46,1380,715)
 c.drawImage(qr,794,1174)
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
 if(!blob)throw new Error('PNG export failed')
 return new File([blob],'odd-stitches-'+data.id+'.png',{type:'image/png'})
}
async function openCard(data){
 currentCard=data
 $('#cardTitle').textContent=data.scope==='art'?'分享作品':data.scope==='holiday'?'分享节日':'分享图鉴'
 $('#link').value=data.url
 $('#link').hidden=$('#send').hidden=$('#download').disabled=preview.hidden=true
 notice.textContent='正在生成分享卡…'
 cardBox.showModal()
 track('share_card_open',data)
 try{
  const file=await drawCard(data)
  if(currentCard!==data)return
  data.src=URL.createObjectURL(file)
  preview.src=data.src
  preview.alt=data.title+'分享卡'
  preview.hidden=$('#download').disabled=false
  notice.textContent='分享卡已生成 · 1080 × 1440'
  data.payload={files:[file],title:data.title,text:data.description,url:data.url}
  $('#send').hidden=!(navigator.share&&navigator.canShare?.({files:[file]}))
 }catch{
  if(currentCard===data)notice.textContent='无法生成图片，仍可复制链接'
 }
}
$('#share').onclick=()=>openCard(shareData(list[index],variant))
$('#shareGallery').onclick=()=>openCard(shareData())
$('#dismiss').onclick=()=>cardBox.close()
cardBox.onclick=e=>{if(e.target===cardBox)cardBox.close()}
cardBox.onclose=()=>{
 const src=currentCard?.src
 currentCard=null
 preview.removeAttribute('src')
 if(src)setTimeout(()=>URL.revokeObjectURL(src),30000)
}
$('#download').onclick=()=>{
 const a=document.createElement('a')
 a.href=currentCard.src
 a.download=currentCard.payload.files[0].name
 document.body.append(a)
 a.click()
 a.remove()
 notice.textContent='已开始下载 PNG，也可长按图片保存'
 track('share_card_download',currentCard)
}
$('#copy').onclick=async()=>{
 const data=currentCard
 try{
  await navigator.clipboard.writeText(data.url)
  track('share_link_copy',data)
  if(currentCard===data)notice.textContent='链接已复制'
 }catch{
  if(currentCard!==data)return
  $('#link').hidden=false
  $('#link').select()
  notice.textContent='请手动复制下方链接'
 }
}
$('#send').onclick=async()=>{
 const data=currentCard
 try{
  await navigator.share(data.payload)
  track('share_card_native',data)
  if(currentCard===data)notice.textContent='已分享'
 }catch(e){
  if(currentCard===data)notice.textContent=e.name==='AbortError'?'已取消分享':'请保存 PNG 或复制链接'
 }
}

window.addEventListener('hashchange',restoreArtwork)
restoreArtwork()
