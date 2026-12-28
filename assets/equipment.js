'use strict'
const elements=['物理','魔力','火','雷','圣']
const attrs=['力量','灵巧','智力','信仰','感应']
function statBlock(name,labels,values,zero=false){
 return '<section class="statBlock"><h3>'+name+'</h3>'+labels.map((k,i)=>{
 let v=values[i]
 return '<div><span class="el'+elements.indexOf(k)+'">'+k+'</span><b>'+txt(v||zero&&v===0?v:'–')+'</b></div>'
 }).join('')+'</section>'
}
function combatShot(u){
 return '<span class="combatShot"><img alt="黑刀 · 死亡刀刃" src="'+u+'"></span>'
}
function skillBlock(p){
 return '<section class="skillBlock" id="skillStart"><div>'+ornament+'默认战技'+ornament+'</div><h2>'+txt(p.skill)+'</h2><article><strong>'+txt(p.kind)+'　'+txt(p.skill)+'</strong><p>'+txt(p.text)+'</p>'+
 (p.shot?btn('g-combat',combatShot(p.shot),'combatZoom','查看战技实景'):'')+
 (p.ash?guideLink(ix[p.ash],'查看对应战灰'):'')+'</article></section>'
}
function equipment(x){
 const p=x.panel,d=x.defense
 const intro='<div class="detailtop gearTop"><div><small class="kind">'+(x.d?'黄金树幽影':'本体')+'　/　'+txt(x.sub)+(p&&p.smith!='无法强化'?'　+0':'')+'</small><h1>'+pretty(x)+'</h1><div>重量　'+txt(p?p.wt:d.weight)+'</div>'+(p?'<div>消耗 FP　'+txt(p.fp)+'</div>':'')+'</div>'+btn('picture',img(x,'poster'),'picture','放大图片')+'</div>'
 const go='<div class="gearLinks">'+(p?btn('g-skip:skill',icon('swords',15)+'默认战技'):'')+btn('g-skip:guide',icon('map-pin',15)+(x.routeNote||'获取步骤')+icon('chevron-right',14))+'</div>'
 const stats=p?
 statBlock('攻击力',[...elements,'致命一击','射程','强度'],[...p.atk,/辉石杖|圣印记/.test(x.sub)?'依能力值':''])+
 statBlock('防御时减伤率',[...elements,'防御强度'],p.guard)+
 statBlock('能力加成',attrs,p.scale)+statBlock('必需能力值',attrs,p.req):
 statBlock('物理减伤率',['物理','抗打击','抗斩击','抗突刺'],d.physical,true)+
 statBlock('属性减伤率',elements.slice(1),d.magic,true)+
 statBlock('抵抗力',['免疫力','健壮度','理智度','抗死度'],d.res,true)+statBlock('强韧度',['强韧度'],[d.res[4]],true)
 return intro+go+'<div class="gearStats">'+stats+'</div>'+
 (p?'<div class="passives"><div><span>被动</span>'+txt(p.passive.join(' · ')||'–')+'</div><div><span>强化</span>'+txt(p.smith)+'</div></div>'+skillBlock(p):'')+
 '<section class="gearInfo"><small>'+escapeHTML(x.en)+'</small><p>'+txt(x.desc)+'</p></section>'
}
function towerHeader(x){
 return '<div class="detailtop towerTop">'+btn('picture','<img src="'+x.img+'" alt="">','picture','放大塔楼实景')+'<div><small>'+(x.d?'黄金树幽影':'交界地')+'　/　'+txt(x.reg)+'</small><h1>'+pretty(x)+'</h1><span>'+txt(x.sub)+'</span></div></div>'
}

