// One bounded contact batch for both hikers. Stamps stay in the original
// tread layer. Only loose material piles up and moves away from the sole.
function makeTerrain20(T,scene,walk){
 const slots=18,N=16,stones=5,stride=3*N+1+stones*5,count=slots*stride
 const geo=new T.BufferGeometry(),idx=[]
 const attr=(name,n)=>{
  const a=new T.BufferAttribute(new Float32Array(count*n),n).setUsage(T.DynamicDrawUsage)
  geo.setAttribute(name,a);return a
 }
 const pos=attr('position',3),tint=attr('color',4),travel=attr('travel20',4),birth=attr('birth20',1)
 const fields=[pos,tint,travel,birth]
 for(let slot=0;slot<slots;slot++){
  const base=slot*stride
  for(let i=0;i<N;i++){
   const a=base+1+i*3,b=base+1+(i+1)%N*3
   idx.push(base,a,b,a,a+1,b,b,a+1,b+1,a+1,a+2,b+1,b+1,a+2,b+2)
  }
  for(let j=0;j<stones;j++){
   const k=base+1+3*N+5*j
   idx.push(k,k+1,k+2,k,k+2,k+3,k,k+3,k+4,k,k+4,k+1)
  }
 }
 geo.setIndex(idx)
 const clock={value:0}
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 mat.customProgramCacheKey=()=>'soil-contact-20'
 mat.onBeforeCompile=shader=>{
  shader.uniforms.contactTime20=clock
  shader.vertexShader='attribute vec4 travel20;attribute float birth20;uniform float contactTime20;\n'+
   shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float life20=max(0.,contactTime20-birth20);
    float flight20=travel20.w;
    if(flight20>0.){
      float sec20=min(life20,flight20);
      transformed+=travel20.xyz*(sec20/flight20);
      transformed.y+=4.905*sec20*(flight20-sec20);
      float rebound20=clamp(life20-flight20,0.,flight20*.23);
      transformed.y+=4.905*rebound20*(flight20*.23-rebound20);
    }else{
      // Ridges rise over the first 70 ms of load, then slowly settle.
      transformed.y+=travel20.y*smoothstep(0.,.07,life20)*(1.-.44*smoothstep(.18,3.,life20));
    }
    vColor.a*=1.-smoothstep(2.1,4.3,life20);
   `)
 }
 const batch=new T.Mesh(geo,mat)
 batch.frustumCulled=false;batch.name='Boot displacement'
 // Compile during the pack screen with an empty draw range.
 geo.setDrawRange(0,0);scene.add(batch)
 let serial=0,last=-10
 function clear(){
  serial=0;clock.value=0;last=-10;geo.setDrawRange(0,0)
  for(const f of fields)f.clearUpdateRanges()
 }
 function plant(X,Y,Z,angle,side,wet,p,groundY=walk(X,Z),surface){
  const hit=!surface&&typeof support18==='function'?support18(X,Z,groundY):null
  const material=surface||(hit?(hit.surface||'stone'):'soil')
  const soil=material==='soil',gravel=material==='gravel'
  if(!soil&&!gravel)return wet?.39:.16
  const speed=Math.min(1,(p.speed||0)/2.2)
  const force=Math.min(1,.17+.61*speed+.25*(p.stopLoad||0)+(p.slide?.32:0))
  const mud=soil&&(wet||p.raining||(typeof weather!=='undefined'&&weather?.wet26>.45))
  if(mud&&typeof pages!=='undefined')pages.press31?.(X,Z,angle,force)
  if(!gravel&&!mud&&force<.36)return .49
  const slot=serial++%slots,base=slot*stride
  let seed=(Math.round(X*1000)^Math.imul(Math.round(Z*1000),65537)^serial)>>>0
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const c=Math.cos(angle),s=Math.sin(angle)
  const now=clock.value;last=now;batch.visible=true
  // Old chips must not survive when a slot is reused for a lighter step.
  pos.array.fill(0,base*3,(base+stride)*3)
  travel.array.fill(0,base*4,(base+stride)*4)
  tint.array.fill(0,base*4,(base+stride)*4)
  birth.array.fill(now,base,base+stride)
  if(soil){
   const height=mud?.011+.018*force:.004+.004*force
   const strength=mud?.56:.23
   pos.setXYZ(base,X,groundY+.003,Z)
   tint.setXYZW(base,.015,.011,.008,strength*.58)
   for(let i=0;i<N;i++){
    const a=i*Math.PI*2/N,ca=Math.cos(a),sa=Math.sin(a)
    const u=ca*(.064+.007*sa-.013*(1-Math.min(1,Math.abs(sa+.22)*2))*(ca*side<0?1:.3))
    const v=.151*sa
    const x=X-s*.055,z=Z-c*.055,dx=c*u-s*v,dz=-s*u-c*v
    const uneven=.93+.14*random(),crest=(.42+.58*random())*height
    for(let j=0;j<3;j++){
     const k=base+1+3*i+j,r=uneven*(j===0?.83:j===1?1.08:1.36)
     const xx=x+dx*r,zz=z+dz*r
     // Keep the ridge on the bed beneath crossing stones instead of
     // wrapping a continuous brown band up the sides of a rock.
     const yy=typeof ground==='function'?ground(xx,zz):walk(xx,zz)
     const exposed=Math.abs(yy-groundY)<.087
     pos.setXYZ(k,xx,yy+.003,zz)
     const value=j===0?.009:.069+.05*random()+.034*ca
     tint.setXYZW(k,value,value*.76,value*.5,j===2||!exposed?0:strength)
     travel.setXYZW(k,0,j===1&&exposed?crest:0,0,0)
    }
   }
  }
  const n=Math.min(stones,Math.floor((gravel?2:mud?1:0)+force*3+random()))
  for(let j=0;j<n;j++){
   const sign=random()<.72?side:-side,u=sign*(.042+random()*.026),v=random()*.195-.056
   const xx=X+c*u-s*v,zz=Z-s*u-c*v
   const h=walk(xx,zz)
   if(Math.abs(h-groundY)>.078)continue
   const spread=(.045+.13*force)*(.45+.75*random())*(mud?.63:1)
   const du=sign*spread,dv=-spread*(.38+1.1*random())
   const dx=c*du-s*dv,dz=-s*du-c*dv,dy=walk(xx+dx,zz+dz)-h
   if(Math.abs(dy)>.108)continue
   const time=(.083+.1*force)*(.77+.46*random())
   const size=(gravel?.012:.008)+.014*random(),value=(mud?.042:.086)*(.7+random())
   const start=base+1+3*N+5*j,spin=random()*6.28
   for(let k=0;k<5;k++){
    const i=start+k,a=spin+k*Math.PI*.5,rad=k?size:0
    pos.setXYZ(i,xx+rad*Math.cos(a),h+(k?.001:size*.94),zz-rad*.78*Math.sin(a))
    const tone=value*(k?.42+.3*Math.cos(a):1.55)
    tint.setXYZW(i,tone,tone*(mud?.69:.89),tone*(mud?.43:.79),.96)
    travel.setXYZW(i,dx,dy,dz,time)
   }
  }
  geo.setDrawRange(0,Math.min(slots,serial)*idx.length/slots)
  for(const f of fields){
   // Bound pending uploads even during simulation-only replay.
   const prior=f.updateRanges[0]
   let lo=base*f.itemSize,hi=lo+stride*f.itemSize
   if(prior){
    lo=Math.min(lo,prior.start);hi=Math.max(hi,prior.start+prior.count)
    f.clearUpdateRanges()
   }
   f.addUpdateRange(lo,hi-lo);f.needsUpdate=true
  }
  return mud?.61:gravel?.26:.46
 }
 function update(dt){
  clock.value+=dt
  if(clock.value-last>4.3){batch.visible=false;serial=0;geo.setDrawRange(0,0)}
  else batch.visible=true
 }
 return {plant,update,clear}
}
