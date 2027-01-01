// From src, node tests/shimmer32.cjs results/walk
const {chromium}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict')
const [out]=process.argv.slice(2)
fs.mkdirSync(out,{recursive:true})
const measurements={}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{let s=901;Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})
 await p.goto(require('url').pathToFileURL(process.argv[3]||'Full25.html').href)
 await p.waitForFunction(()=>el('load').hidden,null,{timeout:60000})
 await p.evaluate(()=>window.requestAnimationFrame=()=>{})
 await p.waitForTimeout(150)
 for(const spec of [[4192,0,10,.12,.1],[5315,0,12,1.24,.24],[5265,0,12,1.34,.30],[5316,0,12,-1.33,.60]]){
  const id=spec[0]
  const v=await p.evaluate(({spec})=>{
   const [d,g,t,a,h]=spec
   game=g;reset();localStorage.clear();el('start25').value=String(d===4192?4190:d===5315?5200:d===5265?2400:0);begin()
   for(const q of people){q.z=-d;q.x=path(q.z)+(game?(q.id?.49:-.49):0);q.y=q.stepY=walk(q.x,q.z);q.saturation18=t===54?.86:0}
   tracking=false;elapsed=t;look=a;pitch=h
   for(let j=0;j<36;j++)tick(last+1000/60)
   rigNodes.forEach(r=>r.visible=false)
   const gl=renderer.getContext(),w=gl.drawingBufferWidth,H=gl.drawingBufferHeight
   if(a<0)cam.rotation.set(.07,2.17,0,'YXZ') // back across the lake, shoreline at right
   let prev,shot,minAlpha=255
   const bands=[[0,.39],[.39,.53],[.53,.73]],counts=bands.map(()=>[0,0,0])
   // Track the distant half of the image. A 2 cm step at 300 m
   // projects to 0.04 pixels. Add a slight walking yaw (0.22 px/frame).
   const start=cam.position.z,yaw0=cam.rotation.y
   for(let i=0;i<31;i++){
    cam.position.z=start-i*.02;cam.rotation.y=yaw0+i*.00038
    high25(d+i*.02,x,y,elapsed);selectRange();renderer.render(scene,cam)
    const buf=new Uint8Array(w*H*4)
    gl.readPixels(0,0,w,H,gl.RGBA,gl.UNSIGNED_BYTE,buf)
    if(!i)shot=renderer.domElement.toDataURL('image/png')
    if(prev)bands.forEach(([lo,hi],j)=>{
     for(let row=Math.floor(H*lo);row<Math.floor(H*hi);row++){
      let k=4*(H-1-row)*w+4*Math.floor(w*(a<0?.56:0))
      for(let n=0;n<Math.floor(w*.44);n++,k+=4){
       minAlpha=Math.min(minAlpha,buf[k+3])
       const diff=Math.abs(prev[k+1]-buf[k+1])
       counts[j][0]+=diff;counts[j][1]+=diff>12;counts[j][2]+=diff>40
      }
     }
    })
    prev=buf
   }
   return {state,counts,image:shot,minAlpha}
  },{spec})
  assert.equal(v.state,'play')
  fs.writeFileSync(out+'/'+id+'.png',Buffer.from(v.image.split(',')[1],'base64'))
  delete v.image;measurements[id]=v;console.log(id,v.counts,v.minAlpha)
 }
 fs.writeFileSync(out+'/measurements.json',JSON.stringify(measurements))
 // Reference builds can be measured without imposing the candidate gates.
 if(!process.argv[3]){
  let changes=0
  for(const [id,v] of Object.entries(measurements)){
   assert.equal(v.minAlpha,255,'Transparent fir edges at '+id)
   changes+=v.counts[1][1]
  }
  // Four shoreline crops, 30 frame pairs each. v31 gave 112,303
  // green-channel jumps >12. Allow headroom for driver variation.
  assert(changes<35000,'Shoreline shimmer: '+changes)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
