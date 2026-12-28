'use strict'
const $=id=>document.getElementById(id),root=$('root'),tabs=$('tabs'),overlay=$('overlay')
const {labels,records:all,regions}=window.DB
const ix=Object.fromEntries(all.map(x=>[x.id,x])), groups=Object.keys(labels)
const kinds=groups.slice(0,16),exp=groups.slice(16)
const item=x=>x.ic!==undefined, count=k=>all.filter(x=>x.k===k).length
const icon=(n,size=20)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+(IC[n]||IC.book)+'</svg>'
const escapeHTML=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const btn=(cmd,inner,cl='',label='')=>'<button type="button" class="'+cl+'" data-a="'+cmd+'" '+(label?'aria-label="'+escapeHTML(label)+'"':'')+'>'+inner+'</button>'
const clean=s=>(s||'').normalize('NFKC').toLowerCase().replace(/ü/g,'v').replace(/[^a-z0-9\u3400-\u9fff+]/g,'')
const txt=s=>escapeHTML(s).replace(/:/g,'：').replace(/,/g,'，').replace(/\(/g,'（').replace(/\)/g,'）')
const pretty=x=>txt(x.n)
const byN=(n,k)=>all.find(x=>clean(x.n)==clean(n)&&(!k||x.k==k))
const glyphs={tower:'castle',boss:'skull',dungeon:'castle',quest:'users-round',grace:'flame',ach:'trophy'}
const img=(x,cl='')=>'<span class="art '+cl+'">'+(x.ic||x.img?'<img draggable="false" alt="" src="'+(x.img||'items/'+x.ic+'.webp')+'">':icon(glyphs[x.k]||'book-open',32))+'</span>'
const illustrative={weapon:'暗月大剑',armor:'拉塔恩红发头盔',talisman:'红琥珀链坠',ash:'战灰：狮子斩',sorcery:'辉石彗星',incantation:'黄金树立誓',spirit:'离群野狼的骨灰',tool:'红露滴圣杯瓶',material:'黄金种子',key:'石剑钥匙',craft:'蘑菇',ammo:'火箭',info:'绘画《归巢》'}
const sample=Object.fromEntries(kinds.map(k=>[k,byN(illustrative[k]||'',k)||all.find(x=>x.k==k)]))
const homeKeys=['weapon','armor','talisman','ash','sorcery','incantation','spirit','tool']
const featured=[['名刀月隐','仿身泪滴的骨灰','暗月大剑','亚历山大的碎片','猎犬长牙','尸山血海','黄金种子','亵渎圣剑','龙徽大盾护符','陨石杖','夜与火之剑','召魂铃','战灰：猎犬步法'],['仕女剑','幽影树碎片','猎龙大刀','反手剑','双首龟护符','灵灰','蕾菈娜的对剑','战灰：单翼架式','黑夜刀','穿刺者矛']].map(list=>list.map(n=>byN(n)).filter(Boolean))
const boost=new Map(featured.flat().map((x,i)=>[x.id,35-i]))
const get=k=>{try{return JSON.parse(localStorage.getItem('atlas.'+k)||'[]')}catch{return []}}
function save(k,v){try{localStorage.setItem('atlas.'+k,JSON.stringify(v))}catch{toast('无法写入本机存储')}}
let fav=get('fav'),done=get('done'),seen=get('seen'),hist=get('hist'),steps=get('steps'),page={t:'home'},stack=[],homeD=0,timer
function toast(s){$('toast').textContent=s;$('toast').className='show';clearTimeout(timer);timer=setTimeout(()=>$('toast').className='',1800)}
function push(p){page.y=window.scrollY;page.expanded=[...root.querySelectorAll('details[open]')].map(x=>x.className);stack.push(page);page=p;render()}
function closeOverlay(){overlay.hidden=true;overlay.innerHTML='';document.body.classList.remove('locked')}
function modal(body,cl=''){document.body.classList.add('locked');overlay.hidden=false;overlay.innerHTML='<div class="shade" data-a="close"></div><div role="dialog" aria-modal="true" class="sheet '+cl+'">'+body+'</div>'}
function back(){
 if(!overlay.hidden){closeOverlay();return true}
 if(stack.length){page=stack.pop();render();return true}
 if(page.t!='home'){gotoTab('home');return true}
 return false
}
window.atlasBack=back
function gotoTab(t){stack=[];page={t};render()}
const navs=[['home','book-open','图鉴'],['explore','compass','探索'],['atlas','map','地图'],['favorite','bookmark','收藏'],['history','footprints','足迹']]
function nav(){
 let active=page.t=='atlas'?'atlas':(stack[0]||page).t
 tabs.hidden=['detail','about','search'].includes(page.t)
 tabs.innerHTML=navs.map(([t,i,n])=>btn('tab:'+t,icon(i,23)+'<span>'+n+'</span>',active===t?'selected':'')).join('')
 document.body.classList.toggle('full',tabs.hidden)
}
function title(t,action=''){return '<header class="top">'+btn('back',icon('arrow-left',23),'iconbtn','返回')+'<h1>'+txt(t)+'</h1>'+(action||'<i></i>')+'</header>'}
const settings=()=>btn('about',icon('info',20),'iconbtn','关于图鉴')
const ornament='<i class="jewel"></i>'
function head(name,right=''){return '<div class="heading">'+ornament+'<h2>'+txt(name)+'</h2><i class="rule"></i>'+right+'</div>'}
const more=(cmd,label)=>btn(cmd,label+icon('chevron-right',15),'more')
function searchButton(){return '<div class="searchbar">'+btn('search',icon('search',21)+'<span>搜索物品、首领、地点…</span>','searchfake')+btn('filterhome',icon('sliders-horizontal',19),'adjust','筛选物品')+'</div>'}
function saveIcon(x){return btn('fav:'+x.id,icon('bookmark',21),'iconbtn heart '+(fav.includes(x.id)?'gold':''),fav.includes(x.id)?'取消收藏':'收藏')}
function subline(x){
 if(x.k=='tower')return [x.sub,x.reg].join('  ·  ')
 let n=labels[x.k],a=x.sub&&x.sub!=n&&item(x)?x.sub:''
 return [n,a,x.d?'黄金树幽影':(x.guide&&x.place?.includes(' · ')?x.place.split(' · ').slice(-1)[0]:x.reg?.replace('与龙墓','').replace('与诺克隆恩',''))].filter(Boolean).join('  ·  ')
}
function row(x,small=false){
 return '<div class="row">'+btn('open:'+x.id,img(x)+'<span class="rowtext"><b>'+pretty(x)+(done.includes(x.id)?icon('circle-check',15):'')+'</b><small>'+txt(subline(x))+'</small></span>','rowmain')+(small?icon('chevron-right',17):saveIcon(x))+'</div>'
}
const rows=xs=>'<section class="rows">'+xs.map(x=>row(x)).join('')+'</section>'
const cats=ks=>'<div class="cats">'+ks.map(k=>btn('cat:'+k,img(sample[k])+'<b>'+labels[k]+'</b>','cat')).join('')+'</div>'
function home(){
 let toggle='<div class="switch">'+['本体','黄金树幽影'].map((a,i)=>btn('edition:'+i,a,i==homeD?'on':'')).join('')+'</div>'
 return '<div class="hero"><div class="brand"><span class="latin">ELDEN RING</span><h1>交界地手记</h1><p>艾尔登法环 · '+all.filter(item).length+' 件物品</p></div>'+btn('about',icon('info',18),'heroInfo','关于图鉴')+'</div><div class="padded home">'+searchButton()+head('物品分类',more('allcats','全部分类'))+cats(homeKeys)+head('热门物品',toggle)+rows(featured[homeD])+'<div class="end">✧　交界地手记　✧</div></div>'
}
function explore(){
 let groups=[['boss','首领','战场与掉落'],['quest','人物支线','流程与分支'],['tower','魔法师塔','解谜步骤与奖励'],['dungeon','地牢','首领与奖励'],['grace','赐福','位置与传送'],['ach','成就','解锁与遗漏提示']]
 let r=Object.entries(regions)
 return '<div class="padded">'+intro('EXPLORE','探索交界地')+searchButton()+head('探索手册')+'<section class="rows">'+groups.map(([k,n,d])=>btn('cat:'+k,icon(glyphs[k],25)+'<span><b>'+n+'</b><small>'+d+'</small></span><em>'+count(k)+'</em>'+icon('chevron-right',18),'topic')).join('')+'</section>'+head('按地区探索')+['交界地','幽影之地'].map((n,i)=>'<h4>'+n+'</h4><div class="regionlist">'+r.slice(i?16:0,i?undefined:16).map(([id,n])=>btn('region:'+id,txt(n)+icon('chevron-right',14))).join('')+'</div>').join('')+'</div>'
}
function intro(s,name){return '<div class="intro"><div><span class="latin">'+s+'</span><h1>'+name+'</h1></div>'+settings()+'</div>'}
function catPage(){
 return title('全部分类',btn('search',icon('search'),'iconbtn','搜索'))+'<div class="padded">'+head('物品图鉴',more('allitems','全部 '+all.filter(item).length+' 件'))+'<div class="catlist">'+[...homeKeys,...kinds.filter(k=>!homeKeys.includes(k))].map(k=>btn('cat:'+k,img(sample[k])+'<span>'+labels[k]+'<small>'+count(k)+' 件</small></span>')).join('')+'</div>'+head('探索手册')+exp.map(k=>btn('cat:'+k,icon(glyphs[k])+'<span>'+labels[k]+'</span><em>'+count(k)+'</em>'+icon('chevron-right',15),'topic')).join('')+'</div>'
}
const empty=(title,body,cmd,label)=>'<div class="empty">'+icon('book-open',42)+'<h2>'+title+'</h2><p>'+body+'</p>'+btn(cmd,label,'outline')+'</div>'
function chips(choices,act,val){return '<div class="chips">'+choices.map(([id,n])=>btn(act+':'+id,n,String(val)==String(id)?'picked':'')).join('')+'</div>'}
function collection(){
 let isH=page.t=='history',part=page.part||'fav',ids=isH?seen:part=='fav'?fav:done
 let a=ids.map(k=>ix[k]).filter(Boolean),got=done.filter(i=>ix[i]?.ic).length,total=all.filter(item).length
 return '<div class="padded">'+intro(isH?'HISTORY':'COLLECTION',isH?'浏览足迹':'我的收藏')+(isH?'':'<section class="progress"><div>物品收集进度 <strong>'+got+' <small>/ '+total+'</small></strong></div><div class="track"><i style="width:'+(got*100/total)+'%"></i></div></section>'+chips([['fav','已收藏 '+fav.length],['done','已标记 '+done.length]],'part',part))+head(isH?'最近浏览':part=='fav'?'已收藏':'已标记',isH&&a.length?more('clearhist','清空记录'):'')+(a.length?paginated(a):empty(isH?'还没有足迹':part=='fav'?'还没有收藏':'暂无标记',isH?'查看过的词条会保存在这里。':part=='fav'?'轻触物品旁的书签，即可留到这里。':'打开词条，在底部标记你的收集进度。','tab:home','浏览图鉴'))+'</div>'
}
for(let x of all){
 x.s=[clean(x.n),clean(x.tc),...x.py.split(' '),clean(x.en),...x.alt.split(' ').map(clean),clean(x.n.replace(/^战灰[:：]/,''))]
 x.loc=clean(x.reg+' '+x.place+' '+labels[x.k]+' '+x.sub+' '+x.routes.map(a=>a[0]).join(' '))
 x.extra=clean([x.desc,...x.stat.flat(),...x.steps].join(''))
}
function match(x,q){
 let score=0
 for(let i=0;i<x.s.length;i++){
 let s=x.s[i];if(!s)continue
 let p=s.indexOf(q)
 if(p>=0)score=Math.max(score,(p===0?(s===q?610:445):370)-(i<2?0:i<5?28:24)-Math.min(s.length-q.length,35))
 }
 if(!score&&q.length>1&&/[一-鿿]/.test(q)){
 for(let s of [x.s[0],x.s[1],x.s[2]]){
 let pos=0;for(let c of q){pos=s.indexOf(c,pos)+1;if(!pos)break}
 if(pos)score=Math.max(score,230-Math.min(s.length,60))
 }}
 if(!score&&x.loc.includes(q))score=152
 if(!score&&q.length>=2&&x.extra.includes(q))score=45
 return score?score+(x.k=='tower'&&(score>150||q=='魔法师塔')?40:0)+(boost.get(x.id)||0)+(item(x)?5:0):0
}
function results(){
 const q=clean(page.q),k=page.k,r=page.region
 let xs=all.filter(x=>(!k||(k=='items'?item(x):x.k==k))&&(!r||x.reg==regions[r]||x.routes.some(u=>u[0].startsWith(regions[r]+' · ')))&&(!page.ed||page.ed==(x.d?'dlc':'base'))&&(!page.sub||x.sub==page.sub)&&(!page.un||!done.includes(x.id)))
 if(q)xs=xs.map(x=>[match(x,q),x]).filter(a=>a[0]>0).sort((a,b)=>b[0]-a[0]).map(a=>a[1])
 else xs.sort((a,b)=>(boost.get(b.id)||0)-(boost.get(a.id)||0))
 return xs
}
function paginated(a){
 let num=page.max||32
 return rows(a.slice(0,num))+(num<a.length?btn('load','加载更多　'+num+' / '+a.length,'load'):'')
}
function searchContent(){
 if(!clean(page.q)&&!page.k&&!page.region&&!page.ed&&!page.un){
 return (hist.length?head('最近搜索',btn('clearq',icon('trash-2',17),'iconbtn','清空搜索'))+'<div class="keywords">'+hist.map((h,i)=>btn('query:'+i,escapeHTML(h))).join('')+'</div>':'')+head('试试这些')+'<div class="keywords">'+['月隐','大哥','失色锻造石','战灰','菈妮','幽影树碎片'].map((s,i)=>btn('try:'+i,s)).join('')+'</div><p class="hint">支持中文片段、拼音、首字母、英文和常用别名。</p>'+head('热门物品')+rows(featured[homeD].slice(0,5))
 }
 let a=results(),tag=[page.k=='items'?'物品':labels[page.k],page.ed=='base'?'本体':page.ed?'黄金树幽影':'',page.region?regions[page.region]:'',page.un?'未标记':''].filter(Boolean)
 return '<div class="resulthead"><span>'+a.length+' 条结果</span>'+(tag.length?btn('reset',txt(tag.join(' · '))+icon('x',14),'reset'):'')+'</div>'+(a.length?paginated(a):empty('没找到相关词条','试试更短的名称，或清除当前筛选。','resetall','重新搜索'))
}
function search(){
 return '<div class="searchtop">'+btn('back',icon('arrow-left',23),'iconbtn','返回')+'<div class="searchbar">'+icon('search',19)+'<input id="query" aria-label="搜索" type="text" maxlength="100" enterkeyhint="search" autocomplete="off" placeholder="名称、拼音或简称" value="'+escapeHTML(page.q)+'">'+btn('erase',icon('x',17),'iconbtn','清空输入')+'</div>'+btn('filter',icon('sliders-horizontal',21),'iconbtn','筛选')+'</div><div class="padded" id="result">'+searchContent()+'</div>'
}
function list(){
 const k=page.k,label=labels[k]||regions[page.region]||'全部物品'
 let a=results(),sub=[...new Set(all.filter(x=>x.k==k).map(x=>x.sub))]
 return title(label,btn('scoped',icon('search',21),'iconbtn','在此分类搜索'))+'<div class="padded"><div class="resulthead"><span>'+a.length+' 条词条</span>'+btn('filter','筛选 '+icon('sliders-horizontal',17),'more')+'</div>'+chips([['','全部'],['base','本体'],['dlc','黄金树幽影']],'ed',page.ed||'')+(sub.length>1?chips([['','全部类型'],...sub.map(s=>[s,s])],'sub',page.sub||''):'')+(a.length?paginated(a):empty('没有符合条件的词条','可以更换版本或物品类型。','reset','清除筛选'))+'</div>'
}
function remember(){let q=page.q?.trim();if(q){hist=[q,...hist.filter(v=>v!=q)].slice(0,10);save('hist',hist)}}
function filterBox(){
 let choice=(title,prop,opts)=>'<h4>'+title+'</h4><div class="opts">'+opts.map(([id,n])=>btn('opt:'+prop+':'+id,txt(n),(page[prop]||'')==id?'picked':'')).join('')+'</div>'
 modal('<div class="sheethead"><h2>筛选词条</h2>'+btn('close',icon('x'),'iconbtn','关闭')+'</div><div class="filterbody">'+choice('游戏版本','ed',[['','全部'],['base','本体'],['dlc','黄金树幽影']])+choice('类别','k',[['','全部'],['items','全部物品'],...groups.map(k=>[k,labels[k]])])+'<h4>地区</h4><select id="area"><option value="">全部地区</option>'+Object.entries(regions).map(([id,n])=>'<option value="'+id+'" '+(page.region==id?'selected':'')+'>'+n+'</option>').join('')+'</select><label class="check"><input id="un" type="checkbox" '+(page.un?'checked':'')+'>只看未标记的词条</label></div><div class="actions">'+btn('resetfilter','重置','outline')+btn('apply','查看结果','primary')+'</div>')
}
const layerNames={overworld:'交界地',dlc:'幽影之地',underground:'地下世界',ashen:'灰城'}
function pinLabel(p){return (p[3]?'图鉴标记':'参考地标')+' · '+(p[4]||layerNames[p[0]])}
function mapView(p){
 return '<div class="mini"><div id="map" class="terrain"></div>'+btn('zoom',icon('maximize-2',17),'zoombtn','放大地图')+'<div class="pinlabel">'+icon('map-pin',14)+txt(pinLabel(p))+'</div></div>'
}
function drawMap(el,p,large){
 let [layer,mx,my]=p,scale=large?19:14,dx=0,dy=0
 let points=all.filter(x=>x.k=='grace'&&x.at[0]?.[0]==layer)
 let pointers={},dist=0
 function paint(){
 let w=el.clientWidth,h=el.clientHeight,s=scale,tx=w/2-mx*s+dx,ty=h/2-my*s+dy
 let f=''
 for(let x=0;x<8;x++)for(let y=0;y<8;y++){
 let left=tx+x*32*s,top=ty+y*32*s
 if(left>w||top>h||left+32*s<0||top+32*s<0)continue
 f+='<img alt="" class="tile" draggable="false" style="left:'+left+'px;top:'+top+'px;width:'+(32*s+.5)+'px;height:'+(32*s+.5)+'px" src="maps/'+layer[0]+x+y+'.webp">'
 }
 let marked=[]
 for(let a of points){let left=tx+a.at[0][1]*s,top=ty+a.at[0][2]*s
 if(left<5||top<10||left>w-5||top>h-8||Math.hypot(left-w/2-dx,top-h/2-dy)<18)continue
 let show=(s>=13&&left<w-55&&top>23&&!marked.some(([x,y])=>Math.abs(left-x)<106&&Math.abs(top-y)<24))
 if(show)marked.push([left,top])
 f+='<i class="grace" style="left:'+left+'px;top:'+top+'px">'+(show?'<span>'+pretty(a)+'</span>':'')+'</i>'}
 el.innerHTML=f+'<div class="target" style="left:'+(w/2+dx)+'px;top:'+(h/2+dy)+'px"><i></i></div><b class="north">北</b>'
 }
 paint()
 if(!large){el.onclick=()=>bigMap(p);return}
 function zoom(z){let s=Math.min(55,Math.max(3,scale*z));dx*=s/scale;dy*=s/scale;scale=s;paint()}
 $('plus').onclick=()=>zoom(1.5);$('minus').onclick=()=>zoom(.67);$('center').onclick=()=>{dx=0;dy=0;scale=19;paint()}
 el.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.87:1.15)}
 let D=()=>{let [a,b]=Object.values(pointers);return b?Math.hypot(a[0]-b[0],a[1]-b[1]):0}
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pointers[e.pointerId]=[e.clientX,e.clientY];dist=D()}
 el.onpointermove=e=>{
 let v=pointers[e.pointerId];if(!v)return
 pointers[e.pointerId]=[e.clientX,e.clientY]
 if(Object.keys(pointers).length==2){let d=D();if(dist&&d)zoom(d/dist);dist=d;return}
 dx=Math.max((mx-256)*scale,Math.min(mx*scale,dx+e.clientX-v[0]));dy=Math.max((my-256)*scale,Math.min(my*scale,dy+e.clientY-v[1]));paint()
 }
 el.onpointercancel=el.onpointerup=e=>{delete pointers[e.pointerId]}
}
function bigMap(p){
 modal('<div class="sheethead"><h2>'+layerNames[p[0]]+'</h2>'+btn('close',icon('x'),'iconbtn','关闭')+'</div><div class="big terrain" id="big"></div><div class="mapctrl"><button id="plus" aria-label="放大">'+icon('plus')+'</button><button id="minus" aria-label="缩小">'+icon('minus')+'</button><button id="center" aria-label="定位">'+icon('locate-fixed')+'</button></div><div class="legend"><b>'+txt(pinLabel(p))+'</b><small>金色圆点为附近赐福 · 可拖动或双指缩放</small></div>','mapsheet')
 drawMap($('big'),p,true)
}

function detail(){
 const x=ix[page.id],kind=labels[x.k],active=done.includes(x.id),p=selectedPin(x),mark=({tower:'已解谜',boss:'已击败',quest:'已完成',dungeon:'已通关',grace:'已点亮',ach:'已解锁'})[x.k]||'已获得'
 const section=x.multi?'获取方式':x.routeNote||({boss:'挑战路线',quest:'支线流程',dungeon:'探索路线',grace:'前往赐福',ach:'解锁条件'})[x.k]||(x.n.startsWith('说明')?'查看方式':'获取步骤')
 const rel=x.rel.map(i=>ix[i]).filter(y=>y&&!linkedIds(x).includes(y.id))
 return title(x.panel||x.defense?x.n:kind+'详情',saveIcon(x))+'<div class="padded details">'+(x.panel||x.defense?equipment(x):x.k=='tower'?towerHeader(x):'<div class="detailtop">'+(x.ic||x.img||x.at.length?btn('picture',img(x,'poster'),'picture',item(x)?'查看物品图片':'查看位置'):img(x,'poster'))+'<div><small class="kind">'+txt(x.d?'黄金树幽影':'本体')+'　/　'+txt(x.sub)+'</small><h1>'+pretty(x)+'</h1><div class="en">'+escapeHTML(x.en)+'</div><div class="tags">'+x.tags.map(t=>'<span>'+txt(t)+'</span>').join('')+'</div></div></div>'+
 '<p class="desc">'+txt(x.desc)+'</p>'+
 (x.stat.length?'<details class="stats"><summary>详细属性'+icon('chevron-right',16)+'</summary>'+x.stat.map(([k,v])=>'<div><span>'+txt(k)+'</span><b>'+txt(v)+'</b></div>').join('')+'</details>':''))+
 (x.statsText?'<p class="drops">掉落　'+txt(x.statsText)+'</p>':'')+
 guideView(x,p,section)+
 (rel.length?head('关联词条','<span class="cnt">'+rel.length+' 项</span>')+'<section class="rows">'+rel.map(y=>row(y,true)).join('')+'</section>':'')+
 '<a class="wiki" href="https://wiki.biligame.com/eldenring/'+(x.wiki?encodeURIComponent(x.wiki):'特殊:搜索?search='+encodeURIComponent(x.n))+'">查阅中文 BWIKI '+icon('external-link',15)+'</a></div>'+
 '<footer>'+btn('fav:'+x.id,icon('bookmark',19)+(fav.includes(x.id)?'已收藏':'收藏'),'outline heart '+(fav.includes(x.id)?'gold':''))+btn('done:'+x.id,icon(active?'circle-check':'check',20)+(active?mark:'标记为'+mark),active?'outline achieved':'primary')+'</footer>'
}

function about(){
 let sources=[['中文收集目录与地点','culac2nith/elden-ring-archive'],['物品图标与分类','CyberGiant7/Elden-Ring-Automatic-Checklist'],['图标与装备参数','EthanShoeDev/elden-ring-compass'],['中英名称与效果','HigorFr/Elden-Ring-Unpacked-msg'],['获取条件与位置数据','thefifthmatt/SoulsRandomizers'],['地图与点位','aether-auto/er-guide'],['材料与配方','soulsmods/Paramdex'],['装备参数','EldenRingDatabase/erdb'],['攻击力与能力加成','ThomasJClark/elden-ring-weapon-calculator']]
 return title('关于图鉴')+'<div class="padded about">'+intro('ELDEN RING','交界地手记')+'<p>非官方玩家百科 · 3.0</p><p>本体与《黄金树幽影》共 '+all.filter(item).length+' 个物品条目。强化等级与重复物品合并，另含人物、首领、地牢、魔法师塔、赐福和本体成就。</p>'+head('使用说明')+'<p>支持中英文、拼音、拼音首字母和部分玩家别称。步骤旁的圆圈可以单独勾选。底部标记会计入收藏页的收集进度，仅保存在这台设备上。</p><p>部分路线根据附近地标、事件和掉落数据整理，并非全部实机验证。参考距离为直线估算，地图不区分室内楼层。外部资料需联网并在浏览器中查看。内含剧情剧透。</p>'+head('使用大地图')+'<p>双指缩放，双击放大。缩小时每个点位仍会绘制。彩色小点、图标、名称和数字都可点击。角标数字只计算同一坐标下的不同词条，其他位置会单独列在“触点附近”。点击详情后可返回原来的列表。虚线圈表示参考位置。点选搜索结果可定位目标，点右侧列表可按距地图中心的远近切换。制作道具会标出配方来源，圆桌交易和系统解锁等没有固定坐标的物品可通过地图搜索打开攻略。</p>'+head('装备面板')+'<p>武器与盾牌展示未强化时的基础值，不计能力加成。法术强度取决于角色能力值。攻击与加成使用 1.17 参数，部分防御与抗性资料来自早期版本和社区整理，数值以当前游戏为准。</p>'+head('资料来源')+'<a href="https://eldenring.wiki.fextralife.com/">塔楼实景与装备资料 · Fextralife '+icon('external-link',15)+'</a><a href="https://eldenring.wiki.gg/wiki/Sites_of_Grace">赐福实景 · Eldenpedia '+icon('external-link',15)+'</a><a href="https://eldenring.wiki.gg/wiki/Cookbooks">制作配方 · Eldenpedia '+icon('external-link',15)+'</a>'+sources.map(([n,r])=>'<a href="https://github.com/'+r+'">'+n+icon('external-link',15)+'<small>'+r+'</small></a>').join('')+'<p>ELDEN RING 与游戏内图标、地图等美术归 FromSoftware 和 Bandai Namco 等相应权利人所有。底图由 Fextralife 社区整理。本应用供个人学习查阅，未经授权请勿公开分发。</p><p>字体 Noto Serif SC · 图标 Lucide<br>资料与组件许可随包附带。</p></div>'
}
function render(){
 document.body.classList.toggle('mapOn',page.t==='atlas');nav();root.innerHTML=({home,explore,atlas,favorite:collection,history:collection,detail,allcats:catPage,search,list,about})[page.t]()
 if(page.t==='atlas')attachMap();if(page.t==='detail')attachGuide()
 if($('map'))drawMap($('map'),selectedPin(ix[page.id]),false)
 if($('query')){
 let q=$('query');document.querySelector('[data-a=erase]').hidden=!q.value
 q.oninput=()=>{page.q=q.value.slice(0,100);page.max=32;document.querySelector('[data-a=erase]').hidden=!q.value;$('result').innerHTML=searchContent();window.scrollTo(0,0)}
 q.onkeydown=e=>{if(e.key=='Enter'&&!e.isComposing){remember();q.blur()}}
 if(page.focus){q.focus();page.focus=false}
 }
 if(page.expanded)for(let el of root.querySelectorAll('details'))el.open=page.expanded.includes(el.className);window.scrollTo(0,page.y||0)
}
function redraw(){let open=[...root.querySelectorAll('details[open]')].map(x=>x.className),pos=window.scrollY;page.y=pos;render();for(let el of root.querySelectorAll('details'))el.open=open.includes(el.className);window.scrollTo(0,pos)}
function clearFilters(){for(let k of ['k','ed','region','sub','un','max','y'])delete page[k]}
function confirmClear(cmd,caption){modal('<h2>'+caption+'</h2><p class="hint">清空后无法恢复，收藏和收集进度不受影响。</p><div class="actions">'+btn('close','取消','outline')+btn(cmd,'确认清空','primary')+'</div>')}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-a]');if(!b)return
 let [a,v,w]=b.dataset.a.split(':')
 if(a.startsWith('m-'))return mapAction(a.slice(2),v,b)
 if(a.startsWith('g-'))return guideAction(a.slice(2),v,b)
 if(a=='back')return back()
 if(a=='tab')return gotoTab(v)
 if(a=='close')return closeOverlay()
 if(a=='about'||a=='allcats')return push({t:a})
 if(a=='open'){
 if(page.t=='search')remember()
 seen=[v,...seen.filter(k=>k!=v)].slice(0,120);save('seen',seen)
 return push({t:'detail',id:v})
 }
 if(a=='filterhome'){push({t:'search',k:'items'});return filterBox()}
 if(a=='filter')return filterBox()
 if(a=='opt'){let opts=b.parentNode;[...opts.children].forEach(x=>x.classList.toggle('picked',x===b));return}
 if(a=='apply'||a=='resetfilter'){
 let r={};if(a=='apply'){
 for(let el of overlay.querySelectorAll('.picked')){let [,p,id]=el.dataset.a.split(':');r[p]=id}
 r.region=$('area').value;r.un=$('un').checked
 }
 closeOverlay();clearFilters();Object.assign(page,r)
 if(page.t=='list'&&!page.k&&!page.region)page.t='search'
 return render()
 }
 if(a=='reset'||a=='resetall'){clearFilters();if(a=='resetall')page.q='';page.t='search';return render()}
 if(a=='search'||a=='scoped')return push({t:'search',focus:true,k:a=='scoped'?page.k:'',region:a=='scoped'?page.region:''})
 if(a=='query'||a=='try'||a=='erase'){let q=$('query');q.value=a=='query'?hist[v]:a=='try'?b.textContent:'';q.oninput();q.focus();return}
 if(a=='cat'||a=='allitems'||a=='region')return push({t:'list',k:a=='cat'?v:a=='allitems'?'items':'',region:a=='region'?v:''})
 if(a=='clearhist'||a=='clearq')return confirmClear(a+'yes',a=='clearhist'?'清空浏览足迹？':'清空搜索记录？')
 if(a=='clearhistyes'||a=='clearqyes'){if(a=='clearhistyes'){seen=[];save('seen',seen)}else{hist=[];save('hist',hist)}closeOverlay();return redraw()}
 if(a=='load'){page.max=(page.max||32)+48;return redraw()}
 if(a=='edition'){homeD=+v;return redraw()}
 if(['ed','sub','part','pin'].includes(a)){if(a=='pin')delete page.fromPin;page[a]=v;page.max=32;return redraw()}
 if(a=='fav'||a=='done'){
 let arr=a=='fav'?fav:done,pos=arr.indexOf(v)
 if(pos<0)arr.unshift(v);else arr.splice(pos,1)
 save(a,arr)
 toast(a=='fav'?(pos<0?'已加入收藏':'已取消收藏'):(pos<0?'已记录进度':'已取消标记'))
 return redraw()
 }
 let x=ix[page.id]
 if(a=='step'){
 let k=stepKey(x,v),j=steps.indexOf(k)
 if(j<0)steps.push(k);else steps.splice(j,1)
 save('steps',steps);b.classList.toggle('checked',j<0);b.querySelector('i').innerHTML=j<0?icon('check',15):+v+1
 if($('stepcnt'))$('stepcnt').textContent=progress(x)
 return
 }
 if(a=='zoom')return bigMap(selectedPin(x))
 if(a=='route')return bigMap(x.routes[+v][2])
 if(a=='picture'){
 if(x.ic||x.img)modal('<div class="sheethead"><h2>'+pretty(x)+'</h2>'+btn('close',icon('x'),'iconbtn','关闭')+'</div>'+img(x,'huge')+'<p class="en">'+escapeHTML(x.en)+'</p>','photo')
 else if(x.at.length)bigMap(selectedPin(x))
 }
})
window.onkeydown=e=>{if(e.key=='Escape')back()}
window.addEventListener('resize',()=>{if($('map'))drawMap($('map'),selectedPin(ix[page.id]),false)})
