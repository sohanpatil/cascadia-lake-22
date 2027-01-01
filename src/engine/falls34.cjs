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
const ground=(x,z)=>.05*x+.08*z
for(const fps of [30,60])for(const fallSide of [-1,1])for(const fallKind of ['back','side','trip','knee']){
 const cases=run.map((update,i)=>{
  const p={id:i,items:[2,1],fallSide,fallKind,slips:i+1}
  let impact,low=Infinity,drift=0,hand,rest
  for(let j=-5;j<=fps*2.5+2;j++){
   const f=j/(fps*2.5)
   update(0,0,0,0,0,0,0,ground,1/fps,false,0,null,f>1?-1:f,0,null,true,p)
   roots[i].updateMatrixWorld(true)
   const {limbs,body}=pose[i]()
   assert(body.matrixWorld.elements.every(Number.isFinite))
   const palm=point(limbs.find(l=>l.s===fallSide).glove)
   const free=point(limbs.find(l=>l.s!==fallSide).glove)
   low=Math.min(low,palm.y-ground(palm.x,palm.z),free.y-ground(free.x,free.z))
   if(f>=.37&&f<.49){
    hand??=palm
    drift=Math.max(drift,palm.distanceTo(hand))
   }
   if(j===fps)impact={free,rot:body.quaternion.clone(),gap:palm.y-ground(palm.x,palm.z)}
   rest=body.quaternion.clone()
  }
  return {...impact,drift,low,rest}
 })
 const [a,b]=cases
 const label=[fps,fallKind,fallSide].join('/')
 assert(a.free.distanceTo(b.free)>.15 && a.rot.angleTo(b.rot)>.4,label+' distinct impact')
 assert(b.low>.02 && Math.abs(b.gap-.059)<.01,label+' glove contact')
 assert(b.drift<.055,label+' planted hand stays within one palm width')
 assert(a.rest.angleTo(b.rest)<.01,label+' recovery')
}
console.log('Fall variants passed for four impacts on either side at 30 and 60 Hz')
