// Exercise both live hiker hierarchies without rendering. No gameplay or
// timing changes are needed to expose the hand and foot contact positions.
const fs=require('node:fs'),assert=require('node:assert/strict'),T=require('./three.js')
const canvas=new Proxy({},{get:()=>()=>canvas})
const document={createElement:()=>({getContext:()=>canvas})}
const files=['packmodel','anatomy17','pattern17','character17','hiker','optimize18','rig19']
const src=files.map(x=>fs.readFileSync(__dirname+'/'+x+'.js','utf8')).join('\n')
 .replace('return function update(x,y,z,','rig.userData.pose=()=>({limbs,body,bag,supplies7,helper23,passSide7});return function update(x,y,z,')
const [make,opt,batch]=Function('THREE','document',src+'\nreturn [makeHiker,optimize18,rig19]')(T,document)
const roots=[new T.Group(),new T.Group()]
const run=roots.map((r,i)=>make(r,i===1)),pose=roots.map(r=>r.children[0].userData.pose)
opt(T,roots);batch(T,roots)
const point=node=>new T.Vector3().setFromMatrixPosition(node.matrixWorld)
for(const fps of [30,60]){
 const dt=1/fps
 for(const axis of ['side','forward','rear'])for(const kind of ['trip','back','side','knee']){
 const hikers=[0,1].map(id=>({id,fallKind:id?kind:null,fallSide:1,items:[2,1],x:id*.96,y:.08*id,z:0}))
 const yaw=axis==='side'?0:axis==='forward'?-1.57:1.57
 let gap=0,min=Infinity,max=-Infinity
 for(let frame=0;frame<fps*3;frame++){
  const t=frame*dt-1.5
  const hands=hikers.map((p,i)=>{
   const peer=hikers[1-i]
   p.assist23=t>=0&&t<1?{role:i?'reach':'anchor',kind:'stand',progress29:t,x:peer.x,y:peer.y,z:peer.z}:null
   run[i](p.x,p.y,0,yaw,0,0,0,x=>x/12,dt,false,0,null,i&&t<1?(t+1.5)/2.5:-1,0,null,true,p)
   roots[i].updateMatrixWorld(true)
   const rig=pose[i]()
   return point(rig.limbs.find(l=>l.s===(i?-1:1)).glove)
  })
  if(t>=.37&&t<=.8){
   gap=Math.max(gap,hands[0].distanceTo(hands[1]))
   min=Math.min(min,hands[0].y);max=Math.max(max,hands[0].y)
  }
 }
 assert(gap<.085&&max-min>.16,"partner reach and lift")
 console.log({fps,kind,axis,gap,lift:max-min})
 }
 let extension=0
 const p={id:0,items:[2,1],bearing31:-.5,partner31:{x:.84,z:1.51,waiting:true},gust31:.84}
 for(let j=0;j<fps*3;j++){
  p.point31=Math.max(0,1.7-j/fps)
  run[0](0,0,0,0,0,0,0,()=>0,dt,false,0,null,-1,0,null,true,p)
  roots[0].updateMatrixWorld(true)
  const {limbs,body,bag}=pose[0]()
  extension=Math.max(extension,-point(limbs[1].pole).z)
  assert(body.matrixWorld.elements.every(Number.isFinite))
  assert(bag.userData.tails29)
 }
 assert(extension>1.15)
}
