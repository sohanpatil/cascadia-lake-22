// After fullbuild.py, run from src. Drive the actual visitor clock in
// isolation, with frozen players to catch accidental writes to their state.
const assert=require('node:assert/strict')
process.chdir('shaders')
const gl=require('../gl24.cjs')(new Proxy({},{get:()=>()=>{}}))
const host=require('../dom24.cjs')(gl),ev=host.eval
for(let i=0;i<4;i++)host.step()
const test=ev('visitors35'),scene=ev('scene'),path=ev('path')
const deer=scene.getObjectByName('Black-tailed doe'),walker=scene.getObjectByName('Returning hiker')
const contacts=[]
for(const seed of [0,1,2]){
 let gap=Infinity,appearances=0,seen=false,initial=null
 for(let j=0;j<4200;j++){
  const d=919+j*.1,z=-d,players=[.49,-.49].map(side=>Object.freeze({x:path(z)+side,z,speed:1.2}))
  test(d,j/12,players,seed)
  if(d<920||d>1320)assert(!deer.visible&&!walker.visible)
  if(deer.visible){
   if(!seen)appearances++
   initial??=deer.position.z
   assert(deer.geometry.attributes.position.array.every(Number.isFinite))
  }
  seen=deer.visible
  if(walker.visible){
   const p=walker.children[0].position
   for(const q of players)gap=Math.min(gap,Math.hypot(p.x-q.x,p.z-q.z))
  }
 }
 assert.equal(appearances,2)
 assert(gap>.5&&gap<1.5)
 contacts.push(initial)
}
assert(new Set(contacts).size>1)
console.log('Two doe encounters, seed changes and passing clearance passed')
