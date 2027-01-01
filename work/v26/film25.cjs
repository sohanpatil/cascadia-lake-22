const {chromium}=require('playwright-core'),fs=require('fs')
;(async()=>{let b=await chromium.launch({headless:true,channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1280,height:720}})
p.on('pageerror',e=>console.log(e.stack))
await p.goto('file://'+require('path').resolve('Full25.html'),{timeout:90000})
await p.waitForFunction(()=>document.querySelector('#load').hidden,null,{timeout:60000})
const v=await p.evaluate(async()=>{
 const wait=d=>new Promise(r=>setTimeout(r,d)),out=document.createElement('canvas')
 out.width=1280;out.height=720
 const ctx=out.getContext('2d',{alpha:false}),draw=renderer.render.bind(renderer)
 let previous=-100,images=0
 renderer.render=(...a)=>{draw(...a);let now=performance.now();if(now-previous>28){ctx.drawImage(renderer.domElement,0,0);previous=now;images++}}
 function shot(d,duo){
  game=duo;reset();begin();keys.clear();tracking=false
  for(let q of people){q.z=-d;q.x+=path(q.z);q.y=q.stepY=walk(q.x,q.z)}
  x=path(-d);y=grade(-d);z=-d;trailAudio.change('play')
 }
 let cut=0,link=0
 shot(0,0);await wait(620)
 const tap=trailAudio.ctx.createMediaStreamDestination();trailAudio.master.connect(tap)
 const stream=out.captureStream(30);stream.addTrack(tap.stream.getAudioTracks()[0])
 const chunks=[],rec=new MediaRecorder(stream,{mimeType:'video/mp4;codecs=avc1.42001f,mp4a.40.2',videoBitsPerSecond:10500000})
 rec.ondataavailable=e=>chunks.push(e.data)
 const done=new Promise(r=>rec.onstop=r)
 let recovered=false,slipped=false
 rec.start()
 const frame=()=>new Promise(requestAnimationFrame),start=await frame()
 for(let now=start;now-start<30000;now=await frame()){
  let s=(now-start)/1000
  keys.clear()
  if(s>=5&&cut===0){cut++;shot(956,1)}
  if(s>=10&&cut===1){cut++;shot(1111,0)}
  if(s>=14&&cut===2){cut++;shot(2598,0)}
  if(s>=18&&cut===3){cut++;shot(4195,1)}
  if(s>=23&&cut===4){cut++;shot(5315,0)}
  keys.add('KeyW')
  if(game===1)keys.add('KeyI')
  if(cut===0){
   if(s>.6&&s<3.6)keys.add('ShiftLeft')
   look=.13*Math.sin(s*1.14);pitch=.11*Math.sin(s*.61)
  }else if(cut===1){
   look=-.2*Math.sin((s-5)*.63);pitch=-.065
  }else if(cut===2){
   look=-.54*Math.sin((s-10)*.77);pitch=.085
  }else if(cut===3){
   look=.17+.39*Math.sin((s-14)*.74);pitch=.17
  }else if(cut===4){
   look=.14+.48*Math.sin((s-18)*.61);pitch=.12
  }else{
   const pan=Math.min(1,(s-23)/4.6);look=.11+1.42*pan*pan*(3-2*pan);pitch=.04+.34*pan
  }
  for(let q of people)if(q.slide&&q.window-q.slideTime>.5){slipped=true;const code=counterKeys(q)[q.slide<0?1:0];onkeydown({code,target:document});onkeyup({code});recovered=true}
 }
 rec.stop();await done;stream.getTracks().forEach(t=>t.stop())
 let bytes=new Uint8Array(await new Blob(chunks).arrayBuffer()),s=''
 for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return {data:btoa(s),images,link,slipped,recovered,z,steps:trailAudio.steps}
})
let bytes=Buffer.from(v.data,'base64');delete v.data;fs.writeFileSync('Lake22-Gameplay.mp4',bytes);console.log(v,bytes.length)
let i=0,frames=[];while((i=bytes.indexOf('trun',i+1))>=0)frames.push(bytes.readUInt32BE(i+8));console.log(frames.slice(0,14))
}finally{await b.close()}})()