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
 for(const axis of ['side','forward','back','trail'])for(const task of axis!=='side'?['catch','climb']:['catch','climb','give','reverse','throw']){
  const yaw=axis==='forward'?-1.57:axis==='back'?1.57:0
  const spacing=task==='throw'?1.82:axis==='side'?1.01:1.314
  const ground=(x,z)=>.15*(axis==='trail'?-z:x)
  const hikers=[0,1].map(id=>({id,x:axis==='trail'?0:id*spacing,z:axis==='trail'?-id*spacing:0,y:id*spacing*.15,energy:50,cap:100,balance:.81,
    items:[2,1],exertion:.38,packLoad29:id?.83:.21,footing:{grip:.67,cross:.15}}))
  const assist=task==='catch'||task==='climb',sender=Number(task==='reverse')
  let maxGap=0,maxTransfer=0,handTravel=0,peak=0,lowest=Infinity,previous
  const duration=assist?.65:1.4
  for(let frame=-fps;frame<duration*fps+fps;frame++){
   const t=frame/duration/fps
   const active=t>=0&&t<1
   let drawn=0
   const hands=hikers.map((p,i)=>{
    const peer=hikers[1-i]
    p.assist23=active&&assist?{kind:task,role:i?'reach':'anchor',x:peer.x,y:peer.y,z:peer.z,progress29:t}:null
    const action=active&&!assist?{kind:sender,role:i===sender?'give':'take',target:peer,t}:null
    run[i](p.x,p.y,p.z,yaw,0,0,0,ground,dt,false,.34,null,-1,0,action,true,p)
    roots[i].updateMatrixWorld(true)
    const rig=pose[i]()
    drawn+=rig.supplies7.filter(s=>s.visible).length
    const hand=rig.limbs.find(l=>l.s===(i?-1:1))
    for(const obj of [hand.arm,hand.glove,hand.sleeve,rig.body,rig.bag,...rig.supplies7])assert(obj.matrixWorld.elements.every(Number.isFinite))
    return point(hand.glove)
   })
   assert(drawn<=1,'only one hiker should draw the shared object')
   if(t>=.4&&t<=.61){
    maxGap=Math.max(maxGap,hands[0].distanceTo(hands[1]))
    if(!assist){
     assert.equal(drawn,1)
     const item=point(pose[sender]().supplies7[sender])
     maxTransfer=Math.max(maxTransfer,Math.min(...hands.map(hand=>hand.distanceTo(item))))
    }
   }
   if(t>.21&&t<.92){peak=Math.max(peak,hands[0].y);lowest=Math.min(lowest,hands[0].y)}
   if(previous)handTravel=Math.max(handTravel,previous.distanceTo(hands[0])/dt)
   previous=hands[0]
  }
  console.log({fps,axis,task,maxGap,maxTransfer,handTravel,vertical:peak-lowest})
  if(assist)assert(maxGap<.10,'partner wrists must meet')
  else if(task!=='throw')assert(maxTransfer<.14,'no midair toss at arm’s length')
  if(task==='catch')assert(peak-lowest>.06,'arms must take the load')
 }
}

// Verify the pack's original two spare pose channels only move the
// loose webbing. The backpack, buckles and bottle stay rigid.
const outfit=roots[0].getObjectByName('Trail outfit')
const {position,delta19}=outfit.geometry.attributes
const start=position.count-pose[0]().bag.geometry.attributes.position.count
const tails=[0,0]
for(let j=start;j<position.count;j++)if(delta19.getX(j)){
 assert(position.getY(j)<.155&&position.getZ(j)>.36)
 tails[Number(position.getX(j)>0)]++
}
console.log({tails})
assert(tails.every(t=>t>20&&t<=80))

// A loaded pack should continue to settle after a descent, and the
// climber's torso should tip forward relative to a downhill stance.
function traverse(grade,load,energy){
 const p={id:0,items:[2,1],energy,cap:100,exertion:.55,packLoad29:load,footing:{grip:.66,cross:.06}}
 const ground=(x,z)=>-z*grade+.06*x
 let lean=0,strap=0,compression=0
 for(let frame=0;frame<210;frame++){
  const z=-frame/60
  run[0](0,ground(0,z),z,0,-z*Math.PI/.67,1,0,ground,1/60,false,.55,null,-1,0,null,true,p)
  const {body,bag}=pose[0]()
  if(frame>=90){
   lean+=body.rotation.x
   strap=Math.max(strap,Math.abs(bag.userData.tails29[0]))
   compression+=bag.position.y
  }
 }
 return {lean:lean/120,strap,compression:compression/120}
}
const up=traverse(.23,1.68,80),down=traverse(-.23,1.68,80),light=traverse(.23,.2,80),tired=traverse(.23,1.68,6)
console.log({up,down,light,tired})
assert(up.lean<down.lean-.12)
assert(up.compression<light.compression-.01)
assert(up.strap>.08&&up.strap<=1)
assert(tired.lean<up.lean-.04)
