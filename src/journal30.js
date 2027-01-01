// One record per outing. A checkpoint holds only a reference and its rain clock.
// A photo can outlive the checkpoint, even if the hike was never completed.
const journal30=(()=>{
 const keyPattern=/^journal30-\d{1,16}-\d{1,10}$/
 const browser=typeof document.getElementById('album30')?.showModal==='function'
 let key,expected,photos=[],rain=0,pending=false,feedback='',until=0,recap='',arrival=0
 // Intervals are half-open and coalesced. Replaying a section cannot
 // claim the same ascent twice or award a landmark skipped in the map.
 let from33=null,seen33=[]
 const station33=n=>Number.isInteger(n)&&n>=0&&n<=10200
 const validRanges33=a=>Array.isArray(a)&&a.length<=5100&&a.every((r,i)=>Array.isArray(r)&&r.length===2&&r.every(station33)&&r[0]<r[1]&&(!i||r[0]>a[i-1][1]))
 const validTrip33=s=>station33(s.from33)&&s.from33<10200&&validRanges33(s.seen33)
 function covered33(){
  const ranges=[],end=Math.floor(progress())
  for(const [a,b] of [...seen33,[from33??player.origin25,end]].sort((a,b)=>a[0]-b[0])){
   if(b<=a)continue
   const tail=ranges[ranges.length-1]
   if(tail&&tail[1]>=a)tail[1]=Math.max(b,tail[1])
   else ranges.push([a,b])
  }
  return ranges
 }
 const metres33=ranges=>ranges.reduce((n,[a,b])=>n+b-a,0)
 const imageOK=p=>p&&Number.isFinite(p.at)&&p.at>=0&&p.at<=10200&&typeof p.image==='string'&&p.image.length<450000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(p.image)
 function decode(raw){
  try{
   const r=JSON.parse(raw)
   if(r&&(r.sections33===undefined||validRanges33(r.sections33))&&[r.date,r.origin,r.distance,r.gain,r.seconds,r.rain,r.falls,r.rescues].every(n=>Number.isFinite(n)&&n>=0)&&
    r.origin+r.distance<=10200&&typeof r.party==='string'&&typeof r.complete==='boolean'&&Array.isArray(r.moments)&&r.moments.every(m=>typeof m==='string')&&
    Array.isArray(r.photos)&&r.photos.length<=3&&r.photos.every(imageOK))return r
  }catch{}
 }
 function begin(saved){
  if(browser)el("snap30").hidden=true
  from33=null;seen33=[]
  if(saved&&validTrip33(saved)){from33=saved.from33;seen33=saved.seen33}
  photos=[];rain=until=0;pending=false;feedback=recap='';arrival=saved?0:1
  key='journal30-'+Date.now()+'-'+Math.floor(Math.random()*1e9);expected=null
  if(saved&&typeof saved.key==='string'&&keyPattern.test(saved.key)){
   if(Number.isFinite(saved.rain))rain=clamp(saved.rain,0,elapsed)
   try{
    const raw=localStorage.getItem(saved.key),r=decode(raw)
    if(r&&!r.complete&&(r.slot33??r.origin)===player.origin25&&r.party===party()){
     key=saved.key;expected=raw;photos=r.photos
    }
   }catch{}
  }
 }
 const party=()=>game===1?'Orange + Blue':game===2?(leg?'Blue':'Orange')+' · Race':'Orange'
 const progress=()=>clamp(-Math.max(...people.map(p=>p.z)),0,10200)
 function record(complete){
  const sections=covered33(),origin=Math.min(player.origin25,sections[0]?.[0]??10200)
  let gain=0
  for(const [start,end] of sections)for(let d=start;d<end;d+=5)gain+=Math.max(0,grade(-Math.min(end,d+5))-grade(-d))
  const falls=people.reduce((s,p)=>s+p.slips,0),rescues=people.reduce((s,p)=>s+p.assists,0)
  const moments=journey25.landmarks.filter(([at])=>sections.some(([a,b])=>at>=a&&at<=b)&&[965,1120,3325,4200,5200,6000,9235].includes(at)).map(a=>a[1])
  if(people.some(p=>p.rest21))moments.push('Trailside rest')
  if(rescues)moments.push('Partner rescue')
  if(sheltered)moments.push('Shared shelter')
  return {date:Date.now(),origin,distance:metres33(sections),...(from33===null?{}:{slot33:player.origin25,sections33:sections}),gain:Math.round(gain),seconds:Math.round(elapsed),party:party(),falls,rescues,rain:Math.round(rain),moments,photos,complete}
 }
 function persist(r){
  try{
   if(localStorage.getItem(key)!==expected)return false
   const raw=JSON.stringify(r)
   // Leave headroom for all 34 independent save slots.
   if(browser){
    let size=raw.length
    for(let i=0;i<localStorage.length;i++){
     const k=localStorage.key(i)
     if(k!==key&&keyPattern.test(k))size+=(localStorage.getItem(k)||'').length
    }
    if(size>3900000)return false
   }
   localStorage.setItem(key,raw)
   expected=raw
   return true
  }catch{return false}
 }
 function note(s){
  if(lens31.active)return lens31.note(s)
  feedback=s;until=elapsed+2
  if(browser){
   const toast=el('snap30')
   toast.textContent=s;toast.hidden=false
  }
 }
 function take(image){
  pending=false
  const p={at:Math.round(progress()),image}
  if(!imageOK(p))return note('Photo unavailable')
  photos.push(p)
  if(!persist(record(false))){photos.pop();return note('Couldn’t save photo')}
  note('Photo  '+photos.length+' / 3')
 }
 function render(){
  if(!pending||!browser)return
  try{
   const c=document.createElement('canvas'),src=renderer.domElement
   c.width=640;c.height=Math.round(640*clamp(src.height/src.width,.25,1.8))
   c.getContext('2d').drawImage(src,0,0,c.width,c.height)
   take(c.toDataURL('image/jpeg',.84))
  }catch{take('')}
 }
 function finish(ok){
  pending=false
  const r=record(ok)
  const saved=(ok||photos.length)&&persist(r)
  recap='↑ '+r.gain+' m  ·  '+photos.length+' photo'+(photos.length===1?'':'s')+(saved?'  ·  Journal at trailhead':ok?'  ·  Journal unavailable':'')
  if(browser){
   el('recap30').textContent=recap
   el('cover30').hidden=!photos.length
   if(photos.length)el('cover30').src=photos[photos.length-1].image
  }
 }
 function advance(dt){
  if(weather.precip29>.1)rain+=dt
  if(people.some(p=>Math.abs(p.speed)>.1||p.slide)||look||pitch)arrival=Math.max(0,arrival-2*dt)
  if(feedback&&elapsed>=until){feedback='';if(browser)el('snap30').hidden=true}
 }
 function snap(){
  if(state!=='play'||pending)return
  if(photos.length>=3)return note('All 3 photos saved')
  pending=true
 }
 return {begin,finish,snap,advance,render,take,decode,keyPattern,cancel(){pending=false},
  validTrip33,metres33:()=>metres33(covered33()),get moved33(){return from33!==null},
  plan33:d=>({key,rain,from33:d,seen33:covered33()}),
  move33:s=>{from33=s.from33;seen33=s.seen33;arrival=0;pending=false;feedback='';if(browser)el('snap30').hidden=true},
  checkpoint:()=>({key,rain,...(from33===null?{}:{from33,seen33})}),get pending(){return pending},
  get feedback(){return feedback},get recap(){return recap},
  get opening(){return arrival*(1-smooth21(0,2.8,elapsed))}}
})()
