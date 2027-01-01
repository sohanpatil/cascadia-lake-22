// Deterministic, synchronous game host. Canvas 2D records sizes only.
// Native pixel assets must be supplied separately by the capture harness.
const fs=require('node:fs'),path=require('node:path')
function imageSize(src){
 const b=Buffer.from(src.slice(src.indexOf(',')+1),'base64')
 if(b.readUInt32BE(0)===0x89504e47)return [b.readUInt32BE(16),b.readUInt32BE(20)]
 if(b.readUInt16BE(0)===0xffd8){
  for(let i=2;i+9<b.length&&b[i]===255;){
   if([192,193,194,195].includes(b[i+1]))return [b.readUInt16BE(i+7),b.readUInt16BE(i+5)]
   i+=2+b.readUInt16BE(i+2)
  }
 }
 throw Error('Unknown image '+src.slice(0,34))
}
function boot(gl,dir=path.join(__dirname,'engine')){
 global.WebGL2RenderingContext=gl.constructor
 const noop=()=>{},elements=new Map(),store=new Map()
 class Element{
  constructor(tag='div'){
   this.nodeName=this.tagName=tag.toUpperCase();this.children=[];this.style={}
   this.classList={toggle:noop,add:noop,remove:noop};this.events={};this.hidden=false
  }
  addEventListener(k,f){(this.events[k]??=new Set()).add(f)}
  removeEventListener(k,f){this.events[k]?.delete(f)}
  setAttribute(k,v){this[k]=v}
  append(...els){this.children.push(...els)}
  insertAdjacentHTML(){}
  blur(){}
 }
 class Image extends Element{
  constructor(){super('img')}
  set src(v){
   this.url=v;[this.width,this.height]=imageSize(v)
   this.naturalWidth=this.width;this.naturalHeight=this.height;this.complete=true
   for(const f of this.events.load||[])f.call(this,{type:'load',target:this})
   this.onload?.()
  }
  get src(){return this.url}
 }
 const gradient={addColorStop:noop}
 class HTMLCanvasElement extends Element{
  constructor(){super('canvas');this.width=300;this.height=150}
  getContext(type){
   if(type==='2d')return this.context??=new Proxy({canvas:this,createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,createPattern:()=>gradient},{get:(o,k)=>o[k]??noop})
   if(type.startsWith('webgl')){gl.canvas=this;return gl}
   return null
  }
 }
 const document={
  body:new Element('body'),addEventListener:noop,querySelectorAll:()=>[],
  createElement(tag){return tag==='img'?new Image():tag==='canvas'?new HTMLCanvasElement():new Element(tag)},
  createElementNS(ns,tag){return this.createElement(tag)},
  getElementById(id){if(!elements.has(id)){const e=new Element();if(id==='pause')e.querySelector=()=>e;elements.set(id,e)}return elements.get(id)},
  querySelector(k){return this.getElementById(k.replace(/^#/,''))}
 }
 const localStorage=gl.storage25||{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)}
 let time=0,next=0
 const callbacks=new Map()
 const browser={document,localStorage,Image,HTMLImageElement:Image,HTMLCanvasElement,WebGL2RenderingContext:globalThis.WebGL2RenderingContext||gl.constructor,
  innerWidth:1280,innerHeight:720,devicePixelRatio:1,addEventListener:noop,removeEventListener:noop,
  requestAnimationFrame(fn){callbacks.set(++next,fn);return next},cancelAnimationFrame:id=>callbacks.delete(id),
  performance:{now:()=>time,wall26:()=>performance.now()},atob,btoa,console}
 if(gl.audio24)browser.AudioContext=require('./audio24.cjs')(gl.audio24)
 browser.cache25=require('./cache25.cjs')(dir)
 browser.navigator={};browser.window=browser.self=browser.globalThis=browser
 const read=name=>fs.readFileSync(path.join(dir,name),'utf8')
 const files=read('pack').match(/for f in (.*?); do/)[1].split(/\s+/)
 const key="e.__webglTexture=s[o].texture}"
 const three=read("three.js")
 if(!three.includes(key))throw Error("Texture ID hook missing")
 const source=files.map(f=>f==='three'?three.replace(key,"e.__webglTexture=s[o].texture,e.__webglTexture.threeID=n.id}")+";const THREE=window.THREE;":f==='beds26'&&!gl.audio24 ?'const trailAudio=new Proxy({},{get:()=>()=>{}})':read(f+'.js')).join('\n')
 const run=Function(...Object.keys(browser),'module','exports','define',
  'let onresize,onkeydown,onkeyup,onblur;\n'+source+'\nreturn code24=>eval(code24)\n//# sourceURL=cascadia24.js')
 const evaluate=run.call(browser,...Object.values(browser),undefined,undefined,undefined)
 if(gl.canvas!==evaluate('renderer.domElement'))throw Error('WebGL canvas mismatch')
 return {
  eval:evaluate,
  step(dt=1/60){
   if(!Number.isFinite(dt)||dt<=0)throw Error('Expected positive seconds')
   time+=dt*1000
   for(const [id,fn] of [...callbacks])if(callbacks.delete(id))fn(time)
  },
  start(pair=false,d=0){
   if(!Number.isFinite(d)||d<0||d>10200)throw Error('Invalid station')
   evaluate(`game=${pair?1:0};el('load').hidden=true;reset();begin();
   z=-${d};x=path(z);y=0;
   for(const q of people){q.z=z;q.x+=x;q.y=q.stepY=walk(q.x,z);y+=q.y/people.length}
   tracking=false;`)
  }
 }
}
module.exports=boot
module.exports.boot=boot
