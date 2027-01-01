// Web Audio subset for sound15.js. Existing PCM, weather routing, footstep
// selection and cue envelopes stay in the game. The native mixer owns its clock.
module.exports=function nativeAudio24(audio){
 const link=()=>({connect(n){this.next=n;return n}})
 return class AudioContext{
  constructor(){
   this.destination=link();this.nextId=1;this.samples=new Map();this.shots=new Set()
   this.started=false;this.closed=false;this.lastGC=-1
  }
  get currentTime(){
   const now=this.started&&!this.closed?audio(4):0
   if(now-this.lastGC>.075){
    this.lastGC=now
    for(const shot of this.shots)if(shot.until<=now){
     this.shots.delete(shot);shot.onended?.()
    }
   }
   return now
  }
  createBuffer(ch,n,hz){
   if(ch!==1||hz!==24000)throw Error('Trailward expects 24 kHz mono samples')
   const raw=new Float32Array(n)
   return {raw,getChannelData:()=>raw}
  }
  param(value,key){
   const p={value,key}
   for(const [name,op] of [['setValueAtTime',1],['linearRampToValueAtTime',2],['exponentialRampToValueAtTime',3],['setTargetAtTime',4]]){
    p[name]=(v,t,tau=0)=>{
     if(!this.closed)audio(3,new Float64Array([op,p.id||0,key,t,v,tau]))
     p.value=v;return p
    }
   }
   return p
  }
  createGain(){return {...link(),gain:this.param(1,0)}}
  createStereoPanner(){return {...link(),pan:this.param(0,1)}}
  createBiquadFilter(){return {...link(),frequency:{value:350},Q:{value:0}}}
  createBufferSource(){
   const src={...link(),playbackRate:{value:1},loop:false}
   src.start=(t=0,offset=0)=>{
    if(this.closed){src.onended?.();return}
    const filter=src.next.frequency?src.next:null,g=filter?filter.next:src.next
    const gain=g.gain,pan=g.next.pan,id=this.nextId++
    const raw=src.buffer.raw
    if(!this.samples.has(raw))this.samples.set(raw,audio(2,raw))
    const rate=src.playbackRate.value
    gain.id=pan.id=src.id=id
    audio(3,new Float64Array([0,id,this.samples.get(raw),t,offset,rate,+src.loop,gain.value,pan.value,filter?.frequency.value||0]))
    if(!src.loop){src.until=t+(raw.length/24000-offset)/rate;this.shots.add(src)}
   }
   src.stop=t=>{
    src.until=t
    if(!this.closed)audio(3,new Float64Array([5,src.id,0,t,0,0]))
   }
   return src
  }
  resume(){
   if(!this.started&&!this.closed){
    this.started=true
    if(!audio(1)){console.warn('Audio output unavailable. Continuing silently.');this.close()}
   }
   return Promise.resolve()
  }
  suspend(){return Promise.resolve()} // master gain is already ramped down
  close(){
   if(!this.closed)audio(0)
   this.closed=true;this.shots.clear();this.samples.clear()
   return Promise.resolve()
  }
 }
}
