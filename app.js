const enc=new TextEncoder();
function pack(files){
 const blocks=[],dir=[];let offset=0;
 const u16=v=>[v&255,(v>>>8)&255],u32=v=>[...u16(v),...u16(v>>>16)];
 for(const [filename,bytes] of files){
  const name=enc.encode(filename);let crc=-1;
  for(const b of bytes){crc^=b;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const common=[20,0,0,8,0,0,0,0,0x21,0,...u32(~crc),...u32(bytes.length),...u32(bytes.length),...u16(name.length),0,0];
  const h=new Uint8Array([80,75,3,4,...common,...name]);
  blocks.push(h,bytes);
  dir.push(80,75,1,2,20,0,...common,...Array(10).fill(0),...u32(offset),...name);offset+=h.length+bytes.length;
 }
 blocks.push(new Uint8Array(dir),new Uint8Array([80,75,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(dir.length),...u32(offset),0,0]));
 return new Blob(blocks,{type:'application/zip'})
}
const $=id=>document.getElementById(id)
const paths={
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 play:'M6 3v18l15-9z',check:'M5 12l4 4L21 4M20 12v8H3V3h12',
 down:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 star:'M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1z',
 tick:'M4 12l5 5L20 6',box:'M4 4h16v16H4z',close:'M5 5l14 14M5 19 19 5',
 recent:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2'
}
function icon(key,n=17){return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(x=>x.innerHTML=icon(x.dataset.icon))
const sizes=[64,32,16], byId=new Map(), topics=new Map(), items=[]
const pad=i=>String(i).padStart(3,'0')
for(const [i,title,group,cat,...png] of assets){
 const list=sizes.map((size,k)=>{
  const id=pad(i)+'-'+size
  const item={id,i,title,cat,group,size,src:'data:image/png;base64,'+png[k],file:id+'-'+title+'.png'}
  byId.set(id,item)
  return item
 })
 topics.set(i,list);items.push(...list)
}
const categories={'武器':45,'道具':1,'人物':3,'怪物':37,'建筑':4,'装备':53,'动物':21,'食物':65,'植物与材料':285,'场景与家具':181,'载具与机械':293,'技能':89}
const latest=201
const all='全部素材',fav='我的收藏',recent='最近新增',picked='已选素材'
const modes={[all]:'grid',[fav]:'star',[recent]:'recent'}
const grid=$('grid'),detail=$('detail'),zoom=$('zoom'),query=$('query')
let category=all,size=0,visible=[],anchor='',current,historyView=all
function read(key){
 try{return new Set(JSON.parse(localStorage.getItem('pss-library-'+key)||'[]').filter(id=>byId.has(id)))}catch{return new Set()}
}
const stars=read('stars'),selected=read('selected')
function save(){
 try{for(const [key,set] of [['stars',stars],['selected',selected]])localStorage.setItem('pss-library-'+key,JSON.stringify([...set]))}
 catch{$('help').textContent='浏览器限制本地存储，本次更改仅当前页面有效'}
}
function match(o,c){
 return c===all||c===o.cat||c===recent&&o.i>=latest||c===fav&&stars.has(o.id)||c===picked&&selected.has(o.id)
}
function nav(){
 $('nav').innerHTML=Object.keys({...modes,...categories}).map(c=>{
  const pic=modes[c]?icon(modes[c]):'<img src="'+topics.get(categories[c])[0].src+'" alt="">'
  return (c==='武器'?'<h3>素材分类</h3>':'')+'<button data-cat="'+c+'" class="'+(c===category?'on':'')+'">'+pic+c+'<small>'+items.filter(o=>match(o,c)).length+'</small></button>'
 }).join('')
}
function tabs(value,options){return options.map(n=>'<button data-size="'+n+'" class="'+(value===n?'on':'')+'">'+(n?n+' px':'全部尺寸')+'</button>').join('')}
function sync(){
 nav()
 $('picked').classList.toggle('on',category===picked)
 $('num').textContent=selected.size
 $('zip').disabled=$('clear').disabled=!selected.size
 $('all').disabled=!visible.length
 const full=visible.length&&visible.every(o=>selected.has(o.id))
 $('all').innerHTML=icon(full?'check':'box',16)+(full?'取消全选':'全选结果')+' ('+visible.length+')'
}
function art(o){return '<span class="checker"><img src="'+o.src+'" alt="'+o.title+'"></span><span class="caption">'+o.title+'<small>'+o.size+'px</small></span>'}
function marks(o){
 return [['pick',selected.has(o.id),'选择'],['star',stars.has(o.id),'收藏']].map(([key,on,label])=>'<button class="mark '+key+(on?' active':'')+'" aria-pressed="'+on+'" aria-label="'+label+o.title+'" title="'+(on?'取消':'')+label+'">'+icon(key==='star'?key:on?'tick':'box',15)+'</button>').join('')
}
function tile(o){return '<article class="tile'+(selected.has(o.id)?' chosen':'')+'" data-id="'+o.id+'"><button class="open" aria-label="查看'+o.title+' '+o.size+'px">'+art(o)+'</button>'+marks(o)+'</article>'}
function render(reset=true){
 zoom.hidden=true;anchor=''
 const words=query.value.trim().toLowerCase().split(/\s+/)
 visible=items.filter(o=>match(o,category)&&(!size||o.size===size)&&words.every(w=>[o.id,o.cat,o.title,o.group,o.size+'px'].join(' ').toLowerCase().includes(w)))
 const order=$('order').selectedIndex
 visible.sort((a,b)=>order===2?a.i-b.i||b.size-a.size:order===1?b.i-a.i||b.size-a.size:b.size-a.size||a.i-b.i)
 $('heading').textContent=category;$('count').textContent=visible.length+' 张'
 $('sizes').innerHTML=tabs(size,[0,16,32,64])
 grid.innerHTML=visible.map(tile).join('')
 $('empty').hidden=!!visible.length
 $('empty').querySelector('h2').textContent=query.value||size?'没有匹配的素材':category===fav?'点击素材上的星标即可收藏':'还没有选择素材'
 sync();if(reset)scrollTo(0,0)
}
function goCategory(c){
 if(category!==picked)historyView=category
 category=c;query.value='';render()
}
$('nav').onclick=e=>{const b=e.target.closest('[data-cat]');if(b)goCategory(b.dataset.cat)}
$('picked').onclick=()=>goCategory(category===picked?historyView:picked)
$('reset').onclick=()=>{size=0;goCategory(all)}
$('order').onchange=query.oninput=()=>render()
$('sizes').onclick=e=>{if(e.target.matches('button')){size=Number(e.target.dataset.size);render()}}
$('bg').onchange=e=>document.body.className=e.target.value
function update(set,o,range=false){
 const add=!set.has(o.id),from=visible.findIndex(x=>x.id===anchor),to=visible.indexOf(o)
 const batch=range&&from>=0&&to>=0?visible.slice(Math.min(from,to),Math.max(from,to)+1):[o]
 batch.forEach(x=>add?set.add(x.id):set.delete(x.id))
 save()
 if(category===fav&&set===stars||category===picked&&set===selected||batch.length>1)render(false)
 else{
  const el=grid.querySelector('[data-id="'+o.id+'"]')
  if(el)el.outerHTML=tile(o)
  sync()
 }
 if(set===selected)anchor=o.id
}
$('all').onclick=()=>{
 const remove=visible.every(o=>selected.has(o.id))
 visible.forEach(o=>remove?selected.delete(o.id):selected.add(o.id))
 save();render(false)
}
$('clear').onclick=()=>{selected.clear();save();render(false)}
$('zip').onclick=()=>{
 const files=[...selected].map(id=>{
  const o=byId.get(id)
  return [o.cat+'/'+o.file,Uint8Array.from(atob(o.src.split(',')[1]),ch=>ch.charCodeAt(0))]
 })
 const a=document.createElement('a')
 a.href=URL.createObjectURL(pack(files));a.download='PSS-'+files.length+'.zip';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
grid.onclick=e=>{
 const el=e.target.closest('.tile');if(!el)return
 zoom.hidden=true
 const o=byId.get(el.dataset.id)
 if(e.target.closest('.star'))update(stars,o)
 else if(e.shiftKey||e.target.closest('.pick'))update(selected,o,e.shiftKey)
 else preview(o)
}
grid.onpointerover=e=>{
 const b=e.target.closest('.open')
 if(!b||e.pointerType!=='mouse'||innerWidth<700){zoom.hidden=true;return}
 const r=b.getBoundingClientRect()
 zoom.innerHTML=art(byId.get(b.parentElement.dataset.id))
 zoom.hidden=false
 zoom.style.left=(r.right+230<innerWidth?r.right+10:r.left-220)+'px'
 zoom.style.top=Math.max(4,Math.min(innerHeight-zoom.offsetHeight-6,r.top-60))+'px'
}
grid.onpointerleave=onscroll=onresize=()=>zoom.hidden=true
function preview(o){
 current=o
 const star=stars.has(o.id),pick=selected.has(o.id)
 detail.innerHTML='<button class="close" aria-label="关闭">'+icon('close')+'</button><h2>'+o.title+'</h2><div class="meta">'+o.cat+'　/　'+o.group+'　·　#'+pad(o.i)+'</div>'+
 '<div class="checker detailArt"><button id="back" aria-label="上一张">←</button><img alt="'+o.title+'" src="'+o.src+'"><button id="forward" aria-label="下一张">→</button><button class="ratio" aria-label="切换原始尺寸">1:1</button></div>'+
 '<div class="meta">'+o.size+' × '+o.size+' px　·　透明 PNG　·　PSS 生成</div><div class="tabs">'+tabs(o.size,[16,32,64])+'</div>'+
 '<div class="actions"><button id="like" class="'+(star?'favorite':'')+'">'+icon('star')+(star?'已收藏':'收藏')+'</button><button id="choose">'+icon(pick?'check':'box')+(pick?'已选':'选择')+'</button><a class="primary" href="'+o.src+'" download="'+o.file+'">'+icon('down')+'下载原图</a></div>'
 if(!detail.open)detail.showModal()
}
function step(n){
 if(!visible.length)return detail.close()
 let i=visible.indexOf(current)
 if(i<0)i=visible.findIndex(x=>x.i===current.i)
 preview(visible[(Math.max(i,0)+n+visible.length)%visible.length])
}
detail.onclick=e=>{
 const b=e.target.closest('button')
 if(b?.classList.contains('ratio')||e.target.matches('.detailArt img')){
  const native=detail.querySelector('.detailArt').classList.toggle('native')
  detail.querySelector('.ratio').textContent=native?'放大':'1:1'
  detail.querySelector('.meta + .detailArt + .meta').textContent=current.size+' × '+current.size+' px　·　透明 PNG　·　'+(native?'原始尺寸':'像素放大预览')
  return
 }
 if(!b){
  const r=detail.getBoundingClientRect()
  if(e.target===detail&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))detail.close()
  return
 }
 if(b.dataset.size)return preview(byId.get(pad(current.i)+'-'+b.dataset.size))
 if(b.id==='back'||b.id==='forward')return step(b.id==='back'?-1:1)
 if(b.classList.contains('close'))return detail.close()
 update(b.id==='like'?stars:selected,current);preview(current)
}
render()

const show=$('show'),total=assets.length/4
let pos=0,timer,idle
function board(k){
 pos=(k+total)%total
 const row=assets.slice(pos*4,pos*4+4),idx=String(pos+1).padStart(2,'0')
 let html='<div class="board"><div class="top"><span class="index">'+idx+'</span><h2>'+row[0][2]+'</h2><div class="brand">Pixel Soul Studio</div></div><div class="matrix"><div class="corner">SPRITE SIZE</div>'
 row.forEach(o=>html+='<div class="col">'+o[1]+'</div>')
 for(const [s,color] of [[64,'#85e2c9'],[16,'#ffbd71'],[32,'#a7b7fa']]){
  html+='<div class="side" style="--accent:'+color+'"><b>'+s+'<small> px</small></b></div>'
  for(const o of row)html+='<div class="cell"><img alt="'+o[1]+'" src="'+byId.get(pad(o[0])+'-'+s).src+'"></div>'
 }
 $('frame').innerHTML=html+'</div><div class="bottom"><span>PSS 生成</span><div class="bar">'+assets.filter((_,i)=>i%4===0).map((_,i)=>'<i class="'+(i===pos?'current':'')+'"></i>').join('')+'</div><em>'+idx+' / '+total+'</em></div></div>'
}
function play(flag){
 clearInterval(timer);timer=flag?setInterval(()=>board(pos+1),3600):null
 $('play').textContent=flag?'暂停':'播放'
}
function reveal(){
 show.classList.remove('idle');clearTimeout(idle)
 idle=setTimeout(()=>show.classList.add('idle'),2200)
}
function end(){
 play(false);show.hidden=true;$('library').inert=false
 if(document.fullscreenElement===show)document.exitFullscreen()
}
$('demo').onclick=()=>{
 zoom.hidden=true
 const first=grid.querySelector('.tile')&&Array.from(grid.children).find(b=>b.getBoundingClientRect().bottom>145)
 board(Math.floor(Math.max(0,assets.findIndex(x=>x[0]===byId.get(first?.dataset.id)?.i))/4))
 $('library').inert=true;show.hidden=false;show.requestFullscreen?.().catch(()=>{})
 play(true);reveal()
}
show.onpointermove=reveal
show.onpointerdown=reveal
$('frame').onclick=$('next').onclick=()=>board(pos+1)
$('prev').onclick=()=>board(pos-1)
$('play').onclick=()=>play(!timer)
$('exit').onclick=end
document.onfullscreenchange=()=>{if(!document.fullscreenElement&&!show.hidden)end()}
onkeydown=e=>{
 const dir=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
 if(!show.hidden){
  if(dir)board(pos+dir)
  if(e.key==='Escape')end()
  if(e.code==='Space'){e.preventDefault();play(!timer)}
  reveal()
 }else if(detail.open){if(dir)step(dir)}
 else if(e.key==='/'&&document.activeElement!==query){e.preventDefault();query.focus()}
}

$('total').textContent=items.length
$('samples').innerHTML=[1,2,3,4].map(i=>'<img alt="" src="'+byId.get(pad(i)+'-32').src+'">').join('')
