const $=s=>document.querySelector(s)
const icons={
search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
dice:'<g transform="rotate(-14 12 12)"><rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3" d="M8 8h.1M12 12h.1M16 16h.1"/></g>',
heart:'<path d="M12 21 3.5 12C-2 5 7 0 12 6c5-6 14-1 8.5 6Z"/>',
grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
x:'<path d="M5 5 19 19M5 19 19 5"/>',save:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5"/>',
left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round">'+icons[k]+'</svg>'
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const grid=$('#cards'),box=$('dialog'),art=$('#art'),more=$('#more'),search=$('#search')
const first=[1,26,3,4,8,77,43,101,15,38,52,25]
const ordered=[...first.map(i=>catalog[i-1]),...catalog.filter(d=>!first.includes(d.n)).reverse()]
const num=d=>'#'+String(d.n).padStart(3,'0')
const path=(v,s)=>'img/'+v[0]+'-'+s+'.webp'
let likes=new Set()
try{likes=new Set(JSON.parse(localStorage.oddHearts||'[]'))}catch{}
let list=[],tab=0,only=false,index=0,variant=0,version=0,timer,debounce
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
 list=(tab?catalog:ordered).filter(d=>(!only||likes.has(d.n))&&(!q||(/^#?\d+$/.test(q)?d.n===Number(q.replace('#','')):[d.name,d.t,d.group].join(' ').toLowerCase().includes(q))))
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
$('#tabs').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(tab!==i){tab=i;render()}})
$('#favorites').onclick=()=>{only=!only;render()}
$('#density').onclick=e=>{e.currentTarget.setAttribute('aria-pressed',grid.classList.toggle('tight'));render()}
$('#random').onclick=()=>show(Math.floor(Math.random()*list.length))
$('#find').onclick=()=>{if(!$('#query').hidden)return $('#cancel').click();$('#query').hidden=false;search.focus()}
search.oninput=()=>{clearTimeout(debounce);debounce=setTimeout(render,120)}
$('#cancel').onclick=()=>{clearTimeout(debounce);search.value='';$('#query').hidden=true;render()}
$('#reset').onclick=()=>{tab=0;only=false;$('#cancel').click()}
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
 $('#pos').textContent=(index+1)+' / '+list.length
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
const target=location.hash.match(/^#art-(\d+)-(\d+)$/)
if(target){
 const i=list.findIndex(d=>d.n===Number(target[1]))
 if(i>=0&&list[i].v[Number(target[2])])show(i,Number(target[2]))
}
$('#share').onclick=async()=>{
 const d=list[index],k=variant
 const url='https://odd-stitches.xiaosang.cc/#art-'+d.n+'-'+k
 if(location.protocol==='file:'){window.prompt('复制作品链接',url);return}
 try{
  const picture=new Image()
  picture.src=path(d.v[k],0)
  await Promise.all([picture.decode(),document.fonts.ready])
  const card=document.createElement('canvas')
  card.width=1080;card.height=1320
  const c=card.getContext('2d')
  c.fillStyle='#090909';c.fillRect(0,0,1080,1320)
  c.drawImage(picture,40,130,1000,1000)
  c.textAlign='center';c.fillStyle='#ffc340';c.font='italic 900 86px Odd'
  c.fillText('Odd Stitches',540,99)
  c.font='bold 50px system-ui';c.fillStyle='#fff4dc';c.fillText(num(d)+'  '+d.name,540,1195)
  c.font='34px monospace';c.fillText(url.slice(8),540,1275)
  const blob=await new Promise(resolve=>card.toBlob(resolve,'image/jpeg',0.92))
  const file=new File([blob],'odd-'+d.n+'.jpg',{type:'image/jpeg'})
  if(navigator.canShare?.({files:[file]})&&navigator.userActivation.isActive){
   await navigator.share({files:[file],url,title:d.name})
  }else{
   const a=document.createElement('a')
   a.download=file.name;a.href=URL.createObjectURL(blob);a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
 }catch(e){if(e.name!=='AbortError')window.prompt('复制作品链接',url)}
}
