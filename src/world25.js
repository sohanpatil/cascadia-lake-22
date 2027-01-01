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
    // Disjoint cells carry expanding rings with a delayed secondary crest.
    // Only near, exposed water needs the additional arithmetic.
    if(pool>.04&&riverClock.y>.14&&vFogDepth<9.){
      vec2 cell31=pt25.xz*2.75;
      vec2 index31=floor(cell31);
      float seed31=fract(52.982*fract(dot(index31,vec2(.06711,.00584))));
      float age31=fract(riverClock.x*(1.24+.5*seed31)+seed31*5.);
      vec2 origin31=vec2(.5)+.106*(fract(seed31*vec2(13.,51.))-.5);
      float delta31=length(fract(cell31)-origin31)-age31*.417;
      float ring31=1.-smoothstep(.0,.053,min(abs(delta31),abs(delta31+.076)));
      float flash31=ring31*(1.-age31)*smoothstep(.17,.85,riverClock.y);
      outgoingLight+=vec3(.34,.47,.56)*flash31*(1.-smoothstep(5.,9.,vFogDepth));
    }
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
 const scans=scanGeo.map(([first],i)=>{
  const [data,index]=first,p=[],uv=[],g=new T.BufferGeometry()
  for(let j=0;j<data.length;j+=5){p.push(data[j],data[j+1],data[j+2]);uv.push(data[j+3],data[j+4])}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals()
  const map=loader.load(scanMaps[i][0]);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return [g,new T.MeshStandardMaterial({map,normalMap:loader.load(scanMaps[i][1]),roughness:.75})]
 })
 const all=[],treeList=[],active=new Map(),master=new T.Object3D(),tint=new T.Color()
 // Alpha selects MSAA samples. Keep the resolved canvas opaque so the
 // edges of nearby leaves do not flash pale in the journal or in motion.
 function maskLeaf33(){gl.colorMask(true,true,true,false)}
 function restoreLeaf33(){gl.colorMask(true,true,true,true)}
 function pool(g,m,n,reach){
  const obj=new T.InstancedMesh(g,m,n)
  obj.count=0;obj.frustumCulled=false;obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
  if(m.alphaTest)obj.renderOrder=2
  if(m.alphaToCoverage){obj.onBeforeRender=maskLeaf33;obj.onAfterRender=restoreLeaf33}
  // The closed cedar rings in floraEnd25 have outward winding. Their
  // hidden inside wall used to run the full bark shader a second time.
  if(m.isMeshLambertMaterial&&m.normalMap)m.side=T.FrontSide
  scene.add(obj)
  const p={obj,n,reach,close:false,visibleRows:[],dirty:n};all.push(p);return p
 }
 const trunks=lib.variants.map((v,i)=>v.map(([g,m])=>pool(g,m,360,i===3?54:40)))
 for(const variant of trunks)for(const p of variant){p.obj.geometry.computeBoundingBox();p.bounds=p.obj.geometry.boundingBox}
 const curtain31=pool(...lib.variants.moss31,72,22)
 curtain31.close=true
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
    float gust31=.68+.58*sin(.27*phase27+.15*root27.z);
    vec2 flow31=vec2(.88,.42)+vec2(-.13,.27)*sin(.43*phase27);
    transformed.xz+=flow31*gust31*flex27*(sin(phase27)+.36*sin(2.76*phase27+position.y));
   `)
  }
 }
 const moss=pool(rock,granite,420,32),chips=pool(gravel,peb,2600,15),rocks=pool(slab,peb,1400,42)
 const scans25=scans.map((v,i)=>pool(...v,i<2?160:12,i<2?28:18)),wood=pool(stems,bark,180,32),roots=pool(sticks,bark,1000,21)
 for(const p of [shrub,wood,moss,rocks,chips,roots,...scans25,...fronds])p.close=true
 const mvp=new T.Matrix4(),cone=new T.Frustum(),sphere=new T.Sphere()
 for(const p of all)p.obj.geometry.computeBoundingSphere()
 function* plot(n){
  if(n>=500){
   const tile=yield* plot(849-n),rotation=new T.Matrix4().makeRotationY(Math.PI).setPosition(0,0,-10200)
   for(const obj of tile.models){if(obj.limb30)obj.limb30=10200-obj.limb30;obj.matrix.premultiply(rotation);obj.sphere.applyMatrix4(rotation);if(obj.box)obj.box.applyMatrix4(rotation)}
   for(const q of tile.trees){q.x=-q.x;q.z=-10200-q.z}
   for(const q of tile.sprigs)q.side29=-q.side29
   for(const q of tile.drips31){q.x=-q.x;q.z=-10200-q.z}
   tile.lo=n*12;tile.upper=tile.lo+12
   return tile
  }
  const lo=n*12,upper=lo+12
  let key=(n+240)*397+231
  const random=()=>((key=Math.imul(key,1664525)+1013904223>>>0)/4294967296)
  const models=[],trees=[],drips31=[]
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
   if(shoulder35(s,u)&&abs(u)<3.5+r)continue
   if(trees.some(q=>(q.x-x)**2+(q.z-z)**2<(q.r+r+1.07)**2))continue
   trees.push({x,z,r});const shade=(.75+random()*.82)*(.96+.11*cos(x*.68+s*.85))
   // Distant stands share a growing condition over several trees. Break
   // up the regular skyline without increasing the forest instance count.
   const stand=type===3?sin(.089*s+.23*x)*cos(.057*s-.16*x):0
   const reach=h*(1+.31*stand),spread=scale*(1-.16*stand)
   const tint=stand>.44?0xb7d9d2:stand<-.55?0xe0e2af:sin(s*.47+x)>.35?0xffefd6:0xfff6ea
   for(const p of trunks[type])put(p,x,y-.14,z,spread,reach,scale,angle,shade,.029*sin(x+s),.039*cos(x*.36-s),tint)
   if(type===3&&u>10&&(abs(s-1120)<31||abs(s-2025)<31)){
    // The view from the falls looks down into mid-canopy. Lower sprays
    // carry needles across the bare gap between the trunk and high crown.
    const whorl=trunks[type][1],skirt=1.48+.47*cos(x*2+s)
    put(whorl,x,y-.12,z,spread*skirt,reach*(.43+.22*cos(x*.46)),scale*(1.78+.32*sin(s)),angle+1.97,shade*.92,.04,.02,tint)
   }
   if(abs(u)<7.2&&type!==3&&op<.1&&sin(8.81*s+.38*x)>-.26){
    // The shortest end stays off the tread, even where the camera
    // approaches the limb from below on the reverse leg.
    const length=min(3.36,abs(u)-1.63)*(.81+.19*sin(7.42*x)),rise=.86+.31*cos(1.3*s)
    const Y=y+3.16+.79*cos(x+z),a=(sign===1?Math.PI:0)+.72*sin(x*.47-z)
    const roll=.17+.39*sin(x*4.11-s*.28)
    const X=x+cos(a)*length*cos(roll),Z=z-sin(a)*length*cos(roll)
    if(length>1.03&&abs(X-path(Z))>1.52){
     const end=Y-.30*rise*cos(roll)+length*sin(roll)
     const fork=[x+(X-x)*.47,Y+(end-Y)*.47+.065,z+(Z-z)*.47]
     beam(roots,[x,Y,z],fork,.084,.87)
     beam(roots,fork,[X,end,Z],.043,.85)
     beam(roots,fork,[X+.31*sin(a),end+.26,Z+.31*cos(a)],.024,.73)
     put(curtain31,x,Y,z,length,rise,1,a,.59+.13*sin(s),0,roll,0xcac0b4)
    }
   }
   if(i<7){
    for(let k=0;k<7;k++){
     let a=k*.898+angle,l=r*(1.32+random()*1.54),X=x+cos(a)*l,Z=z+sin(a)*l
     X=path(Z)+sign*max(1.58,(X-path(Z))*sign)
     const top=ground(X,Z)
     const outer=k%2===0&&r>.39
     // Buttress folds broaden at the bole and break into smaller
     // roots following the bank, with cushions on the upper shoulder.
     if(s>=920&&s<=1320&&l>.48){
      // Bury the taper where the bank drops beneath a buttress.
      const mx=x+.62*(X-x),mz=z+.62*(Z-z),my=ground(mx,mz)
      const width=r*(outer?.59:.38)
      beam(roots,[x,y+r*(outer?1.23:.86),z],[mx,my+.16*width,mz],width,shade)
      beam(roots,[mx,my+.16*width,mz],[X,top-.078,Z],width*.58,shade)
     }else beam(roots,[x,y+r*(outer?1.23:.86),z],[X,top+.035,Z],r*(outer?.59:.38),shade)
     if(outer&&abs(X-path(Z))>1.74){
      put(moss,X,top+.05,Z,r*.45,r*.31,r*.55,a,.88,.07,-.14,0xb7cb77)
      const end=X+sign*.54
      beam(roots,[X,top+.04,Z],[end,ground(end,Z+.43)-.04,Z+.43],r*.19,shade)
     }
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
    put(p,x,y-(t>.4?.29:.13)*r,z,r,r*(.36+random()*.65),r*.9,a,.89+random()*.71,.16*sin(a),.27*cos(a))
   }else if(i<292){
    if(random()<t*.84)continue
    if(i<195){
     const k=abs(u)<2.48?i%2:abs(u)<3.3?i%4:2+i%2
     const f=w*(abs(u)<3.8?1.93:1.68)
     put(fronds[k],x,y-.05,z,f,f,f,a,.98+random()*.66,.13*sin(a),.12*cos(a),0xd0e7ac)
     // Wet drops form at terminal leaflets of nearby fern clumps.
     if(abs(u)<3.3){
      const plant=models[models.length-1],point=new T.Vector3()
      const verts=plant.p.obj.geometry.attributes.position
      for(let j=0;j<3;j++){
       point.fromBufferAttribute(verts,(i*73+j*41)%verts.count).applyMatrix4(plant.matrix)
       const floor=ground(point.x,point.z)
       if(point.y>floor+.14)drips31.push({plant,x:point.x,y:point.y,z:point.z,floor,seed:a+j*.313})
      }
     }
    }else put(shrub,x,y-.07,z,w*.91,w,w*.91,a,.79+random()*.67)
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
   const shade=.68+.52*random()
   put(j%4?moss:rocks,x,y-.07,z,r,r*.72,r*1.08,a,shade,.15*sin(a),.22*cos(a),0xc3d9a2)
   if(j%2||r<.33){
    const f=.75+random()*.95
    put(fronds[u<2.48?j%2:j%4],x,y+r*.4,z,f,f*.85,f,a+.6,1.16+random()*.39,.12,.13*s,0xc6e9ad)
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
  // The open banks at the falls support a dense fringe of sword
  // ferns. Keep their leaves below the water sight line.
  for(let j=0;j<10;j++){
   const d=lo+j*1.2+.43,z=-d
   if(deck25(d)||talus25(d)>.1||water25(d)>.02)continue
   const cascade=abs(d-1120)<21||abs(d-2025)<21
   const side=cascade?1:(j%2?1:-1)
   if(!cascade&&j%3===0)continue
   const x=path(z)+side*(1.85+.28*sin(d*1.21))
   const y=ground(x,z),w=1.96+.54*sin(d*1.73)
   if(deck25.streams.some(q=>abs(d-q[0])<q[1]+1.82))continue
   if(cascade){
    const X=x+.44,Y=ground(X,z),r=.46+.23*sin(d*.76)
    put(moss,X,Y-.09,z,r,r*.91,r*1.13,d,.96,.12,.1,0xcfe481)
    if(j%3===0){
     const A=x-.22,B=ground(A,z-.22)
     put(rocks,A,B-.024,z-.22,.37,.22,.4,d,.98,.08,.16,0xb8c996)
    }
   }
   put(fronds[2+j%2],x,y-.06,z,w,w*.94,w,d,1.32+.36*sin(d*.78),-.13,.14*side,0xcbe5a1)
   put(shrub,x+.18*side,y-.11,z+.13,.64,.78,.68,d*2,.85,.09,-.27*side,0xecd493)
  }
  // Rooted at the lip of the gully, away from the waterfall itself.
  for(const falls of [1120,2025])for(const offset of [-10.7,-5.3,6.2,12.6]){
   const at=falls+offset
   if(at<lo||at>=upper)continue
   const z=-at,x=path(z)+3.49+.37*sin(at),y=ground(x,z),r=.36+.11*cos(at)
   trees.push({x,z,r})
   for(const p of trunks[1])put(p,x,y-.33,z,r/.41,.84+.13*sin(at),r/.39,at,.91,.019,-.017,0xf9f5d7)
   for(let j=0;j<4;j++){
    const X=x-.87-.23*sin(at+j),Z=z+.65*(j-1.5)
    beam(roots,[x,y+.65,z],[X,ground(X,Z),Z],.21,.96)
    put(fronds[2+j%2],X,ground(X,Z)-.04,Z,2.3,2.4,2.1,j*2.11,1.29,.09,.08,0xbddeac)
   }
  }
  // Fallen timber and nurse stumps use the bundled Poly Haven scans.
  // Place them after the regular plot to keep the route RNG unchanged.
  const side=n%2?1:-1
  for(let trial=0;trial<4;trial++){
   const d=lo+1.9+random()*8,z=-d,x=path(z)+side*(2.52+random()*1.06)
   if(deck25(d)||talus25(d)>.08||water25(d)>.04||deck25.streams.some(q=>abs(d-q[0])<q[1]+3))continue
   const stump=((n*7)%5+5)%5<3,r=.82+.21*random(),L=stump?r:1.64*r
   if(trees.some(t=>abs(x-t.x)<.79+t.r&&abs(z-t.z)<L+t.r))continue
   const y=ground(x,z),slope=(ground(x,z+L)-ground(x,z-L))/(2*L)
   if(abs(slope)>.54||abs(y-(ground(x,z+L)+ground(x,z-L))*.5)>.27)continue
   if(stump){
    put(scans25[2],x,y+.065,z,r,.51*r,.91*r,d*.63,.89,-.17*slope,.035*side,0xe0efd0)
    put(fronds[n&1],x+.13,y+.35*r,z,.82,.74,.78,d,1.1,-.17*slope,0,0xcbe48a)
   }else{
    const tilt=-Math.atan(slope)
    put(scans25[3],x,y+.085,z,L,.21*r,.25*r,1.57+.12*sin(d),1.14,tilt,0,0xebecd4)
   }
   break
  }
  if(lo>=4176&&lo<6000&&typeof shore31==='function'){
   for(let j=models.length-1;j>=0;j--){
    const b=models[j].sphere
    if(b.radius<2.5&&b.center.x<path(b.center.z)-1.38&&shore31(-b.center.z)>.01)models.splice(j,1)
   }
  }
  if(upper>1035&&lo<1276){
   // Keep both walking lines free and retain a narrow fern-covered
   // island between them. Cull ground cover only on the new tread.
   const cleared=new Set()
   for(let i=models.length-1;i>=0;i--){
    const item=models[i],e=item.matrix.elements,d=-e[14],u=e[12]-path(e[14])
    const spur=spur35(d)
    if(!spur||u*spur<=0||abs(u)>abs(spur)+1.22||abs(u)<1.04)continue
    if(item.p===chips||item.p===rocks&&item.sphere.radius<.16)continue
    cleared.add(item);models.splice(i,1)
   }
   for(let i=sprigs.length-1;i>=0;i--)if(cleared.has(sprigs[i]))sprigs.splice(i,1)
   for(let i=drips31.length-1;i>=0;i--)if(cleared.has(drips31[i].plant))drips31.splice(i,1)
   for(const at of [1051,1117,1262]){
    for(let j=-5;j<=5;j++){
     const d=at+j*.94
     if(d<lo||d>=upper)continue
     const z=-d,spur=spur35(d),x=path(z)+spur*.55
     const r=.17+.13*cos(j*2.3)**2
     put(moss,x,ground(x,z)-.03,z,r,r*.83,r*1.28,d,.81)
     if(j%2===0)put(fronds[0],x,ground(x,z),z,.65,.61,.63,d,1.15)
    }
   }
  }
  return {trees,models,lo,upper,sprigs,drips31}
 }
 const offsets=[-34,-24,-17,-13,-10,-8,-6,-5,-4,-3.5,-3,-2.6,-2.3,-2]
 for(let i=-19;i<=20;i++)offsets.push(i*.1)
 offsets.push(2.3,2.6,3,3.5,4,5,6,8,10,13,17,24,34)
 const rows=96,N=offsets.length
 // Preserve the eight-row draw ranges while sharing nearby vertices in the GPU cache.
 const terrainIndex31=new Uint16Array(rows*(N-1)*6)
 let cursor31=0
 for(let band=0;band<rows;band+=8)for(let block=0;block<N-1;block+=8)
  for(let j=band;j<band+8;j++)for(let i=block;i<min(N-1,block+8);i++){
   const a=j*N+i
   terrainIndex31.set([a,a+1,a+N,a+1,a+N+1,a+N],cursor31);cursor31+=6
  }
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
  const g=new T.BufferGeometry(),pos=[],uv=[],col=[],zones=[]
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
    const spur=spur35(d)
    const wear=smooth21(.47,.99,min(abs((d>6000?-u:u)-.16*sin(t*.47)),abs(u-spur))+.13*noise)
    const stone=max(rock*.81,stone25(u,d)*3,cobble35(d,u)*9)
    const k=shadow*(.94+.13*noise+.19*sin(.78*(d>6000?-x:x)+.41*t)*cos(.8*t))*(1-.03*wear)
    pos.push(x,h,z);uv.push(.45*(d>6000?-x:x),-.45*t)
    col.push(k*1.12,k*(.94+.11*wear),k*(.88+.13*wear));zones.push(wear,min(1,stone),wetAt(x,z)&&!deck25(d)?1:0)
    if(abs(u)<1.46&&!deck25(d)&&zones[zones.length-1]===0){
     const catchment=basin29(noise,stone)
     if(catchment>0)spots.push(zones.length-1,catchment)
    }
   }
  }
  for(const [name,a,n] of [['position',pos,3],['color',col,3],['uv',uv,2],['zones',zones,3]])g.setAttribute(name,new T.Float32BufferAttribute(a,n))
  g.setIndex(new T.BufferAttribute(terrainIndex31,1));yield;g.computeVertexNormals();g.computeBoundingSphere()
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
 // Localised soil deflections are capped per vertex. The two tiles at
 // a seam receive the same footprint, and unloaded tiles release all marks.
 function press31(X,Z,angle,force){
  const s=sin(angle),c=cos(angle)
  for(let k=Math.floor((-Z-.30)/12);k<=Math.floor((-Z+.30)/12);k++){
   const tile=active.get(k)
   if(!tile?.mesh)continue
   const a=tile.mesh.geometry.attributes.position
   const first=max(0,Math.floor((-Z-tile.lo-.30)*8)),last=min(rows,Math.ceil((-Z-tile.lo+.30)*8))
   let changed=false
   for(let j=first;j<=last;j++){
    const z0=-tile.lo-j/8
    if(deck25(-z0))continue
    const center=path(z0),idx=j*N+33+Math.round((X-center)*10)
    for(let i=max(j*N,idx-4);i<=min(j*N+N-1,idx+4);i++){
     const dx=a.getX(i)-X,dz=a.getZ(i)-Z
     const r2=((c*dx-s*dz)/.112)**2+((s*dx+c*dz+.045)/.211)**2
     if(r2>=1)continue
     const original=tile.original31??=new Map()
     if(!original.has(i))original.set(i,a.getY(i))
     const depth=(.006+.005*clamp(force,0,1))*(1-r2)
     a.setY(i,min(a.getY(i),original.get(i)-depth));changed=true
    }
   }
   if(changed){a.addUpdateRange(first*N*3,(last-first+1)*N*3);a.needsUpdate=true}
  }
 }
 function restore31(){
  for(const tile of active.values())if(tile.original31){
   const a=tile.mesh.geometry.attributes.position
   for(const [i,h] of tile.original31)a.setY(i,h)
   a.clearUpdateRanges();a.needsUpdate=true;tile.original31=null
  }
 }
 const dripGeo=new T.BufferGeometry(),dripPos=new T.BufferAttribute(new Float32Array(288),3).setUsage(T.DynamicDrawUsage)
 dripGeo.setAttribute('position',dripPos)
 const dripMat=new T.PointsMaterial({size:.014,color:0xe6fcff,transparent:true,opacity:.64,depthWrite:false})
 const drip=new T.Points(dripGeo,dripMat)
 drip.name='Fern runoff';drip.frustumCulled=false;scene.add(drip)
 function runoff31(){
  const wet=weather.pools29||0
  let n=0
  if(state==='play'&&wet>.14)for(let k=center-1;k<=center+1;k++){
   for(const p of active.get(k).drips31){
    if(abs(p.z-z)>8||n===dripPos.count)continue
    const rate=.78+.15*cos(p.seed)
    const clock=elapsed*rate+p.seed
    const dt=(clock-Math.floor(clock))/rate
    const y=p.y-4.905*dt*dt
    if(y<p.floor)continue
    dripPos.setXYZ(n++,p.x+.15*dt*dt*weather.wind26,y,p.z)
   }
  }
  drip.visible=n>0;dripGeo.setDrawRange(0,n)
  if(n){dripPos.needsUpdate=true;dripMat.opacity=.64*smooth21(.14,.58,wet)}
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
  runoff31()
  wind27.value=gustClock29(elapsed);waterClock.value.set(elapsed,weather.wet26||0)
  bootShadow.value.set(people[0].x,people[0].z,people[1]?.x??100,people[1]?.z??100)
  if(typeof lens31!=='undefined'&&lens31.clean)bootShadow.value.set(999,999,999,999)
 }
 return {trees:()=>treeList,select,active,press31,restore31}
}
