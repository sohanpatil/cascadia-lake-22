// Inspect the actual walking surface, lateral terrain sampling, animated
// snowmelt and mirror placements. Run offline from src.
const fs=require('node:fs'),assert=require('node:assert/strict'),T=require('../engine/three.js')
const src=f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8')
const {walk,path,grade,ground,routes,alpine25,shore31}=new Function('T','journey25',`
const tex=()=>new T.Texture()
${src('land25')}
${src('bridges25')}
${src('alpine25')}
return {walk,path,grade,ground,routes,alpine25,shore31}`)(T,require('../route25.json'))
const level=grade(-4200)-.8
const scene=new T.Scene(),update=alpine25(T,scene)
scene.fog=new T.FogExp2(0xc4d0cf,.038)
const p=scene.getObjectByName('Snowmelt threads')
const water=scene.getObjectByName('Lake Twenty-Two • wind ripples')
const wall=scene.getObjectByName('Granodiorite headwall'),mirror=scene.getObjectByName('Granodiorite headwall • reflection')
assert.equal(wall.geometry,mirror.geometry)
assert(mirror.scale.y===-1&&mirror.position.y===2*level)
assert.equal(mirror.material.defines.MIRROR25,1)
assert.equal(p.material.uniforms.sec25,water.material.uniforms.sec25)
let minDry=1e4,maxError=0,maxStep=0
for(const d of [4218,5265,5920]){
 update(d,path(-d),grade(-d),22)
 assert.equal(p.material.uniforms.sec25.value,22)
 update(d,path(-d),grade(-d),42)
 assert.equal(mirror.material.uniforms.sec25.value,42)
 assert.equal(shore31(d),1)
 assert.equal(routes.bounds(-d)[0],-4)
 for(let j=-192;j<=192;j++){
  const z=-d+j/8,c=path(z)
  const [lo,hi]=routes.bounds(z)
  assert(lo>=-4&&hi<=1.38)
  for(let u=-1.4;u>=lo;u-=.025){
   const y=walk(c+u,z)
   minDry=Math.min(minDry,y-level)
   const a=[1.4,1.5,1.6,1.7,1.8,1.9,2,2.3,2.6,3,3.5,4]
   const i=a.findIndex(k=>k>=-u)
   if(i>0){
    const L=a[i-1],R=a[i],t=(-u-L)/(R-L)
    const drawn=ground(c-L,z)*(1-t)+ground(c-R,z)*t
    maxError=Math.max(maxError,Math.abs(y-drawn))
   }
   maxStep=Math.max(maxStep,Math.abs(y-walk(c+u+.12,z)))
  }
 }
}
console.log({minDry,maxError,maxStep})
assert(minDry>.03&&maxError<.09&&maxStep<.15)
