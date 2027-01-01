const fs=require('fs')
process.chdir(__dirname+'/shaders')
let seed=9023;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const m=require('./metal24.node');m.init()
console.log('Preparing the 10.2 km Lake 22 trail and Metal shaders…')
const g=require('./gl24.cjs')(m)
if(!process.argv.some(a=>['--check','--tour','--silent','--no-window'].includes(a)))g.audio24=m.audio
const ui=require('./ui25.cjs'),opts=ui.options(process.argv)
if(!process.argv.some(a=>['--check','--tour','--no-window'].includes(a)))g.storage25=require('./storage25.cjs')(process.env.CASCADIA_SAVES)
const game=require('./dom24.cjs')(g),live=ui.bind(game,opts)
const camera30=game.eval('()=>journal30.pending')
const move33=game.eval(`meters=>{
 if(state!=='pause'||game===2)return false
 if(meters===Math.floor(-Math.max(...people.map(q=>q.z))))return false
 el('saved23').textContent=''
 if(seek33(meters))return true
 if(!el('saved23').textContent)el('saved23').textContent='Regain your footing or check your save.'
 return false
}`)
const develop30=game.eval('jpeg=>journal30.take(jpeg)')
function step(dt,mode=-1){
 g.reset24();game.step(dt)
 if(mode<0&&camera30()){
  const jpeg=m.end(2)
  develop30(jpeg?'data:image/jpeg;base64,'+jpeg.toString('base64'):'')
 }else m.end(mode)
}
for(let j=0;j<4;j++)step(1/60,0)
// Compact the short-lived geometry builders before the first interactive frame.
global.gc?.()
const auto=process.argv.includes('--tour'),smoke=process.argv.includes('--check'),headless=process.argv.includes('--no-window')
let pair=opts.type
let refreshRate=0
if(!headless){refreshRate=m.open(+(auto||smoke));console.log('TRAIL_READY',performance.now())}
const guard=new Int32Array(new SharedArrayBuffer(4))
const sleep=ms=>Atomics.wait(guard,0,0,ms)
const events=game.eval(`(down,up)=>{
 for(let code of up)onkeyup({code})
 for(let code of down)onkeydown({code,target:document,preventDefault(){}})
}`)
const status=game.eval(`()=>({state,leg,elapsed,alertMask:people.reduce((mask,p)=>mask|(((p.slide?1+(p.slide>0):0)|(p.braking>0?4:0)|(p.fall&&p.impact?8:0))<<(4*p.id)),0),d:-Math.max(...people.map(p=>p.z)),finished,
 text:people.filter(p=>p.slide).map(p=>(p.id?'Blue ':'Orange ')+p.info+'  ').join('')+people.map(p=>(p.id?'Blue ':'Orange ')+Math.ceil(p.health)+' HP  '+Math.ceil(p.energy)+' E  '+Math.ceil(p.balance*100)+'% balance  '+p.items.join('/')+'  '+(p.slide?'':p.info)).join('   |   ')})`)
const turn26=game.eval('(dx,dy)=>{if(lens31.active)return lens31.dragBy(dx,dy);if(state==="play"){look=clamp(look-dx*.005,-1.55,1.55);pitch=clamp(pitch-dy*.005,-.88,1.69)}}')
const pilot=game.eval(`() =>{
 const wanted=[]
 for(const q of people){
  const blue=game===1&&!!q.id
  wanted.push(blue?'KeyI':'KeyW')
  if(outcrops22.some(([at])=>Math.abs(q.z+at)<1.65))wanted.push(blue?'KeyU':'Space')
  if(q.slide&&q.window-q.slideTime>.48){let code=counterKeys(q)[q.slide<0?1:0];onkeydown({code,target:document});onkeyup({code})}
  if(q.energy<25&&!q.busy&&q.items.some(Boolean))consume(q.items[0]?0:1,q)
 }
 let phase=elapsed%36
 look=phase<6?.97*Math.sin(phase*Math.PI/3):0
 pitch=phase<6?.58*Math.sin(phase*Math.PI/6):0
 return wanted
}`)
const lensTitle=game.eval('()=>lens31.active?lens31.hints():hide&&state==="play"?"Trailward    /    Lake 22":null')
let prev=[],last=performance.now(),start=last,frame=0,mark=60,times=[],d=Number(process.argv.find(v=>v.startsWith('--at='))?.slice(5)||0)
if(!Number.isFinite(d)||d<0||d>=10200)throw Error('Start must be in 0–10199 m')
if(!live.start(d,opts.resume))process.exit(29)
mark=60*(1+Math.floor(status().d/60))
if(!auto&&!smoke){
 step(1/60)
 m.drain()
 game.eval("trailAudio.change('pause')")
}
if(smoke){
  events(['Escape'],[]);if(status().state!=='pause')throw Error('pause')
  events([],['Escape']);events(['Escape'],[]);events([],['Escape'])
  game.eval('onblur()');if(status().state!=='pause')throw Error('focus pause')
  events(['Escape'],[]);events([],['Escape'])
  if(status().state!=='play')throw Error('resume')
 }
let deadline=performance.now(),focused=false,refreshHud=-1,lastState="",lastHud="",alertMask=-1
function results(){
 m.drain()
 if(!headless)for(let k=0;k<15;k++){m.events();sleep(10)}
 const b=m.display(),shown=Array.from(new Float64Array(b.buffer,b.byteOffset,b.length/8))
 const metrics=a=>{if(!a.length)return null
 const v=a.slice().sort((x,y)=>x-y)
 return {count:v.length,fps:1000*v.length/v.reduce((x,y)=>x+y,0),p50:v[v.length>>1],p95:v[Math.floor(v.length*.95)],p99:v[Math.floor(v.length*.99)],over25:v.filter(t=>t>25).length,max:v.at(-1)}}
 if(auto&&!status().finished||smoke&&frame<Number(process.env.CASCADIA_FRAMES||600)){console.error("Benchmark incomplete");process.exitCode=1}
 const live=shown.filter(t=>t>0).sort((a,b)=>a-b)
 if(!headless&&(auto||smoke)&&live.length<2){console.error("No usable Metal presentation timing");process.exitCode=1}
 const deltas=live.slice(1).map((t,i)=>1000*(t-live[i]))
 console.log(JSON.stringify({pair,frame,wall:performance.now()-start,player:status(),cpu:metrics(times),shown:metrics(deltas),callbacks:shown.length,omitted:shown.length-live.length}))
 if((auto||smoke)&&process.env.CASCADIA_RESULT)fs.writeFileSync(process.env.CASCADIA_RESULT+'/'+(headless?'pipeline':'pacing')+'24-'+pair+'.json',JSON.stringify({times,shown}))
}
try{
 playLoop:while(true){
  const s=status(),now=performance.now()
  const hudDue=now>=refreshHud||lastState!==s.state||alertMask!==s.alertMask
  let packet=''
  if(lastState==="play"&&s.state!=="play")m.drain()
  if(hudDue){
   refreshHud=now+(s.state==='play'?66:120);lastState=s.state;alertMask=s.alertMask
   const data=JSON.stringify(live.hud())
   if(lastHud!==data){packet=data;lastHud=data}
  }
  const prompt=!auto&&!smoke&&!focused
  const input=headless?'':m.events(lensTitle()||(prompt?'Lake 22   ·   Click the trail to play':'Trailward    /    Lake 22     ·     '+Math.floor(s.d)+' m'),packet)
  if(input==='quit'){if(!auto&&!smoke&&!headless)game.eval('checkpoints23.flush28()');break}
  if(!auto&&!smoke&&!focused){
   if(input==='blur'){sleep(18);last=performance.now();deadline=last;continue}
   focused=true;game.eval("trailAudio.change('play')");last=now;deadline=now
  }
  if(auto&&pair===2&&s.state==='done'&&!s.leg){
   if(!s.finished)throw Error('First racer did not finish')
   events([],prev);prev=[];live.action('Enter');mark=60;continue
  }
  if((auto||smoke)&&(s.state==='done'||smoke&&frame>=Number(process.env.CASCADIA_FRAMES||600)||now-start>(pair===2?60000000:30000000)))break
  if(s.d>=mark){console.log('station',mark,frame,Math.round(now-start));mark+=60}
  if(auto||smoke){
   const keys=pilot()
   events(keys.filter(k=>!prev.includes(k)),prev.filter(k=>!keys.includes(k)));prev=keys
  }else for(const e of input.split(',')){
   if(!e)continue
   if(e==='blur'){if(s.state==='play')game.eval('onblur()');continue}
   if(e[0]==='!'){
    if(s.state==='pause'&&/^!\d{1,5}$/.test(e)&&Number(e.slice(1))<10200){
     if(move33(Number(e.slice(1))))last=performance.now()
     refreshHud=-1
    }
    break
   }
   if(e[0]==='@'){turn26(...e.slice(1).split(':').map(Number));continue}
   const code=e.slice(1)
   if(['Tab','KeyV'].includes(code))continue
   if(e[0]==='-'){events([],[code]);continue}
   if(live.action(code,s.state))continue
   if(code==='KeyR'&&s.state!=='play'){if((s.state==='pause'||s.state==='done')&&status().state===s.state){process.exitCode=28;break playLoop}continue}
   events([code],[])
  }
  const dt=(auto||smoke)?1/60:Math.max(.001,Math.min(.085,(now-last)/1000))
  last=now
  step(dt)
  if(s.state!=='play')sleep(24)
  frame++
  if(!headless&&(s.state!=='play'||refreshRate!==60)){
   deadline=Math.max(deadline+1000/60,performance.now()-8)
   const spare=deadline-performance.now()
   if(spare>.25)sleep(spare-.15)
  }
  times.push(performance.now()-now)
 }
}finally{if(g.audio24)m.audio(0);results()}
