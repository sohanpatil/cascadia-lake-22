// Stations shared by the rig contact probes and the cedar mesh builder.
// Both are mirrored for the descent by station25().
const logs30=[48,873,3379],branches30=[69,1234,3670]
function world25(){
 const lib=plantLibrary25(new T.Scene(),()=>0,()=>-4,60)
 const waterClock={value:new T.Vector2()},bootShadow={value:new T.Vector4()}
 const soil=new T.MeshStandardMaterial({map:tex('trail'),normalMap:tex('trailN'),roughness:.72,vertexColors:true})
 soil.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{duff:{value:tex('floor')},granite:{value:tex('rock')},riverClock:waterClock,sole25:bootShadow})
  s.vertexShader='attribute vec3 zones;varying vec3 weights25;varying vec3 pt25;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nweights25=zones;pt25=position;')
  s.fragmentShader='uniform sampler2D duff,granite;uniform vec2 riverClock;uniform vec4 sole25;varying vec3 weights25;varying vec3 pt25;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 tile=pt25.xz*vec2(-.128,.213)+pt25.y*.032;
    vec3 floorInk=texture2D(duff,tile).rgb;
    vec3 rockInk=texture2D(granite,pt25.xz*.52+pt25.y*.075).rgb;
    vec3 stoneAlt=texture2D(granite,pt25.zx*vec2(-.23,.25)).rgb;
    rockInk=mix(rockInk,stoneAlt,smoothstep(.04,.27,floorInk.g)*.58);
    float canopy=smoothstep(.07,.43,texture2D(duff,pt25.xz*.037+pt25.y*.003).g)*.26+.81;
    float edge26=smoothstep(.1,.88,weights25.x+.46*(rockInk.r-.18));
    diffuseColor.rgb=mix(diffuseColor.rgb,floorInk*vec3(.54,.68,.46),edge26);
    float pad26=smoothstep(.18,.5,stoneAlt.g+.16*floorInk.g)*edge26;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.142,.04)*(.54+floorInk.g),pad26*.63);
    diffuseColor.rgb=mix(diffuseColor.rgb,rockInk*vec3(.68,.86,1.17),weights25.y);
    diffuseColor.rgb*=canopy*(1.-weights25.z*.41);
  `).replace('#include <opaque_fragment>',`
    vec2 aa=pt25.xz-sole25.xy,bb=pt25.xz-sole25.zw;
    float shade=1.-.61*exp(-min(dot(aa,aa),dot(bb,bb))*6.);
    float v=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
    float sparkle=texture2D(duff,pt25.xz*.33+vec2(.0,-.034)*riverClock.x).g;
    float pool=smoothstep(.33,.94,weights25.z+sparkle*.41-.14);
    outgoingLight+=vec3(.11,.139,.153)*pool*pow(clamp(v,0.,1.),2.);
    // Project gaps in the canopy along the sun vector. The cloud edge
    // travels across the forest faster than individual boughs sway.
    vec2 plane30=pt25.xz-pt25.y*vec2(1.,-.6625);
    float cloud30=.5+.5*sin(dot(plane30,vec2(.108,.144))-.16*riverClock.x);
    float bough30=sin(dot(plane30,vec2(1.48,.64))+.21*sin(1.39*riverClock.x))+
                  cos(dot(plane30,vec2(.39,-1.65))+.16*sin(1.18*riverClock.x));
    float shafts30=smoothstep(.38,1.84,bough30+.72*(sparkle-.5));
    float clear30=(1.-smoothstep(.034,.058,fogDensity))*(1.-smoothstep(.20,.88,riverClock.y));
    float light30=clear30*shafts30*(.29+.71*cloud30);
    outgoingLight*=vec3(.795,.834,.86)+vec3(.93,.68,.43)*light30+.085*smoothstep(.21,.58,sparkle);
    outgoingLight+=pool*light30*vec3(.24,.21,.165)*v;
    outgoingLight=mix(outgoingLight,vec3(.34,.42,.45)*(.18+sparkle),clamp(pool*(.34+.64*v),0.,.82))*shade;
    #include <opaque_fragment>
  `)
 }
 const peb=new T.MeshPhongMaterial({map:tex('rock'),normalMap:tex('rockN'),shininess:18,specular:0x353c42})
 const bark=new T.MeshLambertMaterial({map:tex('bark')})
 const granite=new T.MeshStandardMaterial({map:tex('moss'),roughness:.77,normalMap:tex('rockN')})
 const {rock,gravel,slab}=[0,1,2].reduce((o,i)=>{
  const g=new T.IcosahedronGeometry(1,[2,0,1][i]),a=g.attributes.position
  for(let k=0;k<a.count;k++){
   const x=a.getX(k),y=a.getY(k),z=a.getZ(k),f=.92+.18*sin(5*x+3*y)*cos(z*4-y*5)
   a.setXYZ(k,x*f,y*f,z*f)
  }
  // The procedural rocks are triangle soup. Share matching vertices,
  // preserving UV seams and every triangle of the original silhouette.
  const uv=g.attributes.uv,keys=new Map(),index=[],xyz=[],st=[]
  for(let j=0;j<a.count;j++){
   const key=[a.getX(j),a.getY(j),a.getZ(j),uv.getX(j),uv.getY(j)].join(',')
   if(!keys.has(key)){
    keys.set(key,keys.size)
    xyz.push(a.getX(j),a.getY(j),a.getZ(j));st.push(uv.getX(j),uv.getY(j))
   }
   index.push(keys.get(key))
  }
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(st,2))
  g.setIndex(index);g.computeVertexNormals()
  o[['rock','gravel','slab'][i]]=g
  return o
 },{})
 const stems=new T.CylinderGeometry(.7,1,1,8,1),sticks=new T.CylinderGeometry(.17,1,1,5)
 const scans=scanGeo.slice(0,2).map(([first],i)=>{
  const [data,index]=first,p=[],uv=[],g=new T.BufferGeometry()
  for(let j=0;j<data.length;j+=5){p.push(data[j],data[j+1],data[j+2]);uv.push(data[j+3],data[j+4])}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals()
  const map=loader.load(scanMaps[i][0]);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return [g,new T.MeshStandardMaterial({map,normalMap:loader.load(scanMaps[i][1]),roughness:.75})]
 })
 const all=[],treeList=[],active=new Map(),master=new T.Object3D(),tint=new T.Color()
 function pool(g,m,n,reach){
  const obj=new T.InstancedMesh(g,m,n)
  obj.count=0;obj.frustumCulled=false;obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
  if(m.alphaTest)obj.renderOrder=2
  // The closed cedar rings in floraEnd25 have outward winding. Their
  // hidden inside wall used to run the full bark shader a second time.
  if(m.isMeshLambertMaterial&&m.normalMap)m.side=T.FrontSide
  scene.add(obj)
  const p={obj,n,reach,close:false,visibleRows:[],dirty:n};all.push(p);return p
 }
 const trunks=lib.variants.map((v,i)=>v.map(([g,m])=>pool(g,m,360,i===3?54:40)))
 for(const variant of trunks)for(const p of variant){p.obj.geometry.computeBoundingBox();p.bounds=p.obj.geometry.boundingBox}
 const shrub=pool(...lib.salal,640,26),fronds=lib.ferns.map((v,i)=>pool(...v,320,i<2?14:25))
 // Rooted fronds and needle sprays follow passing gusts, with no instance uploads.
 const wind27={value:0}
 for(const m of new Set(all.filter(p=>p.obj.material.alphaTest).map(p=>p.obj.material))){
  const setup=m.onBeforeCompile,previous=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>previous+'-wind'
  m.onBeforeCompile=(s,r)=>{
   setup.call(m,s,r);s.uniforms.wind27=wind27
   s.vertexShader='uniform float wind27;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 root27=instanceMatrix[3].xyz;
    float phase27=dot(root27.xz,vec2(.39,.23))+wind27*1.6;
    float flex27=min(.24,max(0.,position.y)*.019+min(.028,length(position.xz)*.048));
    transformed.xz+=vec2(.88,.42)*flex27*(sin(phase27)+.36*sin(2.76*phase27+position.y));
   `)
  }
 }
 const moss=pool(rock,granite,420,32),chips=pool(gravel,peb,2600,15),rocks=pool(slab,peb,1400,42)
 const scans25=scans.map(v=>pool(...v,160,28)),wood=pool(stems,bark,180,32),roots=pool(sticks,bark,1000,21)
 for(const p of [shrub,wood,moss,rocks,chips,roots,...scans25,...fronds])p.close=true
 const mvp=new T.Matrix4(),cone=new T.Frustum(),sphere=new T.Sphere()
 for(const p of all)p.obj.geometry.computeBoundingSphere()
 function* plot(n){
  if(n>=500){
   const tile=yield* plot(849-n),rotation=new T.Matrix4().makeRotationY(Math.PI).setPosition(0,0,-10200)
   for(const obj of tile.models){if(obj.limb30)obj.limb30=10200-obj.limb30;obj.matrix.premultiply(rotation);obj.sphere.applyMatrix4(rotation);if(obj.box)obj.box.applyMatrix4(rotation)}
   for(const q of tile.trees){q.x=-q.x;q.z=-10200-q.z}
   for(const q of tile.sprigs)q.side29=-q.side29
   tile.lo=n*12;tile.upper=tile.lo+12
   return tile
  }
  const lo=n*12,upper=lo+12
  let key=(n+240)*397+231
  const random=()=>((key=Math.imul(key,1664525)+1013904223>>>0)/4294967296)
  const models=[],trees=[]
  function put(p,x,y,z,a,h,b,angle,light,tilt=0,roll=0,color=0xffffff){
   master.position.set(x,y,z);master.scale.set(a,h,b);master.rotation.set(tilt,angle,roll,'YXZ');master.updateMatrix()
   const matrix=master.matrix.clone()
   models.push({p,matrix,box:p.bounds?p.bounds.clone().applyMatrix4(matrix).expandByScalar(.35):null,c:new T.Color(color).multiplyScalar(light),sphere:p.obj.geometry.boundingSphere.clone().applyMatrix4(matrix)})
  }
  function beam(p,A,B,r,f){
   const a=new T.Vector3(...A),b=new T.Vector3(...B),d=b.clone().sub(a)
   master.position.lerpVectors(a,b,.5);master.scale.set(r,d.length(),r)
   master.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());master.updateMatrix()
   const matrix=master.matrix.clone()
   models.push({p,matrix,c:new T.Color(.82,.76,.65).multiplyScalar(f),sphere:p.obj.geometry.boundingSphere.clone().applyMatrix4(matrix)})
  }

  for(let i=0;i<102;i++){
   if(i%18===0)yield
   const s=lo+random()*12,z=-s,op=talus25(s),lake=water25(s),sign=random()<.5?-1:1
   const u=sign*(i<7?3.02+random()*2.8:5.6+random()*23)
   if(u>1.7&&u<11&&(abs(s-1120)<19||abs(s-2025)<19))continue
   if(op>.2&&(abs(u)>5.5||random()<.95)||lake>.12&&sign<0||deck25.streams.some(r=>abs(r[0]-s)<r[1]*1.7+2))continue
   const x=path(z)+u,y=ground(x,z),type=abs(u)>11?3:i<7?i%2:2
   const r=(type===0?.71:type===1?.41:.26)*(.68+.74*random()),scale=r/[.71,.41,.24,.31][type],h=.7+random()*.55,angle=random()*6.28
   if(trees.some(q=>(q.x-x)**2+(q.z-z)**2<(q.r+r+1.07)**2))continue
   trees.push({x,z,r});const shade=(.51+random()*.73)*(.96+.11*cos(x*.68+s*.85))
   // Distant stands share a growing condition over several trees. Break
   // up the regular skyline without increasing the forest instance count.
   const stand=type===3?sin(.089*s+.23*x)*cos(.057*s-.16*x):0
   const reach=h*(1+.31*stand),spread=scale*(1-.16*stand)
   const tint=stand>.44?0xb7d9d2:stand<-.55?0xe0e2af:sin(s*.47+x)>.35?0xffefd6:0xeef9ff
   for(const p of trunks[type])put(p,x,y-.14,z,spread,reach,scale,angle,shade,.029*sin(x+s),.039*cos(x*.36-s),tint)
   if(i<7){
    for(let k=0;k<7;k++){
     let a=k*.898+angle,l=r*(1.32+random()*1.54),X=x+cos(a)*l,Z=z+sin(a)*l
     X=path(Z)+sign*max(1.58,(X-path(Z))*sign)
     beam(roots,[x,y+r*.86,z],[X,ground(X,Z)+.035,Z],r*.38,shade)
    }
   }
  }
  for(let i=0;i<310;i++){
   if(i%18===0)yield
   const s=lo+12*random(),z=-s,sign=random()<.5?-1:1,u=sign*(1.9+random()**1.5*7.5),x=path(z)+u
   if(u>3.52&&(abs(s-1120)<19||abs(s-2025)<19))continue
   if(water25(s)>.01&&u<0||deck25.streams.some(r=>abs(r[0]-s)<r[1]*1.65+1.4))continue
   const t=talus25(s),a=random()*6.28,w=.38+.91*random(),y=ground(x,z)
   if(i<92||t>.5&&i<187){
    const r=i<(t>.5?78:22)?.32+random()**2*1.14:.045+random()**2*.45
    if(abs(u)<r+1.52)continue
    const p=t>.4?(i%4===0?scans25[(i>>2)%2]:rocks):i%5===0?scans25[i%2]:moss
    put(p,x,y-(t>.4?.29:.13)*r,z,r,r*(.36+random()*.65),r*.9,a,.67+random()*.64,.16*sin(a),.27*cos(a))
   }else if(i<292){
    if(random()<t*.84)continue
    if(i<195){
     const k=abs(u)<3.3?i%4:2+i%2
     const f=w*(abs(u)<3.8?1.93:1.68)
     put(fronds[k],x,y-.05,z,f,f,f,a,.77+random()*.66,.13*sin(a),.12*cos(a),0xb6ee89)
    }else put(shrub,x,y-.07,z,w*.91,w,w*.91,a,.6+random()*.63)
   }else{
    if(t>.15)continue
    const l=min(1.9,.56+w*w*1.6),X=x+sign*l*.46,Z=z-l*.86
    const end=ground(X,Z)
    if(abs(y-end)<.42&&abs(ground((x+X)*.5,(z+Z)*.5)-(y+end)*.5)<.15)beam(wood,[x,y,z],[X,end,Z],.038+w*w*.086,.78)
   }
  }
  for(let j=0;j<760;j++){
   if(j%36===0)yield
   const s=lo+12*random(),z=-s,u=(random()-.5)*3.95
   if(deck25(s))continue
   const x=path(z)+u,y=ground(x,z),t=talus25(s),r=.009+random()**5*(.08+.091*abs(u)+.09*t)
   put(chips,x,y,z,r,r*.34,r*.83,random()*6.28,.45+.96*random(),.21*sin(s),.16*cos(x))
  }
  for(let j=0;j<9;j++){
   const s=lo+12*random(),z=-s
   if(deck25(s)||talus25(s)>.32)continue
   const sg=j%2?1:-1
   let tip=path(z)+sg*1.98,Z=z
   for(let k=0;k<6;k++){
    const X=tip-sg*(.19+random()*.11),zz=Z+.04+random()*.16
    beam(roots,[tip,ground(tip,Z)+.012,Z],[X,ground(X,zz)+.01,zz],.059-.007*k,1)
    tip=X;Z=zz
   }
  }
  // Banks of broken granite, sword fern rosettes, and fallen cedar.
  // Keep the walkable strip clear and respect the open side of each exposure.
  for(let j=0;j<34;j++){
   if(j%7===0)yield
   const d=lo+random()*12,z=-d,s=j%2?1:-1,op=talus25(d)
   if(deck25(d)||op>.35||water25(d)>.05&&s<0||deck25.streams.some(q=>abs(d-q[0])<q[1]+2.3))continue
   const u=1.56+random()**1.55*2.54,x=path(z)+s*u,y=ground(x,z),r=min(u-1.35,.25+random()**2*.78),a=random()*6.283
   const shade=.5+.44*random()
   put(j%4?moss:rocks,x,y-.07,z,r,r*.72,r*1.08,a,shade,.15*sin(a),.22*cos(a),0xc3d9a2)
   if(j%2||r<.33){
    const f=.75+random()*.95
    put(fronds[j%4],x,y+r*.4,z,f,f*.85,f,a+.6,1.16+random()*.39,.12,.13*s,0xc3f79a)
   }
  }
  for(let j=0;j<15;j++){
   const d=lo+12*random(),z=-d
   if(deck25(d)||water25(d)>.08)continue
   const u=(j%2?-1:1)*(1.34+.54*random()),x=path(z)+u,r=.11+.32*random()
   put(rocks,x,ground(x,z)-.04,z,r,r*.28,r*.58,random()*.74,.64+random()*.31,.07,-.05,0xbfcad2)
  }
  // Low salal at the verge brushes sleeves and packs. Use the existing
  // shrub batch and append after the fixed layout to preserve its seed.
  const sprigs=[]
  for(let j=0;j<3;j++){
   const d=lo+4*j+random()*3.8,z=-d,side=random()<.5?-1:1
   if(talus25(d)>.12||water25(d)>.14||deck25(d)||deck25.streams.some(q=>abs(q[0]-d)<q[1]+1.5))continue
   const x=path(z)+side*(1.34+.28*random()),f=1.03+.27*random()
   put(shrub,x,ground(x,z)-.075,z,f,1.08*f,f,random()*6.28,.81+.27*random())
   const plant=models[models.length-1]
   plant.sphere.radius+=.36
   plant.reach29=(.78*f+.38)**2
   plant.last29=-1;plant.touched29=false;plant.bend29=0
   plant.side29=side
   sprigs.push(plant)
  }
  // Anchor each low limb to a living cedar in the existing instance
  // batches. The branch itself follows the contact heights in bridges25.
  for(const d of branches30)if(lo<=d&&d<upper){
   const z=-d,x=path(z)-2.54
   const h=u=>ground(path(z)+clamp(u,-1.38,1.38),z)+1.648+.033*sin(3*u+d)+.38*max(0,u-1.44)
   const y=min(h(-2.54)-.53,ground(x,z)-.26)
   trees.push({x,z,r:.43})
   for(const p of trunks[1])put(p,x,y,z,1.05,.89,1.02,d*.72,.91)
   for(let j=0;j<16;j++){
    const u=-2.29+j*.31+.075*sin(j*27+d)
    const scale=.39+.19*sin(j*9+d)
    put(shrub,path(z)+u,h(u)+.064,z+.06*sin(j*6.94),scale,scale*.82,scale,j*1.511,.93,.71*cos(j),-.31)
    models[models.length-1].limb30=d
   }
  }
  return {trees,models,lo,upper,sprigs}
 }
 const offsets=[-34,-24,-17,-13,-10,-8,-6,-5,-4,-3.5,-3,-2.6,-2.3,-2]
 for(let i=-19;i<=20;i++)offsets.push(i*.1)
 offsets.push(2.3,2.6,3,3.5,4,5,6,8,10,13,17,24,34)
 const rows=96,N=offsets.length
 // Cache each low spot as an attribute index and a local catchment weight.
 // The existing wet-surface shader then carries the runoff along the rock.
 function pools29(tile){
  const level=state==='pack'?0:Math.round(36*(weather.pools29||0))
  if(tile.poolLevel===level)return
  tile.poolLevel=level
  const spots=tile.spots29,attr=tile.mesh.geometry.attributes.zones
  if(!spots.length)return
  for(let i=0;i<spots.length;i+=2)attr.array[spots[i]]=level*spots[i+1]/36
  attr.needsUpdate=true
 }
 function* terrain(tile){
  const spots=tile.spots29=[]
  tile.poolLevel=0
  const g=new T.BufferGeometry(),pos=[],uv=[],col=[],zones=[],indices=[]
  for(let j=0;j<=rows;j++){
   if(j%3===0)yield
   const d=tile.lo+12*j/rows,z=-d,c=path(z),rock=talus25(d),lake=water25(d)
   for(let i=0;i<N;i++){
    const u=offsets[i],x=c+u,h=ground(x,z),t=station25(d),noise=soil25(d>6000?-u:u,t)
    let shadow=1
    for(const tree of tile.near){
     const r=tree.r*1.89,ds=(tree.x-x)**2+(tree.z-z)**2
     if(ds<r*r*4)shadow*=.36+.64*smooth21(.14,1.87,ds/(r*r))
    }
    const wear=smooth21(.47,.99,abs((d>6000?-u:u)-.16*sin(t*.47))+.13*noise)
    const stone=max(rock*.81,stone25(u,d)*3)
    const k=shadow*(.71+.11*noise+.16*sin(.78*(d>6000?-x:x)+.41*t)*cos(.8*t))*(1-.09*wear)
    pos.push(x,h,z);uv.push(.45*(d>6000?-x:x),-.45*t)
    col.push(k,k*(.89+.09*wear),k*(.79+.13*wear));zones.push(wear,min(1,stone),wetAt(x,z)&&!deck25(d)?1:0)
    if(abs(u)<1.46&&!deck25(d)&&zones[zones.length-1]===0){
     const catchment=basin29(noise,stone)
     if(catchment>0)spots.push(zones.length-1,catchment)
    }
    const a=j*N+i
    if(j<rows&&i<N-1)indices.push(a,a+1,a+N,a+1,a+N+1,a+N)
   }
  }
  for(const [name,a,n] of [['position',pos,3],['color',col,3],['uv',uv,2],['zones',zones,3]])g.setAttribute(name,new T.Float32BufferAttribute(a,n))
  g.setIndex(indices);yield;g.computeVertexNormals();g.computeBoundingSphere()
  // Each band includes the shared edge row. Cull only groups completely
  // outside the camera, retaining the same ground samples and tile seams.
  tile.bands=[]
  const point=new T.Vector3()
  for(let r=0;r<rows;r+=8){
   const box=new T.Box3()
   for(let i=r*N;i<(r+9)*N;i++)box.expandByPoint(point.fromBufferAttribute(g.attributes.position,i))
   tile.bands.push(box.expandByScalar(.03))
  }
  // Consecutive models share a short reach (most are pebbles). Bake a
  // depth interval for each block, including its full bounding radius.
  tile.blocks=[]
  for(let start=0;start<tile.models.length;start+=48){
   const end=min(start+48,tile.models.length)
   let low=Infinity,high=-Infinity
   for(let i=start;i<end;i++){
    const {sphere,p}=tile.models[i],dist=p.reach+sphere.radius
    low=min(low,sphere.center.z-dist);high=max(high,sphere.center.z+dist)
   }
   tile.blocks.push({start,end,low,high})
  }
  const m=new T.Mesh(g,soil);m.receiveShadow=true;m.visible=false;scene.add(m);tile.mesh=m
 }
 let center=null,precook=null
 // Build both edges ahead of the camera. A stalled browser can always
 // finish one page synchronously before it becomes reachable.
 function* build(i,withTerrain){
  for(let n=i-1;n<=i+1;n++)if(!active.has(n))active.set(n,yield* plot(n))
  const tile=active.get(i)
  if(withTerrain&&!tile.mesh){
   tile.near=[...active.get(i-1).trees,...tile.trees,...active.get(i+1).trees].filter(o=>abs(o.x)<12&&o.r>.35&&o.z< -tile.lo+5&&o.z> -tile.upper-5)
   yield* terrain(tile)
  }
 }
 function* prepare(k){
  yield* build(k+6,true)
  yield* build(k-6,true)
 }
 function refresh(s){
  const k=Math.floor(s/12)
  if(k===center){
   if(precook){
    const stamp=performance.wall26||(()=>performance.now()),stop=stamp()+.62
    do{if(precook.next().done){precook=null;break}}while(stamp()<stop)
   }
   return
  }
  center=k;precook=null
  for(const [i,tile] of active){
   if(tile.mesh)tile.mesh.visible=false
   if(abs(k-i)>7){if(tile.mesh){scene.remove(tile.mesh);tile.mesh.geometry.dispose()}active.delete(i)}
  }
  treeList.length=0
  for(let i=k-5;i<=k+5;i++){
   if(!active.get(i)?.mesh){const page=build(i,true);while(!page.next().done){}}
   treeList.push(...active.get(i).trees)
  }
  precook=prepare(k)
 }
 function select(){
  refresh(-z);cam.updateMatrixWorld()
  cone.setFromProjectionMatrix(mvp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  // Keep a row of ground behind the last cedar and bridge support.
  // Ending terrain at 45 m exposed the bottoms of trees against the mist.
  const terrainRange=66
  for(const p of all){p.obj.count=0;p.dirty=p.n}
  // Submit the closest two pages first on both legs. Preserve stable
  // instance rows within a page and let the depth test reject overlap.
  const step=cam.position.z<-12*center-6?1:-1
  for(let j=0;j<11;j++){
   const i=center+step*(j%2?1:-1)*((j+1)>>1)
   const tile=active.get(i)
   const delta=abs(tile.lo+6+cam.position.z)
   if(abs(i-center)<=1)bend29(tile.sprigs,people,elapsed)
   tile.mesh.visible=delta<terrainRange
   if(tile.mesh.visible){
    // Front-to-back opaque surfaces reject costly moss and soil samples.
    tile.mesh.renderOrder=.05+.001*delta
    let start=0,end=tile.bands.length
    while(start<end&&!cone.intersectsBox(tile.bands[start]))start++
    while(end>start&&!cone.intersectsBox(tile.bands[end-1]))end--
    tile.mesh.visible=start!==end
    if(tile.mesh.visible)pools29(tile)
    const span=8*(N-1)*6
    tile.mesh.geometry.setDrawRange(start*span,(end-start)*span)
   }
   if(delta>57)continue
   for(const block of tile.blocks){
    if(cam.position.z<block.low||cam.position.z>block.high)continue
    for(let k=block.start;k<block.end;k++){
    const {p,matrix,c,sphere:b}=tile.models[k],o=p.obj
    const d2=b.center.distanceToSquared(cam.position)
    if(tile.models[k].limb30&&occludes30(tile.models[k].limb30,-z,cam.position.z))continue
    if(p.close&&d2<(b.radius*.78+.18)**2)continue
    if(o.count>=p.n||abs(b.center.z-cam.position.z)>p.reach+b.radius||d2>(p.reach+b.radius)**2||!cone.intersectsSphere(b))continue
    const box=tile.models[k].box
    if(box&&!cone.intersectsBox(box))continue
    const n=o.count++
    // Static instances retain the last uploaded row until visibility changes.
    const bend=tile.models[k].bend29
    if(!bend&&p.visibleRows[n]===matrix)continue
    p.visibleRows[n]=bend?null:matrix
    if(n<p.dirty)p.dirty=n
    o.setMatrixAt(n,matrix);o.setColorAt(n,c)
    if(bend){
     // Shear the vertical axis only. The model root stays planted, the
     // cached transform stays pristine, and no dynamic geometry is needed.
     const data=o.instanceMatrix.array
     data[n*16+4]+=.32*bend*tile.models[k].side29
     data[n*16+5]-=.14*bend
    }
    }
   }
  }
  for(const {obj:o,dirty,visibleRows} of all){
   visibleRows.length=o.count
   o.visible=o.count>0
   if(!o.visible||dirty>=o.count)continue
   for(const a of [o.instanceMatrix,o.instanceColor]){
    a.clearUpdateRanges();a.addUpdateRange(dirty*a.itemSize,(o.count-dirty)*a.itemSize);a.needsUpdate=true
   }
  }
  wind27.value=gustClock29(elapsed);waterClock.value.set(elapsed,weather.wet26||0)
  bootShadow.value.set(people[0].x,people[0].z,people[1]?.x??100,people[1]?.z??100)
 }
 return {trees:()=>treeList,select,active}
}
