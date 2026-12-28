'use strict'
const mType={gather:'采集',pickup:'拾取',shop:'商人购买',farm:'重复刷取',drop:'击败掉落',quest:'任务奖励',bell:'铃珠购买'}
const byGrace=all.filter(v=>v.k=='grace').map(v=>[clean(v.n),v]).sort((a,b)=>b[0].length-a[0].length)
const onlySet=a=>[...new Set(a)]
const routesSaved=Object.fromEntries(get('routes'))
function routeIndex(x){
 if(!x.multi)return null
 let n=page.ri??routesSaved[x.id]??0;return n==-1&&x.bell?-1:x.routes[n]?+n:0
}
function selectedPin(x){
 if(x.multi){let i=routeIndex(x);return i==-1?ix[x.bell].at[0]:page.fromPin||x.routes[i][2]}
 return page.fromPin||x.at[page.pin||0]
}
function stepKey(x,i){return x.id+'/'+(x.multi?'route'+routeIndex(x)+'/':'')+i}
function pathFor(x){
 if(!x.multi)return x.steps
 let ri=routeIndex(x)
 if(ri==-1){
 let y=ix[x.bell]
 return ['先取得「'+y.n+'」。点击上方铃珠卡片查看前往'+y.place+'的完整路线。','打开世界地图传送到圆桌厅堂。走过中央圆桌，穿过通往孪生老妪的小门。','向孪生老妪选择「献上铃珠」，交出「'+y.n+'」。已经交付过可以跳过这一步。','重新打开购买菜单，找到「'+x.n+'」，选择需要的数量，用卢恩购买。']
 }
 let [area,d,p,how,qty,others]=x.routes[ri],place=area.split(' · '),out=[]
 let named=d.match(/「(.{2,30}?)」赐福/)?.[1]||place[1]
 let g=byGrace.find(([n,g])=>n===clean(named)&&g.at[0]?.[0]===p[0])
 if(g)out.push('前往'+place[0]+'，以「'+g[1].n+'」赐福为起点。')
 else out.push('前往'+area+'。'+(p[3]?'打开地图对照目标标记，确认所在区域。':'地图标的是附近地标，进入区域后按下方说明寻找。'))
 let parts=d.match(/[^。！？]+[。！？]?/g)||[d]
 if(parts.length===1&&d.length>16){
 let m=d.match(/^(.{7,})，((?:击败|调查|打开|沿着|拾取|搜查|检查|在.{2,10}上拾取|采集|采花|找到).{2,})$/)
 if(m)parts=[m[1]+'。',m[2]]
 }
 out.push(...parts)
 if(how==='farm')out.push('这是随机掉落。未取得时可回到赐福休息，再沿路线击败目标。'+(others.length?'附近还有 '+others.length+' 个出没点，可在下方地图切换。':''))
 if(how=='gather'&&/铃兰/.test(x.n))out.push('靠近发光的花朵采集，核对名称和等级。已采过的铃兰不会随赐福休息重新出现。')
 if(how=='gather'&&/锻造石/.test(x.n))out.push('靠近岩壁的结晶进行采集，确认提示为「'+x.n+'」。这类矿点在本周目采完后不会刷新。')
 return out
}
function progress(x){let s=pathFor(x);return s.filter((t,i)=>steps.includes(stepKey(x,i))).length+' / '+s.length}
function linkedIds(x){return [x.bell,x.unlock,x.panel?.ash,...(x.towers||[]),...(x.rewards||[]),x.book,x.container,...(x.mats||[]).map(u=>u[0]),...(x.sells||[]),...(x.products||[]),...(x.uses||[])]}
const guideLink=(y,label)=>btn('open:'+y.id,img(y)+'<span><small>'+label+'</small><b>'+pretty(y)+'</b></span>'+icon('chevron-right',18),'guideLink')
function recipeMat(x){
 return '<div class="ingredients">'+(x.container?btn('open:'+x.container,img(ix[x.container])+'空'+pretty(ix[x.container])+' × 1 <small>可复用</small>','jar'):'')+x.mats.map(([id,n])=>btn('open:'+id,img(ix[id])+pretty(ix[id])+' <strong>× '+n+'</strong>')).join('')+'</div>'
}
function unlocks(x){
 let html=''
 if(x.towers?.length)html+=head('相关魔法师塔')+'<div class="riseLinks">'+x.towers.map(id=>guideLink(ix[id],'解谜路线 · '+txt(ix[id].reg))).join('')+'</div>'
 if(x.unlock)html+=head('解锁购买')+guideLink(ix[x.unlock],'查看铃珠位置与获取步骤')
 if(x.products)html+=head('可制作道具','<span class="cnt">'+x.products.length+' 种</span>')+x.products.map(id=>{
 let y=ix[id]
 return '<div class="recipe">'+btn('open:'+id,img(y)+'<span><b>'+pretty(y)+'</b><small>'+txt(y.desc)+'</small></span>'+icon('chevron-right',17),'made')+recipeMat(y)+'</div>'
 }).join('')+'<p class="hint">用量按单次制作计算。点材料可查获取地点，点成品可查制作步骤。</p>'
 if(x.mats)html+=head('制作配方')+(x.book?guideLink(ix[x.book],'配方来源 · 查看笔记位置'):'<div class="where">购买工具皮袋后即可制作</div>')+recipeMat(x)
 if(x.sells)html+=head('交付后可购买','<span class="cnt">孪生老妪</span>')+'<section class="rows">'+x.sells.map(id=>row(ix[id],true)).join('')+'</section>'
 return html
}
function multiMenu(x){
 let n=routeIndex(x),methods=onlySet(x.routes.map(r=>r[3])),r=x.routes[n],method=r?.[3]||'bell'
 if(x.bell)methods.unshift('bell')
 return '<div id="ways"><div class="wayChips">'+methods.map(k=>btn('g-method:'+k,mType[k]+(k!='bell'?' <small>'+x.routes.filter(t=>t[3]==k).length+'</small>':''),k==method?'wayOn':'')).join('')+'</div>'+
 (x.bell?guideLink(ix[x.bell],'解锁无限购买 · 查看铃珠路线'):x.limited?'<div class="limited">本周目数量有限，无法用铃珠解锁无限购买。</div>':'')+
 (r?btn('g-places',icon('map-pin',18)+'<span><small>'+mType[method]+' · 路线 '+(n+1)+' / '+x.routes.length+(r[4]?'　× '+r[4]:'')+'</small><b>'+txt(r[0])+'</b></span><em>切换</em>'+icon('chevron-right',15),'pickRoute'):'')+'</div>'
}
function chooseRoute(x){
 let i=routeIndex(x),cat=x.routes[i]?.[3]||'',sel=cat
 modal(sheetHeader('切换获取地点')+'<div class="mInput">'+icon('search',17)+'<input id="rq" placeholder="搜索地区、赐福或敌人" maxlength="50"></div><div class="wayChips" id="rcat"></div><div class="mscroll" id="rlist"></div>','routeSheet')
 let view=()=>{
 let q=clean($('rq').value)
 $('rcat').innerHTML=['',...onlySet(x.routes.map(r=>r[3]))].map(k=>'<button class="'+(sel==k?'wayOn':'')+'" data-r="'+k+'">'+(mType[k]||'全部')+'</button>').join('')
 $('rlist').innerHTML=x.routes.map(([n,d,p,how,num],j)=>(!sel||how==sel)&&(!q||clean(n+d).includes(q))?btn('g-pick:'+j,'<i>'+String(j+1).padStart(2,'0')+'</i><span><b>'+txt(n)+'</b><small>'+mType[how]+' · '+txt(d)+'</small></span>'+icon(i==j?'circle-check':'chevron-right',17),j==i?'currentR':''):'').join('')||'<p class="hint">没有匹配地点，试试切换到全部。</p>'
 }
 $('rq').oninput=()=>{if($('rq').value)sel='';view()}
 $('rcat').onclick=e=>{let el=e.target.closest('[data-r]');if(!el)return;sel=el.dataset.r;view();$('rlist').scrollTop=0}
 view()
}
function matchGrace(s,x,p){
 let key=clean(s.replaceAll('圆桌厅堂','大赐福')),best,top=0
 for(let [n,g]of byGrace){
 if(n.length<3||!key.includes(n))continue
 if(/^[“]/.test(g.n)&&!g.n.includes('永恒之城')&&n!='塔之镇贝瑞特'&&x.k!='grace'&&!key.includes(n+'赐福'))continue
 if(['亚坛高原','墓地平原','青蓝海岸','深根底层','化圣雪原','谷底森林','火山官邸','卡罗隐藏墓地'].includes(g.n)&&!s.includes('「'+g.n+'」')&&!s.includes(g.n+'赐福')&&x.id!=g.id)continue
 const geo=p&&g.at.length&&g.at[0][0]==p[0]?1/(1+Math.hypot(p[1]-g.at[0][1],p[2]-g.at[0][2])):0
 let score=(key.includes(n+'赐福')?22:0)+n.length+(g.reg==x.reg?.5:0)+geo*3
 if(score>top){top=score;best=g}
 }
 return best
}
const photoURL=g=>'https://eldenring.wiki.gg/wiki/File:'+encodeURIComponent(g.photo)
let guidePins=[],graceShots=[]
function sceneCard(g){
 if(!g?.photo)return ''
 if(!g.offline)return '<a class="geoLink" href="'+photoURL(g)+'">'+icon('external-link',13)+txt(g.n)+' · 在线实景</a>'
 return btn('g-scene:'+g.id,'<img src="scene/'+g.id+'.webp" alt="'+escapeHTML(g.n)+'"><span>'+icon('maximize-2',14)+txt(g.n)+' · 赐福实景</span>','landmark')
}
function stepView(x,p){
 let path=pathFor(x),seen=new Set(),last=path.length-1
 guidePins=[]
 if(x.sells&&/孪生老妪|交给|交付|圆桌厅堂/.test(path[last]))last--
 if(x.mats||routeIndex(x)===-1)last=x.book?1:0
 if(x.farm)last=1
 let html=path.map((s,i)=>{
 let active=steps.includes(stepKey(x,i))
 let g=x.k=='grace'&&i==0?x:matchGrace(s,x,p)
 let photo=g&&!seen.has(g.id)&&g.photo
 if(g)seen.add(g.id)
 let q=g?.at[0],links=''
 const ev=x.events?.[i],pos=ev&&(typeof ev[0]=='number'?x.at[ev[0]]:ev[0])
 if(pos){
   guidePins.push(pos)
   links=btn('g-pin:'+(guidePins.length-1),icon('map-pin',13)+txt(pos[4]||ev[2])+(pos[3]?'':' · 参考'),'geoLink')
   if(q&&pinHash(q)==pinHash(pos))q=null
 }
 if(ev?.[1])photo=false
 let target=i==last&&p&&!pos&&!x.indoor
 if(q&&(!target||pinHash(q)!=pinHash(p))){
 guidePins.push(q);links+=btn('g-pin:'+(guidePins.length-1),icon('map-pin',13)+txt(g.n),'geoLink')
 }
 if(target){guidePins.push(p);links+=btn('g-pin:'+(guidePins.length-1),icon('map',14)+(x.mats?'配方位置':routeIndex(x)==-1?'铃珠位置':p[3]?'目标位置':'参考位置'),'geoLink')}
 return '<div class="oneStep">'+btn('step:'+i,'<i>'+(active?icon('check',15):i+1)+'</i><span>'+txt(s)+'</span>',active?'checked':'')+(links||photo||ev?.[1]?'<div class="milestone">'+links+(ev?.[1]?btn('g-event:'+i,'<img src="'+ev[1]+'" alt="'+txt(ev[2])+'"><span>'+icon('maximize-2',14)+txt(ev[2])+'</span>','landmark eventShot'):photo?sceneCard(g):'')+'</div>':'')+'</div>'
 }).join('')
 return '<div class="steps">'+html+'</div>'
}
function guideView(x,p,section){
 let i=routeIndex(x),r=x.routes[i],pins=x.multi?(r?[r[2],...r[5]]:[]):x.at
 let mapHead=i===-1?'铃珠位置':x.mats&&p?.[4].includes('配方')?'配方来源地图':'位置地图'
 let html='<div id="guideStart"></div>'+unlocks(x)+(x.multi?head('获取方式','<span class="cnt">'+x.routes.length+' 条地点路线</span>')+multiMenu(x):'')
 html+=head(x.multi?'获取步骤':section,'<span class="cnt" id="stepcnt">'+progress(x)+'</span>')+(!x.multi&&x.place?'<div class="where">'+icon('map-pin',16)+txt(x.place)+'</div>':'')+stepView(x,p)
 if(x.tip)html+='<aside class="riseTip"><b>提示</b>'+txt(x.tip)+'</aside>'
 if(x.rewards?.length)html+=head('相关奖励')+'<section class="rows towerRewards">'+x.rewards.map(id=>row(ix[id],true)).join('')+'</section>'
 if(p){
 html+=head(mapHead,more('g-atlas','在大地图查看'))+mapView(p)+(pins.length>1?'<div class="wayChips placePins">'+pins.map((q,j)=>btn('g-target:'+j,x.k=='tower'?txt(q[4]):(q[3]?'标记 ':'参考 ')+(j+1),pinHash(p)==pinHash(q)?'wayOn':'')).join('')+'</div>':'')+'<p class="hint">'+layerNames[p[0]]+' · '+(p[3]?'点地图可放大。多层建筑与地下通道请结合步骤查找。':'这是参考地标或估算位置，请结合实际路线寻找。')+'</p>'
 }else if(item(x))html+='<p class="hint">'+(/圆桌厅堂|大赐福/.test(x.place+x.steps.join(''))?'圆桌厅堂为独立区域，可从世界地图直接传送。':'暂无可确认的地图标记。')+'</p>'
 if(!x.multi&&x.routes.length)html+='<details class="altloc"><summary>'+icon('map',18)+(x.k=='quest'?'支线地点':'获取地点列表')+'（'+x.routes.length+'）'+icon('chevron-right',16)+'</summary>'+x.routes.map(([r,s,p],i)=>'<div><span><b>'+txt(r)+'</b><small>'+txt(s)+'</small></span>'+(p?btn('route:'+i,icon('map-pin',19),'iconbtn','查看位置'):'')+'</div>').join('')+'</details>'
 if(x.uses)html+=head('用于制作','<span class="cnt">'+x.uses.length+' 种</span>')+'<section class="rows">'+x.uses.map(id=>row(ix[id],true)).join('')+'</section>'
 return html
}
function attachGuide(){
 if($('ways'))$('ways').querySelector('.wayOn')?.scrollIntoView({block:'nearest',inline:'nearest'})
}
function guideAction(a,v,b){
 let x=ix[page.id]
 if(a=='skip')return $(v+'Start')?.scrollIntoView({block:'start'})
 if(a=='combat')return modal(sheetHeader(x.panel.skill)+combatShot(x.panel.shot),'sceneSheet')
 if(a=='event'){
 let ev=x.events[v], tower=all.find(t=>t.k=='tower'&&t.events.some(e=>e?.[1]==ev[1]))
 return modal(sheetHeader(ev[2])+'<img class="fullScene" alt="" src="'+ev[1]+'"><a class="wiki" href="https://eldenring.wiki.fextralife.com/'+encodeURIComponent(tower?.en||x.en).replace(/%20/g,'+')+'">塔楼实景 · Fextralife '+icon('external-link',15)+'</a>','sceneSheet')
 }
 if(a=='pin')return bigMap(guidePins[v])
 if(a=='scene'){let g=ix[v];return modal(sheetHeader(g.n)+'<img class="fullScene" alt="" src="scene/'+v+'.webp"><a class="wiki" href="'+photoURL(g)+'">赐福实景 · Eldenpedia '+icon('external-link',15)+'</a>','sceneSheet')}
 if(a=='method'||a=='pick'){
 let i=a=='method'?x.routes.findIndex(r=>r[3]==v):+v
 if(a=='method'&&i!=-1&&x.routes[routeIndex(x)]?.[3]==v)return chooseRoute(x)
 closeOverlay();page.ri=i;routesSaved[x.id]=i;save('routes',Object.entries(routesSaved))
 delete page.fromPin;page.pin=0;redraw()
 if($('ways').getBoundingClientRect().top<40)window.scrollBy(0,$('ways').getBoundingClientRect().top-80)
 return
 }
 if(a=='places')return chooseRoute(x)
 if(a=='target'){let r=x.routes[routeIndex(x)];page.pin=+v;page.fromPin=x.multi?[r[2],...r[5]][+v]:x.at[+v];return redraw()}
 if(a=='atlas'){let loc=selectedPin(x);focusMap(loc,routeIndex(x)==-1?x.bell:x.id);return push({t:'atlas',focusPoint:loc})}
}
