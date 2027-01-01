const assert=require('node:assert/strict'),fs=require('fs'),T=require('./engine/three.js')
const ctx=new Proxy({},{get:()=>()=>{},set:()=>true})
const doc={createElement(){return {getContext:()=>ctx}}}
const route=require('./route25.json')
const code=fs.readFileSync('bridges25.js','utf8')
const {deck25,bridges25,grade,path,ground}=new Function('document','T','points',`
const journey25={points,length:10200,landmarks:[]}
${fs.readFileSync('land25.js','utf8')}
const tex=()=>new T.Texture()
${code}
return {deck25,bridges25,grade,path,ground}
`)(doc,T,route.points)
let scene=new T.Scene(),start=Date.now(),update=bridges25(T,scene)
let peak=0,tris=0,geo=0
for(const m of scene.children){
 assert(m.isMesh)
 for(const attr of Object.values(m.geometry.attributes)) {
  assert([...attr.array].every(Number.isFinite))
  geo+=attr.array.byteLength
 }
 assert(m.geometry.index.array.every(n=>n<m.geometry.attributes.position.count))
}
for(let i=0;i<=10200;i++){
 update(i,i/60)
 const visible=scene.children.filter(m=>m.visible)
 peak=Math.max(peak,visible.length)
 tris=Math.max(tris,visible.reduce((a,b)=>a+b.geometry.index.count/3,0))
 if(i%2===0&&deck25(i)){
  const chosen=visible.filter(m=>m.name==='Cedar puncheon')
  assert(chosen.length)
  const t=i+.083
  if(!deck25(t))continue
  const ray=new T.Raycaster(new T.Vector3(path(-t),grade(-t)+2,-t),new T.Vector3(0,-1,0))
  const hits=ray.intersectObjects(chosen)
  if(!hits.length)continue
  assert(Math.abs(hits[0].point.y-grade(-t)-.06)<.024,'deck '+i)
 }
}
for(const [mid,w,dir] of deck25.streams) {
 const bankCenter=ground(path(-mid),-mid)
 assert(bankCenter<grade(-mid)-.36)
 for(let d=-1;d<=1;d++)assert(deck25(mid+d))
}
for(const m of scene.children)if(m.name.includes('lettering')){const center=m.geometry.boundingSphere.center;console.log(m.name,(-center.z).toFixed(2),'height',(center.y-ground(center.x,center.z)).toFixed(2))}
console.log({mesh:scene.children.length,peak,tris,geo,ms:Date.now()-start})
const shader=scene.children.find(m=>m.material.isShaderMaterial).material
const convert=(src,fragment)=>'#version 300 es\nprecision highp float;\n#define texture2D texture\n'+
(fragment?'#define varying in\nout vec4 glOut;\n#define gl_FragColor glOut\nuniform vec3 cameraPosition;\nvec4 linearToOutputTexel(vec4 c){return c;}\n':'#define varying out\n#define attribute in\nin vec3 position; in vec2 uv;uniform mat4 modelViewMatrix,projectionMatrix;\n')+
src.replace(/#include <(.*?)>/g,(_,key)=>T.ShaderChunk[key])
if(fs.existsSync('../tools24/bin/glslang')){
 const child=require('node:child_process')
 for(const [channel,stage] of [['vertexShader','vert'],['fragmentShader','frag']]){
  child.execFileSync('../tools24/bin/glslang',['--stdin','-S',stage],{input:convert(shader[channel],stage==='frag')})
  console.log(stage,'GLSL syntax PASS')
 }
}
