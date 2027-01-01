// Exercise both physical rigs against the obstacles mapped in world25.js.
// The browser/native renderers share these exact IK and fabric targets.
const fs=require('node:fs'),assert=require('node:assert/strict'),T=require('./three.js')
const canvas=new Proxy({},{get:()=>()=>canvas})
const document={createElement:()=>({getContext:()=>canvas})}
const files=['packmodel','anatomy17','pattern17','character17','hiker','optimize18','rig19']
const obstacles=fs.readFileSync(__dirname+'/../world25.js','utf8').match(/^const logs30=.*$/m)[0]
const source=files.map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
 .replace('return function update(x,y,z,','rig.userData.pose=()=>({body,head,neck,limbs,bag,supplies7});return function update(x,y,z,')
const build=Function('THREE','document','path',obstacles+'\n'+source+'\nreturn [makeHiker,optimize18,rig19,logs30,branches30]')
const {ground,path}=Function('journey25',['bridges25','land25'].map(n=>fs.readFileSync(__dirname+'/../'+n+'.js','utf8')).join('\n')+'\nreturn {ground:walk,path}')(require('../route25.json'))
const [make,opt,rig,logs,branches]=build(T,document,path)
const roots=[new T.Group(),new T.Group()]
const run=roots.map((r,i)=>make(r,i===1)),pose=roots.map(r=>r.children[0].userData.pose)
opt(T,roots);rig(T,roots)
const v=new T.Vector3()
function vertices(o,test){
 const p=o.geometry.attributes.position
 for(let j=0;j<p.count;j++)test(v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld))
}
for(const fps of [30,60])for(const i of [0,1]){
 const player={id:i,energy:80,cap:100,items:[2,1],leadLeft20:i===1,footing:{grip:.76,cross:.1}}
 const dt=1/fps
 const speed=i?1.94:.87
 let high=-1,clipped=-1,peak=0,stretch=0,canopyGap=Infinity
 const at=d=>i?10200-d:d
 for(const d of [...branches,...logs]){
  // Interpolate the cedar's 15 cm mesh sections. Bound each polygon
  // with the circumscribed cylinder, including the tapered low branch.
  const base=path(-at(d)),sign=i?-1:1,isBranch=branches.includes(d)
  function sink(u){const t=Math.max(0,Math.min(1,(u-.8)/.44));return .245*t*t*(3-2*t)}
  const axis=u=>isBranch?ground(base+sign*Math.max(-1.38,Math.min(1.38,u)),-at(d))+1.648+.033*Math.sin(3*u+d):ground(base+sign*u,-at(d))+.091-sink(u)
  const levels=Array.from({length:37},(_,j)=>axis(.15*(j-18)))
  const center=x=>{
   const q=sign*(x-base)/.15+18,k=Math.floor(q)
   return levels[k]+(q-k)*(levels[k+1]-levels[k])
  }
  for(let j=0;j<=5*fps/speed;j++){
   const dist=j*speed*dt,z=2.5-at(d)-dist
   const x=path(z)+(i?.49:-.49),yaw=Math.atan((path(z+.2)-path(z-.2))/.4)
   run[i](x,ground(x,z),z,yaw,dist*Math.PI/.67,speed,0,ground,dt,false,.28,null,-1,0,null,true,player)
   roots[i].updateMatrixWorld(true)
   const {head,bag,limbs}=pose[i]()
   for(const l of limbs)stretch=Math.max(stretch,l.thigh.scale.y,l.shin.scale.y)
   if(Math.abs(at(d)+z)>1.3)continue
   if(isBranch){
    for(const o of [head,bag])vertices(o,p=>{
     const dz=at(d)+p.z,radius=.093-.022*sign*(p.x-base)
     if(Math.abs(dz)>=radius)return
     high=Math.max(high,p.y-ground(p.x,-at(d)))
     canopyGap=Math.min(canopyGap,center(p.x)-Math.sqrt(radius*radius-dz*dz)-p.y)
    })
   }else for(const l of limbs)vertices(l.boot,p=>{
    const q=(at(d)+p.z)/.149
    if(Math.abs(q)>1)return
    const y=p.y-center(p.x)+.091
    peak=Math.max(peak,y)
    clipped=Math.max(clipped,.091+.149*Math.sqrt(1-q*q)-y)
   })
  }
 }
 console.log({fps,i,high,canopyGap,clipped,peak,stretch})
 assert(high>1&&canopyGap>0)
 assert(peak>.25&&clipped<0)
 assert(stretch<1.025)
 // The pack preview gets a new player object on each menu frame.
 // A second adjustment should start only on a gear change.
 let lift=0,settle=0,retug=0
 for(let j=0;j<3*fps;j++){
  const t=j/fps
  run[i](0,0,0,0,0,0,0,()=>0,dt,false,.3,null,-1,0,null,true,
    {packing30:true,items:[t<1.6?2:3,1],layer26:1,shoe25:1})
  const hand=pose[i]().limbs[1].glove.position.y
  if(t<1)lift=Math.max(lift,hand)
  else if(t<1.6)settle=hand
  else retug=Math.max(retug,hand)
 }
 console.log({lift,settle,retug})
 assert(Math.min(lift,retug)>settle+.09)
 const arriving={...player,origin25:0}
 let prevHand
 for(let j=0;j<fps;j++){
  arriving.elapsed=j/fps
  const step=j>=.6*fps
  run[i](0,0,step?-.0001:0,0,0,step?.1:0,0,()=>0,dt,false,.3,null,-1,0,null,true,arriving)
  const hand=pose[i]().limbs[1].glove.position
  if(step)assert(hand.distanceTo(prevHand)<.10*60/fps,'interrupted strap pull snaps')
  prevHand=hand.clone()
 }
 let gap=0
 for(let j=0;j<fps;j++){
  const t=j/fps
  run[i](0,0,0,0,0,0,0,()=>0,dt,false,.24,null,-1,0,{role:'eat',kind:1,t},true,player)
  roots[i].updateMatrixWorld(true)
  const {neck,supplies7}=pose[i]()
  if(t>.44&&t<.61){
   const lip=new T.Vector3(0,.636,-.185).sub(neck.position).applyMatrix4(neck.matrixWorld)
   const top=new T.Vector3(0,.146,0).applyMatrix4(supplies7[1].matrixWorld)
   gap=Math.max(gap,lip.distanceTo(top))
  }
 }
 assert(gap<.015,'bottle misses the lips')
}
