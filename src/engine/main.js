const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.055,80),renderer=makeRenderer22();
function makeRenderer22(){
 try{return new T.WebGLRenderer({antialias:true,stencil:false,powerPreference:'high-performance'})}
 catch(err){document.getElementById('load').textContent='WebGL unavailable. Enable hardware acceleration and reopen Trailward.';throw err}
}
document.body.append(renderer.domElement);
// Pixel dimensions change only on explicit user action or window resize.
// Never trade away silhouette resolution for a slow frame.
let res=1,needRedraw=false,display18=0
const modes18=[
 {label:'Balanced',width:1440,height:900,density:1},
 {label:'Detail',width:2304,height:1440,density:2},
 {label:'Performance',width:1152,height:720,density:1}
]
function size(){
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight),m=modes18[display18]
 const r=Math.min(devicePixelRatio||1,m.density,m.width/w,m.height/h)
 const rw=Math.max(1,Math.round(w*r)),rh=Math.max(1,Math.round(h*r))
 const canvas=renderer.domElement
 if(canvas.width!==rw||canvas.height!==rh)renderer.setDrawingBufferSize(rw,rh,1)
 canvas.style.width='100vw';canvas.style.height='100vh'
 cam.aspect=w/h;cam.updateProjectionMatrix();needRedraw=true
 for(const b of document.querySelectorAll('.display18'))b.textContent=m.label+' · '+rw+' × '+rh+'　V'
}
function cycleDisplay18(){
 display18=(display18+1)%modes18.length
 size()
 if(state==='play')notify(modes18[display18].label+'　'+renderer.domElement.width+' × '+renderer.domElement.height,1.7)
}
for(const b of document.querySelectorAll('.display18'))b.onclick=()=>{cycleDisplay18();b.blur()}
size();onresize=size
// Project a soft canopy along the light vector. Red holds the surface
// pattern, green its wider penumbra, blue the density of low mist.
function skylightMap(){
 const n=256,values=new Float32Array(n*n),pixels=new Uint8Array(n*n*4)
 let seed=9023
 const noise=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)-.5
 for(const size of [4,8,16,32,64,128]){
  const grid=Float32Array.from({length:size*size},noise)
  const h=size-1,step=size/n
  const weight=size===4?.62:size===8?.76:size===16?.50:size===32?.29:size===64?.21:.14
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=i*step,y=j*step,u=x|0,v=y|0,k=j*n+i
   let a=x-u,b=y-v;a*=a*(3-2*a);b*=b*(3-2*b)
   const top=grid[u+size*v]*(1-a)+grid[((u+1)&h)+size*v]*a
   const bot=grid[u+size*((v+1)&h)]*(1-a)+grid[((u+1)&h)+size*((v+1)&h)]*a
   values[k]+=weight*(top+(bot-top)*b)
   const byte=Math.min(255,Math.max(0,128+values[k]*342))
   if(size===8)pixels[4*k+2]=byte
   if(size===16)pixels[4*k+1]=byte
   if(size===128){pixels[4*k]=byte;pixels[4*k+3]=255}
  }
 }
 const map=new T.DataTexture(pixels,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
const datum21={value:0}
const filteredSky={value:skylightMap()},airTime={value:0}
function bindAir(){
 const seen=new Set(),receivers=new Set()
 scene.traverse(o=>{
  if(o.receiveShadow&&o.material){
   if(Array.isArray(o.material))o.material.forEach(m=>receivers.add(m))
   else receivers.add(o.material)
  }
 })
 scene.traverse(o=>{
  const m=o.material
  if(!m||!m.fog||seen.has(m))return
  seen.add(m)
  const base=m.onBeforeCompile,key=m.customProgramCacheKey()
  const fabric=m.userData.rainLevel, close16=fabric||o.name==='Hiker portrait'
  const unshadowed=!receivers.has(m)&&(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial)
  m.customProgramCacheKey=()=>key+'-understory14'+(unshadowed?'-baked20':'')
  m.onBeforeCompile=function(shader,r){
   base.call(this,shader,r)
   // A non-receiver never samples a live shadow, including in the second
   // race leg. Skip its projected normal and shadow coordinate entirely.
   if(unshadowed){
    shader.vertexShader='#undef USE_SHADOWMAP\n'+shader.vertexShader
    shader.fragmentShader='#undef USE_SHADOWMAP\n'+shader.fragmentShader
   }
   // Subjects stay close to their shared camera. Use the baked forest
   // exposure and a short path for air, with no horizon or veil lookup.
   if(close16)shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',`
    #ifdef USE_FOG
     vec3 pt16=cameraPosition+airRay;
     float gap16=texture2D(canopyLight,(pt16.xz-pt16.y*vec2(1.,-.7875))*.059).r;
     vec3 shade16=mix(vec3(.755,.807,.836),vec3(1.225,1.169,1.096),smoothstep(.35,.83,gap16));
     float l16=dot(gl_FragColor.rgb,vec3(.23,.65,.12));
     gl_FragColor.rgb*=1.+.16*smoothstep(.067,.29,l16)*(1.-smoothstep(.50,.91,l16));
     gl_FragColor.rgb*=mix(shade16,vec3(.98,1.,1.02),smoothstep(.035,.061,fogDensity)*.66);
     vec3 excess16=max(vec3(0.),gl_FragColor.rgb-.69);
     gl_FragColor.rgb-=excess16*excess16/(excess16+.47);
     float air16=vFogDepth*fogDensity;
     gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,min(.45,air16*air16));
    #endif`)
   if(fabric)shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_pars_fragment>',
     T.ShaderChunk.lights_physical_pars_fragment.replace('BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material )','vec3(.004)'))
   // The terrain film already has a view-dependent specular lobe.
   // A soft diffuse base avoids a second microfacet evaluation per sample.
   if(m.defines?.isBed!==undefined)shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_pars_fragment>',
     T.ShaderChunk.lights_physical_pars_fragment.replace('BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material )','vec3(.0054)'))
   shader.uniforms.ridgeMap={value:ridge.map};shader.uniforms.canopyLight=filteredSky;shader.uniforms.airTime=airTime;shader.uniforms.datum21=datum21
  }
 })
}
const ridge=ridge15(T,scene,cam)
T.ShaderChunk.fog_pars_vertex+='\n#ifdef USE_FOG\n varying vec3 airRay;\n#endif\n'
T.ShaderChunk.fog_pars_fragment+='\n#ifdef USE_FOG\n varying vec3 airRay;uniform sampler2D canopyLight;uniform float airTime,datum21;\n'+ridge.glsl+ridge.fog+'\n#endif\n'
T.ShaderChunk.fog_vertex=`
#ifdef USE_FOG
 airRay=mvPosition.xyz*mat3(viewMatrix);
 vFogDepth=length(mvPosition.xyz);
#endif`
T.ShaderChunk.fog_fragment=`
#ifdef USE_FOG
 vec3 world14=cameraPosition+airRay;
 vec3 mid14=cameraPosition+airRay*.63;
 vec2 lightAxis=vec2(1.,-.7875);
 vec2 skyUV=(world14.xz-world14.y*lightAxis)*.059;
 vec3 gap14=texture2D(canopyLight,skyUV).rgb;
 vec3 veil14=vec3(.45);
 vec3 mist16=fogColor;
 #if __VERSION__ >= 300
 // Fragments inside the first few metres have very little aerial haze.
 // Delay the two horizon taps, easing into full parallax behind the banks.
 if(vFogDepth>7.){
   mist16=mix(fogColor,ridgeFog16(airRay,fogColor),smoothstep(7.,11.,vFogDepth));
 }
 #else
 mist16=ridgeColor(airRay,fogColor);
 veil14=texture2D(canopyLight,(mid14.xz-mid14.y*lightAxis)*.059+vec2(.0057,-.0018)*airTime).rgb;
 #endif
 if(vFogDepth>=23.){
  gl_FragColor.rgb=mist16;
 }else{
 float rain14=smoothstep(.035,.061,fogDensity);
 float opening14=smoothstep(.35,.83,gap14.r);
 float haze14=fogDensity*vFogDepth;float ambient14=1.-exp(-haze14*haze14);
 float fog14=ambient14,shaft14=0.;
 // Both weather contributions are exactly zero until depth14 ramps in.
 if(vFogDepth>3.9){
 #if __VERSION__ >= 300
 veil14=textureLod(canopyLight,(mid14.xz-mid14.y*lightAxis)*.059+vec2(.0057,-.0018)*airTime,0.).rgb;
 #endif
 float east14=smoothstep(1.,6.,mid14.x);
 float hollow14=1.-smoothstep(-1.,3.7,mid14.y+.236*mid14.z-datum21);
 float depth14=smoothstep(3.9,13.2,vFogDepth);
 // Air pools in the drainage. Let the ridge stay distinct through thin
 // patches, and keep contrast on close rock faces during the squall.
 float bank18=smoothstep(.24,.84,veil14.b);
 float sunbreak18=smoothstep(.48,.84,veil14.g)*smoothstep(.26,.63,gap14.b);
 float cloud14=depth14*(.037+.115*east14+.142*rain14)*(.21+1.12*bank18)*(.48+.83*hollow14);
 shaft14=depth14*sunbreak18*(.075+.11*east14)*(1.-.86*rain14);
 fog14=max(smoothstep(13.,23.,vFogDepth),ambient14+cloud14*(1.-ambient14));
 }
 vec3 base14=gl_FragColor.rgb;
 float l14=dot(base14,vec3(.23,.65,.12));
 float midtone14=smoothstep(.067,.29,l14)*(1.-smoothstep(.50,.91,l14));
 base14*=1.+.16*midtone14;
 vec3 shade14=mix(vec3(.755,.807,.836),vec3(1.225,1.169,1.096),opening14);
 base14*=mix(shade14,vec3(.98,1.,1.02),rain14*.66);
 base14+=vec3(1.,.924,.72)*shaft14;
 // Shoulder roll-off preserves detail in wet highlights and orange fabric.
 vec3 excess14=max(vec3(0.),base14-.69);
 base14-=excess14*excess14/(excess14+.47);
 gl_FragColor.rgb=mix(base14,mist16,clamp(fog14,0.,1.));
 }
#endif`
scene.background=new T.Color(0xb6c5c6);scene.fog=new T.FogExp2(0xb5c5c7,.043);
scene.add(new T.HemisphereLight(0xe7f3ff,0xb7a895,2.69));
let sun=new T.DirectionalLight(0xfff8ef,2.63);sun.position.set(3,8,-8);scene.add(sun);
const textures={},loader=new T.TextureLoader();
function tex(n){if(textures[n])return textures[n];let t=textures[n]=loader.load(maps[n]);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=n==='trail'?4:n.endsWith("N")?1:2;if(!n.endsWith('N'))t.colorSpace=T.SRGBColorSpace;return t}
const data25=typeof cache25==='undefined'?null:cache25
const bake25=data25?.bake?data25.data:null,fast25=data25&&!bake25?data25.data:null
function dummy25(n=100000,plane=false){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(3),3))
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(3),3))
 g.attributes.position.count=n
 if(plane)g.type='PlaneGeometry'
 return g
}
let seed=731;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const {sin,cos,abs,min,max,exp}=Math,clamp=(a,b,c)=>min(c,max(b,a)),path=path21,grade=z=>grade21(z)+.07*sin(z*.58)*clamp((300+z)/4,0,1);
function ground(x,z){
let d=x-path(z),a=abs(d),bank=clamp((d-1.3)/2.65,0,1),rough=.18*sin(2*x+z)*cos(z*1.8)+.07*cos(x*4.7-z*3.9)+.04*sin(x*10+z*8)
const base=grade(z)+rough*(.31+min(1,max(0,a-1.2)))+max(0,-d-1.2)*(.45+.13*sin(z)) -bank*1.54+max(0,d-7.2)*.75+max(0,1-abs(d-5.7)/1.85)*(-.32)+min(1,max(0,a-1.5))*.38*cos(x+z*.73)*(1-bank)
return brookGround21(x,z,base)
}
const cells={},edges={};const gridKey=(x,z)=>Math.floor(z*5)*1024+Math.floor(x*5)
function walk(x,z,shade=false){
 let h=ground(x,z),oc=1
 if(shade){
  for(const s of edges[Math.floor(z)]||[]){
   let q=((x-s.x)/s.a)**2+((z-s.z)/s.b)**2
   oc=min(oc,.18+.46*q)
  }
  return oc
 }
 for(let tri of cells[gridKey(x,z)]||[]){
  if(x<tri.l||x>tri.r)continue
  let u=x-tri.x,v=z-tri.z,a=u*tri.ax+v*tri.az,b=u*tri.bx+v*tri.bz
  if(a>=0&&b>=0&&a+b<=1)h=max(h,tri.y+a*tri.ay+b*tri.by)
 }
 return h
}
function collide(A,B,C,surface='stone'){
 const [x,y,z]=A,dx=B[0]-x,dz=B[2]-z,ex=C[0]-x,ez=C[2]-z,det=dx*ez-dz*ex
 if(det>=-1e-6)return
 let tri={surface,x,y,z,l:min(x,B[0],C[0]),r:max(x,B[0],C[0]),ax:ez/det,az:-ex/det,bx:-dz/det,bz:dx/det,ay:B[1]-y,by:C[1]-y}
 for(let i=Math.floor(5*min(z,B[2],C[2]));i<=Math.floor(5*max(z,B[2],C[2]));i++)for(let k=Math.floor(tri.l*5);k<=Math.floor(tri.r*5);k++)(cells[i*1024+k]??=[]).push(tri)
}
function stones(moss,offset=0){
 if(fast25){
  scene.add(new T.Mesh(dummy25(),new T.MeshStandardMaterial({map:tex(moss?'moss':'rock'),vertexColors:true,roughness:moss?.77:.52,normalMap:tex('rockN'),normalScale:new T.Vector2(.8,.8)})))
  return
 }
 let p=[],uv=[],c=[],shapes=[0,1,2,3].map(i=>new T.IcosahedronGeometry(1,i).attributes.position)
 for(let i=0;i<(moss?238:3650);i++){
  let z=5-rand()*78,d=moss?(rand()<.54?-1:1)*(1.52+rand()**2*2.35):3.4*(rand()-.5),a=moss?.09+rand()**2*.7:.011+rand()**6*.205
  let b=a*(.5+rand()*.69),h=a*(moss?.81:.3+rand()*.49),rot=rand()*6.28
  if(!moss&&i<115){
   z=1.3-i*.61+rand()*.47;d=(rand()-.5)*2.22
   if(i<8){[z,d]=[[.24,-1.04],[-.47,.04],[-1.13,.58],[-1.61,-.52],[-2.17,.12],[-2.27,1.06],[-3.7,-.85],[-4.41,.38]][i]}
   a=.27+rand()*.58;b=.19+rand()*.29;h=.125+rand()*.19;rot=rand()*.97-.48;if(i===1){a=.54;b=.39;h=.255;rot=.1}
  }
  if(offset){
   z-=offset
   if(z> -offset-5||z<=-offset-65||abs(z+148)<3.4||abs(z+101)<2.3)continue
   if(!moss&&i<115){d+=.13*sin(i*3.72);rot+=offset*.22}
  }else if(LENGTH21>60&&z<=-65){rand();rand();rand();rand();continue}
  const slope22=grade(z+.5)-grade(z-.5)
  let x=path(z)+d,y=ground(x,z)-h*.16,cr=cos(rot),sr=sin(rot),v=.46+rand()*.64
  if(a>.075)for(let k=Math.floor(z-a*1.7);k<=Math.floor(z+a*1.7);k++)(edges[k]??=[]).push({x,z,a,b:max(b,a*.66)})
  let g=shapes[a>.4?3:a>.2?2:a>.068?1:0],cut=.5+rand()*.27,slant=rand()*.4-.2,tilt=rand()*.29-.15
  if((moss&&a>.24)||(!moss&&i<115)){
   const group=moss?(i%3===0?1:0):1
   placeScan(group,i,x,y+(moss?.04:.012),z,a,h*1.12,b,rot,slope22,moss?[.47,.83,.74]:[.69,.85,1.05],moss?'moss':'stone')
   continue
  }
  for(let j=0;j<g.count;j+=3){
   let vs=[]
   for(let k=j;k<j+3;k++){
    let u=g.getX(k),w=g.getZ(k),l=g.getY(k),r=1+.13*sin(u*5+w*4+i)*cos(l*6+i)+.03*cos(w*15+u*8)
    let U=a*r*(clamp(u,-.83,.81)+w*slant+.09*l),W=b*r*clamp(w,-.81,.88)
    let X=x+U*cr-W*sr,Z=z+W*cr+U*sr,Y=y+h*(min(l*r,cut)/cut+.05*sin(w*9+u*3+i)+tilt*u)+slope22*(Z-z)
    vs.push([X,clearDeck(X,Y,Z),Z])
    let f=v*clamp(.53+.84*l,.16,1.08),m=moss?clamp(.4+.55*sin(i+w*3+l*2)+.39*l,0,1):0
    c.push(f*(moss?.51:.47),f*(moss?.63+.37*m:.81),f*(moss?1.02-.7*m:1.37))
   }
   if(a>.06&&abs(d)<2.65)collide(...vs,moss?'moss':'gravel')
   let [A,B,C]=vs,ab=new T.Vector3(...B).sub(new T.Vector3(...A)),ac=new T.Vector3(...C).sub(new T.Vector3(...A)),N=ab.cross(ac)
   for(let [X,Y,Z] of vs){
    p.push(X,Y,Z)
    if(abs(N.y)>max(abs(N.x),abs(N.z)))uv.push(X*.77,Z*.77)
    else uv.push((abs(N.x)>abs(N.z)?Z:X)*.77,Y*.77)
   }
  }
 }
 let geo=new T.BufferGeometry();for(let [k,arr,n] of [['position',p,3],['uv',uv,2],['color',c,3]])geo.setAttribute(k,new T.Float32BufferAttribute(arr,n));geo.computeVertexNormals()
 scene.add(new T.Mesh(geo,new T.MeshStandardMaterial({map:tex(moss?'moss':'rock'),vertexColors:true,roughness:moss?.77:.52,normalMap:tex('rockN'),normalScale:new T.Vector2(.8,.8)})))
}
stones(true);stones(false);
const oldSeed21=fast25?fast25.seed:seed
for(let start=60;start<LENGTH21;start+=60){
 seed=5393+start*97;stones(true,start);stones(false,start)
}
// Scanned slabs form step-up ledges. Collision and shadow baking read these exact triangles.
if(!fast25)for(const [distance,offset,r] of outcrops22){
 if(distance>LENGTH21)continue
 const z=-distance,x=path(z)+offset,y=ground(x,z),slope=grade(z+.5)-grade(z-.5)
 for(const [j,dz,dx,h,w] of [[0,.67,-.06,.2,.78],[1,0,0,.48,1],[2,-.65,.08,.26,.73]]){
  placeScan(1,distance+j,x+dx,y+h*.18+slope*dz,z+dz,r*w,h,r*(j===1?.85:.51),.14*sin(distance+j),slope,[.82,.91,1.09],'stone')
 }
}
seed=oldSeed21;finishScans();
if(bake25){bake25.seed=seed;bake25.cells={};for(const [k,v] of Object.entries(cells))bake25.cells[k]=v.slice()}
if(fast25)Object.assign(cells,fast25.cells)
const routes=makeRoutes(scene,path,ground,walk,collide)
if(typeof makeEnv23==='function')makeEnv23(T,scene,ground,path,walk,collide,tex)
function litter(offset=0){
 if(fast25){scene.add(new T.Mesh(dummy25(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));return}
 const p=[],c=[]
 for(let i=0;i<19500;i++){
  let z=3-offset-rand()*68,d=(rand()-.5)*4.5,x=path(z)+d
  if(abs(d)<1&&rand()<.7)continue
  let a=rand()*6.28,r=.017+rand()**5*.09,w=.002+rand()*.006,X=x+r*cos(a),Z=z+r*sin(a),y=ground(x,z)+.012,Y=ground(X,Z)+.012
  if(y<walk(x,z)-.01)continue
  p.push(x,y,z,X,Y,Z,X-w*sin(a),Y+.005,Z+w*cos(a))
  let l=.088+rand()**2*.44
  for(let j=0;j<3;j++)c.push(l,l*.32,l*.09)
 }
 // Loose cedar needles collect in small pockets on ledges.
 const before=seed
 for(let i=0;i<1950;i++){
  const z=2-offset-rand()*65,x=path(z)+(rand()-.5)*4.1
  for(let k=0;k<8;k++){
   const X=x+.29*(rand()-.5),Z=z+.22*(rand()-.5),Y=walk(X,Z),a=rand()*6.28,r=.023+.06*rand(),u=X+r*cos(a),v=Z+r*sin(a),b=walk(u,v)
   if(abs(b-Y)>.025)continue
   p.push(X,Y+.006,Z,u,b+.006,v,u-.008*sin(a),b+.009,v+.008*cos(a))
   const l=.07+.34*rand()
   for(let j=0;j<3;j++)c.push(l,l*.29,l*.08)
  }
 }
 // Low, folded leaves in sheltered hollows along both banks.
 for(let k=0;k<900;k++){
  const z=3-offset-rand()*67,side=k%2?1:-1,d=side*(1.63+rand()**2*1.45),x=path(z)+d
  if(side<0&&z< -11&&z> -22||side>0&&z< -41&&z> -56)continue
  const v=.55+.68*rand(),size=.08+.085*rand()
  for(let n=0;n<4;n++){
   const X=x+.35*(rand()-.5),Z=z+.35*(rand()-.5),Y=walk(X,Z)-.014
   if(abs(X-path(Z))<1.61)continue
   const a=rand()*6.28
   for(let j=0;j<4;j++){
    const theta=a+j*2.4,dx=cos(theta),dz=sin(theta),l=size*(.4+.57*rand()),h=l*(.22+rand()*.86)
    const A=[X,Y,Z],B=[X+l*dx,Y+h,Z+l*dz],L=[X+l*(.61*dx+.25*dz),Y+h*.87+.013,Z+l*(.61*dz-.25*dx)],R=[X+l*(.61*dx-.25*dz),Y+h*.87+.02,Z+l*(.61*dz+.25*dx)]
    p.push(...A,...L,...B,...A,...B,...R)
    const tint=v*(.54+rand()*.85)
    for(let f of [.17,.91,1.45,.14,1.3,.67])c.push(.117*tint*f,.171*tint*f,.042*tint*f)
   }
  }
 }
 seed=before
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
 scene.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
}
litter()
for(let start=60;start<LENGTH21;start+=60){seed=7771+start;litter(start)}
seed=oldSeed21
function strip(l,r,n,m,trail){
if(fast25){scene.add(new T.Mesh(dummy25(1e5,true),new T.MeshStandardMaterial({map:tex(trail?'trail':'floor'),vertexColors:true,roughness:trail?.555:.93,normalMap:trail?tex('trailN'):null})));return}
const extra=LENGTH21-60,span=92+extra,rows=95+Math.round(extra*95/92)
m=m/95*rows
let geo=new T.PlaneGeometry(1,1,n,m),pos=geo.attributes.position,c=[]
for(let i=0;i<pos.count;i++){let z=8-span*(1-Math.floor(i/(n+1))/m),d=l+(r-l)*(i%(n+1))/n,x=path(z)+d,y=ground(x,z);
if(i%(n+1)===0||i%(n+1)===n){
 const common=abs(d)===2?4*rows:rows;
 const row=(z+span-8)*common/span,j=Math.floor(row),k=row-j,za=8-span+span*j/common,zb=za+span/common;
 x=d+path(za)*(1-k)+path(zb)*k;
 y=ground(d+path(za),za)*(1-k)+ground(d+path(zb),zb)*k;
}pos.setXYZ(i,x,y,z);geo.attributes.uv.setXY(i,x*.45,z*.45)
// Dark saturated duff on the narrow bench beneath the overhanging cedar.
const hollow22=smooth21(19,24,-z)*(1-smooth21(34,41,-z))
let f=(1-.22*hollow22)*(.79+.18*sin(z*.84+x)*cos(x*1.4)+.07*sin(z*4+x*3))*walk(x,z,true),green=clamp((abs(d+.12*cos(z*.77))+.23*hollow22-(.68+.21*sin(z*.35)+.08*cos(z*1.2)))*1.4,0,1)
c.push(f*(1-green*.55),f*.88,f*(.84-green*.45))}
geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals()
scene.add(new T.Mesh(geo,new T.MeshStandardMaterial({map:tex(trail?'trail':'floor'),vertexColors:true,roughness:trail?.555:.93,normalMap:trail?tex('trailN'):null})))}
strip(-2,2,44,760,true);strip(-34,-9,17,95,false);strip(-9,-2,27,380,false);strip(2,10,32,380,false);strip(10,34,16,95,false)
makeForest(scene,ground,path,LENGTH21);const creek=makeCreek(scene,ground,path,grade,LENGTH21);
makeCross21(T,scene,path,ground,walk,collide)
// Bilinear 2x2 PCF on a compact, character-only map. Terrain occlusion
// remains baked. Four comparisons replace the 16-fetch soft PCF kernel.
const chunk16=T.ShaderChunk.shadowmap_pars_fragment
const soft16=chunk16.indexOf('SHADOWMAP_TYPE_PCF_SOFT')
const start16=chunk16.indexOf('vec2 texelSize',soft16),stop16=chunk16.indexOf('#elif',start16)
if(soft16>=0&&start16>soft16&&stop16>start16)
 T.ShaderChunk.shadowmap_pars_fragment=chunk16.slice(0,start16)+`
 vec2 f16=fract(shadowCoord.xy*shadowMapSize-.5);
 vec2 uv16=shadowCoord.xy-f16/shadowMapSize;
 vec2 texel16=1./shadowMapSize;
 shadow=mix(
  mix(texture2DCompare(shadowMap,uv16,shadowCoord.z),texture2DCompare(shadowMap,uv16+vec2(texel16.x,0.),shadowCoord.z),f16.x),
  mix(texture2DCompare(shadowMap,uv16+vec2(0.,texel16.y),shadowCoord.z),texture2DCompare(shadowMap,uv16+texel16,shadowCoord.z),f16.x),
  f16.y);
 `+chunk16.slice(stop16)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;scene.add(sun.target)
Object.assign(sun.shadow.camera,{left:-1.85,right:1.85,top:1.85,bottom:-1.85,near:.2,far:24});sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(384,384);sun.shadow.normalBias=.016;sun.shadow.bias=-.00025
scene.children.filter(o=>o.isMesh&&o.material.isMeshStandardMaterial).forEach(o=>{o.receiveShadow=o.material.map===textures.trail||o.geometry.type!=='PlaneGeometry';o.castShadow=false})
for(let obj of scene.children){
 if(!obj.isMesh||obj.isInstancedMesh)continue
 if(obj.userData.route)continue
 if(obj.material.alphaTest>0||obj.material.isMeshLambertMaterial||obj.material.isMeshPhongMaterial)obj.receiveShadow=false
}
// Static scene lighting is baked. The character supplies dynamic contact shadows.
for(const object of scene.children)if(object.isMesh&&object.material.isMeshStandardMaterial&&!object.geometry.type.includes('Plane'))object.receiveShadow=object.material.roughness===.51
const washTime={value:0},rainMap={value:tex('trailN')}
const washUniforms=`
uniform float washTime;
uniform sampler2D rainMap;
float stream(float x,float z){
 float s=z-.51*x-.118*sin(x*4.2)-.033*sin(x*15.);
 return min(abs(s+.56),min(abs(s+17.3),min(abs(s+34.78),abs(s+50.63))));
}
`
const wetSurface=`
 vec2 pt=forestPoint.xz;
 vec2 fwd=vec2(.893,.45);
 float d=abs(pt.x)<3.98?mask18.g:stream(pt.x,pt.y);
 vec2 small=texture2D(rainMap,pt*.76).xy-.5;
 float channel=1.-smoothstep(.13,.64,d+small.x*.39);
 // Runoff in the scramble follows the fall line between the treads.
 float run18=mask18.a*smoothstep(.12,.84,mask18.a+small.y*.48);
 float mud23=smoothstep(.04,.57,mask18.a+small.y*.095);
 channel=max(channel,run18);
 float groundWet=1.-smoothstep(.13,.84,forestPoint.y+.236*pt.y-datum21);
 float upper=smoothstep(.03,.95,inverseTransformDirection(normal,viewMatrix).y);
 float fresnel=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);fresnel*=fresnel*fresnel;
 float sheen=clamp(.18+small.x*.6+small.y*.31,0.,.5);
 // A broken film of rain on upper faces picks up the cool sky.
 float shower=smoothstep(.035,.061,fogDensity);
 float film=clamp(.21+.58*channel+.31*shower+small.x*.64,0.,1.);
 outgoingLight*=mix(vec3(.85,.68,.58),vec3(.64,.55,.49),film);
 vec3 reflection=reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);
 float openSky=smoothstep(-.12,.47,reflection.y+.13*reflection.x);
 // Wet facets reflect the same broken canopy that casts the soft shadows.
 vec3 ray18=forestPoint+reflection*3.6;
 float canopy18=texture2D(canopyLight,(ray18.xz-ray18.y*vec2(1.,-.7875))*.059).g;
 openSky*=.46+.95*smoothstep(.24,.71,canopy18);
 float pooled=smoothstep(-.085,.15,small.y+.38*small.x);
 float glint=max(0.,dot(reflection,vec3(.626,.591,-.506)));glint*=glint*glint;glint*=glint;glint*=glint;
 outgoingLight+=vec3(.68,.77,.87)*upper*(.012+.162*openSky+.49*glint)*(.37+.76*film)*pooled;
 float ripple=clamp(.48+small.x*2.4+small.y*1.6,0.,1.);
 outgoingLight*=.86+.28*ripple;
 outgoingLight=mix(outgoingLight,outgoingLight*vec3(.45,.51,.57)+vec3(.129,.196,.235)*upper*(.24+.76*ripple),run18);
 outgoingLight+=vec3(.49,.58,.69)*upper*(.011+.53*fresnel)*ripple*ripple;
 outgoingLight+=vec3(.32,.42,.51)*sheen*(fresnel*.37+.07)*upper;
 if(isBed>.5){
 // Softer mud darkens at the rim. The rain film catches patchy skylight.
 outgoingLight*=mix(vec3(1.),vec3(.52,.44,.39),mud23);
 vec2 distorted=pt*1.14+small*.072;
 vec2 gx=dFdx(distorted),gy=dFdy(distorted);
 #ifdef IS_WEBGL2_FLOW
 if(channel>0.)
 #endif
 {
 vec2 flow1=textureGrad(rainMap,distorted-fwd*washTime*.75,gx,gy).xy-.5;
 vec2 flow2=textureGrad(rainMap,distorted*2.1-fwd*washTime*1.11,gx*2.1,gy*2.1).xy-.5;
 vec2 wn=flow1*.74+flow2*.35;
 float shine=pow(max(0.,.54+wn.y*1.8+wn.x*.86),5.);

   float pool23=smoothstep(.49,.84,run18)*smoothstep(.29,.82,upper);
   float mirror23=clamp(.095+.41*openSky+.24*wn.y+.16*fresnel,.04,.78);
   outgoingLight=mix(outgoingLight,vec3(.47,.57,.63)*mirror23,pool23*.87);
   float depth=channel*groundWet*(1.-pool23*.82);
   outgoingLight=mix(outgoingLight,outgoingLight*vec3(.43,.56,.66)+vec3(.45,.59,.69)*(.052+min(1.2,shine)*.75+fresnel*.38),depth);
   outgoingLight+=vec3(.75,.84,.86)*smoothstep(.19,.51,wn.y+wn.x)*channel;
 }
 }else{
   outgoingLight+=vec3(.42,.54,.64)*channel*(.015+.24*fresnel)*upper;
 }
`

const bodyAO=new T.Vector2(),buddyAO=new T.Vector2()
// Pack static trail masks with the baked occlusion. Texel centers line
// up with the 3.125 cm grid. Dry margins prevent leaking beyond the route.
function trailMasks18(){
 const ripple22=Array.from({length:256},(_,col)=>{
  const x=(col+.5)/32-4
  return -.51*x-.118*sin(x*4.2)-.033*sin(x*15.)
 })
 const ao=atob(occlusionData),parts=Math.ceil((LENGTH21+4)/64),rgba=new Uint8Array(parts*256*2050*4)
 for(let part=0;part<parts;part++)for(let row=0;row<2050;row++){
  const z=2-(part*2048+row-.5)/32,mid=path(z)
  const edgeShift=.12*cos(z*.77),width=.68+.21*sin(z*.35)+.08*cos(z*1.2)
  for(let col=0;col<256;col++){
   const x=(col+.5)/32-4,i=(row*parts+part)*256+col,d=x-mid
   const r=z+ripple22[col]
   const water=min(1,abs(r+.56),abs(r+17.3),abs(r+34.78),abs(r+50.63),1-brook21(x,z))
   const j=(part*2048+row-1)*256+col
   rgba[4*i]=j>=0&&j<ao.length?ao.charCodeAt(j):255
   rgba[4*i+1]=Math.round(water*255)
   rgba[4*i+2]=Math.round(255*clamp((abs(d+edgeShift)-width)/.8,0,1))
   rgba[4*i+3]=Math.round(255*runoff18(d,z))
  }
 }
 return new T.DataTexture(rgba,parts*256,2050,T.RGBAFormat)
}
const cavities=fast25?new T.DataTexture(new Uint8Array(4),1,1):trailMasks18()
cavities.magFilter=cavities.minFilter=T.LinearFilter;cavities.needsUpdate=true
for(const ob of scene.children){
 if(!ob.isMesh||!ob.material.isMeshStandardMaterial||!ob.geometry.attributes.color||ob.isInstancedMesh||ob.material.alphaTest>0||ob.geometry.attributes.position.count<9000&&ob.geometry.type==='PlaneGeometry')continue
 if(ob.geometry.type==="PlaneGeometry"&&ob.material.map!==textures.trail)continue;const mat=ob.material;if(mat.onBeforeCompile!==T.Material.prototype.onBeforeCompile)continue
 mat.defines.isBed=ob.geometry.type==='PlaneGeometry'?'1.0':'0.0'
 mat.customProgramCacheKey=()=>ob.geometry.type==='PlaneGeometry'?'water-trail':'rock-shader'
 mat.onBeforeCompile=shader=>{
 shader.uniforms.mossBed={value:tex('moss')}
 shader.uniforms.cavities={value:cavities}
 shader.uniforms.buddyAO={value:buddyAO}
 shader.uniforms.bodyAO={value:bodyAO}
 shader.uniforms.washTime=washTime;shader.uniforms.rainMap=rainMap
 shader.vertexShader='varying vec3 forestPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n forestPoint=(modelMatrix*vec4(position,1.)).xyz;')
 shader.fragmentShader=(renderer.capabilities.isWebGL2?'#define IS_WEBGL2_FLOW\n':'#define textureGrad(m,u,a,b) texture2D(m,u)\n')+washUniforms+'uniform vec2 bodyAO,buddyAO; uniform sampler2D cavities,mossBed; varying vec3 forestPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 delta=forestPoint.xz-bodyAO;
 vec2 delta2=forestPoint.xz-buddyAO;
 float contact=1.-.69*exp(-min(dot(delta,delta),dot(delta2,delta2))*6.);
 float station=clamp(2.-forestPoint.z,0.,${Math.ceil((LENGTH21+4)/64)*64}.0-.001);
 float page=floor(station/64.);
 vec4 mask18=texture2D(cavities,vec2((page+clamp((forestPoint.x+4.)*.125,.002,.998))/${Math.ceil((LENGTH21+4)/64)}.0,(mod(station,64.)*32.+1.)/2050.));
 float openness=mask18.r;
 contact*=mix(.50,1.13,openness);
 ${wetSurface}
 if(isBed<.5){
    // Soft growth collects on exposed rock shoulders outside the boot line.
    vec2 uv8=pt*.95+forestPoint.y*vec2(.41,.62);
    vec3 lichen8=texture2D(mossBed,uv8).rgb;
    float shoulder8=smoothstep(0.,1.,mask18.b);
    float colony8=smoothstep(.14,.33,lichen8.g+.092*upper+small.y*.29+.032*sin(4.*pt.y));
    vec3 green8=vec3(.53,.72,.18)*(.14+lichen8.g*3.)*(.60+.7*ripple);
    outgoingLight=mix(outgoingLight,outgoingLight*green8+vec3(.035,.048,.009)*upper*ripple,shoulder8*colony8*.93);
   }
 outgoingLight*=contact;
 #include <opaque_fragment>`)
 }
}
if(fast25){
 const keep=scene.children
 scene.children=keep.filter(o=>o.isInstancedMesh||o.geometry?.attributes.position.count<8500)
 applyBaked(scene);scene.children=keep
}else applyBaked(scene);
// Wind fronts travel from the creek. Bend tips, leaving each root pinned.
// Apply offsets after the instance transform, so even oversize ferns move
// by less than 1.5 cm across the trail.
const breeze={value:new T.Vector2()},movingLeaves=new Set()
const wake20={value:new T.Vector4(1e3,1e3,1e3,1e3)}
const brush18={value:new T.Vector4(1e3,1e3,1e3,1e3)}
for(const obj of scene.children){
 const mat=obj.material
 if(!mat?.isMeshBasicMaterial||!mat.alphaTest||movingLeaves.has(mat))continue
 movingLeaves.add(mat)
 const baseCompile=mat.onBeforeCompile,baseKey=mat.customProgramCacheKey()
 mat.customProgramCacheKey=()=>baseKey+'-creek-breeze'
 mat.onBeforeCompile=function(shader,renderer){
  baseCompile.call(this,shader,renderer)
  shader.uniforms.breeze=breeze;shader.uniforms.brush18=brush18;shader.uniforms.wake20=wake20
  const project=T.ShaderChunk.project_vertex.replace('mvPosition = modelViewMatrix',`
   #ifdef USE_INSTANCING
    float loosen=smoothstep(.035,.46,length(position.xyz));
   #else
    float loosen=uv.y*uv.y;
   #endif
   #ifdef USE_INSTANCING
    vec2 offset18=mvPosition.xz-brush18.xy;
    vec2 other18=mvPosition.xz-brush18.zw;
    float left20=dot(offset18,offset18),right20=dot(other18,other18);
    offset18=mix(offset18,other18,smoothstep(-.105,.105,left20-right20));
    float touch18=loosen*(1.-smoothstep(.018,.49,min(left20,right20)));
    vec2 tail20=mvPosition.xz-wake20.xy,peer20=mvPosition.xz-wake20.zw;
    left20=dot(tail20,tail20);right20=dot(peer20,peer20);
    tail20=mix(tail20,peer20,smoothstep(-.105,.105,left20-right20));
    float trailing20=loosen*(1.-smoothstep(.018,.46,min(left20,right20)));
    vec2 bend20=offset18*(.32*touch18)+tail20*(.115*trailing20);
    mvPosition.xyz+=vec3(bend20.x,-.073*touch18-.027*trailing20,bend20.y);
   #endif
   float gustPhase=mvPosition.x*1.26+mvPosition.z*.82+breeze.x;
   float sway=(.72*sin(gustPhase)+.28*sin(2.43*gustPhase+mvPosition.y*3.7))*breeze.y*loosen;
   mvPosition.xyz+=vec3(-.014,-.006,.003)*sway;
   mvPosition = modelViewMatrix`)
  shader.vertexShader='uniform vec4 brush18,wake20;uniform vec2 breeze;\n'+shader.vertexShader.replace('#include <project_vertex>',project)
 }
}

// Visibility is independent of simulation steps, weather, and render scale.
// Bounds enclose complete triangles, including branches crossing many bands.
const ranges=[],fernTiles=[],viewVolume=new T.Frustum(),viewProjection=new T.Matrix4()
const faded=new Set(),gl=renderer.getContext()
const coverage=gl.getParameter(gl.SAMPLES)>1
const fernRange=coverage?16:23
function fadeDetail(mat,near,far){
 if(faded.has(mat)||(!coverage&&!mat.transparent))return
 faded.add(mat)
 const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey()
 mat.customProgramCacheKey=()=>key+'-soft-'+near+'-'+far
 if(!mat.transparent){mat.blending=T.NoBlending;mat.alphaToCoverage=true}
 mat.onBeforeCompile=function(shader,r){
  compile.call(this,shader,r)
  shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',
    '#include <fog_fragment>\n gl_FragColor.a *= 1.0-smoothstep('+near+'.0,'+far+'.0,vFogDepth);')
 }
}
const source25=scene.children.slice()
for(const m of [...scene.children]){
 if(m.isInstancedMesh){
  m.receiveShadow=false;m.renderOrder=.84
  fadeDetail(m.material,10,16)
  const spheres=[],matrix=new T.Matrix4()
  m.geometry.computeBoundingSphere()
  for(let i=0;i<m.count;i++){
   m.getMatrixAt(i,matrix)
   const sphere=m.geometry.boundingSphere.clone().applyMatrix4(matrix)
   sphere.radius=sphere.radius*1.08+.19
   spheres.push(sphere)
  }
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage)
  fernTiles.push({m,spheres,src:m.instanceMatrix.array.slice(),colors:m.instanceColor.array.slice()});continue
 }
 if(!m.isMesh||(m.material.isShaderMaterial&&m.name!=='Creek • current')||m.material.transparent&&m.geometry.attributes.position.count<6000)continue
 const g=m.geometry,p=g.attributes.position,ix=g.index
 const n=ix?ix.count:p.count
 if(n<8500&&!m.userData.route)continue
 if(g.type==='PlaneGeometry')m.renderOrder=.6
 if(m.material.alphaTest>0&&!m.material.transparent)m.renderOrder=Math.max(m.renderOrder,.85)
 const strata=m.material.isMeshBasicMaterial&&m.material.alphaTest>0||m.material.normalMap===textures.barkN
 const tiny=!m.material.isShaderMaterial&&(!m.material.map&&!m.userData.route||m.material.transparent||m.material.map===textures.rock&&m.material.isMeshStandardMaterial)
 const reach=tiny&&(coverage||m.material.transparent)?15:23
 if(tiny)fadeDetail(m.material,10,15)
 if(fast25){scene.remove(m);continue}
 // Preserve transparent draw order. For opaque meshes, separate nearby
 // rocks from off-axis trees and high canopy within each strip.
 const bins=new Map(),v=new T.Vector3(),tiled=!m.material.transparent
 for(let j=0;j<n;j+=3){
  const a=ix?ix.array[j]:j,b=ix?ix.array[j+1]:j+1,c=ix?ix.array[j+2]:j+2
  const z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3
  const band=Math.floor(-z/(m.material.isMeshStandardMaterial?.84:1.6))
  const lane=tiled?Math.floor((p.getX(a)+p.getX(b)+p.getX(c))/7.5):0
  const level=strata?Math.floor(((p.getY(a)+p.getY(b)+p.getY(c))/3-grade(z))/3.5):0
  const key=(level>=3?100000000:0)+band*65536+level*256+lane
  let cell=bins.get(key)
  if(!cell)bins.set(key,cell={key,box:new T.Box3(),list:[],high:level>=3})
  cell.list.push(a,b,c)
  cell.box.expandByPoint(v.fromBufferAttribute(p,a)).expandByPoint(v.fromBufferAttribute(p,b)).expandByPoint(v.fromBufferAttribute(p,c))
 }
 const cells=[...bins.values()].sort((a,b)=>a.key-b.key)
 const Index=p.count<65535?Uint16Array:Uint32Array,src=new Index(n)
 let offset=0
 for(const cell of cells){
  cell.box.expandByScalar(.12)
  cell.start=offset;src.set(cell.list,offset);offset+=cell.list.length;cell.end=offset;delete cell.list
 }
 // Keep indices resident. Submit a contiguous span in each height
 // layer to avoid waiting on buffers still in flight during camera turns.
 g.setIndex(new T.BufferAttribute(src,1))
 ranges.push({g,cells:cells.filter(c=>!c.high),reach})
 const upper=cells.filter(c=>c.high)
 if(upper.length){
  const top=new T.BufferGeometry()
  top.attributes=g.attributes;top.setIndex(g.index)
  const crown=new T.Mesh(top,m.material);crown.receiveShadow=m.receiveShadow;crown.renderOrder=m.renderOrder;scene.add(crown)
  ranges.push({g:top,cells:upper,reach})
 }
}
if(!fast25){scene19();tree19()}
if(fast25)for(const piece of fast25.parts){
 const g=new T.BufferGeometry()
 for(const [k,a,n,norm] of piece.attrs)g.setAttribute(k,new T.BufferAttribute(a,n,norm))
 g.setIndex(new T.BufferAttribute(piece.index,1))
 g.boundingSphere=new T.Sphere(new T.Vector3(...piece.center),piece.radius)
 const src=source25[piece.src]
 if(src.material.type!==piece.type)throw Error('Stale material cache '+piece.src)
 const mesh=new T.Mesh(g,src.material)
 mesh.name=piece.name;mesh.receiveShadow=piece.receive;mesh.renderOrder=piece.order;mesh.visible=false;mesh.matrixAutoUpdate=false;scene.add(mesh)
 const cells=piece.bounds.map(([start,end,...b])=>({start,end,box:new T.Box3(new T.Vector3(...b.slice(0,3)),new T.Vector3(...b.slice(3)))}))
 ranges.push({g,cells,mesh,near:piece.near,far:piece.far,reach:piece.reach,loaded:false})
}
const cache22=stream22(T,scene,ranges,!!fast25)
if(bake25){
 bake25.parts=ranges.map(({g,cells,mesh,near,far,reach})=>({
  src:source25.findIndex(o=>o.material===mesh.material),name:mesh.name,type:mesh.material.type,receive:mesh.receiveShadow,order:mesh.renderOrder,
  bounds:cells.map(c=>[c.start,c.end,...c.box.min.toArray(),...c.box.max.toArray()]),
  attrs:Object.entries(g.attributes).map(([k,a])=>[k,a.array,a.itemSize,a.normalized]),
  index:g.index.array,center:g.boundingSphere.center.toArray(),radius:g.boundingSphere.radius,near,far,reach
 }))
 data25.write(bake25)
}
// Coarse tests skip blocks of adjacent leaf bounds without changing
// the first or last visible triangle, even on a lateral camera swing.
for(const range of ranges){

 const {cells}=range,blocks=range.blocks=[]
 for(let first=0;first<cells.length;first+=32){
  const end=min(first+32,cells.length),box=new T.Box3()
  for(let j=first;j<end;j++)box.union(cells[j].box)
  blocks.push({first,end,box})
 }
}
// A leaf's alpha selects MSAA samples. Preserve the opaque sky alpha
// so the compositor doesn't brighten partially covered leaf edges.
function maskCoverage(){gl.colorMask(true,true,true,false)}
function restoreMask(){gl.colorMask(true,true,true,true)}
for(const o of scene.children)if(o.isMesh&&o.material.alphaToCoverage){
 o.onBeforeRender=maskCoverage;o.onAfterRender=restoreMask
}
const pages=pages21(ranges,fernTiles,scene.userData.trees,LENGTH21)
function inView(cell,reach){
 const b=cell.box
 return b.min.z<=cam.position.z+reach&&b.max.z>=cam.position.z-reach&&viewVolume.intersectsBox(b)&&b.distanceToPoint(cam.position)<=reach
}
// The opaque hood completely occludes the face within the rear cone.
const headCenters=new T.Vector3(),headForward=new T.Vector3(),headRotation=new T.Quaternion()
function selectRange(){
 cam.updateMatrixWorld()
 for(const face of portraits16){
  const neck=face.parent
  neck.getWorldPosition(headCenters)
  headForward.set(0,0,-1).applyQuaternion(neck.getWorldQuaternion(headRotation))
  face.visible=frames<4||headCenters.sub(cam.position).normalize().dot(headForward)<.58
 }
 viewVolume.setFromProjectionMatrix(viewProjection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 const page=pages.at(cam.position.z)
 for(const {g,cells,reach,blocks,mesh} of page.draw){
  if(mesh)mesh.visible=false
  let low=0,high=blocks.length-1
  while(low<=high&&!inView(blocks[low],reach))low++
  if(low>high){g.setDrawRange(0,0);continue}
  while(high>low&&!inView(blocks[high],reach))high--
  let i=blocks[low].first,j=blocks[high].end-1
  while(i<=j&&!inView(cells[i],reach))i++
  while(j>i&&!inView(cells[j],reach))j--
  if(i>j)g.setDrawRange(0,0)
  else g.setDrawRange(cells[i].start,cells[j].end-cells[i].start)
  if(mesh)mesh.visible=g.drawRange.count>0
 }
 cache22.update(cam.position.z,page.draw)
 for(const {m,spheres,src,colors} of page.plants){
  let count=0,first=spheres.length,end=0
  for(let i=0;i<spheres.length;i++){
   const sphere=spheres[i]
   if(sphere.center.distanceToSquared(cam.position)>(fernRange+sphere.radius)**2||!viewVolume.intersectsSphere(sphere))continue
   const dest=count++*16,offset=i*16
   if(m.instanceMatrix.array[dest+14]===src[offset+14]&&m.instanceMatrix.array[dest+12]===src[offset+12])continue
   first=min(first,count-1);end=count
   for(let j=0;j<16;j++)m.instanceMatrix.array[dest+j]=src[offset+j]
   for(let j=0;j<3;j++)m.instanceColor.array[3*(count-1)+j]=colors[i*3+j]
  }
  m.visible=count>0;m.count=count
  // Only upload changed instances. Retain pending updates until a draw consumes them.
  if(end>first){
   const pending=m.instanceMatrix.updateRanges[0]
   if(pending){
    first=min(first,pending.start/16);end=max(end,(pending.start+pending.count)/16)
    m.instanceMatrix.clearUpdateRanges();m.instanceColor.clearUpdateRanges()
   }
   m.instanceMatrix.addUpdateRange(first*16,(end-first)*16)
   m.instanceColor.addUpdateRange(first*3,(end-first)*3)
   m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
  }
 }
}
const el=id=>document.getElementById(id),keys=new Set()
let heading=0,tracking=false,x=0,z=0,y=walk(0,0),yaw=0,speed=0,phase=0,balance=1,t=0,fall=0,look=0,pitch=0,finished=false,last=performance.now(),frames=0
let state='pack',mode=1,bag=[2,1],player,hide=false,camRadius=3.04,drag=false
let game=0,chosen=0,leg=0,people=[],raceResult=null,weather={name:'Rain',risk:1,effort:1},elapsed=0
const shoes25=[0,0],packs=[bag,[2,1]],names=['Orange','Blue']
const goods=[{name:'Trail food',mass:.35,restore:36},{name:'Water',mass:.5,restore:24}]
const modes=[{name:'Explore',cost:.61,risk:.5,text:'Gentle footing. Enjoy the forest at your own pace.'},{name:'Trek',cost:1,risk:1,text:'Steer around outcrops or brace to climb over them.'},{name:'Expert',cost:1.32,risk:1.36,text:'Slippery steps, shorter recoveries. Steer around outcrops.'}]
const teamKit=[0,1],kitLabels=['First aid','Storm shelter']
function weightOfGear(items){
 if(game!==1)return 0
 const id=packs.indexOf(items)
 const owner=id>=0?id:items.owner
 const kit=id>=0?teamKit:shared
 return (kit[0]===owner?.4:0)+(kit[1]===owner?1.05:0)
}
let shared=[],sheltered=false
const mass=items=>3.2+items[0]*.35+items[1]*.5+weightOfGear(items)
// Food in the left pouch, water on the right. Shared gear rides centrally.
const packBias=items=>clamp((items[1]*.5-items[0]*.35)/1.65,-1,1)
function balanceLabel(items){
 const b=packBias(items)
 return abs(b)<.16?'Centered':(b<0?'Left':'Right')+' heavy'
}
const loadFrac=items=>(mass(items)-3.2)/3.2
const burden=items=>1+.32*loadFrac(items)
const clockString=n=>{let d=Math.round(n*10);return Math.floor(d/600)+':'+String(Math.floor(d/10)%60).padStart(2,'0')+'.'+d%10}
function setText(id,text){if(el(id).textContent!==text)el(id).textContent=text}
function updatePack(){
 for(const [id,sel] of [['modes',mode],['playtype',game],['party',chosen]])Array.from(el(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',i===sel))
 el('party').hidden=!game
 el('teamkit').hidden=game!==1
 if(game===1)for(let i=0;i<2;i++)el('gear'+i).value=teamKit[i]
 setText('moveHint',game===1?'Orange WASD · Blue IJKL · Esc for both control sets':'WASD move · Shift hurry · Q/E balance · Space safe walk')
 setText('description',['One hiker. Reach the end with health to spare.','Two hikers, one keyboard. Pack for each, share supplies and finish together.','Two timed turns on one keyboard. Pack for each racer. Falls add 5 seconds.'][game])
 setText('go',['Start ascent　→','Start together　→','Start Orange’s attempt　→'][game])
 setText('rules',modes[mode].text);setText('weight',balanceLabel(bag)+'  ·  '+mass(bag).toFixed(2)+' kg')
 goods.forEach((v,i)=>{setText('qty'+i,String(bag[i]));el('minus'+i).disabled=!bag[i];el('plus'+i).disabled=bag[i]===4})
 let reserve=100+bag[0]*36+bag[1]*24
 let forecast=LENGTH21*.53*modes[mode].cost*(1+.17*loadFrac(bag))
 setText('forecast','Gear 3.2 kg included. Load adds '+Math.round((burden(bag)-1)*100)+'% to energy use. '+(reserve<forecast?'Low reserve for this climb.':'Supplies lighten your pack as you use them.'))
}
goods.forEach((g,i)=>{
 el('items').insertAdjacentHTML('beforeend','<div class="line item"><div>'+g.name+'<small>'+(i?'Right':'Left')+'  ·  '+g.mass.toFixed(2)+' kg　·　+'+g.restore+' energy'+(i?' · +35 balance':'')+'</small></div><div class="counter"><button id="minus'+i+'" aria-label="Remove '+g.name+'">−</button><span id="qty'+i+'"></span><button id="plus'+i+'" aria-label="Add '+g.name+'">+</button></div></div>')
 for(const [id,d] of [['minus',-1],['plus',1]])el(id+i).onclick=()=>{bag[i]=clamp(bag[i]+d,0,4);updatePack()}
})
for(let i=0;i<2;i++)el('gear'+i).onchange=e=>{teamKit[i]=Number(e.target.value);updatePack()}
function pick(i){chosen=i;bag=packs[i];updatePack()}
Array.from(el('party').children).forEach((b,i)=>b.onclick=()=>pick(i))
Array.from(el('playtype').children).forEach((b,i)=>b.onclick=()=>{game=i;pick(0)})
Array.from(el('modes').children).forEach((b,i)=>b.onclick=()=>{mode=i;updatePack()})
// One device preference per edition, shared across hikes and modes.
let musicMix34=false
try{
 const prefs=JSON.parse(localStorage.getItem('trailward-view34'))
 hide=prefs?.hide===true
 musicMix34=prefs?.music===true
}catch{}
function preferences34(key){
 if(key==='KeyH')hide=!hide
 if(key==='MusicMix')musicMix34=!musicMix34
 if(key){
  try{localStorage.setItem('trailward-view34',JSON.stringify({hide,music:musicMix34}))}catch{}
  el('ui').hidden=state!=='play'||hide||lens31.active
 }
 const hud=document.getElementById('hud34'),mix=document.getElementById('mix34')
 if(hud?.setAttribute){
  hud.textContent=hide?'HUD off':'HUD on'
  hud.setAttribute('aria-pressed',String(!hide))
  mix.textContent=musicMix34?'Music mix on':'Music mix off'
  mix.setAttribute('aria-pressed',String(musicMix34))
 }
}
function show(next){
 if(lens31.active)lens31.close()
 if(next!=='play')journal30.cancel()
 if(next==='pause')showChart21('pauseRoute',-Math.max(...people.map(q=>q.z)))
 state=next;if(next==='pause')preferences34()
 trailAudio.change(next);keys.clear();drag=false;for(const q of people)releaseBrace(q)
 for(let [id,page] of [['start','pack'],['result','done'],['pause','pause']])el(id).hidden=page!==next
 el('ui').hidden=next!=='play'||hide
 document.activeElement?.blur()
}
function recenter(){pitch=look=0;cam.fov=62;cam.updateProjectionMatrix()}
function newPlayer(i){
 const items=[...packs[i]],x=game===1?(i?.49:-.49):0
 items.owner=i;return {id:i,shoe25:shoes25[i],exertion:0,resting:0,assists:0,assist23:null,scramble23:false,leadLeft20:game===1&&i===1,x,y:walk(x,0),z:0,yaw:-.36,yawRate:0,downhill20:0,stumbleClock20:0,stumbleDelay20:0,stumble20:0,stumbleSide20:0,phase:0,speed:0,fall:0,balance:1,items,bias:packBias(items),stopLoad:0,poleSupport:0,footing:null,footAge:0,hurtSide:0,fallKind:null,fallSide:0,health:100,cap:100,energy:100,elapsed:0,slips:0,slide:0,slideTime:0,braking:0,recover:0,catches:0,stepDist:0,stepY:walk(x,0),busy:0,peakLoad:mass(items),regroup:false,notice:'',until:0,info:'',arrived:false,damage:0,pose:0}
}
function setup(){
 shared=teamKit.slice();sheltered=false;timeBank=0;tracking=false;heading=x=z=speed=phase=look=pitch=fall=elapsed=0;yaw=-.36;balance=1;y=walk(0,0);finished=false
 people=game===1?[newPlayer(0),newPlayer(1)]:[newPlayer(leg)]
 player=people[0];clearTracks();footIndex=0;recenter()
}
function reset(){leg=0;raceResult=null;pick(0);setup();show('pack');setRigs()}
function begin(next=false){
 if(el('load').hidden===false)return
 if(!next&&state!=='pack')return
 leg=next?1:0;setup();show('play');setRigs()
 el('ui').classList.toggle('duo',game===1)
 el('other').hidden=game!==1
 setText('modeLabel',modes[mode].name+'　/　'+(game===1?'Pair':game===2?names[leg]:'01'))
 for(const [i,id] of ['meters','other'].entries()){
  el(id).innerHTML='<strong id="who'+i+'"></strong>'+['Health','Energy','Balance'].map((s,j)=>'<div class="line"><b>'+s+'</b><small id="read'+i+j+'"></small></div><div class="track"><div id="bar'+i+j+'" '+(j===0?'class="red"':j===2?'style="background:#f8bc78"':'')+'></div></div>').join('')+'<div id="pack'+i+'"></div><div class="footing" id="footing'+i+'"></div>'
 }
 setText('partyHint','After a fall, release movement and start walking again. The dot follows your weight. Lean the other way to recover. At a bench, stop on the left for four seconds. Steer around rock ledges or hold the safe walk key to scramble over. A heavy pack makes climbing harder and an uneven load pulls you downhill on a cross slope. Stop for several seconds to catch your breath. Rest clears strain, but only supplies and dedicated rest spots restore energy. Wet shortcuts cost more effort than the steps or cedar walk. '+(game===1?'Hold Z as Orange or N as Blue to anchor within arm’s reach. Stop beside a braced climber and they can climb faster for less energy. Grab a slipping partner before the fall. Helping costs energy. Orange moves with WASD. Blue uses IJKL, O to hurry, U to walk safely, Y / P to balance left / right and 8 / 9 to eat or drink. Orange passes food / water with 3 / 4, Blue with 6 / 7. Stay within 2 m to share. Emergency passes reach an exhausted partner anywhere. F / G swaps the first aid kit / shelter. First aid limits the first injury. T deploys the shelter once for 12 energy each over 4 seconds.':game===2?'Pass the keyboard after Orange finishes. Both race the same weather. Each fall adds 5 seconds. Times within 0.1 s tie.':''))
 last=performance.now()
}
function togglePause(){if(state==='play')show('pause');else if(state==='pause'){last=performance.now();show('play')}}
function row(k,v){return '<div class="stat">'+k+'<span>'+v+'</span></div>'}
function finish(success){
 finished=success;show('done')
 // Race uses a fixed 60 Hz simulation. Keep exact ticks through adjudication.
 const p=player,score=success?Math.round(elapsed*60)+p.slips*300:Infinity
 el('next').hidden=game!==2||leg===1
 setText('summary',modes[mode].name+'　·　Lake 22')
 const cause=people.some(q=>!q.health)?'Injury ended the hike':'Out of energy'
 let title=success?(journal30.moved33?'Back at the trailhead':game===1?'Both hikers made it':'Ascent complete'):cause
 let stats=row('Time',clockString(elapsed))
 for(const q of people){
  stats+=(game?'<h3>'+names[q.id]+'</h3>':'')+row('Trail covered',Math.floor(-q.z)+' / '+LENGTH21+' m')+row('Recoveries',q.catches)+(game===1?row('Partner saves',q.assists):'')+row('Falls · health',q.slips+'　·　'+q.health+'%')+row('Energy',Math.ceil(q.energy)+' / '+q.cap)+row('Food / water left',q.items.join(' / '))
 }
 if(game===2){
  let points=v=>isFinite(v)?(v/60).toFixed(2)+' s':'DNF'
  if(!leg){raceResult=score;stats+=row('Orange incl. penalties',points(score))+'<p>Pass the keyboard to Blue.</p>'}
  else{
   title=(score===raceResult||abs(score-raceResult)<=6)?(isFinite(score)?'Tie':'Neither finished'):score<raceResult?'Blue wins':'Orange wins'
   stats=row('Orange',points(raceResult))+row('Blue',points(score))+'<hr>'+stats
  }
 }
 setText('title',title);el('stats').innerHTML=stats
}
function notify(txt,duration=1.7,p=player){
 p.notice=txt;p.until=elapsed+duration
 p.blocked28=/^(Slow down|Move closer|Move together|Check pack|No |Save it)/.test(txt)
}
function fieldCue28(p){
 if(p.fall||p.slide||p.arrived)return ''
 if(p.shelter)return 'shelter'
 if(p.assist23)return 'pair'
 if(!p.energy){
  if(p.items[0])return 'food'
  if(p.items[1])return 'water'
  if(game===1&&people[1-p.id].items.some(Boolean))return 'pair'
  if(game===1&&!sheltered&&shared[1]>=0)return 'shelter'
 }
 if(p.blocked28&&elapsed<p.until)return 'blocked'
 if(p.regroup)return 'grip'
 if(restSites25.some(at=>at>p.rest21&&abs(at+p.z)<=5))return 'bench'
 return ''
}
// Both hikers take a pack break together. A movement input shoulders
// the load again. Keep ordinary bracing, partner assists and supplies distinct.
function packBreak35(){
 if(game===2)return
 if(people.some(p=>p.unpack35)){
  for(const p of people)p.leave35=true
  return
 }
 if(people.some(p=>p.z> -920||p.z< -1320||p.busy||p.slide||p.recover||p.fall||p.assist23||p.regroup||p.arrived||p.energy<=0||p.speed>.21||!p.health))return
 for(const p of people){
  p.unpack35=.001;p.leave35=false;p.breakTime35=0;p.busy=.12
  p.packSide35=people.length>1?(p.x<people[1-p.id].x?-1:1):p.x>path(p.z)?-1:1
  trailAudio.cue(p,'take')
 }
}
function breakTick35(p,dt){
 if(people.some(q=>controlSets[game===1?q.id:0].slice(0,5).some(code=>keys.has(code))))p.leave35=true
 p.unpack35=clamp(p.unpack35+dt*(p.leave35?-1.07:.64),0,1)
 if(!p.unpack35){p.busy=0;return}
 p.busy=.12
 if(p.unpack35<1)return
 p.exertion=max(0,p.exertion-.32*dt)
 p.balance=min(1,p.balance+.42*dt)
 // Only the falls overlook restores food energy, once per hiker.
 if(p.energy<p.cap&&p.rest21<1117&&creek35(p.x,p.z)?.kind==='rest'){
  p.breakTime35+=dt
  if(p.breakTime35>=4){p.rest21=1117;p.energy=min(p.cap,p.energy+12)}
 }
}
function perform(p,kind,role,target=null){
 const duration=role==='eat'?(kind?1.55:1.65):1.4
 p.busy=duration
 p.action={kind,role,target:target?{x:target.x,y:target.y,z:target.z}:null,duration,t:0};trailAudio.cue(p,role)
}
function exchange(p,q,kind){
 perform(p,kind,'give',q);perform(q,kind,'take',p)
}
function consume(i,p=player){
 if(state!=='play'||p.assist23?.kind==='stand'||p.busy>0||p.fall>0||p.slide||p.arrived)return
 if(p.speed>1.55)return notify('Slow down to use supplies',1,p)
 if(!p.items[i])return notify('No '+goods[i].name.toLowerCase()+' left',1.5,p)
 if(p.energy>p.cap-5&&(!i||p.balance>.9))return notify('Save it for later',1.5,p)
 const gain=min(p.cap-p.energy,goods[i].restore)
 if(i)p.balance=min(1,p.balance+.35);p.energy+=gain;p.items[i]--;perform(p,i,'eat')
 notify((i?'Drinking':'Eating')+(gain>=.5?'　+'+gain.toFixed(0)+' energy':''),1.7,p)
}
function teamAction(code){
 if(game!==1||state!=='play')return
 const [a,b]=people
 if(people.some(p=>p.fall||p.slide||p.busy||p.assist23?.kind==="stand"))return
 if(people.some(p=>p.speed>1.55))return notify("Slow down to use gear")
 if(Math.hypot(a.x-b.x,a.z-b.z)>2&&!(code==='KeyT'&&people.some(q=>!q.energy)))return notify('Move together first')
 if(code==='KeyT'){
  if(shared[1]<0||sheltered)return notify('No shelter break available')
  sheltered=true
  for(const p of people){p.busy=4;p.shelter=true;notify('Sheltering · recovering energy',4,p)}
  return
 }
 let i=code==='KeyF'?0:1
 if(shared[i]<0)return notify('No '+kitLabels[i].toLowerCase()+' left')
 exchange(people[shared[i]],people[1-shared[i]],i+2);shared[i]=1-shared[i]
 notify(kitLabels[i]+' transferred',2,people[shared[i]])
}
function pass(from,item){
 if(game!==1||state!=='play')return
 let p=people[from],q=people[1-from]
 if(p.fall||q.fall||p.slide||q.slide||p.busy||q.busy||p.assist23?.kind==="stand")return
 if(max(q.speed,p.speed)>1.55)return notify('Slow down to share',1,p)
 if(q.energy>0&&Math.hypot(p.x-q.x,p.z-q.z)>2)return notify('Move closer to share',2,p)
 if(!p.items[item]||q.items[item]>=4)return notify('Check pack supply and space',2,p)
 p.items[item]--;q.items[item]++;exchange(p,q,item);notify('Passed '+goods[item].name.toLowerCase()+' to '+names[q.id],2,p)
}
el('go').onclick=()=>begin();el('next').onclick=()=>begin(true);el('resume').onclick=togglePause;document.querySelectorAll('.repack').forEach(b=>b.onclick=reset)
function zoom(d){cam.fov=clamp(cam.fov+d,45,85);cam.updateProjectionMatrix();notify('Field of view　'+Math.round(cam.fov)+'°',1)}
onkeydown=e=>{
 if(!['Escape','KeyM','KeyR','KeyV'].includes(e.code)&&e.target.closest?.('details'))return
 if(e.metaKey||e.ctrlKey||e.altKey)return
 if(e.target.tagName==='SELECT')return
 if(e.target.tagName==='BUTTON'&&(e.code==='Space'||e.code==='Enter'))return
 if(e.code==='Enter'&&state==='pack')e.preventDefault()
 if(e.repeat)return
 const k=e.code
 if(k==='Enter'&&state==='pack')return begin()
 if(lens31.active)return lens31.input(k)
 if(k==='KeyX')return lens31.open()
 if(k==='Digit5'||k==='Digit0'){
  if(state!=='play'||game!==1)return
  const q=people[k==='Digit5'?0:1]
  if(!q.fall&&!q.slide&&!q.busy&&!q.assist23&&!q.point31){
   q.point31=1.7;q.bearing31=q.yaw+clamp(look,-1.2,1.2)
  }
  return
 }
 if(k==='KeyB')return journal30.snap()
 if(k==='KeyV')return cycleDisplay18()
 if((k==='KeyH'&&(state==='play'||state==='pause'))||(k==='MusicMix'&&state==='pause'))return preferences34(k)
 if(k==='KeyM')return trailAudio.toggle()
 if((k==='KeyR'||k==='PadRest35')&&state==='play')return packBreak35()
 if(k==='KeyR'&&(state==='pause'||state==='done'))return reset()
 if(k==='Escape')return togglePause()
 if(state!=='play')return
 if(resumeStep31(player,['KeyW','KeyA','KeyS','KeyD'],k))player.regroup=false
 if(game===1){
  if(['KeyF','KeyG','KeyT'].includes(k))teamAction(k)
  if(resumeStep31(people[1],['KeyI','KeyJ','KeyK','KeyL'],k))people[1].regroup=false
  if(k==='Digit8'||k==='Digit9')consume(k==='Digit8'?0:1,people[1])
  if(k==='Digit3'||k==='Digit4')pass(0,k==='Digit3'?0:1)
  if(k==='Digit6'||k==='Digit7')pass(1,k==='Digit6'?0:1)
 }
 if(!keys.has(k)){
  const q=game===1&&(k==='KeyY'||k==='KeyP')?people[1]:player
  const pair=counterKeys(q),i=pair.indexOf(k)
  if(q.slide&&q.slideTime>0&&i>=0&&!keys.has(pair[1-i])&&elapsed>=q.unlock){
   if(q.slide===(i? -1:1))catchStep(q,false)
   else {q.slideTime=max(0,q.slideTime-.22);q.unlock=elapsed+.18}
  }
 }
 keys.add(k)
 if(k==='Digit1'||k==='Digit2')consume(k==='Digit1'?0:1)
 if(k==='KeyC')recenter()
 if(k==='Minus'||k==='Equal')zoom(k==='Minus'?3:-3)
}
function resumeStep31(q,dirs,key){
 return q?.regroup&&!q.fall&&dirs.includes(key)&&!dirs.some(d=>keys.has(d))
}
function releaseBrace(p){
 if(!p)return
 // An interrupted hold spends reaction time even when the next press
 // lands before the next simulation tick.
 if(p.slide&&p.braking>0)p.slideTime=max(0,p.slideTime-p.braking)
 p.braking=0
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')show('pause')})
onkeyup=e=>{keys.delete(e.code);if(e.code==='Space')releaseBrace(player);if(game===1&&e.code==='KeyU')releaseBrace(people[1]);if(player&&resumeStep31(player,['KeyW','KeyA','KeyS','KeyD'],e.code))player.regroup=false;if(game===1&&people[1]&&resumeStep31(people[1],['KeyI','KeyJ','KeyK','KeyL'],e.code))people[1].regroup=false};onblur=()=>{keys.clear();drag=false;if(state==='play')show('pause')}
const canvas=renderer.domElement
canvas.onpointerdown=e=>{if(state==='play'){drag=true;canvas.setPointerCapture(e.pointerId)}}
canvas.onlostpointercapture=canvas.onpointerup=()=>drag=false
canvas.onpointermove=e=>{if(drag){if(lens31.active)return lens31.dragBy(e.movementX,e.movementY);look=clamp(look-e.movementX*.005,-1.55,1.55);pitch=clamp(pitch-e.movementY*.005,-.88,1.69)}}
canvas.onwheel=e=>{if(lens31.active)return lens31.zoomBy(clamp(e.deltaY*.032,-4,4));if(state==='play')zoom(clamp(e.deltaY*.032,-4,4))}
// Local rain pockets share the contact mask used for boot effects and grip.
function wetPocket23(d,z){
 if(!wetPocket23.rows){
wetPocket23.rows={}
for(const pool of [[4.5,.19,.51,.83],[8,-.31,.63,.55],[23.2,.32,.38,.61],[29,-.27,.52,1.08],[31,.41,.32,.62],[36.2,-.22,.65,.85],[59,.21,.44,1.15],[62,-.49,.56,.68],[71,-.28,.52,.96],[87,.31,.54,.81],[91,.03,.67,.95],[95,-.4,.39,.75],[107,-.31,.49,.76],[116,.34,.43,.91],[139,.31,.48,.44],[184,-.13,.61,.61],[209,.34,.53,.61],[238,-.24,.6,.5],[273,.23,.52,.6],[290,-.42,.41,.51]]){
 for(let i=Math.floor(pool[0]-pool[3]*1.25-.2);i<=Math.ceil(pool[0]+pool[3]*1.25+.2);i++){
  if(!wetPocket23.rows[i]||Math.abs(i-pool[0])<Math.abs(i-wetPocket23.rows[i][0]))wetPocket23.rows[i]=pool
 }
}
 }
 const k=Math.round(-z)
 if(k<1||k>300)return 0
 const row=wetPocket23.rows?.[k]
 if(!row)return 0
 const [s,x,a,b]=row, u=(d-x+.09*sin(z*5+d*3)+.032*cos(d*13-z*11))/a,v=(z+s+.135*sin(d*4+z))/b
 return clamp(1.31-u*u-v*v,0,1)
}
function runoff18(d,z){
 if(z> -12.8||z< -20.1)return wetPocket23(d,z)
 const edge=clamp(min(-z-12.8,20.1+z)*2,0,1)
 const center=.25+.36*sin(z*1.87)+.09*sin(z*6.5)
 return edge*clamp((d+.45)*6,0,1)*clamp((1.4-d)*3,0,1)*(.25+.75*clamp(1-abs(d-center)*2.7,0,1))
}
function wetAt(x,z){
 if(brook21(x,z)>.22)return true
 if(runoff18(x-path(z),z)>.46)return true
 const u=z-.51*x-.118*sin(x*4.2)-.033*sin(x*15)
 return min(abs(u+.56),abs(u+17.3),abs(u+34.78),abs(u+50.63))<.58
}
let rain=[],rg=new T.BufferGeometry()
for(let i=0;i<680;i++){let a=rand()*16-8,b=rand()*11,c=rand()*16-11;rain.push(a,b,c,a+.012,b,c)}
rg.setAttribute('position',new T.Float32BufferAttribute(rain,3))
let drops=new T.LineSegments(rg,new T.LineBasicMaterial({color:0xd1e6eb,transparent:true,opacity:.155,depthWrite:false}));scene.add(drops)
const bootCanvas=document.createElement('canvas');bootCanvas.width=64;bootCanvas.height=128
const bc=bootCanvas.getContext('2d')
bc.fillStyle='#fff';bc.beginPath();bc.roundRect(7,3,50,77,19);bc.roundRect(11,85,42,39,10);bc.clip()
for(let i=0;i<12;i++){
 bc.fillRect(10,i*11,44,4)
 for(let j=0;j<4;j++)bc.fillRect(6+j*14,i*11+4,10,5)
}
const stampN=128,stampGeo=new T.BufferGeometry(),stampPos=new T.BufferAttribute(new Float32Array(stampN*45),3),stampUV=[],stampIndex=[],stampColor=new T.BufferAttribute(new Float32Array(stampN*60),4)
for(let i=0;i<stampN;i++)for(let j=0;j<15;j++){
 const k=i*15+j;stampUV.push((j%3)/2,Math.floor(j/3)/4)
 if(j<12&&j%3<2)stampIndex.push(k,k+1,k+3,k+1,k+4,k+3)
}
stampGeo.setIndex(stampIndex);stampGeo.setAttribute('position',stampPos);stampGeo.setAttribute('color',stampColor);stampGeo.setAttribute('uv',new T.Float32BufferAttribute(stampUV,2))
const prints=new T.Mesh(stampGeo,new T.MeshBasicMaterial({map:new T.CanvasTexture(bootCanvas),transparent:true,vertexColors:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}))
prints.frustumCulled=false;scene.add(prints)
let footIndex=0
const printMask20=new Float32Array(stampN*15),strength20=new Float32Array(stampN),ages=Array(stampN).fill(Infinity),life31=new Float32Array(stampN),sprayGeo=new T.BufferGeometry(),sprayPos=new T.BufferAttribute(new Float32Array(72*3),3),splashes=[]
sprayGeo.setAttribute('position',sprayPos)
const spray=new T.Points(sprayGeo,new T.PointsMaterial({size:.023,color:0xe4f6ff,opacity:.79,transparent:true,depthWrite:false}));spray.frustumCulled=false;scene.add(spray)
function clearTracks(){if(typeof pages!=='undefined')pages.restore31?.();terrain20.clear();prints.visible=false;ages.fill(Infinity);stampPos.clearUpdateRanges();stampColor.array.fill(0);stampColor.needsUpdate=true;splashes.length=0;spray.visible=false}
function plant(p,X,Y,Z,angle,side){
 if(state!=='play'||fall>0)return
 const i=footIndex++%stampN,cs=cos(angle),sn=sin(angle),wet=deck25(-Z)?weather.pools29>.42:wetAt(X,Z)||poolUnder29(X,Z)>.58
 const contactY20=walk(X,Z),material20=support18(X,Z,contactY20)?.surface||"soil"
 trailAudio.step(p,X,Z,side,wet,material20)
 strength20[i]=terrain20.plant(X,Y,Z,angle,side,wet,p,contactY20,material20)
 // Soft impressions survive longer than water tracked across planks.
 const mud31=material20==='soil'&&(wet||weather.wet26>.45)
 life31[i]=mud31?110:material20==='soil'?48:13
 if(mud31)strength20[i]=max(.66,strength20[i])
 ages[i]=0;prints.visible=true
 for(let j=0;j<15;j++){
  let u=(j%3-1)*.08,v=Math.floor(j/3)*.08-.105
  let xx=X+cs*u-sn*v,zz=Z-sn*u-cs*v,yy=walk(xx,zz)
  stampPos.setXYZ(i*15+j,xx,yy+.008,zz)
  stampColor.setXYZW(i*15+j,.021,.013,.008,0)
  printMask20[i*15+j]=clamp((.094-abs(yy-contactY20))/.047,0,1)
 }
 stampPos.addUpdateRange(i*45,45);stampPos.needsUpdate=true
 stampGeo.setDrawRange(0,Math.min(footIndex,stampN)*48)
 if(wet)for(let k=0;k<20;k++){
  let a=k*2.4,r=.34+Math.random()*.78
  splashes.push([X+.06*cos(a),Y+.03,Z+.09*sin(a),cos(a)*r,.6+Math.random()*1.33,r*sin(a),0])
 }
}
function tracks(dt){
 terrain20.update(dt)
 let dirty=false,active=false
 for(let i=0;i<min(stampN,footIndex);i++)if(ages[i]<life31[i]){
  ages[i]+=dt
  if(ages[i]<life31[i])active=true
  if(ages[i]<life31[i]*.82&&stampColor.getW(i*15+7)>0)continue
  dirty=true
  let alpha=strength20[i]*min(1,max(0,1-ages[i]/life31[i])*5.56)
  for(let j=0;j<15;j++)stampColor.setW(i*15+j,alpha*printMask20[i*15+j])
 }
 prints.visible=active
 if(dirty)stampColor.needsUpdate=true
 let n=0
 for(let k=splashes.length-1;k>=0;k--){
  const p=splashes[k];p[6]+=dt;const a=p[6],h=p[4]*a-4.9*a*a
  if(h<0||n>=72){splashes.splice(k,1);continue}
  sprayPos.setXYZ(n++,p[0]+a*p[3],p[1]+h,p[2]+a*p[5])
 }
 spray.visible=n>0;sprayGeo.setDrawRange(0,n);if(n)sprayPos.needsUpdate=true
}

const updateWeather=makeWeather(scene,cam,sun,drops)
const terrain20=makeTerrain20(T,scene,walk)
const rigNodes=[new T.Group(),new T.Group()]
scene.add(...rigNodes)
const rigs=[makeHiker(rigNodes[0]),makeHiker(rigNodes[1],true)]
for(const r of rigNodes)r.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.renderOrder=-1})
// Use the fitted garment and equipment index masks before the first frame.
optimize18(T,rigNodes)
if(renderer.capabilities.isWebGL2&&renderer.capabilities.maxAttributes>=9)rig19(T,rigNodes)
function setRigs(){
 rigNodes[0].visible=state==='pack'||leg===0
 rigNodes[1].visible=state!=='pack'&&(game===1||leg===1)
}
// Stabilize the light projection as the camera crosses individual texels.
// Fit the footprint to both hikers, even when they take opposite lanes.
const lightAxis29=new T.Vector3(8,8,-5.3).normalize()
const right29=new T.Vector3(lightAxis29.z,0,-lightAxis29.x).normalize()
const up29=new T.Vector3().crossVectors(lightAxis29,right29)
const focus29=new T.Vector3(),faceDir29=new T.Vector3(),head29=new T.Vector3(),rot29=new T.Quaternion()
function lightRig29(){
 const shadow=sun.shadow.camera
 const span=game!==1||!people[1]?1.85:abs(people[0].x-people[1].x)>3.6?3.65:2.65
 if(shadow.right!==span){
  Object.assign(shadow,{left:-span,right:span,bottom:-span,top:span})
  shadow.updateProjectionMatrix()
 }
 const step=2*span/sun.shadow.mapSize.x
 focus29.set(x,y+.71,z)
 for(const axis of [right29,up29]){
  const u=focus29.dot(axis)
  focus29.addScaledVector(axis,Math.round(u/step)*step-u)
 }
 sun.target.position.copy(focus29)
 sun.position.copy(focus29).addScaledVector(lightAxis29,12.5)
 for(const face of portraits16){
  const neck=face.parent
  neck.getWorldPosition(head29)
  faceDir29.set(0,0,-1).applyQuaternion(neck.getWorldQuaternion(rot29))
  face.visible=frames<4||head29.sub(cam.position).normalize().dot(faceDir29)<.82
 }
}
const portraits16=rigNodes.map(group=>group.getObjectByName("Hiker portrait"))
const rigMaterials=rigNodes.map(group=>{
 let material;group.traverse(o=>{if(o.isMesh&&o.material.userData.rainLevel)material=o.material});return material
})
const fallTime=2.5
// Downhill speed follows a short history of slope under the boots.
// A single sloping facet should not launch the hiker off a flat tread.
function stride20(p,dt,descent,load,grip,injury,brace,locked){
 const down=clamp((descent-.055)/.52,0,1)
 const rolling=!brace&&!locked&&!p.slide&&!p.recover
 const gravity=rolling?down*clamp((p.speed-.7)/.72,0,1):0
 p.downhill20=rolling?p.downhill20+(gravity-p.downhill20)*(1-exp(-dt*(gravity>p.downhill20?5:9))):0
 // A sore leg yields earlier when stepping down. The pack amplifies
 // forward carry but never offsets its existing level-ground penalty.
 const carry=p.downhill20*(.135+.059*load+.078*(1-grip))
 p.stumbleClock20=max(0,p.stumbleClock20-dt)
 p.stumbleDelay20=max(0,p.stumbleDelay20-dt)
 const t=p.stumbleClock20/.46
 p.stumble20=rolling?min(1,5*(1-t))*t*t*(3-2*t):0
 if(!rolling)p.stumbleClock20=0
 return (1+carry)*(1-.31*p.stumble20)*(1-.22*injury*down)
}
// A toe catch is a short check to the stride, not an unavoidable fall.
// Trigger on 12 cm distance samples, keep the time envelope per hiker,
// and leave the normal balance/counter-step rules in charge of falls.
function toeCatch20(p,impact,speed,phase,loose,down,injury,fatigue,support,load){
 if(!impact||p.stumbleDelay20>0||speed<.99)return 0
 const hurry=clamp((speed-1.28)/1.02,0,1)
 const stress=.72*hurry+.47*loose+.35*down+.45*fatigue+.45*injury+.12*load-.19*support
 if(stress<.38||impact<max(.047,.154-.082*stress))return 0
 p.stumbleClock20=.46
 p.stumbleDelay20=1.85
 p.stumbleSide20=p.hurtSide||(sin(phase)>0?1:-1)
 return min(.12,.052+.038*stress)
}

const controlSets=[['KeyW','KeyS','KeyD','KeyA','Space','ShiftLeft','ShiftRight'],['KeyI','KeyK','KeyL','KeyJ','KeyU','KeyO','KeyO']]
const counterSets=[['KeyQ','KeyE'],['KeyY','KeyP']]
function counterKeys(p){return counterSets[game===1?p.id:0]}
function catchStep(p,safe){
 p.correction=-p.slide*min(1,(p.window-p.slideTime)*3)
 p.recover=safe?.85:.42
 p.slide=0;p.balance=safe?.43:.72
 p.speed=min(p.speed,safe?.84:1.48)
 p.catches++;trailAudio.cue(p,'catch')
 notify(safe?'Braced · safe pace':'Balance restored',.65,p)
}
// Climbable outcrops share their footprints with the rendered rock and
// collision mesh. The shoulder margin protects the pack on side steps.
const ledges22=outcrops22.map(([d,offset,r])=>({x:path(-d)+offset,z:-d,r:r+.095,side:Math.sign(offset)}))
function ledge22(x,z){
 for(const ledge of ledges22)if(abs(z-ledge.z)<4.6)return ledge
}
// Resolve contact once per pair, before either hiker moves. The active
// handhold is limited by reach, vertical separation and helper stamina.
function assistPair23(dt){
 const [a,b]=people
 const old=a.assist23
 // Let a steady partner pull the injured hiker through the last part of
 // the rise. Damage and the need to release movement survive the lift.
 if(a.fall||b.fall){
  const q=a.fall?a:b,h=q===a?b:a
  const underway=old?.kind==='stand'
  if(q.impact&&q.health>0&&q.fall<=1.04&&!h.fall&&!h.slide&&!h.busy&&!h.regroup&&h.health>0&&
    (underway||(q.fall>.62&&h.energy>3&&h.balance>.54&&h.speed<.65&&!h.recover&&!h.arrived&&
     keys.has(h.id?'KeyN':'KeyZ')&&Math.hypot(q.x-h.x,q.y-h.y,q.z-h.z)<=1.05))){
   if(!underway){
    h.energy-=1.4+loadFrac(q.items);h.assists++;trailAudio.cue(h,'assist')
   }
   const start=underway?old.start:q.fall,progress29=clamp(1-(q.fall-dt*1.25)/start,0,1)
   h.assist23={start,progress29,kind:'stand',role:'anchor',x:q.x,y:q.y,z:q.z}
   q.assist23={start,progress29,kind:'stand',role:'reach',x:h.x,y:h.y,z:h.z}
   return
  }
 }
 if(old?.kind==='catch'&&a.busy>dt&&b.busy>dt){
  a.assist23.progress29=b.assist23.progress29=1-(min(a.busy,b.busy)-dt)/.65
  return
 }
 a.assist23=b.assist23=null
 if(a.busy||b.busy||a.fall||b.fall||!a.health||!b.health||a.regroup||b.regroup||a.arrived||b.arrived)return
 if(Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y)>1.35)return
 for(let i=0;i<2;i++){
  if(!keys.has(i?'KeyN':'KeyZ'))continue
  const anchor=people[i],q=people[1-i]
  // A helper with a sore leg still has a useful reach, but pays more
  // energy to arrest a heavy pack and needs firmer footing when winded.
  const strain29=.46*(1-anchor.health/100)+.24*anchor.exertion+.19*loadFrac(q.items)
  if(anchor.speed>1.55||anchor.slide||anchor.balance<.42+.12*strain29||anchor.energy<3*(1+strain29)||anchor.recover)continue
  let kind
  if(q.slide&&q.slideTime>0){
   kind='catch'
   catchStep(q,false);q.balance=.59
   anchor.assists++;anchor.energy-=2.25*(1+strain29);anchor.balance=max(.32,anchor.balance-.12*(1+strain29))
   anchor.exertion=min(1,anchor.exertion+.11)
   q.busy=anchor.busy=.65
   notify('Caught '+names[q.id],1.25,anchor)
   notify('Steadied by '+names[anchor.id],1.25,q)
  }else{
   const rock=ledge22(q.x,q.z),buttons=controlSets[q.id]
   if(q.energy<=0||!rock||Math.hypot(q.x-rock.x,q.z-rock.z)>rock.r+.3||!keys.has(buttons[4])||
      !(keys.has(buttons[0])!==keys.has(buttons[1])||keys.has(buttons[2])!==keys.has(buttons[3])))continue
   kind='climb'
   anchor.energy-=dt*.26*(1+strain29)
   anchor.exertion=min(1,anchor.exertion+.032*dt)
  }
  if(old?.kind!==kind)trailAudio.cue(anchor,'assist')
  const progress29=kind==='catch'?dt/.65:min(1,(old?.kind===kind&&anchor.id===(old.role==='anchor'?0:1)?old.progress29||0:0)+dt/.55)
  anchor.assist23={progress29,role:'anchor',kind,x:q.x,y:q.y,z:q.z}
  q.assist23={progress29,role:'reach',kind,x:anchor.x,y:anchor.y,z:anchor.z}
  break
 }
}
// Exertion is short-term strain, separate from food energy. Distance
// determines work, so pausing or tapping movement cannot erase it.
function breathe23(p,dt,dist,lift,load,roughness,hurry,brace,climbing,route,canRest){
 if(dist>.00001){
  p.resting=0
  const work=(dist*(.005+.019*hurry+.002*roughness)+.014*lift)*(1+.24*(1-p.health/100))
  const pace=climbing?(p.assist23?1.38:2.16):brace?.52:1
  const footing=route.risk<1?.55:route.risk>1?1.85:1
  p.exertion=min(1,p.exertion+work*pace*footing*(1+.58*load))
 }else if(canRest){
  p.resting=min(8,p.resting+dt)
  if(p.resting>.72)p.exertion=max(0,p.exertion-dt*.185)
 }else p.resting=0
}
// The creek stretch has distinct approaches and landings. A boot on ordinary
// tread restores equilibrium. Momentum only becomes costly at a bad plant.
function footing35(p,x,z,yaw,locked){
 if(z> -920||z< -1320||typeof creek35!=='function')return null
 const here=creek35(x,z)
 if(!here)return null
 const ahead=creek35(x-.58*sin(yaw),z-.58*cos(yaw))||here
 const rise=max(here.rise,ahead.rise)
 const loose=max(here.kind==='scree'?here.rough:0,ahead.kind==='scree'?ahead.rough:0)
 const ledge=ledge22(x,z)
 const face=ledge?1-smooth21(ledge.r,ledge.r+.63,Math.hypot(x-ledge.x,z-ledge.z)):0
 // Pressure underfoot and anticipation are separate. Looking at a high
 // step should never debit balance before the hiker actually reaches it.
 const height=max(face,clamp(rise/.28,0,1))
 p.stepUp35=locked||p.slide||p.assist23?0:height
 p.scree35=locked||p.slide||p.assist23?0:loose
 return here
}
function crossing35(p,balance,section,dist,velocity,film,danger,toe,strain,difficulty,load,bank,turn){
 const hazard=section.rough,pace=clamp((velocity-1.4)/.87,0,1.35)
 const exposed=hazard*hazard
 const slide=section.kind==='scree',bark=section.kind==='log'
 // A running plant on wet bark sheds more balance in one step than
 // careful footwork across a whole patch of loose gravel.
 const rush=pace*(.15+.27*film+(bark?.47:0)+.17*max(0,bank))
 const cut=pace*abs(turn)*.036
 const weakness=(1-p.health/100)*.11+.075*p.exertion+.09*max(0,1-p.energy/32)
 const footing=exposed*(.016+.63*weakness+section.rise*.04+rush+cut)
 const stress=(dist*footing+danger*(.05+.18*hazard)*(.64+.36*pace)+toe*.44)*strain*difficulty.risk*(1+.5*load)
 const steady=(.19-.12*pace)*(1-.78*hazard)
 const next=clamp(balance+dist*steady-stress,0,1)
 // Pea gravel gives under load. The downhill foot checks the slide
 // before an actual loss of control. Do not loop a stumble each stride.
 if(next<.68&&balance>=.68&&!p.stumbleDelay20&&hazard>.5&&slide){
  p.stumbleClock20=.46;p.stumbleSide20=bank>0?1:-1;p.stumbleDelay20=3.5
  trailAudio.cue(p,'scuff')
 }
 return next
}
function move(p,dt){
 let {x,y,z,yaw,phase,speed,balance,fall}=p
 const buttons=controlSets[game===1?p.id:0],key=i=>+keys.has(buttons[i])
 p.elapsed=elapsed;
 if(p.unpack35){breakTick35(p,dt);balance=p.balance}
 if(p.shelter){p.energy=min(p.cap,p.energy+min(dt,p.busy)*3);if(p.busy<=dt)p.shelter=false}
 p.busy=max(0,p.busy-dt)
 if(p.action){
  p.action.t=1-p.busy/p.action.duration
  if(!p.busy)p.action=null
 }
 let f=key(0)-key(1),s=key(2)-key(3),brace=key(4),rush=key(5)||key(6)
 p.recover=max(0,p.recover-dt)
 p.braking=brace&&p.slide&&p.slideTime>0?p.braking+dt:0
 if(p.braking>=.38){catchStep(p,true);balance=p.balance;speed=p.speed}
 const teammate=game===1?people[1-p.id]:null
 const locked=p.assist23?.role==='anchor'||fall>0||p.regroup||p.busy>0||p.energy<=0||p.arrived
 if(locked){speed=0;f=s=0;fall=max(0,fall-dt*(p.assist23?.kind==='stand'?1.25:1))}
 const a=Math.atan2(path(z-2)-path(z+2),4),m=Math.hypot(f,s),load=loadFrac(p.items),fatigue=clamp(max(0,(36-p.energy)/36)+.29*max(0,p.exertion-.28),0,1)
 p.packLoad29=load
 const injury=1-p.health/100,route=routes.at(x,z)
 p.raining=weather.name==='Squall'
 p.bias=packBias(p.items)
 p.footAge-=dt
 if(!p.footing||p.footAge<=0||route.label!==p.lane18){
  p.lane18=route.label
  p.footing=shoe25(p,footing13(x,z,walk(x,z),wetAt(x,z),route))
  p.footAge=.09
 }
 const foot=p.footing
 const section35=footing35(p,x,z,yaw,locked)
 if(!section35)p.stepUp35=p.scree35=p.guard35=0
 // After a slide, shorten the stride over the rest of this obstacle.
 // Restore sprinting once both boots are back on firm tread.
 if(p.guard35){
  if(section35.rough<.3)p.guard35=max(0,p.guard35-speed*dt)
  if(p.guard35)rush=0
 }
 // The low tip of the cedar has a walk-around lane. On descent the same
 // tip is on the opposite side. Probe before the sole contacts the crown.
 const d31=station25(-z),u31=(x-path(z))*(z< -6000?-1:1)
 let log31=section35?.kind==='log'?(1-smooth21(.8,1.24,u31))*(1-smooth21(.19,.52,abs(997-d31))):0
 for(const d of logs30)if(abs(d-d31)<.52){
  log31=(1-smooth21(.8,1.24,u31))*(1-smooth21(.19,.52,abs(d-d31)))
  break
 }
 const slick31=log31*(.22+.78*weather.wet26)
 // A film forms before pools fill and persists after the shower. Only
 // reduce dry contacts, taking the larger of film and ponding losses.
 const film34=max(weather.precip29||0,.78*(weather.runoff29||0))
 const exposed34=foot.label==='Rock'||foot.label==='Exposed root'
 const loss34=max(0,film34*(exposed34?.16:foot.label==='Packed soil'?.035:0)-.21*(p.pool29||0))
 const grit35=section35?.kind==='scree'?(.09+.12*film34)*section35.rough:0
 const grip=max(.18,foot.grip-.38*slick31-loss34-grit35)
 p.grip31=grip;p.cedar31=log31>.1
 const descent=clamp(-foot.descent*cos(yaw)-foot.cross*sin(yaw),-.8,.8)
 const support=clamp(p.poleSupport||0,0,1)
 const rock=ledge22(x,z)
 const radius=rock?Math.hypot(x-rock.x,z-rock.z):Infinity
 const climbing=rock&&radius<rock.r+.12&&(brace||!!section35)
 p.scramble23=!!((brace||section35)&&radius<1.55&&!fall&&!p.busy)
 const assisted=p.assist23?.role==='reach'&&p.assist23.kind==='climb'
 const tread=route.risk<1
 // Short, deliberate steps with the loaded leg on a ledge. Treaded
 // surfaces bypass this penalty even when there is a large riser.
 const roughness=tread?0:clamp((abs(foot.cross)+abs(descent)-.2)*.53+(1-grip)*.34,0,1)
 const placement=climbing?(assisted?.84:.52):1-roughness*(brace?.19:.1)-.35*loss34
 const approach35=climbing?1:1-(rush?.075:.21)*p.stepUp35-.12*p.scree35
 const strideFactor20=stride20(p,dt,descent,load,grip,injury,brace,locked)*placement*approach35
 const target=m?foot.pace25*strideFactor20*((brace||p.recover>.42)?.84:p.slide?1.08:p.recover?1.47:rush&&fatigue<.6?2.54:1.47)*(1-.23*load)*(1-.36*fatigue)*(1-.52*injury)/route.effort:0
 // Turn with a planted support leg. A reversal sheds travel speed
 // before the hiker accelerates along the new heading.
 const aim=m?Math.atan2(-s,f)-a:yaw
 let err=Math.atan2(sin(aim-yaw),cos(aim-yaw))
 if(abs(err)>Math.PI-.055){
  const side=abs(p.yawRate)>.25?Math.sign(p.yawRate):Math.sign(err)
  if(err*side<0)err+=side*Math.PI*2
 }
 const maxRate=3.78-.35*min(1,load)-.26*injury-.54*fatigue
 const wantRate=clamp(err*9,-maxRate,maxRate)
 p.yawRate=m?p.yawRate+(wantRate-p.yawRate)*(1-exp(-dt*(21-5*fatigue-3*injury))):0
 const spin=p.yawRate*dt
 if(spin*err>=0&&abs(spin)>=abs(err)){yaw+=err;p.yawRate=0;err=0}
 else {yaw+=spin;err-=spin}
 const alignment=clamp((1.28-abs(err))/1.04,0,1)
 const drive=alignment*alignment*(3-2*alignment)
 // Keep velocity during a stop or sharp cut. A deliberate brace
 // spends that momentum in a short planted step.
 const goal=target*drive,entry=speed
 const stopping=!locked&&!brace&&!p.slide&&!p.recover&&(!m||drive<.35)
 const decel=clamp((6.4+6.1*grip+1.25*support-4.5*descent-1.8*p.downhill20)/(1+.32*load+.17*injury),3.6,15)
 const brakeTime=min(dt,speed/decel)
 if(stopping)speed=max(0,speed-decel*dt)
 else speed+=(goal-speed)*(1-exp(-dt*(goal<speed?12:8)))
 if(brace)speed=min(speed,target)
 const loadStop=locked?0:clamp((entry-goal)/1.85,0,1)
 p.stopLoad+=(loadStop-p.stopLoad)*(1-exp(-dt*(loadStop>p.stopLoad?25:6)))
 const heading=yaw+clamp(err,-.21,.21)
 const dx=-sin(heading),dz=-cos(heading)
 // Lateral drift is in trail coordinates, independent of the orbit camera.
 const forward=stopping?(entry+speed)*.5*brakeTime:m?min(speed,target*drive+.24*drive)*dt:0
 // A skid carries both laterally and along the fall line. Holding the
 // brace plants the poles and progressively arrests both components.
 const gradeForce=foot.descent*cos(a)-foot.cross*sin(a)
 const bankForce=foot.cross*cos(a)+foot.descent*sin(a)
 const skid=p.slide?dt*(1-p.braking/.38)*(1+.18*load)*(1-.24*support):0
 const downhill=skid*clamp(gradeForce,-.75,.75)*(.59+.43*(1-grip))
 const drift=p.slide ? p.slide*(.38+.33*p.slideTime/p.window+.26*max(0,p.slide*bankForce))*skid : p.recover&&forward ? p.correction*.28*min(1,p.recover/.3)*forward : 0
 const stepX=dx*forward+cos(a)*drift-sin(a)*downhill
 const stepZ=dz*forward+sin(a)*drift+cos(a)*downhill
 const stride=Math.hypot(stepX,stepZ)
 let nz=clamp(z+stepZ,p.slide?-LENGTH21+.001:-LENGTH21,0),waiting=false
 if(teammate){
  // Close ranks on the approach. Never pull a stationary or straggling
  // hiker forwards if the partner was already farther away.
  const close=section35&&[978,997,1051,1202,1262].some(d=>abs(z+d)<10)
  const gap=close?max(.72,abs(z-teammate.z)):1.52
  if(abs(nz-teammate.z)>gap){waiting=true;nz=clamp(nz,teammate.z-gap,teammate.z+gap)}
 }
 const bounds=routes.bounds(nz)
 let nx=clamp(x+stepX,path(nz)+bounds[0],path(nz)+bounds[1])
 if(teammate&&!teammate.arrived&&Math.hypot(nx-teammate.x,nz-teammate.z)<.48&&Math.hypot(nx-teammate.x,nz-teammate.z)<Math.hypot(x-teammate.x,z-teammate.z)){
  nx=x
  if(nx<path(nz)+bounds[0]||nx>path(nz)+bounds[1]||Math.hypot(nx-teammate.x,nz-teammate.z)<.48)nz=z
 }
 // Clamp the permitted displacement, even on the outside of a bend.
 if(!stride){nx=x;nz=z}
 else {
  const length=Math.hypot(nx-x,nz-z)
  if(length>stride+1e-7){
   const scale=stride/length
   nz=z+(nz-z)*scale
   const lane=routes.bounds(nz)
   nx=clamp(x+(nx-x)*scale,path(nz)+lane[0],path(nz)+lane[1])
  }
  if(teammate&&!teammate.arrived&&Math.hypot(nx-teammate.x,nz-teammate.z)+1e-7<min(.48,Math.hypot(x-teammate.x,z-teammate.z))){
   nx=x;nz=z
  }
  speed=min(speed,Math.hypot(nx-x,nz-z)/dt+.09)
 }
 // A straight approach stops against the stone. With a lateral input,
 // permit a tangent step so a stopped hiker can skirt the face. If the
 // brace is released on top, allow an exit without entering deeper.
 if(rock&&!brace&&!section35&&stride&&radius<rock.r+stride&&Math.hypot(nx-rock.x,nz-rock.z)<min(radius,rock.r)){
  nx=x;nz=z
  if(s&&radius>1e-5){
   // Follow the tangent even when switching sides from a dead stop on
   // the front of the ledge. This may require a small step backwards.
   const strideSide=Math.sign(s)*min(stride,dt*.86)
   const tz=z-strideSide*(x-rock.x)*Math.sign(z-rock.z)/radius
   const tx=x+strideSide*abs(z-rock.z)/radius
   const [l,r]=routes.bounds(tz)
   if(Math.hypot(tx-rock.x,tz-rock.z)>=min(radius,rock.r)&&tx>=path(tz)+l&&tx<=path(tz)+r&&(!teammate||abs(tz-teammate.z)<=1.52&&(teammate.arrived||Math.hypot(tx-teammate.x,tz-teammate.z)>=.48))){
    nx=tx;nz=tz
   }
  }
  speed=min(speed,Math.hypot(nx-x,nz-z)/dt)
 }
 const dist=Math.hypot(nx-x,nz-z),height=walk(nx,nz),wet=wetAt(nx,nz),difficulty=modes[mode],hurry=max(0,speed-1.52)
 const lift=dist>.00001?max(0,grade(nz)-grade(z)):0
 breathe23(p,dt,dist,lift,load,roughness,hurry,brace,climbing,route,!fall&&!m&&!p.slide&&!p.assist23&&!p.regroup&&!p.arrived&&(!p.busy||p.shelter))
 if(fall<=0&&!p.arrived){
  if(dist>.00001){
   const effort=(dist*1.53+lift*1.64)*(climbing?(assisted?1.27+.35*load:2.05+.65*load):1)*burden(p.items)*difficulty.cost
   p.energy=max(0,p.energy-effort*(1+.045*abs(p.bias)*roughness)*foot.cost25*.205*weather.effort*(1+.18*injury)*(tread?.79:route.risk>1?1.51:1)*(1+.51*hurry+(brace?.17:0)+(wet?.16:0)))
   let impact=0,lip20=0
   for(let k=.12-p.stepDist;k<=dist;k+=.12){
    let h=walk(x+(nx-x)*k/dist,z+(nz-z)*k/dist)
    const lip=max(0,abs(h-p.stepY)-.042)
    lip20=max(lip20,lip);impact+=lip;p.stepY=h
   }
   p.stepDist=(p.stepDist+dist)%.12
   let edge=tread||rock&&radius<1.55?0:max(0,abs(nx-path(nz))-.73)
   const loose=1-grip,down=max(0,descent)
   const cut=abs(p.yawRate)*hurry*.024
   // A tired or injured leg has less control on an awkward landing,
   // even when the hiker is already too slow to incur a speed penalty.
   const landing34=clamp(1.65*loose+.85*down+.4*roughness,0,1)
   const weakness34=min(.065,.045*p.exertion+.036*injury+.024*fatigue)
   const risk=1.48*slick31*hurry+.007+.135*hurry+.115*edge+(wet?.085:0)+.048*fatigue+cut+landing34*weakness34
   // The heavy pouch rotates with the torso. Project downhill onto its
   // local right axis, including the fore-aft grade on a side step.
   const bodyBank=foot.cross*cos(yaw)-foot.descent*sin(yaw)
   const pull=abs(p.bias)*(.04+.075*hurry)+max(0,bodyBank*p.bias)*.185
   const braking=stopping?max(0,entry-max(speed,1.35))*(.065+.23*loose+.8*down):0
   const danger=(dist*(risk*(.72+.94*loose)+.055*loose+pull+down*hurry*.32)+impact*(.105+.22*loose)+braking)*(1-.19*support)
   if(!brace&&!p.slide&&!p.recover){
    const toe20=toeCatch20(p,lip20,speed,phase,loose,down,injury,fatigue,support,load)
    const strain20=1+injury*(.21+.41*down)+.15*fatigue+.09*p.exertion*loose
    if(section35){
     balance=crossing35(p,balance,section35,dist,max(entry,speed),film34,danger,toe20,strain20,difficulty,load,descent,p.yawRate)
    }else balance=clamp(balance+dist*.037-(danger*strain20+toe20)*route.risk*weather.risk*difficulty.risk*(1+.62*load),0,1)
    if(toe20&&balance>.24)trailAudio.cue(p,"scuff")
    if(balance<=.24&&nz> -LENGTH21){
     const offset=nx-path(nz),lane=routes.bounds(nz)
     // Project the slope, the pack and turning inertia across the trail.
     const force=bankForce+p.bias*.56*cos(yaw+a)+p.yawRate*.11
     const side=force+.19*sin(phase*1.5)>0?1:-1
     p.slide=offset<lane[0]+.57?1:offset>lane[1]-.57?-1:side
     if(teammate&&abs(teammate.z-nz)<.6&&abs(teammate.x-nx)<1)p.slide=nx<teammate.x?-1:1
     trailAudio.cue(p,'slip');p.slideTime=p.window=[1.52,1.15,.92][mode]*(1-.085*fatigue-.045*injury-.075*p.exertion)
     p.stumbleClock20=p.stumble20=0
     p.fallSide=p.slide*(cos(yaw+a)<0?-1:1)
     // The recovery window sheds speed and can carry us off the log.
     // Remember the cause, but apply damage only after a missed catch.
     if(section35)p.guard35=1.2
     p.slipImpact34=min(6,4*hurry+5*slick31)
     p.fallKind=section35?.kind==='log'?'trip':section35?.kind==='scree'?(descent>.09?'back':'side'):section35?.kind==='step'?'knee':
      descent>.22||stopping&&descent>.04?'back':abs(force)>.36?'side':impact>.025||entry>2.04?'trip':'knee'
     p.unlock=elapsed
    }
   }
  }
  if(p.slide){
   if(!brace)p.slideTime=max(0,p.slideTime-dt)
   balance=.24*p.slideTime/p.window
   if(!p.slideTime)p.slide=0
  }else if(brace||!m)balance=min(1,balance+dt*(brace?.46:.235/difficulty.risk))
 }
 p.trailAngle=a;p.stepX=nx-x;p.stepZ=nz-z
 x=nx;z=nz;phase+=dist*Math.PI/.67*(climbing?1.22:1+.09*roughness);y+=(height-y)*(1-exp(-dt*15))
 if(balance===0&&z> -LENGTH21&&fall===0){
  fall=fallTime;balance=.01;speed=0;p.slips++;p.regroup=true
  p.damage=Math.round([16,26,34][mode]+min(10,min(8,injury*10)+(p.slipImpact34||0))+6*load+(wet?3:0))
  p.impact=false
 }
 if(fall>0&&!p.impact&&fall<=fallTime*.66){
  p.hurtSide=p.fallSide;p.impact=true;trailAudio.cue(p,'impact');p.treated=game===1&&shared[0]>=0
  if(p.treated){p.damage=max(8,p.damage-12);shared[0]=-1}
  p.health=max(0,p.health-p.damage);p.cap=100-Math.round((100-p.health)*.56)
  p.energy=min(p.cap,max(0,p.energy-6));balance=.57
 }
 const roll=p.slide?p.slide*(.72+.61*(1-p.slideTime/p.window))*(1-p.braking/.38):p.recover?p.correction*.44*min(1,p.recover/.34):0
 // Shift the shoulders toward the load before a slip. Let a planted
 // pole damp the same motion the camera and balance indicator follow.
 const ledgeLoad=rock&&m&&!s&&radius<rock.r+.28?.55:0
 const strain=fall||brace||locked?0:max(ledgeLoad,clamp((.68-balance)*2.25,0,1))
 const side=bankForce+p.bias*.56*cos(yaw+a)+p.yawRate*.11+.19*sin(phase*1.5)
 const drift28=p.slide?p.slide*(1-clamp(p.braking/.38,0,1)):strain*clamp(4*side,-1,1)*.67
 p.sway28=(p.sway28||0)+(drift28-(p.sway28||0))*(1-exp(-dt*(p.slide?17:8)))
 p.brace28=!!brace&&!fall&&!p.slide
 p.balance28=fall?0:p.slide?Math.round(drift28*10):Math.round(p.sway28*10)
 if(strain>.48&&(speed>.35||ledgeLoad)&&elapsed>=(p.scuff28||0)){trailAudio.cue(p,'scuff');p.scuff28=elapsed+2.2}
 const lean=fall>0?0:roll?roll*cos(yaw+a):.18*p.sway28*cos(yaw+a)+(1-balance)*sin(phase*.5)*.24+.34*p.stumbleSide20*p.stumble20
 Object.assign(p,{x,y,z,yaw,phase,speed,balance,fall,arrived:z<=-LENGTH21})
 if(!p.rest21&&p.health>0&&!p.busy&&!fall&&!p.slide&&(p.energy<=0||(!p.regroup&&!f&&!s&&Math.abs(speed)<.05))&&z<=-273&&z>=-283&&x-path(z)<-1.28&&p.energy<p.cap){
  p.rest21=true;p.shelter=true;p.busy=4;notify('Resting · recovering energy',4,p)
 }
 p.point31=fall||p.slide||p.busy||p.assist23||brace?0:max(0,(p.point31||0)-dt)
 p.partner31=teammate?{x:teammate.x,z:teammate.z,waiting}:null
 p.gust31=sin(elapsed*.91+z*.028)*(.22+.78*weather.wet26)
 rigs[p.id](x,y,z,yaw,phase,dist/dt,lean,walk,dt,brace,.54*load+.46*fatigue,p.onPlant??=plant.bind(null,p),fall?1-fall/fallTime:-1,1-p.health/100,p.action,p.items[1]>0,p)
 const aheadX=x-sin(yaw)*1.06,aheadZ=z-cos(yaw)*1.06
 const upcoming=wetAt(aheadX,aheadZ)||poolUnder29(aheadX,aheadZ)>.58
 p.info=fall?(p.impact?(p.treated?'First aid · −':'Injured　−')+p.damage+' health':'Lost footing'):p.slide&&brace?'Steadying':p.slide?(p.slide<0?'Slipping left':'Slipping right'):p.arrived?'At the finish':p.shelter?p.notice:p.energy<=0?(p.items.some(Boolean)?'Exhausted · eat or drink':'Needs supplies'):elapsed<p.until?p.notice:p.regroup?'Press move again':p.energy<24&&!p.slide&&balance>=.4?(p.items.some(Boolean)?'Low energy · eat or drink':'Low energy'):p.assist23?.kind==='climb'?(assisted?'Climbing together':'Anchoring'):waiting?'Wait for partner':brace?'Braced · safe pace':p.stumbleDelay20>1.06&&!p.recover&&balance>=.4?'Stumbled':balance<.4?'Losing balance':p.stopLoad>.55?'Braking':p.downhill20>.47?'Steep descent':wet||upcoming?'Slippery crossing':''
}
function hike(dt){
 elapsed+=dt
 weather=updateWeather(elapsed)
 if(game===1)assistPair23(dt)
 for(const p of people)move(p,dt)
 journal30.advance(dt)
 tracks(dt)
 x=people.reduce((s,q)=>s+q.x,0)/people.length
 y=people.reduce((s,q)=>s+q.y,0)/people.length
 z=people.reduce((s,q)=>s+q.z,0)/people.length
 const isDuo=game===1
 el('msg').classList.toggle('risk',people.some(p=>p.slide))
 setText('msg',people.filter(q=>q.info).map(q=>(isDuo?names[q.id]+' · ':'')+q.info).join('　/　'))
 setText('dist',Math.ceil(LENGTH21+Math.max(...people.map(q=>q.z)))+' m left　·　'+clockString(elapsed))
 setText('weather',station21(z)+(game===2?'　+'+player.slips*5+' s':''))
 people.forEach((q,i)=>{
  const foot=q.footing
  if(foot){
   const breath=q.resting>.72&&q.exertion>.025?'Resting':q.exertion>.83?'Winded · stop to rest':q.exertion>.59?'Breathing hard':''
   setText('footing'+i,(q.cedar31?'Cedar':foot.label)+'  ·  '+((q.grip31??foot.grip)<.56?'Low grip':(q.grip31??foot.grip)<.77?'Fair grip':'Firm grip')+(breath?'  ·  '+breath:''))
  }
  setText('who'+i,(isDuo?names[q.id]+'　':'')+(q.health<100?(q.hurtSide>0?'Right':'Left')+' leg · pace −'+Math.round(.52*(100-q.health))+'%':''))
  ;[q.health,q.energy,q.balance*100].forEach((v,j)=>{
   setText('read'+i+j,Math.ceil(v)+(j===1?' / '+q.cap:'%'))
   el('bar'+i+j).style.transform='scaleX('+(v/100).toFixed(3)+')'
  })
  if(!field27)setText('pack'+i,'Food '+q.items[0]+'　Water '+q.items[1]+'　'+mass(q.items).toFixed(2)+' kg'+(isDuo?('　'+(shared[0]===i?'✚':'')+(shared[1]===i?'△':'')):''))
 })
 if(people.some(q=>q.fall>0||q.slide))return
 if(people.some(q=>q.health===0)){finish(false);return}
 if(people.every(q=>q.arrived))finish(true)
 else if(people.some(q=>!q.arrived&&q.energy<=0)&&people.every(q=>!q.items.some(Boolean))&&!people.some(q=>q.shelter)){
  if(isDuo&&!sheltered&&shared[1]>=0)setText('msg','Exhausted · T to shelter together');else finish(false)
 }
}
const eye20=new T.Vector3()
const reduceMotion28=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
function view(dt){
 const key=k=>+keys.has(k)
 look=clamp(look+dt*1.72*(key('ArrowLeft')-key('ArrowRight')),-1.55,1.55)
 pitch=clamp(pitch+dt*1.27*(key('ArrowUp')-key('ArrowDown')),-.88,1.69)
 let a=Math.atan2(path(z-2)-path(z+2),4)
 heading+=(-a*.45-heading)*(tracking?1-exp(-dt*5.6):1)
 // Ease the eye up before the fork so the shoulder clears the stepping stones.
 const fordView=(game===1?.65:1)*smooth21(139,144,-z)*(1-smooth21(147,151,-z))*clamp(1-abs(pitch)*1.4-abs(look),0,1)
 const atRest35=reduceMotion28?0:(player?.unpack35||0)*clamp(1-abs(look)*2-abs(pitch)*3,0,1)
 // Lift the view on approach so both lines are visible over the pack.
 const forks35=state==='play'&&!reduceMotion28?
  (span25(-z,1041,1050,7)+span25(-z,1251,1261,7)+.58*span25(-z,972,979,5)+.58*span25(-z,1196,1203,5))*clamp(1-abs(pitch)*3-abs(look)*2,0,1):0
 const angle=heading+look+.08-.43*fordView,up=max(0,pitch),down=max(0,-pitch)
 const sx=sin(angle),cz=cos(angle)
 // Follow the lower center of mass during a fall, without changing the
 // user's orbit or FOV. Attenuate the assist for deliberate sky views.
 const f=state==='play'&&game!==1&&player.fall?1-player.fall/fallTime:0
 const ramp=clamp(min(f/.36,(1-f)/.38),0,1)
 const follow=ramp*ramp*(3-2*ramp)*clamp(1-abs(pitch)*1.6,0,1)
 let distance=(state==='pack'?3.25:game===1?3.52:2.24+.32*follow)*(1-.28*down)
 // Drift in from the trailhead. Moving or looking hands control back immediately.
 // Ease the horizon up between the outlet trees. Yield immediately to
 // manual framing and disable the reveal under reduced motion.
 const reveal31=state==='play'&&!reduceMotion28?span25(-z,4198,4204,14)*clamp(1-abs(look)*2-abs(pitch)*3,0,1):0
 const opening30=state==='play'&&!reduceMotion28?journal30.opening:0
 distance+=atRest35*.36+opening30*1.12+.57*reveal31
 if(game===1&&state==='play')distance+=max(0,abs(people[0].x-people[1].x)-1.8)*.58
 for(const tree of pages.trees(z)){
  const X=tree.x-x,Z=tree.z-z,along=X*sx+Z*cz
  if(along<.1||along>distance+2.2)continue
  const offset=X*cz-Z*sx,r=tree.r*1.46+.24
  if(abs(offset)<r)distance=max(.39,min(distance,along-Math.sqrt(r*r-offset*offset)))
 }
 camRadius=tracking?min(distance,camRadius+dt*3.4):distance
 let cx=x+sx*camRadius,zz=z+cz*camRadius
 let cy=max(walk(cx,zz)+.46,grade(z)+1.81+fordView*1.08+down*(game===1?1.67:1.24)-min(1,up)*1.37)
 cam.position.lerp(eye20.set(cx,cy+.67*forks35-.32*atRest35+.39*opening30+.36*reveal31,zz),tracking?1-exp(-dt*21):1)
 tracking=true
 cam.rotation.order='YXZ'
 cam.rotation.set(-.295-.21*follow-.197*fordView-.148*forks35+pitch*.95+(game===1?.077*min(1,down*3):0)-(1-min(1,camRadius/2.84))*.28,angle-(state==='pack'?.32:game===1?.035:.374-.151*follow-.38*fordView-.136*atRest35-.138*forks35),0)
}
let timeBank=0;function tick(now){
 // Keep the animated pack screen light while a hike is being planned.
 if(state==='pack'&&frames>4&&!needRedraw&&now-last<49){requestAnimationFrame(tick);return}
 let dt=clamp((now-last)*.001,.001,.085)

 last=now;frames++
 if(state==='pause'||state==='done'){if(needRedraw){selectRange();renderer.render(scene,cam);needRedraw=false}requestAnimationFrame(tick);return}
 t+=dt
 if(state==='play'){
 if(game===2){
   timeBank+=dt
   while(timeBank>=1/60&&state==='play'){hike(1/60);timeBank-=1/60}
 }else hike(dt)
 if(typeof checkSave23==="function")checkSave23()
}
 else {updateWeather(0);rigs[0](x,y,z,yaw,phase,0,0,walk,dt,false,loadFrac(bag),null,-1,0,null,bag[1]>0)}
 view(dt)
 if(state==='play'&&game!==1&&!reduceMotion28)cam.rotation.z=-.027*(player.sway28||0)
 trailAudio.update(cam.rotation.y,x,z,clamp((drops.material.opacity-.125)/.16,0,1))
 const gustTime=state==="pack"?t:elapsed
 brush18.value.set(people[0].x,people[0].z,people[1]?.x??1000,people[1]?.z??1000)
 // The leaf tips spring back behind the boots over roughly half a step.
 if(!tracking||state==='pack'||elapsed<.1)wake20.value.copy(brush18.value)
 else wake20.value.lerp(brush18.value,1-exp(-dt*5.8))
 breeze.value.set(gustTime*2.16,.53+.21*sin(gustTime*1.42)+.24*clamp((drops.material.opacity-.125)/.16,0,1))
 datum21.value=grade21(z)+.236*z;airTime.value=gustTime;washTime.value=elapsed;creek(elapsed);drops.position.set(x,y-2,z);drops.userData.drift.y=(gustTime*7)%11
 for(const q of people){
  const rainNow=clamp((weather.risk-.9)/.46,0,1)
  const fabricWet=state==='pack'?0:(q.saturation18??0)
  q.saturation18=state==='pack'?0:fabricWet+(rainNow-fabricWet)*(1-exp(-dt*(rainNow>fabricWet?.32:.079)))
  const lum=forestLight(q.x,q.y+1.36,q.z),v=(.64+.21*lum)*(1-.21*q.saturation18)
  rigMaterials[q.id].userData.rainLevel.value=clamp((weather.risk-.9)/.46,0,1)
  rigMaterials[q.id].color.setRGB(v,v*1.015,v*1.045)
 }
 selectRange();bodyAO.set(people[0]?.x??x,people[0]?.z??z);buddyAO.set(people[1]?.x??100,people[1]?.z??100);lightRig29()
 // Preload the partner and held supplies while the loading screen is opaque.
 // Their textures and programs would otherwise upload during the first handoff.
 if(frames===2&&state==='pack'){
  // Exercise the remote material variants before the first crossing.
  // Tiny viewports compile/upload them without rendering full-size frames.
  const home=cam.position.clone(),angle=cam.rotation.clone(),viewport=renderer.getViewport(new T.Vector4())
  renderer.setViewport(0,0,16,9)
  for(const d of [95,145]){
   if(d>=LENGTH21)break
   cam.position.set(path(-d),grade21(-d)+1.8,-d)
   cam.rotation.set(-.22,0,0)
   selectRange();renderer.render(scene,cam)
  }
  renderer.setViewport(viewport);cam.position.copy(home);cam.rotation.copy(angle);selectRange()
  const props=[]
  for(const group of rigNodes)group.traverse(o=>{
   if(o.isMesh&&!o.visible&&!o.castShadow&&o.geometry.attributes.rainPanel){
    props.push(o);o.visible=true
   }
  })
  rigNodes[1].visible=true
  // Force driver compilation for the marks, spray and loose gravel too.
  // Merely setting a zero count can skip linking until the first wet step.
  const gravel=scene.getObjectByName('Boot displacement')
  const pending=[gravel,prints,spray].map(m=>[m,m.visible,m.geometry.drawRange.count])
  for(const [m] of pending){m.visible=true;m.geometry.setDrawRange(0,m===spray?1:3)}
  renderer.render(scene,cam)
  for(const [m,visible,count] of pending){m.visible=visible;m.geometry.setDrawRange(0,count)}
  for(const o of props)o.visible=false
  setRigs()
 }else renderer.render(scene,cam)
 needRedraw=false;if(frames===3){
  const sync=gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  gl.flush()
  const ready=()=>{
   if(sync&&!gl.isContextLost()&&gl.clientWaitSync(sync,0,0)===gl.TIMEOUT_EXPIRED)return requestAnimationFrame(ready)
   if(sync)gl.deleteSync(sync)
   el('load').hidden=true
  }
  ready()
 }
 requestAnimationFrame(tick)
}
bindAir();reset();const checkSave23=checkpoints23();showChart21("packRoute",0);requestAnimationFrame(tick)
