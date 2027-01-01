const {chromium}=require('playwright-core'),fs=require('fs');
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
try{
const p=await b.newPage({viewport:{width:1280,height:720}})
let errors=0
p.on('pageerror',e=>{if(errors++<4)console.error(e.stack?.slice(0,600))})
p.on('console',m=>{if(m.type()!=='warning')console.log(m.text().slice(0,650))})
await p.goto('file://'+__dirname+'/Full25.html')
await p.waitForFunction(()=>document.getElementById('load').hidden,null,{timeout:20000})
console.log(await p.evaluate(()=>[gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),performance.now()]))
const N=+(process.env.FRAMES||360)
for(let g of [0,1])for(let at of process.argv.slice(2).map(Number)){
 const before=Date.now();const data=await p.evaluate(async({g,at,N})=>{
  game=g;reset();begin()
  keys.clear();keys.add('KeyW');if(g)keys.add('KeyI')
  for(let q of people){q.z=-at;q.x+=path(-at);q.y=q.stepY=walk(q.x,q.z)}
  tracking=false
  const next=()=>new Promise(r=>requestAnimationFrame(r))
  for(let i=0;i<24;i++)await next()
  let t=await next(),frames=[],start=-z;const wall0=performance.now()
  for(let i=0;i<N;i++){
   for(const q of people){
    const brace=q.id?'KeyU':'Space'
    if(q.slide||ledge22(q.x,q.z))keys.add(brace);else keys.delete(brace)
   }
   const now=await next();frames.push(now-t);t=now
  }
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4)); const wall=performance.now()-wall0;const order=frames.slice().sort((a,b)=>a-b)
  const meshes=[]
  scene.traverseVisible(o=>{if(o.isInstancedMesh)meshes.push([o.count,Math.round(o.count*(o.geometry.index?.count??o.geometry.attributes.position.count)/3)])})
  return {g,at,start,end:-z,N,wall,wallFPS:1000*N/wall,fps:1000*N/frames.reduce((a,b)=>a+b),p95:order[Math.floor(N*.95)],p99:order[Math.floor(N*.99)],max:order.at(-1),slow:order.filter(n=>n>25).length,geos:renderer.info.memory.geometries,triangles:renderer.info.render.triangles,meshes}
 },{g,at,N})
 data.commandMs=Date.now()-before;console.log(JSON.stringify(data))
}
if(errors)throw Error('WebGL errors')
}finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})
