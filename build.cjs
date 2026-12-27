const fs = require('node:fs')
const read = name => fs.readFileSync(name, 'utf8')
const data = read('assets.js')
const items = JSON.parse(data.replace(/^const assets=/, '').trim().replace(/;$/, ''))
const app = read('app.js')
const css = read('board.css') + read('style.css').replace('@import "board.css";','')
const html = read('template.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
const scripts = '<script src="assets.js"></script><script src="app.js"></script>'
if (!html.includes(scripts)) throw Error('Missing script markers')
const inline = s => '<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>'
fs.writeFileSync('PSS-Library.html',html.replace(scripts,()=>inline(data+';\n'+app)))
const preview = items.slice(0,12).map(row=>'<article class="tile"><div class="open"><span class="checker"><img alt="" src="data:image/png;base64,'+row[4]+'"></span><span class="caption">'+row[1].replaceAll('&','&amp;').replaceAll('<','&lt;')+'<small>64px</small></span></div></article>').join('')
const page = html.replace('<div id="grid"></div>',()=>'<div id="grid">'+preview+'</div>')
 .replace('或勾选多张打包下载','或勾选多张打包下载　<a download href="./PSS-Library.html">下载离线版</a>')
 .replace('<div class="strip">','<div id="loading" role="status"><span>正在加载全部素材…</span> <button hidden onclick="location.reload()">重新加载</button></div><div class="strip">')
 .replace('</style>','#loading{padding:12px 0;color:var(--mint)}#loading:not([hidden])+.strip,#loading button[hidden]{display:none}.credit a{color:var(--mint);font-weight:bold;white-space:nowrap}</style>')
const boot = `
const loading=document.getElementById('loading')
const controls=document.querySelectorAll('header button,header input,.toolbar select,#all,#clear')
controls.forEach(el=>el.disabled=true)
function retry(){
 loading.firstChild.textContent='载入较慢，可稍候、重试或下载离线版。'
 loading.lastChild.hidden=false
}
const timer=setTimeout(retry,12000)
const source=document.createElement('script')
source.src='./assets.js'
source.onerror=retry
source.onload=()=>{
 clearTimeout(timer)
 if(typeof assets==='undefined'||assets.length!==${items.length})return retry()
 loading.hidden=true
 controls.forEach(el=>el.disabled=false)
 init()
}
document.head.append(source)
function init(){
${app}
}
`
fs.writeFileSync('index.html',page.replace(scripts,()=>inline(boot)))
