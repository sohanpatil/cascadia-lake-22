// A single listener for the shared camera. No audio nodes until a user starts a hike.
const trailAudio=window.trailAudio=(()=>{
 const api={ctx:null,master:null,muted:false,steps:0,change,toggle,step,cue,update}
 let disabled=false,ctx,bank,beds=[],timer,active=false,right=1,forward=0,last=-1
 let lastCall27=-1,lastBird29=-1,lastClock29=-1
 const shots=new Set(),random=Math.random
 const limit=x=>Math.max(-1,Math.min(1,x))
 function pcm(data){
  const raw=atob(data),b=ctx.createBuffer(1,raw.length/2,24000),a=b.getChannelData(0)
  for(let i=0,j=0;i<a.length;i++,j+=2)a[i]=((raw.charCodeAt(j)|raw.charCodeAt(j+1)<<8)<<16>>16)/32768
  return b
 }
 function init(){
  ctx=api.ctx=new AudioContext()
  api.master=ctx.createGain();api.master.gain.value=0;api.master.connect(ctx.destination)
  bank={rain:pcm(field15.rain),river:pcm(field15.river),boots:field15.steps.map(pcm)}
  const air=bank.air=ctx.createBuffer(1,16800,24000),noise=air.getChannelData(0)
  let low=0,high=0
  for(let i=0;i<noise.length;i++){
   const x=random()*2-1
   low+=(x-low)*.083;high+=(x-high)*.43
   noise[i]=high-low
  }
  const croak=bank.croak=ctx.createBuffer(1,11400,24000),wave=croak.getChannelData(0)
  let phase=0,throat=0
  for(let i=0;i<wave.length;i++){
   const t=i/wave.length
   phase+=.0002618*(448-178*t+28*Math.sin(8*t)+18*Math.sin(68*t))
   throat=.61*throat+.39*noise[i]
   wave[i]=Math.sin(t*Math.PI)**1.4*(.36*Math.sin(phase+throat)+.19*Math.sin(phase*2)+throat*.77)*(.72+.28*Math.sin(t*156))
  }
  // A short, sweeping bird call and a handful of dry leaf transients.
  // Reuse these two samples across the whole hike, including on Metal.
  const trill=(bank.trill=ctx.createBuffer(1,4360,24000)).getChannelData(0)
  const leaves=(bank.leaves=ctx.createBuffer(1,10740,24000)).getChannelData(0)
  phase=0
  for(let i=0;i<trill.length;i++){
   const u=i/trill.length
   phase+=.0002618*(3290+530*Math.sin(5.6*u)-980*u+90*Math.sin(37*u))
   trill[i]=Math.sin(Math.PI*u)**2*(.47*Math.sin(phase)+.057*Math.sin(phase*2)+.09*noise[i])
  }
  for(let i=0;i<leaves.length;i++){
   const u=i/leaves.length
   leaves[i]=noise[i]*Math.sin(Math.PI*u)**1.6*(.64+.26*Math.sin(51*u)+.15*Math.sin(139*u))
  }
  // A short wood resonance and the hard transient of a carbide pole tip.
  for(const [id,hz,decay] of [['wood',142,28],['tip',1350,98]]){
   const b=bank[id]=ctx.createBuffer(1,4800,24000),a=b.getChannelData(0)
   for(let i=0;i<a.length;i++){
    const t=i/24000,u=6.283185*hz*t
    a[i]=Math.exp(-decay*t)*(.47*Math.sin(u)+.25*Math.sin(u*2.41)+.24*(random()-.5))
   }
  }
  for(const [name,rate,offset,pan] of [['rain',1,0,-.47],['rain',.91,7,.56],['river',1,0,.6],['river',.79,5,-.12]]){
   beds.push(voice(bank[name],0,rate,pan,0,offset,true))
  }
 }
 function voice(buffer,volume,rate,pan,delay=0,offset=0,loop=false,cut=0){
  const src=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner()
  src.buffer=buffer;src.playbackRate.value=rate;src.loop=loop
  g.gain.value=volume;p.pan.value=limit(pan)
  if(cut){
   const f=ctx.createBiquadFilter();f.frequency.value=cut;f.Q.value=-3;src.connect(f);f.connect(g)
  }else src.connect(g)
  g.connect(p);p.connect(api.master)
  if(!loop){shots.add(src);src.onended=()=>shots.delete(src)}
  src.start(ctx.currentTime+delay,offset)
  return {src,level:g.gain,pan:p.pan}
 }
 function change(next){
  if(disabled)return
  active=next==='play'&&!api.muted
  if(active&&!ctx){
   try{init()}catch(e){
    ctx?.close().catch(()=>{});ctx=api.ctx=api.master=bank=null;beds=[]
    disabled=api.muted=true;active=false;labels();return
   }
  }
  if(!ctx)return
  clearTimeout(timer)
  const t=ctx.currentTime
  // Only the game bus changes. Leave system volume and external playback alone.
  api.master.gain.setTargetAtTime(active?(typeof musicMix34!=='undefined'&&musicMix34 ? .56 : 1):0,t,.014)
  if(active){
   ctx.resume().catch(()=>{});last=-1
  }else{
   for(const s of shots)s.stop(t+.065)
   shots.clear()
   timer=setTimeout(()=>{if(!active)ctx.suspend().catch(()=>{})},180)
  }
 }
 function labels(){
  const status=disabled?'Unavailable':api.muted?'Off':'On'
  for(const id of ['soundState','packSound'])document.getElementById(id).textContent=status+(disabled?'':' · M')
 }
 function toggle(){
  if(disabled)return
  api.muted=!api.muted;change(state)
  labels()
  if(state==='play')notify(api.muted?'Sound off':'Sound on',.85,player)
 }
 function update(angle,x,z,wet){
  if(!active||!ctx||!bank||ctx.currentTime-last<.08)return
  last=ctx.currentTime;right=Math.cos(angle);forward=Math.sin(angle)
  const d=Math.abs(path(z)+5.7-x),water=.055+.21/(1+.069*d*d),rain=.216*Math.sqrt(wet)
  const aim=(a,v)=>a.setTargetAtTime(v,last,.17)
  // Give footsteps and recovery cues more room than wind and running water.
  const bed34=typeof musicMix34!=='undefined'&&musicMix34 ? .46 : 1
  if(elapsed<lastClock29){lastCall27=-1;lastBird29=-1}
  lastClock29=elapsed
  const flight=Math.floor(elapsed/79),phase27=flightTime29(elapsed)
  if(phase27>4.35&&phase27<4.85&&lastCall27!==flight){
   lastCall27=flight;const pan=ravenDirection29[flight%5]*right
   voice(bank.croak,.093,.83,-.55*pan)
   if(flight%3!==1)voice(bank.croak,.061,.92,.24*pan,.67)
  }
  const visit=Math.floor(elapsed/24),within=elapsed%24-11-7*Math.sin(visit*2.36)
  if(within>=0&&within<.65&&visit!==lastBird29&&!(weather.precip29>.63)&&!(phase27>=3&&phase27<8)){
   lastBird29=visit
   const pan=.74*right*Math.cos(visit*2.61)+.45*forward*Math.sin(visit*2.61)
   const rate=.92+.22*Math.sin(visit*1.35),gain=.062-.034*wet
   voice(bank.trill,gain,rate,pan)
   if(visit%3!==2)voice(bank.trill,gain*.76,rate*1.2,pan,.27)
   if(visit%4===0)voice(bank.trill,gain*.46,rate*.89,-pan,1.33)
  }
  const wind=gustClock29(elapsed)
  const gust27=.93+.15*Math.sin(wind*.62+z*.11)+.12*Math.sin(wind*.24)
  aim(beds[0].level,rain*gust27*bed34);aim(beds[1].level,rain*.73*bed34)
  aim(beds[2].level,water*bed34);aim(beds[3].level,water*.56*bed34)
  aim(beds[2].pan,limit(right*.61+forward*.28));aim(beds[3].pan,right*.22-forward*.45)
 }
 function position(p){return ((p.x-x)*right-(p.z-z)*forward)*.35}
 function step(p,X,Z,side,wet,material){
  if(!active||!bank)return
  api.steps++
  const surface=material==='stone'?'rock':material==='soil'&&wet?'mud':material||footing13(X,Z,walk(X,Z),wet,routes.at(X,Z)).label
  const rock=/rock|steps/i.test(surface),soft=/moss|mud/i.test(surface)
  const cedar=/cedar|root/i.test(surface),gravel=/gravel/i.test(surface)
  let n=cedar?[1,3,6]:gravel?[2,4,8,10]:rock?[1,3,6,9]:soft?[0,4,5,7,10]:[2,4,6,7,8,9,10]
  let i=Math.floor(random()*n.length)
  if(n[i]===p.lastBoot)i=(i+1)%n.length
  const boot=p.lastBoot=n[i],pan=position(p)+side*.105
  const vol=(.37+.092*Math.min(2.6,p.speed))*(game===1?.8:1)
  voice(bank.boots[boot],cedar?vol*.58:vol,(soft?.84:rock?1.06:.96)+random()*.11,pan,0,.055,false,cedar?1100:soft?2250:gravel?9400:rock?7700:3900)
  if(cedar)voice(bank.wood,.26,(surface==='root'?.63:.89)+random()*.19,pan,.028)
  if(p.scramble23)voice(bank.boots[3],.18,.66,pan,.036,.07,false,2800)
  if(p.exertion>.57&&ctx.currentTime>=(p.breathAt23||0)){
   // Filtered noise with a rounded attack and tail. A longer gap separates
   // exhalations during slow, braced climbs.
   p.breathAt23=ctx.currentTime+1.35+1.45*(1-p.exertion)
   const now=ctx.currentTime,{src,level:g}=voice(bank.air,0,.92+.15*random(),pan,0,0,false,1700)
   g.linearRampToValueAtTime(.16*(p.exertion-.5),now+.14)
   g.exponentialRampToValueAtTime(.001,now+.61)
  }
  if(gravel)voice(bank.boots[2],.12,1+random()*.33,pan,.12,.073)
  if(wet)voice(bank.boots[2],vol*.45,1.34,pan,.063,.07)
  if(p.poleSupport>.1&&rock)voice(bank.tip,.083,.86+.32*random(),-side*.17+position(p),.118)
 }
 function cue(p,kind){
  if(!active||!bank)return
  const pan=position(p)
  const hit=(i,v,r,d=0,c=5500)=>voice(bank.boots[i],v,r,pan,d,.055,false,c)
  if(kind==='rustle')voice(bank.leaves,.22,.83+.27*random(),pan)
  if(kind==='scuff'){hit(2,.19,.81,0,3400);hit(7,.12,1.18,.071,2200)}
  if(kind==='impact'){hit(3,.64,.47,0,650);hit(8,.36,.62,.093);hit(5,.24,.8,.24)}
  if(kind==='slip'){hit(2,.34,.59);hit(8,.29,.62,.115);hit(5,.17,.75,.23)}
  if(kind==='catch')hit(1,.36,.81)
  if(kind==='assist'){hit(0,.20,.81,0,1800);hit(2,.13,.69,.13,1100)}
  if(kind==='take'||kind==='eat'){
   hit(0,.115,1.18,0,2600);hit(2,.1,.86,.18)
   if(kind==='eat'&&p.action.kind){
    const {src,level:g}=voice(bank.river,0,1.19,pan,0,1.6),t=ctx.currentTime
    g.setValueAtTime(0,t+.48);g.linearRampToValueAtTime(.23,t+.62);g.linearRampToValueAtTime(0,t+.99)
    src.stop(t+1)
   }else hit(5,.13,1.34,.6)
  }
 }
 return api
})()
