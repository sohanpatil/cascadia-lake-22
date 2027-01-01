// Check the actual game shaders via the Metal adapter, with no save files.
const assert=require('node:assert/strict'),path=require('node:path')
const engine=path.resolve(process.argv[2]||'engine')
process.chdir('shaders')
const m=process.argv.includes('--render')?require('../metal24.node'):null
if(m)m.init()
const g=require('../gl24.cjs')(m||new Proxy({},{get:()=>()=>{}}))
const host=require('../dom24.cjs')(g,engine)
const tick=()=>{g.reset24();host.step(1/60);if(m)m.end(0)}
for(let j=0;j<4;j++)tick()
host.start(true,45);tick()
const probe=host.eval(`()=>{
 const maps=scene.children.filter(m=>m.material?.map&&m.material.map.id>=22&&m.material.map.id<=25)
 const scans=maps.filter(m=>m.isInstancedMesh&&m.material.normalMap).map(m=>[m.material.map.id,m.material.normalMap.id,m.count])
 const river=scene.getObjectByName('Fern runoff')
 const near=pages.active
 const s=48
 const test=[near.get(3),near.get(4)],x=path(-s)
 const original=test.map(t=>t.mesh.geometry.attributes.position.array.slice())
 pages.press31(x,-s,0,1)
 const height=test.map((t,k)=>t.mesh.geometry.attributes.position.array.reduce((peak,v,i)=>Math.max(peak,original[k][i]-v),0))
 pages.restore31()
 const restored=test.every((t,k)=>t.mesh.geometry.attributes.position.array.every((v,i)=>v===original[k][i]))
 let drops=0,wetMist=0
 for(let i=0;i<30;i++){
  elapsed=54+i/30;weather=climate26(elapsed);selectRange()
  drops=Math.max(drops,river.geometry.drawRange.count)
  wetMist=Math.max(wetMist,weather.mist31)
 }
 for(let i=0;i<240;i++)wetMist=Math.max(wetMist,climate26(i).mist31)
 weather=climate26(0);selectRange()
 const dry=river.visible
 const fog=climate26(54).baseFog29
 climate26(98)
 const again=climate26(54).baseFog29
 return {height,restored,scans,drops,dry,wetMist,fog,again}
}`)
const {height,restored,scans,drops,dry,wetMist,fog,again}=probe()
console.log({height,restored,scans,drops,dry,wetMist,fog,again})
assert.deepEqual(scans.map(a=>a.slice(0,2)),[[22,23],[24,25]])
assert(scans.some(a=>a[2]>0))
assert(restored&&height.every(v=>v>.002&&v<.012))
assert(!dry&&drops>0&&wetMist>0&&fog===again)
for(const d of [0,45,49,92,351,4218,5265,5920,10155]){
 host.start(true,d);host.eval('elapsed=54')
 for(let i=0;i<3;i++)tick()
}
console.log('Scanned timber, tile seam compression, wet foliage and mist passed')
