// Check the visual contact geometry without Chrome or a save slot.
const assert=require('node:assert/strict'),fs=require('node:fs'),T=require('../engine/three.js')
const ctx=new Proxy({},{get:()=>()=>{}})
const document={createElement:()=>({getContext:()=>ctx})}
const read=n=>fs.readFileSync(__dirname+'/../'+n+'.js','utf8')
const {cam,logs30,branches30,bridges25,alpine25,path,ground,restSites25}=new Function('document','T','journey25',`
const cam=new T.PerspectiveCamera();cam.position.z=-20000;const tex=()=>new T.Texture()
${read('land25')}
${read('bridges25')}
${read('world25')}
${read('alpine25')}
return {cam,logs30,branches30,bridges25,alpine25,path,ground,restSites25}
`)(document,T,require('../route25.json'))
const scene=new T.Scene(),show=bridges25(T,scene)
for(const [sites,name,h] of [[logs30,'Fallen cedar',.24],[branches30,'Overhanging cedar',1.55]]){
 const list=scene.children.filter(m=>m.name===name)
 assert.equal(list.length,sites.length*2)
 for(const s of sites)for(const d of [s,10200-s]){
  cam.position.z=-d+3
  show(d,0)
  const m=list.filter(m=>m.visible)
  assert.equal(m.length,1)
  if(h>1){
   assert(restSites25.every(s=>Math.abs(d-s)>6))
   cam.position.z=-d+.12
   show(d+.25,0)
   assert.equal(m[0].visible,false,'side orbit occluded at '+d)
   for(const back of [2.24,3.52]){
    cam.position.z=-d+.1
    show(d+back-.1,0)
    assert.equal(m[0].visible,false,'camera occluded at '+d)
    cam.position.z=-d-1
    show(d+back+1,0)
    assert.equal(m[0].visible,true)
   }
  }
  for(let i=-12;i<=12;i++){
   const x=path(-d)+i*.1,y=ground(x,-d),a=h>1?1:-1
   const hits=new T.Raycaster(new T.Vector3(x,y+.82,-d),new T.Vector3(0,a,0)).intersectObjects(m)
   const tapered=h>1?0:.245*Math.max(0,Math.min(1,((d>6000?-i:i)*.1-.80)/.44))**2*(3-2*Math.max(0,Math.min(1,((d>6000?-i:i)*.1-.80)/.44)))
   assert(hits.length&&Math.abs(hits[0].point.y-y-h+tapered)<.073,'clearance at '+d+' lane '+i)
  }
 }
}
for(const s of restSites25){
 show(s,0)
 const m=scene.children.find(m=>m.name==='Split cedar • rest'&&m.visible)
 assert(m&&m.geometry.boundingBox.max.x<path(-s)-1.05,'rest station '+s)
}
const view=alpine25(T,scene)
scene.fog=new T.FogExp2(0xc4d0cf,.038)
for(const s of [0,2600,4201,5190,5995,7000,10198]){
 view(s,path(-s),0,2)
 const lake=scene.getObjectByName('Lake Twenty-Two cirque')
 assert.equal(lake.visible,s>=4200&&s<6000)
 for(const mesh of lake.children)assert(mesh.geometry.attributes.position.array.every(Number.isFinite))
}
console.log('300 cross-trail rays, 20 rest stops and 7 landscape stations passed')
