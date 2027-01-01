// One local slot per noncompetitive mode. A race is always played continuously.
function checkpoints23(){
 const fields=['shoe25','x','z','yaw','phase','balance','health','cap','energy','exertion','resting','assists','slips','catches','peakLoad','hurtSide','downhill20','stepDist','stopLoad','speed','yawRate','stepY','stumbleClock20','stumbleDelay20','stumble20','stumbleSide20','y']
 const slot=g=>'trek25-'+g
 const read=(g,candidate)=>{
  try{
   const save=JSON.parse(candidate??localStorage.getItem(slot(g)))
   if(!save||save.version!==23||save.game!==g||![0,1].includes(g)||![0,1,2].includes(save.mode)||!Number.isFinite(save.elapsed)||save.elapsed<0||save.elapsed>1e7||typeof save.run!=="string"||typeof save.sheltered!=='boolean')return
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
 const valid=()=>game!==2&&people.every(p=>p.health&&p.energy>0&&!p.busy&&!p.assist23&&!p.fall&&!p.slide&&!p.regroup&&!p.recover&&p.balance>.24)
 let milestone=0,run=null,retryAfter=0
 function save(){
  if(!valid())return false
  const data={game,mode,version:23,elapsed,shared,sheltered,run,people:people.map(q=>{
   const p={items:q.items,rest21:!!q.rest21}
   for(const f of fields)p[f]=q[f]
   return p
  })}
  try{
   const encoded=JSON.stringify(data)
   if(read(game,encoded)?.run!==run)return false
   localStorage.setItem(slot(game),encoded)
   return read(game)?.run===run
  }catch{return false}
 }
 function menu(){
  const button=el('continue23'),v=game===2?null:read(game)
  button.hidden=!v
  if(v)button.textContent='Continue '+(game?'together':'solo')+' · '+modes[v.mode].name+' · '+distance(v.people)+' m'
  setText('saveHint23',game===2?'Races start fresh.':v?'A new save or 50 m checkpoint replaces this hike.':'Autosave every 50 m with steady footing and enough supplies. Esc to save manually.')
 }
 const oldPack=updatePack,oldBegin=begin,oldFinish=finish,oldShow=show
 updatePack=()=>{oldPack();menu()}
 begin=function(next=false){
  const ready=state==='pack'&&el('load').hidden
  oldBegin(next);retryAfter=0
  if(ready&&state==='play'){milestone=0;run=Date.now()+'-'+game}
 }
 el('go').onclick=()=>begin()
 finish=function(success){
  if(game!==2&&success&&read(game)?.run===run){try{localStorage.removeItem(slot(game))}catch{}}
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
  if(next==='pause'){pause();el('pause').querySelector('.panel').scrollTop=0}
 }
 el('save23').onclick=()=>{
  if(state!=='pause')return
  const ok=save()
  setText('saved23',ok?'Saved at '+distance(people)+' m on this device.':'Unable to save. Check local storage.')
 }
 el('continue23').onclick=()=>{
  const v=read(game)
  if(state!=='pack'||!v||!el('load').hidden)return
  mode=v.mode;begin()
  elapsed=v.elapsed;sheltered=v.sheltered;shared=v.shared;run=v.run
  for(const p of people){
   const src=v.people[p.id]
   for(const f of fields)p[f]=src[f]
   p.items=src.items.slice();p.items.owner=p.id;p.rest21=!!src.rest21
   p.arrived=p.z<=-LENGTH21;p.y=src.y
   p.bias=packBias(p.items);p.elapsed=elapsed;p.footing=null
  }
  milestone=Math.floor(distance(people)/50)
  weather=updateWeather(elapsed);tracking=false;timeBank=0;last=performance.now()
  notify('Hike resumed · '+distance(people)+' m',2)
 }
 menu()
 return ()=>{
  if(state!=='play'||game===2)return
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
