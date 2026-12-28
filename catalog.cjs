'use strict'
/* Standalone, no npm dependencies. */
const fs = require('node:fs'), path = require('node:path')
const main = path.join(__dirname, 'assets','db.js')
const db = JSON.parse(fs.readFileSync(main,'utf8').trim().replace(/^window\.DB=/,'').replace(/;$/,''))
const input = path.join(__dirname,'data','catalog.json')
const mode=process.argv[2]||'check'
if (mode==='export') {
  if (fs.existsSync(input))throw Error('data/catalog.json 已存在，请在继续前保留或改名。')
  fs.writeFileSync(input, JSON.stringify(db,null,2)+'\n')
  console.log('已导出到 data/catalog.json')
}
if (mode==='import') Object.assign(db,JSON.parse(fs.readFileSync(input,'utf8').replace(/^\uFEFF/,'')))
const ids=new Set(db.records.map(r=>r.id))
if(ids.size!==db.records.length)throw Error('重复的条目编号')
let items=0
for(const a of db.records){
  if(!/^[a-z0-9_-]+$/i.test(a.id)||!a.n||!a.desc||!db.labels[a.k]||!a.steps.length||!a.en||typeof a.py!=='string'||typeof a.alt!=='string')throw Error('检查词条 '+a.id)
  if(a.ic!=null){
    items++
    if(!Number.isInteger(a.ic)||!fs.existsSync(path.join(__dirname,'assets','items',a.ic+'.webp')))throw Error('找不到图片 '+a.n)
  }
  const extra=[a.unlock,a.bell,a.book,a.container,a.panel?.ash,...['rewards','towers','uses','sells','products'].flatMap(k=>a[k]||[]),...(a.mats||[]).map(t=>t[0])].filter(Boolean)
  let morePoints=a.multi?a.routes.flatMap(r=>r[5]||[]):[]
  function asset(name){
    if(name&&(!/^[\w./-]+$/.test(name)||name.includes('..')||!fs.existsSync(path.join(__dirname,'assets',name))))throw Error('图片路径无效 '+a.n+' '+name)
  }
  asset(a.img)
  if(a.offline&&a.k=='grace')asset('scene/'+a.id+'.webp')
  if(a.events){
    if(a.events.length!==a.steps.length)throw Error('路线与步骤数量不符 '+a.n)
    for(let e of a.events.filter(Boolean)){
      if(typeof e[0]=='number'&&!a.at[e[0]])throw Error('步骤位置无效 '+a.n)
      if(Array.isArray(e[0]))morePoints.push(e[0])
      asset(e[1])
    }
  }
  if(a.panel){
    let p=a.panel
    if(!p.skill||!p.text||p.atk.length!=7||p.guard.length!=6||p.scale.length!=5||p.req.length!=5)throw Error('武器面板无效 '+a.n)
    asset(p.shot)
  }
  if(a.defense&&(a.defense.physical.length!=4||a.defense.magic.length!=4||a.defense.res.length!=5))throw Error('防具面板无效 '+a.n)
  if(a.k=='tower'&&(!a.rewards?.length||!a.at.length||!a.events))throw Error('塔楼数据不全 '+a.n)
  for(const k of [...a.rel,...extra])if(!ids.has(k))throw Error('关联编号无效 '+a.id+' '+k)
  for(const p of [...a.at,...a.routes.map(v=>v[2]),...morePoints].filter(Boolean)){
    if(!['overworld','dlc','ashen','underground'].includes(p[0])||!Number.isFinite(p[1])||!Number.isFinite(p[2])||p[1]<0||p[1]>256||p[2]<0||p[2]>256)throw Error('地图点位无效 '+a.id)
  }
}
if(mode==='import')fs.writeFileSync(main,'window.DB='+JSON.stringify(db)+';')
console.log('检查通过。物品 '+items+' 件，全部词条 '+db.records.length+' 条。')

