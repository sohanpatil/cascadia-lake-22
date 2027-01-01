const fs=require('fs'),T=require('./three.js')
const canvasSpy=new Proxy({},{get:()=>()=>canvasSpy}),doc={createElement:()=>({getContext:()=>canvasSpy})}
let files=['packmodel','anatomy17','pattern17','character17','hiker','optimize18']
if(fs.existsSync('rig19.js'))files.push('rig19')
const src=files.map(x=>fs.readFileSync(x+'.js','utf8')).join('\n').replace('return function update(x,y,z,','rig.userData.get23=()=>({limbs,pelvis,body,bag,gait:pelvis.userData.gait,purchase23,helper23});return function update(x,y,z,');
const [make,opt,rig]=new Function('THREE','document',src+'\nreturn [makeHiker,optimize18,rig19]')(T,doc);
const assert=require('node:assert/strict')
for(let fps of [30,60]){
const root=[new T.Group(),new T.Group()],update=root.map((r,i)=>make(r,i>0)),state=root.map(r=>r.children[0].userData.get23)
opt(T,root);rig(T,root)
const people=[0,1].map(i=>({id:i,leadLeft20:i===1,energy:84,cap:100,balance:1,items:[2,2],exertion:.3,footing:{grip:.82,cross:.16},bias:.04}))
let n=0,maxStretch=0,maxPlant=0,maxSole=0,time=0,contact=0
const ground=(x,z)=>.12*Math.sin(z*.83)+.05*x+.052*Math.sin(x*6.3+z*4)*Math.cos(z*2)
let x=0,z=0,phase=0,dt=1/fps
for(let i=0;i<fps*30;i++){
 const t=i/fps,yaw=t<6?0:t<12?(t-6)*1.18:7.08,spd=t>16&&t<18?0:t<20?1.3:.71
 phase+=spd*dt*Math.PI/.67
 const dx=-Math.sin(yaw)*spd*dt,dz=-Math.cos(yaw)*spd*dt
 x+=dx;z+=dz
 for(let j of [0,1]){
 const p=people[j],X=x+.61*j
 Object.assign(p,{shoe25:Math.floor(t/10),slide:t>13&&t<13.86?1:0,slideTime:13.86-t,window:1,recover:t>=13.86&&t<14.32?.42:0,correction:-1,stepX:dx,stepZ:dz,resting:t>16&&t<18?t-16:0})
 const before=performance.now()
 update[j](X,ground(X,z),z,yaw,phase,spd,.1,ground,dt,t>20,.5,(ux,uy,uz,heading,side)=>{
  const pitch=state[j]().limbs.find(o=>o.s===side).start.pitch
  const closest=Math.min(...[-.076,0,.047,.162].map(v=>uy+Math.sin(pitch)*v-ground(ux-Math.sin(heading)*v,uz-Math.cos(heading)*v)))
  maxSole=Math.max(maxSole,Math.abs(closest))
  maxPlant=Math.max(Math.abs(uy-ground(ux,uz)),maxPlant);contact++
 },-1,0,null,true,p)
 time+=performance.now()-before
 root[j].updateMatrixWorld(true)
 const r=state[j]()
 assert(root[j].getObjectByName('Trail outfit'))
 for(let o of r.limbs){
  maxStretch=Math.max(maxStretch,o.thigh.scale.y,o.shin.scale.y)
  for(let q of [o.thigh,o.shin,o.arm,o.sleeve,r.body])for(let k of q.morphTargetInfluences)assert(Math.abs(k)<=1.001)
 }
 for(let q of r.gait)assert(Number.isFinite(q))
 root[j].traverse(q=>assert(q.matrixWorld.elements.every(Number.isFinite)))
 n++
 }
}
assert.equal(contact,120);assert(maxStretch<1.025);assert(maxSole<.005)
console.log("ankle pivot clearance",maxPlant)
console.log({fps,n,maxPlant,maxSole,maxStretch,contact,averagePoseMS:time/n})
}
