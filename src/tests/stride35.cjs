// Exercise held movement over the entire creek stretch. Boot the generated
// game and use its controls, terrain, weather, and co-op tether.
const assert=require('node:assert/strict'),path=require('node:path')
const dir=process.argv[2]?path.resolve(process.argv[2]):undefined
process.chdir(path.join(__dirname,'../shaders'))
const host=require('../dom24.cjs')(require('../gl24.cjs')(new Proxy({},{get:()=>()=>{}})),dir)
host.eval("renderer.render=()=>{}")
for(let i=0;i<5;i++)host.step()
host.start(false,920)
const traverse=host.eval(`({rush=false,brace=false,hz=30,pair=false,start=920,end=1320,wet=true,rig=false})=>{
 game=pair?1:0
 keys.clear();mode=1;elapsed=wet?54:0
 const a=-Math.atan2(path(-start-2)-path(-start+2),4)
 people=Array.from({length:game+1},(_,i)=>{
  const p=newPlayer(i)
  p.z=-start;p.x=path(p.z)+(pair?i?.49:-.49:0);p.y=p.stepY=walk(p.x,p.z);p.yaw=a
  keys.add(i?'KeyI':'KeyW')
  if(brace)keys.add(i?'KeyU':'Space')
  if(rush)keys.add(i?'KeyO':'ShiftLeft')
  return p
 })
 player=people[0]
 const slides=[],check=[],orig=rigs.slice()
 if(!rig)for(let i=0;i<people.length;i++)rigs[i]=()=>{}
 weather=updateWeather(elapsed,grade(-start),1)
 let t=0,high=0,loose=0,grab=0,low=1
 for(;t<(end-start)*4+15&&people.some(p=>-p.z<end);t+=1/hz){
  for(const p of people){
   if(p.slide){
    slides.push(Math.round(-p.z));catchStep(p,false)
   }
   const before=p.stumbleClock20
   move(p,1/hz)
   if(p.stumbleClock20>before)check.push(Math.round(-p.z))
   low=Math.min(low,p.balance)
   if(p.scramble23)grab++
   high=Math.max(high,p.stepUp35);loose=Math.max(loose,p.scree35)
  }
  elapsed+=1/hz
 }
 for(let i=0;i<orig.length;i++)rigs[i]=orig[i]
 return {d:people.map(p=>Math.floor(-p.z)),time:Math.round(t),high,loose,grab,low,slides,check}
}`)
for(const options of [
 {},{pair:true},{pair:true,rush:true,brace:true},
 {rush:true},{rush:true,hz:60},{rush:true,rig:true},{rush:true,pair:true},
 {rush:true,wet:false},{rush:true,pair:true,wet:false},
 {start:1048,end:1055,hz:60,rig:true}
]){
 const result=traverse(options)
 console.log(JSON.stringify({options,...result}))
 assert(result.d.every(d=>d>=(options.end||1320)))
 assert(result.high>.65&&result.grab>0)
 const n=result.slides.length
 if(options.brace||!options.rush)assert.equal(n,0)
 else if(options.wet===false)assert(n<=1)
 else {
  assert(result.loose>.65)
  assert(n<=3&&result.check.length>0)
  if(!options.pair){
   assert(n>=1)
   for(let i=1;i<n;i++)assert(result.slides[i]-result.slides[i-1]>10)
  }
 }
}
