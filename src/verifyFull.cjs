const {chromium}=require('playwright-core'),fs=require('fs');
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling']})
try{
const p=await b.newPage({viewport:{width:1280,height:800}})
let errors=0
p.on('pageerror',e=>{if(errors++<4)console.log(e.stack?.slice(0,730))})
p.on('console',m=>{if(m.type()!=='warning')console.log(m.text().slice(0,1100))})
await p.goto('file://'+__dirname+'/Full25.html')
await p.waitForFunction(()=>document.getElementById('load').hidden,null,{timeout:25000})
console.log(await p.evaluate(()=>{window.requestAnimationFrame=()=>{};return [gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),performance.now()]}))
await p.waitForTimeout(220)
await p.screenshot({path:'packfull.jpg'})
await p.evaluate(()=>{begin()})
for(const d of process.argv.slice(2).map(Number)){
let [jpg,info]=await p.evaluate(d=>{
for(let q of people){q.z=-d;q.x=path(-d);q.y=q.stepY=walk(q.x,q.z)}
look=[4550,5050,5320].includes(d)?1.35:0;pitch=look?.29:0;tracking=false
for(let k=0;k<3;k++)tick(last+16.667)
return [renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1],[renderer.info.render.triangles,renderer.info.render.calls,renderer.info.memory.geometries,state,z]]
},d)
console.log(d,info)
fs.writeFileSync('scene'+d+'.jpg',Buffer.from(jpg,'base64'))
}
if(process.env.DISTANCE)await p.evaluate(fs.readFileSync('integrated25.js','utf8'));else await p.evaluate(fs.readFileSync('simulate25.js','utf8'))
if(errors)throw Error(errors+" browser exceptions")
}finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})
