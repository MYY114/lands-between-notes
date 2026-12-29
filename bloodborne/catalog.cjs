const fs=require('node:fs'),assert=require('node:assert/strict')
process.chdir(__dirname)
const db=JSON.parse(fs.readFileSync('data/catalog.json','utf8'))
const ids=new Set(db.items.map(o=>o.id))
assert.equal(ids.size,db.items.length)
let paths=0
for(const a of db.areas){
 for(const k of [...a.pics,a.image])assert(fs.existsSync('assets/areas/'+k+'.webp'),k)
 for(const m of a.maps)assert(m.title&&fs.existsSync('assets/plans/'+m.key+'.webp'),m.key)
}
for(const o of db.items){
 assert(o.n&&o.en&&o.desc&&o.cat&&o.rs.length>0,o.id)
 assert(fs.existsSync('assets/items/'+o.ic+'.webp'),o.id)
 assert(/^[\w./-]+\.html$/.test(o.ref),o.ref)
 for(let id of [...o.rel,...(o.unlock||[]),...(o.members||[])])assert(ids.has(id),id)
 for(const r of o.rs){
  assert(r.steps.length>=2&&r.steps.every(s=>s.trim())&&r.end&&db.areas[r.a]?.lamps[r.p-1],o.id)
  if(r.via)assert(ids.has(r.via),r.via)
  if(r.pin){
   const {a,j,label,x,y}=r.pin
   assert(db.areas[a]?.maps[j]&&label&&x>=0&&x<=100&&y>=0&&y<=100,o.id)
  }
  paths++
 }
}
const out='window.DB='+JSON.stringify(db)+';\n'
if(process.argv.includes('--check'))assert.equal(fs.readFileSync('assets/db.js','utf8'),out)
else fs.writeFileSync('assets/db.js',out)
console.log(db.items.length+' items / '+paths+' routes')
