const assert=require('node:assert/strict')
process.chdir('shaders')
const gl=require('../gl24.cjs')(new Proxy({},{get:()=>()=>{}}))
const host=require('../dom24.cjs')(gl),ev=host.eval,ui=require('../ui25.cjs')
for(let i=0;i<5;i++)host.step()
const live=ui.bind(host,ui.options(['--game=1','--start=920']))
live.start()
const at=ev(`d=>{
 for(const p of people){
  p.z=-d;p.x=path(-d)+(p.id?.49:-.49);p.y=p.stepY=walk(p.x,p.z)
 }
 x=path(-d);y=people[0].y;z=-d;tracking=false
}`)
for(const seed of [0,1,2,6]){
 ev('outing35='+seed+';elapsed=0')
 for(const d of [920,928,934,936,938,941,946,965,978,997,1003,1021,1038,1050,1117,1162,1182,1199,1260,1279,1309,1321]){
  at(d)
  for(let i=0;i<6;i++)host.step()
  const deer=ev("scene.getObjectByName('Black-tailed doe').visible"),walker=ev("scene.getObjectByName('Returning hiker').visible")
  if(d===938)assert(deer)
  if(d===928)assert(deer)
  if(d===1321)assert(!deer&&!walker)
 }
}
console.log('Native GL paths for both encounters passed across four seeds')
