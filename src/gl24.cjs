// Three.js backend for the fixed Trailward v23 shader set. No browser or GL driver.
const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),json=f=>JSON.parse(read(f))
const noop=()=>{},obj=()=>({})
module.exports=function(metal){
 const constants=json('constants.json'),info=json('glinfo.json'),textures=json('textures.json')
 const pairMap=new Map(info.map((p,i)=>[read('p'+i+'.vert')+read('p'+i+'.frag'),i]))
 // The existing Metal bark program handles both windings. With back-face
 // culling enabled its front-face path is identical to the single-sided GLSL.
 const bark=read('p2.vert')+read('p2.frag')
 if(bark.includes('lichen'))pairMap.set(bark.replaceAll('#define DOUBLE_SIDED\n',''),2)
 let program,vao={},array,texUnit=0,fb=null,activePass=-1,id=0,currentColor=[0,0,0,0]
 const enabled=new Set(),bound=[],recycle=[],state=new Int32Array(200),view=new Float32Array(state.buffer)
 let front=2305,cull=1029,depth=515,write=true,mask=15,blend=[1,0,1,0],offset=[0,0],vp=[0,0,1280,720]
 const stats={calls:0,tri:0,shadow:0,inst:0,points:0,programs:[],uploads:0}
 class WebGL2RenderingContext {}
 const g=new WebGL2RenderingContext()
 Object.assign(g,constants)
 const limits={MAX_TEXTURE_IMAGE_UNITS:16,MAX_VERTEX_TEXTURE_IMAGE_UNITS:16,MAX_TEXTURE_SIZE:16384,MAX_CUBE_MAP_TEXTURE_SIZE:16384,MAX_VERTEX_ATTRIBS:16,MAX_VERTEX_UNIFORM_VECTORS:4096,MAX_VARYING_VECTORS:30,MAX_FRAGMENT_UNIFORM_VECTORS:1024,MAX_SAMPLES:4,SAMPLES:4,MAX_COMBINED_TEXTURE_IMAGE_UNITS:32,MAX_DRAW_BUFFERS:8,VERSION:'WebGL 2.0',SHADING_LANGUAGE_VERSION:'WebGL GLSL ES 3.00',SCISSOR_BOX:[0,0,1280,720],VIEWPORT:vp,COMPRESSED_TEXTURE_FORMATS:[],MAX_UNIFORM_BUFFER_BINDINGS:24}
 const params={34047:16}
 for(const k in limits)params[g[k]]=limits[k]
 function buf(target){return target===g.ARRAY_BUFFER?array:vao.index}
 const set=(loc,v)=>{if(!loc)return;for(const fn of loc.set)fn(v)}
 function link(p){
  const idx=pairMap.get(p[g.VERTEX_SHADER]+p[g.FRAGMENT_SHADER])
  if(idx===undefined){fs.writeFileSync('unknown.vert',p[g.VERTEX_SHADER]);fs.writeFileSync('unknown.frag',p[g.FRAGMENT_SHADER]);throw Error('unmatched shader '+stats.programs)}
  p.id=idx;p.meta=info[idx];stats.programs.push(idx)
  const stages=json('p'+idx+'.json')
  p.loc={};p.tex=[];p.attrs=[]
  for(const u of p.meta.uniforms){let rec={set:[]};p.loc[u.name]=rec;p.loc[u.name.replace(/\[0\]$/,'')]=rec}
  for(const [stage,s] of Object.entries(stages)){
   if(!['vert','frag'].includes(stage))continue
   const base=p[stage]=new Float32Array(Math.max(4,Math.ceil(s.size/16)*4)),ints=new Int32Array(base.buffer)
   for(const u of s.uniforms){
    const loc=p.loc[u.name]||p.loc[u.name+'[0]'];if(!loc)continue
    const arr=/^(bool|u?int|[iub]vec)/.test(u.type)?ints:base
    const n=Number(u.type.slice(-1))||1,m=u.type.startsWith('mat')?n:1
    const at=u.offset/4,count=u.count||1,stride=u.stride/4||n*m,col=u.matrix/4||n
    loc.set.push(v=>{
     if(typeof v==='number'||typeof v==='boolean'){arr[at]=v;return}
     if(count===1&&m===1){for(let j=0;j<n;j++)arr[at+j]=v[j];return}
     for(let k=0,o=0;k<count&&o<v.length;k++)for(let c=0;c<m;c++)for(let j=0;j<n;j++)arr[at+k*stride+c*col+j]=v[o++]
    })
   }
   for(const t of s.textures){
    const loc=p.loc[t.name]||p.loc[t.name+'[0]']
    if(!loc&&t.name==='mossBed'){p.tex.push({unit:0,index:t.index,stage:0});continue} if(!loc)throw Error('unknown sampler '+idx+' '+t.name)
    const slot={unit:0,index:t.index,stage:stage==='vert'?1:0}
    loc.set.push(v=>slot.unit=typeof v==='number'?v:v[0]);p.tex.push(slot)
   }
   for(const a of s.attributes||[]){
    const src=p.meta.attributes.find(q=>q.name===a.name)
    for(let i=0;i<(a.type==='mat4'?4:1);i++)p.attrs.push([a.index+i,src?src.location+i:-1,a.name])
   }
  }
 }
 function pass(){
  let shadow=fb?1:0
  if(activePass!==shadow){
   activePass=shadow
   metal.pass(shadow,...currentColor)
  }
 }
 function draw(mode,count,type,off,num=1){
  if(!count||!num)return
  pass()
  let p=program
  stats.calls++;if(fb)stats.shadow++
  if(mode===4)stats.tri+=count/3*num;else if(mode===0)stats.points+=count*num
  if(num>1)stats.inst+=num
  state[0]=p.id;state[1]=activePass;state[2]=mode;state[3]=type;state[4]=off;state[5]=count;state[6]=num;state[7]=type?vao.index.id:0
  state[8]=enabled.has(g.CULL_FACE)?cull:0;state[9]=front
  state[10]=enabled.has(g.DEPTH_TEST)?depth:519;state[11]=+write;state[12]=mask
  state[13]=+enabled.has(g.SAMPLE_ALPHA_TO_COVERAGE);state[14]=+enabled.has(g.BLEND);state.set(blend,15)
  view[19]=enabled.has(g.POLYGON_OFFSET_FILL)?offset[0]:0;view[20]=enabled.has(g.POLYGON_OFFSET_FILL)?offset[1]:0
  state.set(vp,21);state[25]=p.attrs.length;state[26]=p.tex.length
  let k=27
  const desc=vao.attr
  for(const a of p.attrs){
   const attr=desc?.[a[1]]
   if(!attr){throw Error('missing attrib '+p.id+' '+a)}
   state[k++]=a[0];state[k++]=attr.buf.id;state[k++]=attr.offset;state[k++]=attr.stride;state[k++]=attr.format;state[k++]=attr.div
  }
  for(const t of p.tex){
   let tx=bound[t.unit],tid=tx?.shadow?-1:textures[tx?.threeID]
   if(!tid)throw Error('missing tex '+tx?.threeID+' program '+p.id+' unit '+t.unit)
   state[k++]=t.stage;state[k++]=t.index;state[k++]=tid
  }
  if(k>state.length)throw Error('command overflow')
  metal.draw(state,p.vert,p.frag)
 }
 Object.assign(g,{
 stats,reset24(){activePass=-1;for(const k in stats)if(k!=='programs')stats[k]=0},
 getContextAttributes:()=>({antialias:true,alpha:true,depth:true,stencil:false,premultipliedAlpha:true}),
 get drawingBufferWidth(){return 1280},get drawingBufferHeight(){return 720},
 getParameter:k=>params[k]??0,getShaderPrecisionFormat:()=>({rangeMin:127,rangeMax:127,precision:23}),
 getExtension:n=>n==='EXT_texture_filter_anisotropic'?{MAX_TEXTURE_MAX_ANISOTROPY_EXT:34047,TEXTURE_MAX_ANISOTROPY_EXT:34046}:null,
 getSupportedExtensions:()=>[],getError:()=>0,isContextLost:()=>false,
 createShader:type=>({type}),shaderSource:(s,src)=>s.src=src,createProgram:obj,attachShader:(p,s)=>p[s.type]=s.src,linkProgram:link,
 getShaderParameter:()=>true,getProgramParameter:(p,k)=>k===g.ACTIVE_ATTRIBUTES?p.meta.attributes.length:k===g.ACTIVE_UNIFORMS?p.meta.uniforms.length:true,
 getShaderInfoLog:()=>'',getProgramInfoLog:()=>'',getActiveUniform:(p,i)=>p.meta.uniforms[i],getActiveAttrib:(p,i)=>p.meta.attributes[i],
 getAttribLocation:(p,n)=>p.meta.attributes.find(a=>a.name===n)?.location??-1,getUniformLocation:(p,n)=>p.loc[n]||null,useProgram:p=>program=p,
 createVertexArray:()=>({attr:{}}),bindVertexArray:a=>vao=a||{},createBuffer:()=>({id:recycle.pop()||++id}),
 bindBuffer:(target,b)=>{if(target===g.ARRAY_BUFFER)array=b;else vao.index=b},
 bufferData:(target,data)=>{if(!data.byteLength)return;stats.uploads+=data.byteLength;metal.buffer(buf(target).id,data,0,true)},
 bufferSubData:(target,at,data,start=0,n)=>{const a=data.subarray(start,n?start+n:undefined);stats.uploads+=a.byteLength;metal.buffer(buf(target).id,a,at,false)},
 deleteBuffer:b=>{if(b?.id){metal.free(b.id);recycle.push(b.id);b.id=0}},
 vertexAttribPointer:(i,size,type,norm,stride,offset)=>{vao.attr[i]={buf:array,offset,stride:stride||size*(type===5126?4:type===5122||type===5123?2:1),format:type*16+size+(norm?8:0),div:vao.div?.[i]||0}},
 vertexAttribDivisor:(i,d)=>{(vao.div??={})[i]=d;if(vao.attr[i])vao.attr[i].div=d},
 createTexture:obj,activeTexture:i=>texUnit=i-g.TEXTURE0,bindTexture:(target,t)=>bound[texUnit]=t,
 createFramebuffer:obj,createRenderbuffer:obj,bindFramebuffer:(t,f)=>fb=f,
 framebufferTexture2D:(t,a,b,tex)=>{if(tex)tex.shadow=true},
 clearColor:(...v)=>currentColor=v,clear:pass,viewport:(...v)=>vp=v,
 enable:k=>enabled.add(k),disable:k=>enabled.delete(k),depthFunc:k=>depth=k,depthMask:k=>write=k,
 colorMask:(r,h,b,a)=>mask=r*8+h*4+b*2+a*1,cullFace:k=>cull=k,frontFace:k=>front=k,
 blendFuncSeparate:(...v)=>blend=v,blendFunc:(s,d)=>blend=[s,d,s,d],polygonOffset:(...v)=>offset=v,
 drawElements:(mode,n,type,offset)=>draw(mode,n,type,offset),drawArrays:(mode,first,n)=>draw(mode,n,0,first),
 drawElementsInstanced:(mode,n,type,offset,num)=>draw(mode,n,type,offset,num),drawArraysInstanced:(mode,first,n,num)=>draw(mode,n,0,first,num)
 })
 for(const fn of 'compileShader deleteShader deleteProgram bindAttribLocation detachShader clearDepth clearStencil depthRange stencilMask stencilFunc stencilOp scissor blendEquationSeparate blendEquation blendColor enableVertexAttribArray disableVertexAttribArray deleteVertexArray lineWidth drawBuffers pixelStorei texImage2D texImage3D texStorage2D texStorage3D texSubImage2D texSubImage3D texParameterf texParameteri generateMipmap deleteTexture bindRenderbuffer renderbufferStorage framebufferRenderbuffer deleteRenderbuffer deleteFramebuffer flush finish hint'.split(' '))g[fn]=noop
 for(const kind of ['f','fv','i','iv','ui','uiv'])for(let n=1;n<=4;n++)g['uniform'+n+kind]=n===1||kind.endsWith('v')?set:(loc,...v)=>set(loc,v)
 for(let n=2;n<=4;n++)g['uniformMatrix'+n+'fv']=(loc,transpose,v)=>set(loc,v)
 return g
}
