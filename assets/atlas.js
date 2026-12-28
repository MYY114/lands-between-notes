'use strict'
const worlds={overworld:[101.8,188.8,20],dlc:[112,145,14],underground:[130,180,15],ashen:[115,106,27]}
const mapIcons={weapon:'sword',armor:'crown',shield:'shield',talisman:'star',ash:'swords',key:'gem',sorcery:'sparkles',incantation:'flame',tool:'boxes',ammo:'arrow-up',info:'scroll-text',craft:'feather',material:'gem',tear:'sparkles',spirit:'users-round',cookbook:'book-open',mine:'map-pin',...glyphs}
const families=[['地点','#987133','grace','dungeon','tower'],['贵重物品','#8d4f89','key','tear','cookbook','info'],['装备','#316653','weapon','shield','armor','talisman','ash'],['法术与骨灰','#476b9a','sorcery','incantation','spirit'],['道具','#316986','tool','ammo'],['人物','#956345','quest'],['敌人','#993f35','boss'],['材料','#85633c','material','craft'],['个人标记','#266969','mine']]
const cf=k=>families.find(a=>a.includes(k))||families[0],kName=k=>k=='mine'?'我的标记':labels[k]
const typeChip=(k,s=16)=>'<i class="mapglyph" style="background:'+cf(k)[1]+'">'+icon(mapIcons[k],s)+'</i>'
const titleLayer=k=>({overworld:'交界地 · 本体',dlc:'黄金树幽影',underground:'地下世界',ashen:'灰城罗德尔'})[k]
const categories=families.flatMap(f=>f.slice(2))
const mSub=x=>x.k=='tower'?'魔法师塔':x.k=='material'?x.n.replace(/ \[\d+\]$/,''):x.sub
const mkey=x=>x.k+'|'+mSub(x)
const catkeys=Object.fromEntries(categories.map(k=>[k,k=='mine'?['mine|我的标记']:[...new Set(all.filter(x=>x.k==k).map(mkey))]]))
const everyKey=Object.values(catkeys).flat()
const mapEntries=[],byRecord={}
const pinHash=p=>p[0]+':'+p[1].toFixed(3)+':'+p[2].toFixed(3)
function addEntry(x,p,ri,ai){
 if(!p)return
 let data=byRecord[x.id]??=[],key=pinHash(p)
 if(data.some(d=>d.key==key&&(!(ri>=0)||d.ri==ri)))return
 const e={x,p,ri,ai,key};mapEntries.push(e);data.push(e)
}
for(let x of all){
 if(x.k==='ach')continue
 if(x.multi)x.routes.forEach((r,i)=>[r[2],...r[5]].forEach(p=>addEntry(x,p,i)))
 x.at.forEach((p,i)=>{if(x.k!='tower'||!i||x.puzzlePoints?.includes(i))addEntry(x,p,undefined,i)})
 if(!x.multi)x.routes.forEach((r,i)=>addEntry(x,r[2],undefined,r[2]?x.at.findIndex(q=>pinHash(r[2])==pinHash(q)):0))
}
const custom=get('marks')
const personal=()=>custom.map((m,i)=>({x:{k:'mine',sub:'我的标记',id:'m-'+i,n:m[0]},p:m[1],mi:i}))
const listPins=()=>mapEntries.concat(personal())
let filters={selected:everyKey.slice(),todo:false,saved:false,exact:false,names:true},editing,filterKind=0
let layer='overworld',camera=worlds[layer].slice(),camPos={},paintMap=()=>{},highlight='',selectGroup=[],mapq='',markedIndex=0
function onMap(e){
 let x=e.x
 return (!highlight||highlight==x.id)&&filters.selected.includes(mkey(x))&&(!filters.todo||!done.includes(x.id))&&(!filters.saved||fav.includes(x.id))&&(!filters.exact||e.p[3])
}
function setLayer(k){camPos[layer]=camera;layer=k;camera=(camPos[k]||worlds[k]).slice()}
function focusMap(p,id){
 if(p[0]!=layer)setLayer(p[0])
 camera=[p[1],p[2],Math.max(24,camera[2])]
 highlight=id;page.focusPoint=p
}
function atlas(){
 return '<div class="atlas"><div id="world" role="region" aria-label="可拖动缩放的交界地地图"><div id="land"></div><div id="pins"></div></div><div class="atlasTop">'+
 btn('m-search',icon('search',18)+'<span>搜索物品或地点</span>','findMap')+btn('m-layers',titleLayer(layer)+icon('chevron-right',15),'layers')+'</div>'+
 '<div class="zoomGroup">'+btn('m-plus',icon('plus'),'','放大')+btn('m-minus',icon('minus'),'','缩小')+btn('m-center',icon('locate-fixed',19),'','回到初始区域')+btn('m-list',icon('list',20),'','点位列表')+'</div>'+
 '<div class="atlasState" id="mapState"></div><div class="mapActions">'+btn('m-filter',icon('list-filter',18)+'筛选点位','parch')+btn('m-add',icon('plus',19)+'添加点位','parch')+'</div></div>'
}
function scaleMap(r,x,y){
 let el=$('world');if(!el)return
 let old=camera[2],s=Math.max(Math.min(el.clientWidth,el.clientHeight)/256,Math.min(80,r*old))
 camera[0]+=(x||0)*(1/old-1/s);camera[1]+=(y||0)*(1/old-1/s);camera[2]=s
}
function attachMap(){
 let el=$('world'),tileEl=$('land'),pinEl=$('pins'),down={},moved=false,lastTap=0,raf,local=[]
 function resize(){el.parentElement.style.height=(window.innerHeight-tabs.offsetHeight)+'px'}
 resize()
 function refresh(){
 if(!$('world'))return
 resize()
 let area=listPins().filter(e=>e.p[0]==layer)
 local=area.filter(e=>highlight?e.x.id===highlight:onMap(e))
 let filtered=highlight||filters.selected.length!=everyKey.length||filters.saved||filters.exact||filters.todo
 $('mapState').innerHTML=page.adding?'<div class="addHint">拖动地图，将十字对准要标记的位置</div>':filtered?btn('m-reset',(highlight?txt(ix[highlight]?.n||'我的标记'):'已筛选')+' · '+local.length+' 处 '+icon('x',16),'resetMap'):'' 
 el.classList.toggle('adding',!!page.adding)
 el.parentElement.querySelector('.mapActions').innerHTML=page.adding?btn('m-cancel','取消','parch')+btn('m-confirm',icon('map-pin',18)+'确认位置','parch'):btn('m-filter',icon('list-filter',18)+'筛选点位','parch')+btn('m-add',icon('plus',19)+'添加点位','parch')
 const priority=a=>a.mi!=null?-10:a.x.k=='grace'?-9:a.x.k=='boss'?-8:a.x.k=='dungeon'?-7:0
 local.sort((a,b)=>priority(a)-priority(b))
 paint()
 }
 function paint(){
 if(!el.isConnected)return
 const w=el.clientWidth,h=el.clientHeight
 camera[0]=Math.max(0,Math.min(256,camera[0]));camera[1]=Math.max(0,Math.min(256,camera[1]))
 let [cx,cy,s]=camera,tx=w/2-cx*s,ty=h/2-cy*s,bw=s*32
 let vis=new Set()
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
 let x=tx+i*bw,y=ty+j*bw
 if(x>w||y>h||x+bw<0||y+bw<0)continue
 let id='z'+layer[0]+i+j
 vis.add(id)
 let a=$(id)
 if(!a){a=document.createElement('img');a.draggable=false;a.alt='';a.src='maps/'+id.slice(1)+'.webp';a.id=id;tileEl.appendChild(a)}
 a.style.cssText='transform:translate('+x+'px,'+y+'px);width:'+(bw+.7)+'px;height:'+(bw+.7)+'px'
 }
 for(let n of [...tileEl.children])if(!vis.has(n.id))n.remove()
 let groups=[],grid={},r=s<7?54:s<15?45:s<30?38:34
 const rank=e=>e.mi!=null?100:e.x.k=='grace'?95:e.x.k=='boss'?90:e.x.k=='dungeon'?82:e.x.k=='material'?62:e.p[3]?55:20
 for(let e of local){
 let x=tx+e.p[1]*s,y=ty+e.p[2]*s
 if(x< -18||x>w+18||y< -40||y>h+18)continue
 let a=Math.floor(x/r),b=Math.floor(y/r),cell
 for(let i=a-1;i<=a+1&&!cell;i++)for(let j=b-1;j<=b+1&&!cell;j++)cell=grid[i+','+j]?.find(c=>(x-c.x)**2+(y-c.y)**2<r*r)
 if(cell){cell.g.push(e);}
 else{cell={x,y,g:[e],top:e};(grid[a+','+b]??=[]).push(cell);groups.push(cell)}
 }
 groups.sort((a,b)=>rank(b.top)-rank(a.top))
 let taken=[],html=''
 groups.forEach((c,i)=>{
 let e=c.top,n=e.x.n,g=c.g.length,x=Math.round(tx+e.p[1]*s),y=Math.round(ty+e.p[2]*s)
 let label=(n.length>11?n.slice(0,10)+'…':n),half=label.length*5.5+6
 let show=filters.names&&(s>=12||g==1||highlight)&&!taken.some(t=>Math.abs(t[0]-x)<t[2]+half&&Math.abs(t[1]-y)<43)&&x>half-8&&x<w-half+8
 if(show)taken.push([x,y,half])
 html+='<button class="spot '+(e.p[3]?'':'refPin')+(done.includes(e.x.id)?' visited':'')+'" style="left:'+x+'px;top:'+y+'px;z-index:'+(show?2:1)+'" data-pin="'+i+'" aria-label="'+escapeHTML(n)+'">'+typeChip(e.x.k,15)+(g>1?'<b>'+g+'</b>':'')+(show?'<span>'+txt(label)+'</span>':'')+'</button>'
 })
 selectGroup=groups;pinEl.innerHTML=html
 }
 function update(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})}
 function distance(){let [a,b]=Object.values(down);return b?Math.hypot(a.x-b.x,a.y-b.y):0}
 let origin,seed
 el.onpointerdown=e=>{
 if(!Object.keys(down).length){moved=false;origin=[e.clientX,e.clientY];seed=e.target.closest('[data-pin]')?.dataset.pin}else moved=true
 down[e.pointerId]={x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=e=>{
 let a=down[e.pointerId];if(!a)return
 let n=Object.keys(down).length,dist=distance(),dx=e.clientX-a.x,dy=e.clientY-a.y
 if(!moved&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])<5)return
 moved=true;a.x=e.clientX;a.y=e.clientY
 camera[0]-=dx/camera[2]/n;camera[1]-=dy/camera[2]/n
 if(n==2&&dist>2){let [u,v]=Object.values(down);scaleMap(distance()/dist,(u.x+v.x-el.clientWidth)/2-el.getBoundingClientRect().left,(u.y+v.y-el.clientHeight)/2)}
 update()
 }
 el.onpointerup=e=>{
 delete down[e.pointerId]
 if(moved)return
 if(seed!=null&&!page.adding){
 let c=selectGroup[seed];if(!c)return
 if(c.g.length>1&&camera[2]<45&&c.g.some(a=>Math.hypot(a.p[1]-c.top.p[1],a.p[2]-c.top.p[2])*camera[2]>10)){
 camera=[c.top.p[1],c.top.p[2],camera[2]*1.75];update();return
 }
 showPins(c.g,'当前位置');return
 }
 if(Date.now()-lastTap<325){scaleMap(1.65,e.clientX-el.getBoundingClientRect().left-el.clientWidth/2,e.clientY-el.clientHeight/2);update()}lastTap=Date.now()
 }
 el.onpointercancel=e=>{delete down[e.pointerId];moved=true}
 el.onwheel=e=>{e.preventDefault();scaleMap(e.deltaY>0?.8:1.25,e.clientX-el.getBoundingClientRect().left-el.clientWidth/2,e.clientY-el.clientHeight/2);update()}
 paintMap=refresh;refresh()
}
const sheetHeader=s=>'<div class="sheethead"><h2>'+txt(s)+'</h2>'+btn('close',icon('x'),'iconbtn','关闭')+'</div>'
const mapRow=(x,desc,act,tail='')=>'<div class="maprow">'+btn(act,item(x)?img(x):typeChip(x.k,18),'mArt')+btn(act,'<span><b>'+txt(x.n)+'</b><small>'+txt(desc)+'</small></span>','mDesc')+tail+'</div>'
let choices=[],hits=[]
function mapChoice(list){
 return list.map((e,i)=>mapRow(e.x,(e.p[3]?'':'参考 · ')+(e.p[4]||labels[e.x.k]||'我的标记')+(e.ri!=null?' · 路线 '+(e.ri+1):''),e.mi==null?'m-open:'+i:'m-jump:'+i,btn('m-jump:'+i,icon('locate-fixed',17),'mapSide','地图定位')+(e.mi==null?btn('m-open:'+i,'详情','mapSide'):btn('m-remove:'+e.mi,'删除','mapSide')))).join('')
}
function showPins(list,n){
 choices=list
 modal(sheetHeader(n+' · '+list.length)+'<div class="mscroll" id="choice">'+mapChoice(list.slice(0,55))+(list.length>55?btn('m-more','显示更多','outline nextMap'):'')+'</div>','pinSheet')
}
function mapSearch(){
 modal(sheetHeader('地图搜索')+'<div class="mInput">'+icon('search',18)+'<input id="mq" maxlength="70" placeholder="输入名称、拼音、地点或别称" value="'+escapeHTML(mapq)+'">'+btn('m-erase',icon('x',17),'iconbtn','清空')+'</div><div class="mscroll" id="found"></div>','mapSearch')
 let input=$('mq')
 input.oninput=()=>{
 mapq=input.value;let q=clean(mapq)
 let candidates=all.filter(x=>x.k!='ach')
 if(!q)hits=personal().map(e=>e.x).concat(featured[+(layer=='dlc')])
 else hits=personal().filter(e=>clean(e.x.n).includes(q)).map(e=>e.x).concat(candidates.map(x=>[match(x,q),x]).filter(p=>p[0]>0).sort((a,b)=>b[0]-a[0]).map(p=>p[1]))
 $('found').innerHTML='<p class="hint">'+(q?'全地图 · '+hits.length+' 条':'我的标记与热门物品')+'</p><div id="mhits"></div>';loadHits(0)
 }
 input.oninput();input.focus()
}
function loadHits(start){
 const end=start+40
 $('mhits').insertAdjacentHTML('beforeend',hits.slice(start,end).map((x,i)=>{
 let a=x.k=='mine'?personal().filter(e=>e.x.id===x.id):byRecord[x.id]||[]
 return mapRow(x,a.length?[...new Set(a.map(e=>layerNames[e.p[0]]))].join(' / ')+' · '+a.length+' 个点位':(x.place||'暂无固定点位'),a.length?'m-hit:'+(start+i):'m-detail:'+x.id,a.length?btn('m-hit:'+(start+i),icon('map-pin',17),'mapSide','定位')+(x.k=='mine'?'':btn('m-detail:'+x.id,'详情','mapSide')):btn('m-detail:'+x.id,'查攻略','mapSide'))
 }).join('')+(hits.length>end?btn('m-hits:'+end,'显示更多','outline nextMap'):''))
}
function filterMenu(){
 editing=JSON.parse(JSON.stringify(filters))
 modal('<div class="mInput">'+icon('search',17)+'<input id="filterq" placeholder="搜索分类，如刀、铃兰、魔法" maxlength="40">'+btn('close',icon('x',17),'iconbtn','关闭')+'</div><div class="quickFilter">'+[['todo','未收集'],['saved','已收藏'],['exact','隐藏参考'],['names','显示名称']].map(([k,n])=>btn('m-flag:'+k,n,editing[k]?'on':'')).join('')+'</div><div class="fbody"><div id="fleft"></div><div id="fright"></div></div><div class="fapply">'+btn('m-none','清空')+btn('m-all','全选')+btn('m-apply','确定','parch')+'</div>','atlasFilter')
 $('filterq').oninput=filterRender;filterRender()
}
function filterRender(){
 const left=$('fleft'),right=$('fright'),query=clean($('filterq').value)
 let keysFor=f=>f.slice(2).flatMap(k=>catkeys[k])
 left.innerHTML=families.map((f,i)=>btn('m-fam:'+i,f[0]+'<small>'+keysFor(f).filter(s=>editing.selected.includes(s)).length+'</small>',!query&&i==filterKind?'fon':'')).join('')
 let keys=query?everyKey.filter(s=>clean(kName(s.split('|')[0])+s.split('|')[1]).includes(query)):keysFor(families[filterKind])
 let kset=[...new Set(keys.map(s=>s.split('|')[0]))]
 right.innerHTML=kset.map(k=>{
 let parts=keys.filter(s=>s.startsWith(k+'|'))
 return '<div class="fkey">'+btn('m-group:'+k,kName(k)+icon('check',14),catkeys[k].every(v=>editing.selected.includes(v))?'marked':'')+'</div><div class="fgrid">'+parts.map(key=>btn('m-key:'+everyKey.indexOf(key),typeChip(k,13)+txt(key.split('|')[1]),editing.selected.includes(key)?'marked':'')).join('')+'</div>'
 }).join('')||'<div class="hint">没有匹配分类</div>'
 overlay.querySelector('[data-a="m-apply"]').textContent='确定 · '+editing.selected.length+' 类'
}
function goDetail(id,e){
 closeOverlay();seen=[id,...seen.filter(k=>k!=id)].slice(0,120);save('seen',seen)
 push({t:'detail',id,ri:e?.ri,pin:Math.max(0,e?.ai||0),fromPin:e?.p})
}
function mapAction(a,v,b){
 if(a=='plus'||a=='minus'){scaleMap(a=='plus'?1.5:2/3);return paintMap()}
 if(a=='center'){camera=worlds[layer].slice();highlight='';return paintMap()}
 if(a=='layers')return modal(sheetHeader('切换地图')+'<div class="worldGrid">'+Object.keys(worlds).map(k=>btn('m-layer:'+k,'<img alt="" src="maps/'+k[0]+(k=='overworld'?'35':k=='dlc'?'34':k=='ashen'?'33':'45')+'.webp"><span>'+titleLayer(k)+'</span>'+(k===layer?icon('circle-check',18):''),k==layer?'chosen':'')).join('')+'</div><div class="offmap">'+btn('m-hub:hold',icon('castle',16)+'圆桌厅堂')+btn('m-hub:other',icon('book-open',16)+'无固定点位')+'</div>','worlds')
 if(a=='hub'){
 let matchHold=x=>x.reg=='圆桌厅堂'||/大赐福|圆桌厅堂|孪生老妪|祷告老师柯林/.test(x.place)
 let inside=v=='hold',items=all.filter(x=>item(x)&&(inside?matchHold(x):!byRecord[x.id]&&!matchHold(x)))
 modal(sheetHeader((inside?'圆桌厅堂':'无固定点位')+' · '+items.length)+'<div class="mscroll">'+(inside?'<p class="hint">圆桌是独立区域，打开游戏地图选择左下角的圆桌厅堂。点开下列物品查看交易、支线或兑换条件。</p>':'<p class="hint">开局物品、游戏说明、多人联机奖励和位置待确认的条目可在这里查阅。</p>')+items.map(x=>mapRow(x,labels[x.k]+' · '+(x.place||x.reg),'m-detail:'+x.id,icon('chevron-right',15))).join('')+'</div>','pinSheet');return
 }

 if(a=='layer'){closeOverlay();setLayer(v);page.adding=false;highlight='';return render()}
 if(a=='filter')return filterMenu()
 if(a=='flag'){editing[v]=!editing[v];b.classList.toggle('on',editing[v]);return}
 if(a=='fam'){filterKind=+v;$('filterq').value='';$('fright').scrollTop=0;return filterRender()}
 if(a=='all'||a=='none'||a=='key'||a=='group'){
 if(a=='all'||a=='none'){editing.selected=a=='all'?everyKey.slice():[];editing.todo=editing.saved=editing.exact=false;overlay.querySelectorAll('.quickFilter button:not(:last-child)').forEach(n=>n.classList.remove('on'))}
 else{let keys=a=='key'?[everyKey[v]]:catkeys[v];editing.selected=keys.every(k=>editing.selected.includes(k))?editing.selected.filter(k=>!keys.includes(k)):[...new Set(editing.selected.concat(keys))]}
 return filterRender()
 }
 if(a=='apply'){filters=editing;highlight='';closeOverlay();paintMap();if(!listPins().some(e=>e.p[0]==layer&&onMap(e)))toast('本地图无匹配点位，可调整筛选');return}
 if(a=='reset'){if(!highlight)filters={selected:everyKey.slice(),names:true};highlight='';paintMap();return}
 if(a=='list'){
 let a=listPins().filter(e=>e.p[0]==layer&&(highlight?e.x.id==highlight:onMap(e)))
 let d=e=>Math.hypot(e.p[1]-camera[0],e.p[2]-camera[1])
 return showPins(a.sort((a,b)=>d(a)-d(b)),'距中心由近到远')
 }
 if(a=='more'){let n=$('choice').querySelectorAll('.maprow').length+55;$('choice').innerHTML=mapChoice(choices.slice(0,n))+(n<choices.length?btn('m-more','显示更多','outline nextMap'):'');return}
 if(a=='search')return mapSearch()
 if(a=='erase'){$('mq').value='';$('mq').oninput();$('mq').focus();return}
 if(a=='hits'){b.remove();return loadHits(+v)}
 if(a=='detail')return goDetail(v)
 if(a=='open'){let e=choices[v];return goDetail(e.x.id,e)}
 if(a=='jump'||a=='hit'){
 let e=a=='jump'?choices[v]:[...(byRecord[hits[v].id]||personal().filter(e=>e.x.id==hits[v].id))].sort((u,z)=>(z.p[0]==layer)-(u.p[0]==layer)||z.p[3]-u.p[3])[0]
 closeOverlay();focusMap(e.p,e.x.id);page.adding=false;render()
 if(a=='hit'&&e.mi==null)toast('已定位，点标记看详情，列表可切换地点')
 return
 }
 if(a=='add'||a=='cancel'){page.adding=a=='add';return paintMap()}
 if(a=='confirm'){
 modal(sheetHeader('添加个人标记')+'<div class="mInput">'+icon('map-pin',18)+'<input id="newMark" placeholder="给这个位置取个名字" maxlength="36"></div><p class="hint">'+titleLayer(layer)+' · 仅保存在本机</p>'+btn('m-save','保存标记','parch'),'markSheet')
 $('newMark').focus();return
 }
 if(a=='save'){
 let name=$('newMark').value.trim()||'标记 '+(custom.length+1)
 custom.push([name,[layer,...camera.slice(0,2),1,'个人标记']]);save('marks',custom)
 closeOverlay();highlight='m-'+(custom.length-1);page.adding=false;paintMap();toast('已保存到我的标记');return
 }
 if(a=='remove'){return modal(sheetHeader('删除个人标记？')+'<p class="hint">'+txt(custom[v][0])+'</p>'+btn('m-delete:'+v,'确认删除','parch'))}
 if(a=='delete'){custom.splice(+v,1);save('marks',custom);highlight='';closeOverlay();paintMap();return}
}
window.addEventListener('resize',()=>{if($('world'))paintMap()})

render()

