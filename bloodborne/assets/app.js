'use strict'
const $=q=>document.querySelector(q),A=DB.areas,items=DB.items,by={},view=$('#view'),overlay=$('#overlay')
const nav=[['home','house','首页'],['catalog','book-open','图鉴'],['regions','compass','地区'],['saved','bookmark','收藏'],['log','notebook-pen','手记']]
const groups=[
 ['右手武器','w1','右手武器'],['左手武器','f1','左手武器'],['猎人工具','t7','猎人工具'],['猎人服装','h15','头部 身体 手部 腿部'],['强化材料','u3','强化材料'],
 ['符文契约','r7','卡里尔符文 契约符文'],['猎人徽章','k30','猎人徽章'],['关键道具','k0','关键道具 特殊道具'],['消耗杂物','c4','消耗道具 联机道具 信使装饰'],['圣杯仪式','d0','圣杯 仪式材料']]
const zones=[2,3,7,9,12,17,18,19,20,0,1,6,14,10,8,11,13,4,5,16,15,21]
const norm=s=>(s||'').toLowerCase().replace(/[\s·’'（）()·.，、-]/g,'')
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icon=(k,n=20)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${IC[k]||IC.info}</svg>`
const act=(key,txt,cls='',name='')=>`<button type="button" class="${cls}" data-do="${key}" ${name?'aria-label="'+esc(name)+'"':''}>${txt}</button>`
const img=(o,cls='')=>`<img class="icon ${cls}" src="items/${o.ic}.webp" alt="" loading="lazy">`
const pic=(k,cls='')=>`<img class="${cls}" src="areas/${k}.webp" alt="" loading="lazy">`
const title=(s,more='')=>`<div class="head"><h2>${esc(s)}</h2>${more}</div>`
const md=(s)=>`<span class="fine">${esc(s)}</span>`
const appHeader=(s,aside='')=>`<header>${act('back',icon('arrow-left',22),'square','返回')}<h1>${esc(s)}</h1>${aside||'<i class="square"></i>'}</header>`
const more=(key,s='全部')=>act(key,s+icon('chevron-right',15),'more')
const empty=(s='没有找到匹配物品',tip='试试更短的名字，或清除筛选。')=>`<div class="empty">${icon('book-open',32)}<strong>${s}</strong>${md(tip)}</div>`
const areaText=r=>A[r.a].n+' '+A[r.a].lamps[r.p-1]+' '+A[r.a].alt+' '+(r.also!=null?A[r.also].n:'')
for(let o of items){
 by[o.id]=o
 o.group=groups.findIndex(g=>g[2].split(' ').includes(o.cat))
 o.keys=[o.n,o.tc,o.alt,o.en,o.py,o.cat+' '+(o.dlc?'老猎人 dlc':'本体'),o.rs.map(r=>areaText(r)+' '+r.end).join(' '),o.rs.map(r=>r.steps.join(' ')).join(' ')+' '+o.desc].map(norm)
}
const saveKey='yharnam.v1'
let mem={fav:[],done:[],seen:[],steps:{},last:{}}
try{Object.assign(mem,JSON.parse(localStorage.getItem(saveKey)||'{}'))}catch{}
let noticeTimer
function note(t){$('#notice').textContent=t;$('#notice').className='show';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#notice').className='',1500)}
function save(){try{localStorage.setItem(saveKey,JSON.stringify(mem))}catch{note('本机保存失败，请检查存储空间')}}
let page={type:'home'},stack=[]
const hasArea=(r,z)=>z===undefined||r.a===z||r.also===z
const progress=arr=>arr.filter(o=>mem.done.includes(o.id)).length
function selected(o){
 if(page.z!==undefined)return Math.max(0,o.rs.findIndex(r=>hasArea(r,page.z)&&(page.lamp===undefined||r.p===page.lamp)))
 if(page.version==='dlc'&&!o.dlc)return Math.max(0,o.rs.findIndex(r=>r.dlc))
 if(page.version==='base'&&o.rs[mem.last[o.id]]?.dlc)return 0
 let q=norm(page.q)
 if(q){let i=o.rs.findIndex(r=>norm(areaText(r)+r.end).includes(q));if(i>=0)return i}
 return mem.last[o.id]||0
}
function row(o){
 let i=selected(o),r=o.rs[i]||o.rs[0]
 return act('item:'+o.id+':'+i,img(o)+`<span class="rowtext"><strong>${o.n}${o.dlc?'<em>DLC</em>':''}</strong><small>${icon('map-pin',12)}${esc(r.end)}</small></span>`+(mem.done.includes(o.id)?icon('circle-check',18):o.rs.length>1?`<span class="count">${o.rs.length} 种</span>`:'')+icon('chevron-right',16),'row')
}
const list=arr=>'<div class="list">'+arr.map(row).join('')+'</div>'
function savedMark(o){return act('fav',icon('bookmark',23),mem.fav.includes(o.id)?'square on':'square',mem.fav.includes(o.id)?'取消收藏':'收藏')}
function searchbar(live=false){
 const tip='搜索物品、别名或地点'
 return live?`<div class="search">${icon('search',19)}<input id="query" placeholder="${tip}" autocomplete="off" aria-label="搜索" enterkeyhint="search" value="${esc(page.q||'')}">${act('clear',icon('x',18),'clear','清空搜索')}</div>`:act('find',icon('search',20)+'<span>'+tip+'</span>'+icon('sliders-horizontal',17),'search')
}
function zoneTile(i,mini=false){
 let a=A[i],arr=items.filter(o=>o.rs.some(r=>hasArea(r,i)))
 let inside=pic(mini?a.pics[0]:a.image)+`<span><b>${a.n}</b><small>${a.dlc?'老猎人 · ':''}${mini?arr.length+' 件物品':progress(arr)+' / '+arr.length+' 已收集'}</small></span>`
 return act('area:'+i,inside+icon('chevron-right',17),mini?'tile mini':'tile')
}
function home(){
 const rec=mem.seen.length?mem.seen.slice(0,5):['w23','u3','c9','w21','k14']
 return `<div class="hero">
 ${act('about',icon('info',19),'info','关于与资料来源')}
 <div class="logo"><div class="brand">BLOODBORNE</div><h1>亚楠手记</h1></div>
 ${searchbar()}</div>
 <section class="front">${title('物品图鉴',more('all',items.length+' 件'))}
 <div class="groups">${groups.map(([n,id],i)=>act('group:'+i,img(by[id])+'<span>'+n+'</span>','group')).join('')}</div>
 ${title('按地区寻找',more('regions','全部地区'))}
 <div class="rail">${[2,18,3,20,9,12,17,19].map(i=>zoneTile(i,true)).join('')}</div>
 ${title(mem.seen.length?'最近查看':'寻物指南',mem.seen.length?more('history','全部记录'):act('dlc','老猎人专区'+icon('chevron-right',14),'more'))}
 ${list(rec.map(id=>by[id]))}</section>`
}
function filterRow(opts,key,val,cls='chips'){
 return `<div class="${cls}" data-scroll="${key}">${opts.map(([v,n])=>act(key+':'+v,esc(n),String(v)===String(val)?'active':'')).join('')}</div>`
}
function headerSearch(){
 let p=page
 return `<section class="tools">${searchbar(true)}
 <div class="pair">${filterRow([['','全部'],['base','本体'],['dlc','老猎人']],'version',p.version||'','segments')}${pendingBtn()}</div>
 ${filterRow([[-1,'全部分类'],...groups.map(([n],i)=>[i,n])],'group',p.group??-1)}
 ${p.group>=0&&groups[p.group][2].includes(' ')?filterRow([['','所有'],...groups[p.group][2].split(' ').map(n=>[n,n])],'sub',p.sub||''):''}</section>`
}
function pendingBtn(){return act('pending',icon(page.pending?'circle-check':'circle-dot',15)+'只看未收集','pending '+(page.pending?'active':''))}
function score(o,q){
 if(!q)return 0
 for(let i=0;i<(q.length===1?5:o.keys.length);i++){let k=o.keys[i];if(k===q)return i;let j=k.indexOf(q);if(j>=0)return 10+i*20+Math.min(j,19)}
 if(q.length>=2){
 let j=0;for(let ch of o.keys[0])if(ch===q[j])j++
 if(j==q.length)return 115
 }
 return 999
}
function results(){
 const p=page,q=norm(p.q)
 let arr=p.type=='saved'?mem.fav.map(x=>by[x]):p.type=='history'?mem.seen.map(x=>by[x]):items
 arr=arr.filter(o=>(p.version=='dlc'?o.dlc||o.rs.some(r=>r.dlc):p.version=='base'?!o.dlc:true)&&
   (!(p.group>=0)||p.group==o.group)&&(!p.sub||o.cat==p.sub)&&(!p.pending||!mem.done.includes(o.id))&&(!p.complete||mem.done.includes(o.id))&&
   (p.z===undefined||o.rs.some(r=>hasArea(r,p.z)&&(p.lamp===undefined||p.lamp==r.p))))
 if(q)arr=arr.map(o=>[o,score(o,q)]).filter(x=>x[1]<999).sort((a,b)=>a[1]-b[1]).map(x=>x[0])
 let count=arr.length,lim=p.limit||40
 return title(q?'搜索结果':p.z!==undefined?'获取路线':p.type=='history'?'浏览记录':p.complete?'已收集':p.group>=0?groups[p.group][0]:'物品列表',md(count+' 件'))+
 (count?list(arr.slice(0,lim))+(count>lim?act('more','加载更多 · 还有 '+(count-lim)+' 件','wide'):''):
 p.pending&&!q?empty('这里没有未收集的物品','关闭「只看未收集」查看全部。'):empty())
}
function catalog(){
 let p=page,n=p.type=='saved'?'我的收藏':p.type=='history'?'最近查看':p.complete?'已收集':'物品图鉴'
 if(p.type=='saved'&&!mem.fav.length)return appHeader(n)+empty('还没有收藏','打开物品，点右上角书签即可收藏。')+act('all','去看图鉴','wide')
 if(p.type=='history'&&!mem.seen.length)return appHeader(n)+empty('还没有浏览记录','查过的物品会留在这里。')
 return appHeader(n)+headerSearch()+'<section id="results">'+results()+'</section>'
}
function regions(){
 const p=page,q=norm(p.q),zs=zones.filter(i=>(p.version=='dlc'?A[i].dlc:p.version=='base'?!A[i].dlc:true)&&(!q||norm([A[i].n,A[i].alt,...A[i].lamps].join(' ')).includes(q)||items.some(o=>score(o,q)<130&&o.rs.some(r=>hasArea(r,i)))))
 return appHeader('地区索引')+'<section class="tools">'+searchbar(true)+filterRow([['','全部'],['base','本体'],['dlc','老猎人']],'version',p.version||'','segments')+'</section><section id="regions">'+(zs.length?zs.map(i=>zoneTile(i)).join(''):empty('没有匹配地区'))+'</section>'
}
function area(){
 let i=page.z,a=A[i],lamps=a.lamps.map((n,k)=>[k+1,n]).filter(([j])=>items.some(o=>o.rs.some(r=>hasArea(r,i)&&r.p==j)))
 return appHeader(a.n)+`<section class="tools">
 ${act('picture:'+a.pics[(page.lamp||1)-1],pic(a.pics[(page.lamp||1)-1])+`<span>${icon('map-pin',15)} ${a.lamps[(page.lamp||1)-1]}</span>`+icon('zoom-in'),'location')}
 ${act('plan:'+i,icon('map',17)+'查看分区图 · '+a.maps.length+' 张'+icon('chevron-right',16),'planLink')}
 ${lamps.length>1?filterRow([['','全部灯点'],...lamps],'lamp',page.lamp||''):''}
 ${searchbar(true)}<div class="pair">${md('含途经地与解锁地点')}${pendingBtn()}</div></section><section id="results">${results()}</section>`
}
function stats(o){
 const m=o.panel;if(!m)return ''
 function col(s,labels,vals){return '<div><h3>'+s+'</h3>'+labels.split(' ').map((l,i)=>'<p><span>'+l+'</span><b>'+esc(vals[i]=='-'?'—':vals[i])+'</b></p>').join('')+'</div>'}
 let html=''
 if(m.depth)html='<div class="materials"><b>深度 '+m.depth+'　·　'+m.echo+' 回响</b><p>'+esc(m.need)+'</p></div>'
 if(m.def)html=col('伤害减免','物理 钝击 突刺 血质 秘法 火焰 闪电',m.def)+col('抵抗力','慢性毒 急性毒 狂乱 兽性',m.res)
 if(m.req){
  if(m.atk)html=col('攻击力','物理 血质 秘法 火焰 闪电',m.atk)+col('装备属性','耐久 水银子弹',[m.dur,m.cost])
  else html='<div class="materials">水银子弹消耗　'+m.cost+'</div>'
  html+=col('能力加成','力量 技巧 血质 秘法',m.scale)+col('必要能力值','力量 技巧 血质 秘法',m.req)
 }
 return '<div id="stats">'+title(m.depth?'仪式所需':m.atk?'初始面板 · +0':'装备面板')+'<div class="grid">'+html+'</div></div>'
}
function method(r,i){return r.label||(r.via?'徽章购买':r.end.includes('灵视')?'灵视商店':r.end.split(' · ')[0])}
function direction(o){
 let i=page.i,r=o.rs[i],a=A[r.a],lamp=a.lamps[r.p-1],id=o.id+'-'+i,photo=a.pics[r.p-1]
 return title('获取路线',o.rs.length>1?md('共 '+o.rs.length+' 种'):md(a.n))+
 (o.rs.length>1?filterRow(o.rs.map((s,j)=>[j,method(s,j)]),'choose',i,'options'):'')+
 `<article><div class="dest">${icon('map-pin',18)}<strong>${esc(r.end)}</strong></div>
 ${r.tip||o.tip?'<aside>'+icon('triangle-alert',15)+'<span>'+esc(r.tip||o.tip)+'</span></aside>':''}
 <div class="start">${act('picture:'+photo,pic(photo)+icon('zoom-in',15),'thumb','放大起点实景')}
 ${act('area:'+r.a,'<span><small>出发点 · '+a.n+'</small><b>'+lamp+'</b></span>'+icon('chevron-right',17),'light')}</div>
 ${r.a===21&&!r.pin?'':act('plan:'+(r.pin?.a??r.a),icon('map',18)+'<span>'+(r.pin?'查看定位 · '+pinText(r.pin):'查看出发地分区图')+'</span>'+icon('chevron-right',16),'planLink')}
 <div class="steps">${r.steps.map((s,j)=>act('step:'+j,'<b>'+(mem.steps[id+'-'+j]?icon('check',17):j+1)+'</b><span>'+esc(s)+'</span>','step '+(mem.steps[id+'-'+j]?'checked':''))).join('')}</div>
 ${r.via?act('item:'+r.via,img(by[r.via])+'<span>查看'+by[r.via].n+'</span>'+icon('chevron-right',17),'via'):''}
 </article>`
}
function detail(){
 const o=by[page.id],got=mem.done.includes(o.id)
 let refs=(n,arr)=>arr?.length?title(n)+list(arr.map(id=>by[id])):''
 return appHeader(o.cat,savedMark(o))+`<section class="detail"><div class="lead">
 <div>${md(o.dlc?'老猎人  /  DLC':'血源诅咒  /  本体')}<h1>${o.n}</h1><small>${esc(o.en)}</small></div>
 ${act('picture:'+o.ic,img(o),'focus','放大物品图')}</div>
 <p class="desc">${esc(o.desc)}</p><div class="actions">
 ${act('done',icon('circle-check',17)+(got?'已收集':'标记收集'),got?'active':'')}${o.panel?act('stats',icon('sliders-horizontal',16)+(o.panel.depth?'仪式材料':'查看面板')):''}</div>
 <div id="path">${direction(o)}</div>
 ${stats(o)}${refs('相关物品',o.rel)}${refs('解锁商品',o.unlock)}${refs('同系列装备',o.members)}
 <a class="source" href="https://www.bloodborne-wiki.com/${esc(o.ref)}">Bloodborne Wiki · 英文资料 ${icon('external-link',15)}</a>
 </section>`
}
function log(){
 return appHeader('狩猎手记',act('about',icon('info'),'square','关于'))+`<section><div class="total"><span>收集进度</span><b>${mem.done.length}<small> / ${items.length}</small></b><progress max="${items.length}" value="${mem.done.length}"></progress></div>
 <div class="actions">${act('complete','查看已收集')+act('history','浏览记录')}</div>${title('分类进度')}
 ${groups.map(([n,id],i)=>{let a=items.filter(o=>o.group==i);return act('group:'+i,img(by[id])+'<strong>'+n+'</strong>'+md(progress(a)+' / '+a.length)+icon('chevron-right',16),'row')}).join('')}
 <p class="foot">进度、收藏与步骤仅保存在这台设备。卸载或清除应用数据会删除这些记录。</p></section>`
}
function about(){
 return appHeader('关于手记')+`<section class="article"><h1>亚楠手记</h1> <small>1.0　·　非官方离线图鉴</small>
 <p>在图鉴中输入部分名称、拼音首字母、英文或地名。点开物品切换获取方式，点起点照片放大，点步骤记录进度。完成整条路线后，可单独标记物品已收集。</p>
 <h2>资料范围</h2><p>本体与老猎人共 ${items.length} 条。服装以部位计，符文与冷血按种类合并。收录常用获取点，不含全部重复拾取、异质及失落武器、所有血宝石和随机迷宫铭文。个别信使装饰需要特典。</p>
 <p>路线包含剧情剧透。照片用于核对出发点。分区图中的红圈标注图例编号、任务地标或徽章位置，点底部物品名称可以进入详情。部分地图只有原图参考，英文图例并非全部对应可点击词条。资料未经逐条实机复现，随机掉落、周目和人物存活状态会影响取得结果。</p>
 <h2>来源与授权</h2><p>装备数值、获取信息及图像参考 Bloodborne Wiki 社群。手记重新编排中文路线，图片转为 WebP。游戏名、画面与道具图像归各自权利人所有。未获官方授权或背书。</p>
 <a href="https://www.bloodborne-wiki.com/2017/03/treasures.html">Bloodborne Wiki · 地区拾取资料 ↗</a>
 <a href="https://creativecommons.org/licenses/by-sa/3.0/">社群资料与改编 · CC BY-SA 3.0 ↗</a>
 <p>标题使用 Noto Serif SC。界面图标使用 Lucide。许可文件保存在 assets/licenses。上述外部链接将在系统浏览器中打开。</p></section>`
}
const renders={home,catalog,regions,area,detail,saved:catalog,history:catalog,about,log}
function render(y=0){
 view.innerHTML=renders[page.type]()
 let section=page.tab||page.type
 $('#bar').innerHTML=nav.map(([t,k,n])=>act('tab:'+t,icon(k,t=='regions'?25:20)+'<span>'+n+'</span>',t==section?'now':'')).join('')
 for(let el of document.querySelectorAll('[data-scroll]')){
   let btn=el.querySelector('.active')
   if(btn)el.scrollLeft=Math.max(0,btn.offsetLeft-el.offsetLeft-el.clientWidth/2+btn.offsetWidth/2)
 }
 document.querySelectorAll('.rail').forEach(e=>e.scrollLeft=page.rail||0)
 window.scrollTo(0,y)
}
function go(type,params={},root=false){
 let tab=nav.find(([n])=>n===type)?type:page.tab||page.type
 if(root)stack=[]
 else {stack.push({...page,y:window.scrollY,rail:$('.rail')?.scrollLeft});if(stack.length>60)stack.shift()}
 page={type,tab,...params};render()
}
function openItem(id,i){
 let o=by[id];if(!o)return
 mem.seen=[id,...mem.seen.filter(k=>k!==id)].slice(0,80);save()
 go('detail',{id,i:i!==undefined?+i:mem.last[id]||0})
}
function closePic(){overlay.hidden=true;overlay.innerHTML='';document.body.classList.remove('fixed');plan=null}
window.hunterBack=()=>{
 if(!overlay.hidden){closePic();return true}
 if(stack.length){page=stack.pop();render(page.y);return true}
 if(page.type!='home'){go('home',{},true);return true}
 return false
}
function showPic(k){
 let a=k.match(/^a(\d+)_/),o=items.find(o=>o.ic==k),caption=o?o.n:'起点实景'
 for(let z of A){let i=z.pics.indexOf(k);if(i>=0){caption='起点实景 · '+z.lamps[i];break}}
 overlay.innerHTML=act('close',icon('x',24),'square','关闭')+'<figure>'+(o?img(o):pic(k))+'<figcaption>'+esc(caption)+'</figcaption></figure>'
 overlay.hidden=false;document.body.classList.add('fixed')
}
function pinText(t){return (t.via?'徽章 · ':'')+(/^\d+$/.test(t.label)?'图中 '+t.label+' 号':t.label)}
let plan=null
function planOpen(a,j){
 const o=by[page.id],pin=o?.rs[page.i].pin,zone=A[a]
 j=j??pin?.j??0
 const layer=zone.maps[j],target=pin?.j===j?pin:null
 plan={a,j,pin,z:1}
 overlay.hidden=false;document.body.classList.add('fixed')
 let spots=items.flatMap(v=>v.rs.map((r,i)=>({v,i,t:r.pin}))).filter(s=>s.t&&!s.t.via&&A[s.t.a].maps[s.t.j].key===layer.key)
 let focus=target?'<b>'+esc(o.n)+'</b>　'+pinText(target):pin?'当前分图没有选中点':'分区参考图 · 图例为英文'
 overlay.innerHTML='<div class="viewer"><div class="viewerTop"><h2>'+zone.n+'</h2>'+act('close',icon('x',24),'square','关闭')+'</div>'+
 filterRow(zone.maps.map((m,k)=>[k,m.title]),'sheet',j)+
 '<div class="canvas" id="canvas"><div class="plane"><img class="'+(mem.original?'':'dimmed')+'" draggable="false" alt="区域分层图" src="plans/'+layer.key+'.webp">'+
 (target?'<i class="ring" style="left:'+target.x+'%;top:'+target.y+'%"></i>':'')+
 '</div></div><div class="caption">'+focus+'</div><div class="commands">'+act('zoom:out',icon('minus'),'square','缩小')+act('fit','全图')+(pin?act('target',icon('crosshair',17)+'定位'):'')+act('theme',mem.original?'深色':'原色')+act('zoom:in',icon('plus'),'square','放大')+'</div>'+
 '<div class="places">'+(spots.length?spots.map(s=>act('jump:'+s.v.id+':'+s.i,pinText(s.t)+' · '+s.v.n,o===s.v?'active':'')).join(''):md('拖动或双指缩放查看路线'))+'</div></div>'
 const box=$('#canvas'),plane=$('.plane'),image=plane.querySelector('img'),sel=overlay.querySelector('.chips .active')
 if(sel)sel.parentElement.scrollLeft=sel.offsetLeft-sel.parentElement.offsetLeft-14
 let W,H,X,Y,z=1,base,touches=new Map(),moved=false
 function clamp(a,n){return n<=0?-n/2:Math.min(0,Math.max(-n,a))}
 function paint(){
   X=clamp(X,W*z-box.clientWidth);Y=clamp(Y,H*z-box.clientHeight)
   plane.style.transform='translate3d('+X+'px,'+Y+'px,0) scale('+z+')'
   const ring=plane.querySelector('.ring')
   if(ring)ring.style.transform='translate(-50%,-50%) scale('+(1/z)+')'
 }
 function focusAt(t){
   if(!W)return
   z=t?Math.max(1,Math.min(6,940/W)):1
   if(t){
    let ring=plane.querySelector('.ring')
    if(!ring){ring=document.createElement('i');ring.className='ring';plane.append(ring)}
    ring.style.left=t.x+'%';ring.style.top=t.y+'%'
   }
   X=box.clientWidth/2-W*z*(t?t.x:50)/100
   Y=box.clientHeight/2-H*z*(t?t.y:50)/100;paint()
 }
 function measure(){
   if(!image.naturalWidth||!box.clientWidth)return
   let scale=Math.min(box.clientWidth/image.naturalWidth,box.clientHeight/image.naturalHeight)
   W=image.naturalWidth*scale;H=image.naturalHeight*scale;plane.style.width=W+'px';plane.style.height=H+'px'
   focusAt(target)
 }
 image.onload=measure;if(image.complete)measure()
 plan.measure=measure
 function change(f,ax=box.clientWidth/2,ay=box.clientHeight/2){
   if(!W)return
   let v=Math.max(1,Math.min(10,z*f))
   X=ax-(ax-X)*v/z;Y=ay-(ay-Y)*v/z;z=v;paint()
 }
 plan.zoom=change;plan.fit=()=>focusAt(null)
 function metric(){
   const [a,b]=touches.values()
   return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(2,Math.hypot(a[0]-b[0],a[1]-b[1]))]:a?[...a,1]:null
 }
 function pos(e){let rc=box.getBoundingClientRect();return [e.clientX-rc.left,e.clientY-rc.top]}
 box.onpointerdown=e=>{
   if(!W)return
   box.setPointerCapture(e.pointerId);if(!touches.size)moved=false;else moved=true
   touches.set(e.pointerId,pos(e));base=metric()
 }
 box.onpointermove=e=>{
   if(!touches.has(e.pointerId))return
   touches.set(e.pointerId,pos(e));let m=metric()
   let dx=m[0]-base[0],dy=m[1]-base[1]
   if(Math.abs(dx)+Math.abs(dy)>2)moved=true
   X+=dx;Y+=dy;change(m[2]/base[2],m[0],m[1]);base=m
 }
 box.onpointerup=box.onpointercancel=e=>{
   if(!touches.has(e.pointerId))return
   touches.delete(e.pointerId);base=metric()
   if(!moved&&e.type=='pointerup'){
    let [px,py]=pos(e),d=s=>Math.hypot(X+W*z*s.t.x/100-px,Y+H*z*s.t.y/100-py)
    let closest=spots.filter(s=>d(s)<24).sort((a,b)=>d(a)-d(b))[0]
    if(closest){
      focusAt(closest.t)
      let el=overlay.querySelector('[data-do="jump:'+closest.v.id+':'+closest.i+'"]')
      $('.places').scrollLeft=el.offsetLeft-$('.places').offsetLeft
      $('.caption').innerHTML=act('jump:'+closest.v.id+':'+closest.i,pinText(closest.t)+' · '+closest.v.n+'　查看详情 '+icon('chevron-right',16))
    }else change(z<2?2.5:1.3,px,py)
   }
 }
 box.onwheel=e=>{e.preventDefault();change(e.deltaY>0?0.82:1.22,...pos(e))}
}
window.addEventListener('resize',()=>plan?.measure())
function toggle(arr,id){if(arr.includes(id)){arr.splice(arr.indexOf(id),1);return false}arr.unshift(id);return true}
view.addEventListener('input',e=>{
 if(e.target.id!='query')return
 page.q=e.target.value;page.limit=40
 if(page.type=='regions'){
  let box=document.createElement('div');box.innerHTML=regions();$('#regions').innerHTML=box.querySelector('#regions').innerHTML
 }else $('#results').innerHTML=results()
})
document.addEventListener('keydown',e=>{
 if(e.key=='Escape')window.hunterBack()
 if(e.key=='Enter'&&e.target.id=='query')e.target.blur()
})
document.addEventListener('click',e=>{
 if(e.target===overlay){closePic();return}
 let b=e.target.closest('button[data-do]');if(!b)return
 let [k,x,y]=b.dataset.do.split(':'),p=page,o=by[p.id]
 switch(k){
 case 'back':window.hunterBack();break
 case 'tab':go(x,{},true);break
 case 'area':go('area',{z:+x});break
 case 'all':go('catalog');break
 case 'find':go('catalog');$('#query').focus();break
 case 'clear':p.q='';render();$('#query').focus();break
 case 'regions':case 'about':case 'history':go(k);break
 case 'complete':go('catalog',{complete:true});break
 case 'dlc':go('catalog',{version:'dlc'});break
 case 'pending':p.pending=!p.pending;render();break
 case 'group':
  if(p.type=='home'||p.type=='log')go('catalog',{group:+x})
  else {p.group=+x;p.sub='';p.limit=40;render()}
  break
 case 'lamp':p.lamp=x?+x:undefined;p.limit=40;render();break
 case 'version':case 'sub':p[k]=x;p.limit=40;render();break
 case 'more':p.limit=(p.limit||40)+40;$('#results').innerHTML=results();break
 case 'item':openItem(x,y);break
 case 'picture':showPic(x);break
 case 'plan':planOpen(+x);break
 case 'zoom':plan.zoom(x==='in'?1.45:.69);break
 case 'sheet':planOpen(plan.a,+x);break
 case 'fit':plan.fit();break
 case 'theme':mem.original=!mem.original;save();b.textContent=mem.original?'深色':'原色';$('.plane img').classList.toggle('dimmed',!mem.original);break
 case 'target':planOpen(plan.a,plan.pin.j);break
 case 'jump':closePic();if(page.id!==x||page.i!==+y)openItem(x,y);break
 case 'close':closePic();break
 case 'done':case 'fav':{
  const enabled=toggle(mem[k],o.id)
  note(k=='done'?enabled?'已标记收集':'已移出收集记录':enabled?'已收藏':'已取消收藏')
  save();render(scrollY);break
 }
 case 'stats':$('#stats').scrollIntoView({behavior:'smooth',block:'start'});break
 case 'choose':{
  let before=$('#path').getBoundingClientRect().top;p.i=+x;mem.last[o.id]=+x;save()
  $('#path').innerHTML=direction(o)
  if(before<50)$('#path').scrollIntoView({block:'start'})
  break
 }
 case 'step':{
  let id=o.id+'-'+p.i+'-'+x
  if(mem.steps[id])delete mem.steps[id];else mem.steps[id]=1
  save();b.classList.toggle('checked',!!mem.steps[id]);b.querySelector('b').innerHTML=mem.steps[id]?icon('check',17):+x+1;break
 }
 }
})
render()
