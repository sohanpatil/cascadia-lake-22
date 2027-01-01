const fs=require('fs'),{chromium}=require('playwright-core')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>console.log(e.stack.slice(0,480)))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,450))})
const key='e.__webglTexture=s[o].texture}'
let src=fs.readFileSync('Full25.html','utf8')
if(!src.includes(key))throw Error('no texture hook')
src=src.replace(key,'e.__webglTexture=s[o].texture,e.__webglTexture.threeID=n.id}')
fs.writeFileSync('export26.html',src)
await p.addInitScript({content:fs.readFileSync('tex24.js','utf8')+`
window.bins=new Map();window.ids={};window.progs=[]
const get=HTMLCanvasElement.prototype.getContext
HTMLCanvasElement.prototype.getContext=function(...args){
 const g=get.apply(this,args)
 if(args[0]==='webgl2'&&g&&!g.ready26){
  g.ready26=true
  const id=captureTextures24(g,(name,buf)=>bins.set(name,buf))
  window.collect=()=>id.flush()
  const link=g.linkProgram.bind(g),bind=g.bindTexture.bind(g)
  g.bindTexture=function(kind,t){bind(kind,t);if(kind===g.TEXTURE_2D&&t&&t.threeID!=null)ids[t.threeID]=id(t)}
  g.linkProgram=function(p){
   link(p)
   const meta={attributes:[],uniforms:[]}
   for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_ATTRIBUTES);i++){
    const {name,type,size}=g.getActiveAttrib(p,i)
    meta.attributes.push({name,type,size,location:g.getAttribLocation(p,name)})
   }
   for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){
    const {name,type,size}=g.getActiveUniform(p,i)
    meta.uniforms.push({name,type,size})
   }
   const shaders={}
   for(const sh of g.getAttachedShaders(p))shaders[g.getShaderParameter(sh,g.SHADER_TYPE)===g.VERTEX_SHADER?'vert':'frag']=g.getShaderSource(sh)
   progs.push({meta,shaders})
  }
 }
 return g
}`})
await p.goto('file://'+process.cwd()+'/export26.html')
await p.waitForFunction(()=>document.getElementById('load').hidden,null,{timeout:25000})
await p.evaluate(()=>{window.requestAnimationFrame=()=>{}})
await p.waitForTimeout(180)
const {list,tid}=await p.evaluate(()=>{
 game=1;reset();begin()
 for(let d of [0,8,100,965,1120,2600,3890,4200,5010,7100,9235]){
  for(const q of people){q.z=-d;q.x=path(q.z)+(q.id?.48:-.48);q.y=q.stepY=walk(q.x,q.z)}
  tracking=false;tick(last+17)
 }
 for(let node of rigNodes)node.traverse(o=>{if(o.isMesh){o.visible=true;o.frustumCulled=false}})
 renderer.render(scene,cam)
 for(let o of [prints,spray,scene.getObjectByName('Boot displacement')]){o.visible=true;o.frustumCulled=false;o.geometry.setDrawRange(0,1)}
 renderer.render(scene,cam)
 return {list:progs,tid:ids}
})
console.log('programs',list.length,'textures',Object.keys(tid).length)
const info=JSON.parse(fs.readFileSync('shaders/glinfo.json'))
const match=(i,s)=>['vert','frag'].every(ext=>fs.readFileSync('shaders/p'+i+'.'+ext,'utf8')===s[ext])
const prev=JSON.parse(fs.readFileSync('shaders/textures.json'))
for(let k in tid)if(prev[k]!==tid[k])console.log('missing',k,tid[k])
for(let {shaders,meta} of list){
 if(info.some((_,i)=>match(i,shaders)))continue
 const i=info.length;info.push(meta)
 for(let ext in shaders)fs.writeFileSync('shaders/p'+i+'.'+ext,shaders[ext])
 console.log('new',i)
}
fs.writeFileSync('shaders/glinfo.json',JSON.stringify(info))
}finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,560));process.exitCode=1})
