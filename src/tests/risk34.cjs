// Run after fullbuild.py. Use the complete movement code with the graphics host stubbed.
const assert=require('node:assert/strict'),path=require('node:path')
const dir=process.argv[2]?path.resolve(process.argv[2]):undefined
process.chdir(path.join(__dirname,'../shaders'))
const gl=require('../gl24.cjs')(new Proxy({},{get:()=>()=>{}}))
const host=require('../dom24.cjs')(gl,dir),ev=host.eval
for(let i=0;i<5;i++){gl.reset24();host.step(1/60)}
host.start()
ev('mode=1;rigs[0]=()=>{}')
const probe=ev(`({d=2650,time=0,hz=60,energy=100,exertion=0,health=100,brace=false,rush=false,length=1,balance=.8,respond=false})=>{
 const z=-d,x=path(z),p=newPlayer(0),cap=100-Math.round((100-health)*.56)
 Object.assign(p,{x,z,y:walk(x,z),stepY:walk(x,z),yaw:-Math.atan2(path(z-2)-path(z+2),4),
  energy:min(energy,cap),health,cap,exertion,balance,speed:rush?2.45:1.2})
 keys.clear();keys.add('KeyW')
 if(brace)keys.add('Space')
 if(rush)keys.add('ShiftLeft')
 weather=updateWeather(time,grade(z),1)
 let m=0,grip=0,t=0,first=null,pre=null,initial=p.energy
 for(let i=0;i<30*hz;i++){
  move(p,1/hz)
  const step=Math.hypot(p.stepX,p.stepZ)
  m+=step;grip+=step*p.grip31;t+=1/hz
  if(p.slide&&!first){
   first=m
   if(respond)keys.add('Space')
  }
  if(p.fall&&!p.impact)pre=p.health
  if(p.impact||p.catches||m>=length&&!first)break
 }
 return {m,pace:m/t,loss:(balance-p.balance)/m,cost:(initial-p.energy)/m,grip:grip/m,first,pre,health:p.health,cap:p.cap,catches:p.catches,foot:p.footing.label}
}`)
// Hold the same weather at the same exposed patch of Lake 22 talus to
// isolate its effect. Compare over fixed ground distance, not frame count.
const dry=probe({}),rain=probe({time:54})
assert.equal(dry.foot,'Rock')
assert.equal(rain.foot,'Rock')
assert(dry.grip-rain.grip>.1&&rain.pace<dry.pace&&rain.cost>dry.cost&&rain.loss>dry.loss+.02)
const trek=(opts={})=>probe({time:54,length:12,...opts})
assert.equal(trek().first,null)
for(const condition of [{energy:10},{exertion:1},{health:45}]){
 const short=probe({time:54,...condition})
 assert(short.pace<rain.pace&&short.loss>rain.loss)
 const missed=trek(condition)
 assert(missed.first>1&&missed.first<12)
 assert.equal(missed.pre,condition.health??100)
 assert(missed.health<missed.pre&&missed.cap===100-Math.round((100-missed.health)*.56))
 assert(Math.abs(missed.first-trek({...condition,hz:30}).first)<.12)
}
const safe=trek({length:6,health:45,energy:10,exertion:1,rush:true,brace:true})
assert(safe.m>=6&&safe.health===45&&safe.first===null&&safe.pace<rain.pace)
const saved=trek({rush:true,respond:true})
assert(saved.first>0&&saved.catches===1&&saved.health===100)
const rushed=trek({rush:true,balance:.241}),slow=trek({balance:.241})
const log=trek({d:ev('logs30[0]'),rush:true,balance:.241})
assert(rushed.health<slow.health&&log.health<rushed.health)
assert.deepEqual(trek({rush:true,balance:.241}),rushed)
// Both expedition controls must protect the hiker even just above the
// slide threshold. The other hiker stands alongside within tether range.
for(const id of [0,1]){
 const protectedPair=ev(`(()=>{
  game=1
  rigs[1]=()=>{}
  people=[newPlayer(0),newPlayer(1)]
  for(const p of people){
   p.z=-2650;p.x=path(p.z)+(p.id?.49:-.49);p.y=p.stepY=walk(p.x,p.z)
   p.balance=.241;p.health=45;p.energy=10;p.exertion=1
  }
  weather=updateWeather(54,580,1)
  keys.clear()
  const p=people[${id}]
  for(const button of (p.id?['KeyI','KeyU','KeyO']:['KeyW','Space','ShiftLeft']))keys.add(button)
  for(let i=0;i<120;i++)move(p,1/60)
  return p.z< -2650.3&&p.balance>.95&&!p.slide&&!p.fall&&p.health===45
 })()`)
 assert(protectedPair)
}
console.log('Lake 22 traction checks passed', {dryGrip:dry.grip,wetGrip:rain.grip,dryPace:dry.pace,wetPace:rain.pace})
