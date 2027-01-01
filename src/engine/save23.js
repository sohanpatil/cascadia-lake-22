// One local slot per noncompetitive mode. A race is always played continuously.
function canSeek33(){return !!checkpoints23.canSeek33?.()}
function seek33(d){return checkpoints23.seek33?.(d)??false}
function checkpoints23(){
 const fields=['shoe25','x','z','yaw','phase','balance','health','cap','energy','exertion','resting','assists','slips','catches','peakLoad','hurtSide','downhill20','stepDist','stopLoad','speed','yawRate','stepY','stumbleClock20','stumbleDelay20','stumble20','stumbleSide20','y']
 const slot=g=>'trek25-'+g
 const read=(g,candidate,origin=startStation25())=>{
  try{
   const save=JSON.parse(candidate??localStorage.getItem(slot(g)))
   if(!save||save.version!==23||save.game!==g||![0,1].includes(g)||![0,1,2].includes(save.mode)||!Number.isFinite(save.elapsed)||save.elapsed<0||save.elapsed>1e7||typeof save.run!=="string"||typeof save.sheltered!=='boolean')return
   if(save.journal30?.from33!==undefined&&!journal30.validTrip33(save.journal30))return
   const pair=(v,fn)=>Array.isArray(v)&&v.length===2&&v.every(fn)
   if(!pair(save.shared,k=>[-1,0,1].includes(k))||!Array.isArray(save.people)||save.people.length!==g+1)return
   for(const p of save.people){
    if(!fields.every(f=>Number.isFinite(p[f])&&abs(p[f])<1e7)||!pair(p.items,v=>Number.isInteger(v)&&v>=0&&v<=4))return
    if(![0,1,2].includes(p.shoe25)||p.stepDist<0||p.stepDist>=.12||abs(p.speed)>6||abs(p.yawRate)>30||p.resting<0||p.resting>8||abs(p.stopLoad)>4||abs(p.downhill20)>4||abs(p.hurtSide)>1||abs(p.stumbleSide20)>1||abs(p.stumble20)>1||abs(p.stumbleClock20)>.46||abs(p.stumbleDelay20)>1.85||p.z< -LENGTH21||p.z>0)return
    const surface=walk(p.x,p.z)
    if(abs(surface-p.y)>2||abs(surface-p.stepY)>2)return
    const [l,r]=routes.bounds(p.z),d=p.x-path(p.z)
    if(d<l-.001||d>r+.001||p.z< -LENGTH21||p.z>0||p.health<=0||p.health>100||p.cap!==100-Math.round((100-p.health)*.56)||p.energy<=0||p.energy>p.cap||p.balance<=0||p.balance>1||p.exertion<0||p.exertion>1)return
   }
   if(g&&abs(save.people[0].z-save.people[1].z)>1.521)return
   if(save.people.some(q=>q.z> -LENGTH21))return save
  }catch{}
 }
 const distance=group=>Math.floor(-Math.max(...group.map(p=>p.z)))
 const valid=()=>game!==2&&people.every(p=>p.health&&p.energy>0&&(!p.busy||p.unpack35>0)&&!p.assist23&&!p.fall&&!p.slide&&!p.regroup&&!p.recover&&p.balance>.24)
 let milestone=0,run=null,retryAfter=0
 let resuming=false,expected28,lastSafe28,nextSample28=0,lastWrite28=-1
 const records=new WeakMap()
 checkpoints23.list28=()=>{
  const rows=[]
  for(const option of el('start25').options)for(const g of [0,1]){
   const origin=Number(option.value),key='lake22-full25-'+g+'-'+origin
   const raw=localStorage.getItem(key)
   if(raw==null)continue
   const value=read(g,raw,origin)||{unavailable:true}
   records.set(value,{key,raw});rows.push({key,game:g,origin,value})
  }
  return rows
 }
 checkpoints23.matches28=(key,value)=>{
  const entry=records.get(value)
  return !!entry&&entry.key===key&&localStorage.getItem(key)===entry.raw
 }
 checkpoints23.delete28=(key,value)=>{
  if(state!=='pack'||!checkpoints23.matches28(key,value))return false
  localStorage.removeItem(key)
  menu()
  return localStorage.getItem(key)==null
 }
 function encode28(){
  if(!valid())return false
  const data={game,mode,version:23,savedAt:Date.now(),elapsed,shared,sheltered,run,journal30:journal30.checkpoint(),people:people.map(q=>{
   const p={items:q.items,rest21:!!q.rest21}
   for(const f of fields)p[f]=q[f]
   return p
  })}
  try{
   const encoded=JSON.stringify(data)
   return read(game,encoded)?.run===run?encoded:null
  }catch{return null}
 }
 function write28(encoded){
  if(!encoded||game===2||!run)return false
  try{
   const key=slot(game)
   if(localStorage.getItem(key)!==expected28)return false
   localStorage.setItem(key,encoded)
   const stored=localStorage.getItem(key)
   if(!stored||read(game,stored)?.run!==run)return false
   expected28=stored;lastSafe28=encoded;lastWrite28=elapsed
   return true
  }catch{return false}
 }
 let initial28
 const fingerprint=()=>JSON.stringify([shared,sheltered,...people.map(p=>[p.x,p.z,p.items,p.health,p.rest21])])
 const changed=()=>lastSafe28||fingerprint()!==initial28
 // Avoid trapping a depleted party between recovery spots on close.
 function snapshot28(){
  if(!valid())return
  const stranded=people.some(q=>!q.arrived&&q.energy<1&&LENGTH21+q.z>100&&!restSites25.some(r=>r>q.rest21&&Math.abs(r+q.z)<100))
  if(stranded&&!people.some(q=>q.items.some(Boolean))&&!(game===1&&!sheltered&&shared[1]>=0))return
  return encode28()
 }
 function save(){return write28(encode28())}
 checkpoints23.canSeek33=()=>state==='pause'&&!!run&&valid()&&!people.some(p=>p.arrived)
 checkpoints23.seek33=d=>{
  if(!canSeek33()||!Number.isInteger(d)||d<0||d>=LENGTH21||d===distance(people))return false
  const pose=encode28()
  if(!pose)return false
  const data=JSON.parse(pose),Z=-d,X=path(Z),[lo,hi]=routes.bounds(Z)
  const next=people.map((q,i)=>{
   const row=data.people[i],p=newPlayer(i)
   // Keep gear, injury, weather exposure and resources. Recreate only
   // the short-lived motion state so no plant or step spans the jump.
   for(const f of fields)p[f]=row[f]
   p.items=q.items;p.bias=packBias(p.items);p.elapsed=elapsed
   Object.assign(p,{x:X+clamp(game?(i?.49:-.49):0,lo,hi),z:Z,yaw:-Math.atan2(path(Z-2)-path(Z+2),4),
    phase:0,speed:0,yawRate:0,stepDist:0,stopLoad:0,downhill20:0,stumble20:0,stumbleClock20:0,stumbleDelay20:0,stumbleSide20:0})
   p.y=p.stepY=walk(p.x,Z)
   for(const f of fields)row[f]=p[f]
   return p
  })
  data.journal30=journal30.plan33(d)
  const encoded=JSON.stringify(data)
  // Commit before changing the scene. A stale tab or failed write leaves
  // the original hikers, journal and camera untouched.
  if(!read(game,encoded)||!write28(encoded)){
   setText('saved23','Couldn’t save. Check storage or another open hike.')
   return false
  }
  journal30.move33(data.journal30)
  people=next;player=people[0];milestone=Math.floor(d/250)
  nextSample28=elapsed+.5;retryAfter=0
  x=X;z=Z;y=people.reduce((s,q)=>s+q.y,0)/people.length
  clearTracks();footIndex=0;timeBank=0;tracking=false;look=pitch=0;drag=false
  weather=climate26(elapsed);selectRange();needRedraw=true
  show('play');last=performance.now()
  return true
 }
 // Keep a safe pose in memory between durable checkpoints. A close during
 // a fall or a transfer must never serialize half of the interaction.
 checkpoints23.flush28=()=>{
  if(!run||game===2||!['play','pause'].includes(state)||elapsed===lastWrite28)return
  if(!changed())return
  const pose=snapshot28()||lastSafe28
  if(pose)return write28(pose)
 }
 if(typeof window!=='undefined'&&window.addEventListener){
  window.addEventListener('pagehide',checkpoints23.flush28)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoints23.flush28()})
 }
 function menu(){
  const button=el('continue23'),v=game===2?null:read(game)
  button.hidden=!v
  if(v)button.textContent='Continue '+(game?'together':'solo')+' · '+modes[v.mode].name+' · '+distance(v.people)+' m'
  let hint=game===2?'Races start fresh.':v?'Continue or start over.':'Saves on pause and close.'
  if(game!==2)try{localStorage.getItem(slot(game))}catch{hint='Storage unavailable. Progress won’t save.'}
  setText('saveHint23',hint)
 }
 const oldPack=updatePack,oldBegin=begin,oldFinish=finish,oldShow=show
 updatePack=()=>{oldPack();menu()}
 begin=function(next=false){
  const ready=state==='pack'&&el('load').hidden
  if(ready&&game!==2&&!resuming&&typeof window!=='undefined'&&window.confirmNew28&&!window.confirmNew28(()=>begin(next)))return
  if(ready){
   lastSafe28=null;lastWrite28=-1;nextSample28=0
   try{expected28=game===2?null:localStorage.getItem(slot(game))}catch{expected28=false}
  }
  const stamp35=Date.now()
  if(ready||next)setOuting35(stamp35)
  oldBegin(next);retryAfter=0
  if((ready||next)&&state==='play'&&!resuming)journal30.begin()
  if(ready&&state==='play'){milestone=0;run=stamp35+'-'+game;initial28=fingerprint()}
 }
 el('go').onclick=()=>begin()
 finish=function(success){
  if(game!==2&&success&&read(game)?.run===run){try{if(localStorage.getItem(slot(game))===expected28)localStorage.removeItem(slot(game))}catch{}}
  journal30.finish(success)
  run=null
  oldFinish(success)
 }
 function pause(){
  const b=el('save23')
  b.hidden=game===2;b.disabled=!valid()
  b.textContent='Save hike'
  setText('saved23',game===2?'Race progress cannot be saved.':valid()?'Saves this hike on this device.':'Finish the action or regain your footing to save.')
 }
 show=function(next){
  oldShow(next)
  if(next==='pause'){pause()
   const ok=checkpoints23.flush28()
   if(ok!==undefined)setText('saved23',ok?'Saved at '+distance(JSON.parse(lastSafe28).people)+' m':'Couldn’t save. Check storage or another open hike.')
   el('pause').querySelector('.panel').scrollTop=0}
 }
 el('save23').onclick=()=>{
  if(state!=='pause')return
  const ok=save()
  setText('saved23',ok?'Saved at '+distance(people)+' m on this device.':'Unable to save. Check local storage.')
 }
 el('continue23').onclick=()=>{
  const v=read(game)
  if(state!=='pack'||!v||!el('load').hidden)return
  mode=v.mode;resuming=true;try{begin()}finally{resuming=false}
  if(state!=='play')return
  elapsed=v.elapsed;sheltered=v.sheltered;shared=v.shared;run=v.run;setOuting35(run)
  for(const p of people){
   const src=v.people[p.id]
   for(const f of fields)p[f]=src[f]
   p.items=src.items.slice();p.items.owner=p.id;p.rest21=!!src.rest21
   p.arrived=p.z<=-LENGTH21;p.y=src.y
   p.bias=packBias(p.items);p.elapsed=elapsed;p.footing=null
  }
  journal30.begin(v.journal30||{})
  initial28=fingerprint()
  milestone=Math.floor(distance(people)/50)
  weather=updateWeather(elapsed);tracking=false;timeBank=0;last=performance.now()
  notify('Hike resumed · '+distance(people)+' m',2)
 }
 menu()
 return ()=>{
  if(state!=='play'||game===2)return
  if(elapsed>=nextSample28){
   nextSample28=elapsed+.5
   if(changed())lastSafe28=snapshot28()||lastSafe28
  }
  const m=Math.floor(distance(people)/50)
  if(elapsed>=retryAfter&&m>milestone&&m<6&&valid()){
   // Avoid replacing a usable checkpoint just before exhaustion.
   // Estimate to the finish. Count only whole items that can be passed.
   // The optional rest pullout is excluded. Manual saves are always available when steady.
   const extra=game===1&&!sheltered&&shared[1]>=0?12:0
   const need=p=>!p||p.arrived?0:Math.max(0,Math.max(5,(LENGTH21+p.z)*.53*modes[mode].cost)-p.energy-extra)
   const first=need(people[0]),second=need(people[1])
   const food=people[0].items[0]+(people[1]?.items[0]||0)
   const water=people[0].items[1]+(people[1]?.items[1]||0)
   const value=(f,w)=>f*goods[0].restore+w*goods[1].restore
   let enough=false
   for(let f=0;f<=food&&!enough;f++)for(let w=0;w<=water;w++){
    if(value(f,w)>=first&&value(food-f,water-w)>=second){enough=true;break}
   }
   if(!enough)return
   const ok=save()
   if(ok)milestone=m;else retryAfter=elapsed+10
   notify(ok?'Checkpoint saved · '+m*50+' m':'Storage unavailable · retry in 10 s',1.5)
  }
 }
}

function savedHikes28(){return checkpoints23.list28()}
function deleteHike28(key,value){return checkpoints23.delete28(key,value)}
