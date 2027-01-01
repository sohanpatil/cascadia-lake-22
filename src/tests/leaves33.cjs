// After fullbuild.py, inspect the actual indexed leaf meshes and Metal draws.
const assert=require('node:assert/strict')
process.chdir('shaders')
let covered=0,opaque=0
const draw=s=>{
 if(s[13]&&s[6]>1){
  assert.equal(s[12],14,'Leaf coverage must leave framebuffer alpha alone')
  covered++
 }else if(!s[13]&&!s[1]){
  assert.equal(s[12],15,'Restore alpha writes after each leaf batch')
  opaque++
 }
}
const g=require('../gl24.cjs')(new Proxy({draw},{get:(o,key)=>o[key]||(()=>{})}))
const host=require('../dom24.cjs')(g)
const step=()=>{g.reset24();host.step(1/60)}
for(let i=0;i<5;i++)step()
const inspect=host.eval(`()=>{
 const batches=scene.children.filter(o=>o.isInstancedMesh&&o.material.alphaTest)
 const plants=batches.map(({geometry:g,material:m,count})=>{
  const {position:p,uv:u,color:c}=g.attributes
  let folded=0
  for(let i=1;i<p.count-1;i++){
   if(u.getX(i)!==.5||u.getY(i)!==u.getY(i-1)||u.getY(i)!==u.getY(i+1))continue
   const vec=j=>new T.Vector3().fromBufferAttribute(p,j)
   const l=vec(i-1).sub(vec(i)),r=vec(i+1).sub(vec(i))
   // A perfectly planar strip has collinear edges about the midrib.
   if(l.clone().cross(r).length()>.2*l.length()*r.length())folded++
  }
  return {atlas:m.map.id,folded,tris:g.index.count/3*count,
   valid:p.count===c.count&&p.count===u.count&&g.index.array.every(i=>i<p.count)
    &&[p,u,c].every(a=>a.array.every(Number.isFinite))}
 })
 return plants
}`)
let peak=0
for(const d of [45,69,1112,5315,10131]){
 host.start(true,d);step()
 const plants=inspect()
 assert(plants.every(p=>p.valid))
 assert(plants.some(p=>p.atlas===7&&p.folded>=12),'Salal twigs must keep their folded profiles')
 assert(plants.filter(p=>p.atlas===6&&p.folded>=18).length>=4,'Low branches and moss must have volume')
 peak=Math.max(peak,plants.reduce((n,p)=>n+p.tris,0))
}
assert(covered>0&&opaque>0)
assert(peak<155000,'Check foliage instance cost')
console.log('Folded salal, needle sprays, moss and opaque alpha passed',{peak})
