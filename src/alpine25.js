// Lake 22 • landscape studies for the open stretches of the itinerary.
// The corridor is unrolled. All sight lines, snow, cascades, trees and
// foreshore rocks are scenic placements, not surveyed landmarks.
function alpine25(T,scene){
 const {sin,cos,abs,min,max,PI,floor}=Math
 const clamp=x=>max(0,min(1,x))
 const curve=(l,h,t)=>{let q=clamp((t-l)/(h-l));return q*q*(3-2*q)}
 const bowl=(x,c,r)=>Math.exp(-((x-c)**2)/(r*r))
 const lakeY=grade(-4200)-.8
 const horizon=scene.getObjectByName('Distant hemlocks')
 const root=new T.Group(),lake=new T.Group(),talus=new T.Group()
 root.name='Pilchuck skyline';lake.name='Lake Twenty-Two cirque';talus.name='Stillaguamish valley'
 root.add(lake,talus);scene.add(root);root.visible=false
 let seed=195031
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const base=new Float32Array(256*256)
 for(let i=0;i<base.length;i++)base[i]=random()
 const sample=(x,y)=>base[(x&255)+((y&255)<<8)]
 function noise(x,y){
  const a=floor(x),b=floor(y),u=curve(0,1,x-a),v=curve(0,1,y-b)
  return (sample(a,b)*(1-u)+sample(a+1,b)*u)*(1-v)+(sample(a,b+1)*(1-u)+sample(a+1,b+1)*u)*v-.5
 }
 function crags(x,y){
  return noise(x,y)+.53*noise(x*2.19,y*2.1)+.24*noise(x*4.7,y*3.9)+.133*noise(x*10.6,y*8.2)
 }
 // Seamless noise in four frequency bands for ledges, vapour and surface ripples.
 const pixels=new Uint8Array(256*256*4)
 for(let i=0;i<65536;i++){
  const x=i&255,y=i>>8
  pixels[i*4]=255*base[i]
  for(let a=1;a<4;a++){
   const b=1<<(a+1),mask=256/b-1
   const ix=floor(x/b),iy=floor(y/b),u=curve(0,1,x/b-ix),v=curve(0,1,y/b-iy)
   const read=(s,r)=>sample((s&mask)+a*49,(r&mask)+a*37)
   pixels[i*4+a]=255*((read(ix,iy)*(1-u)+read(ix+1,iy)*u)*(1-v)+(read(ix,iy+1)*(1-u)+read(ix+1,iy+1)*u)*v)
  }
 }
 const map=new T.DataTexture(pixels,256,256)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 const uniforms={fissure25:{value:tex('rock')},noise25:{value:map},sec25:{value:0},weather25:{value:0},air25:{value:new T.Color()},level25:{value:lakeY},aperture25:{value:0}}
 const common=`
 uniform sampler2D noise25;
 uniform vec3 air25;
 uniform float sec25,weather25,level25,aperture25;
 varying vec3 point25,tag25;
 float billow25(vec2 p){
  return dot(texture2D(noise25,p),vec4(.042,.137,.258,.563));
 }
 vec3 day25(vec3 ray){
  vec2 p=ray.xz/max(ray.y+.265,.095)*vec2(.18,.131);
  vec4 a=texture2D(noise25,p+vec2(.00031*sec25,.00017*sec25));
  float cloud=dot(a.gba,vec3(.063,.199,.738))+.27*billow25(2.64*p-.0004*sec25);
  float light=clamp(dot(ray,normalize(vec3(-.58,.46,-.55))),0.,1.);
  vec3 haze=air25*vec3(.988,.999,1.012);
  vec3 top=mix(vec3(.496,.613,.676),vec3(.391,.468,.515),weather25);
  vec3 veil=mix(top,vec3(.863,.88,.876)-.175*weather25,smoothstep(.21,.87,cloud));
  vec3 skyColor=mix(haze,veil,smoothstep(-.08,.61,ray.y))+pow(light,14.)*vec3(.136,.121,.088)*(1.-.63*weather25);
  // A distant blue-green saddle across the far end of the bowl. Haze
  // separates this skyline from the modeled near headwall and shore.
  if(ray.y<.48){
   vec2 bearing=normalize(ray.xz+vec2(0.,.0001));
   vec2 uv=bearing*.331+cameraPosition.xz*.00022;
   vec4 mass=texture2D(noise25,uv);
   // Ridge layers emerge through moving cloud, strongest toward the
   // basin at the outlet. Use the same bearing for the reflected sky.
   float saddle31=smoothstep(.47,.95,abs(bearing.y));
   float edge=.131+.235*mass.a-.076*mass.b+.028*mass.r+.097*saddle31;
   float tree=.007*texture2D(noise25,uv*5.12).r;
   float low=.049+.151*mass.b+.019*mass.g+tree;
   float crease=texture2D(noise25,uv*2.+vec2(0.,ray.y*.2)).g;
   vec3 base=mix(vec3(.226,.314,.33),air25,.54+.23*weather25+.12*crease);
   float face31=texture2D(noise25,uv*12.5+vec2(2.36,5.11)*ray.y).b;
   float snow31=smoothstep(.23,.29,ray.y+(face31-.6)*.103+.034*(crease-.5));
   base*=.91+.12*crease+.06*face31;
   base=mix(base,vec3(.84,.865,.882)-.21*weather25,.21*snow31);
   skyColor=mix(skyColor,base,.78*(1.-smoothstep(edge-.002,edge+.003,ray.y)));
   skyColor=mix(skyColor,base*vec3(.7,.78,.78),.83*(1.-smoothstep(low-.002,low+.002,ray.y)));
   skyColor=mix(skyColor,air25,.28*(1.-smoothstep(-.035,.076,ray.y)));
  }
  return skyColor;
 }
 vec3 mist25(vec3 rgb,vec3 p){
  float d=length(p-cameraPosition);
  float cloud=billow25((p.zy+p.xx*.41)*vec2(.0016,.0042)+sec25*vec2(.0006,.0001));
  float band=exp(-abs(p.y-cameraPosition.y-57.-80.*(cloud-.5))*.019);
  float air=1.-exp(-d*(.00096+.00079*weather25));
  vec3 c=mix(rgb,air25,air*.83);
  c=mix(c,air25,(.26+.36*weather25)*band*smoothstep(.36,.88,cloud)*smoothstep(45.,169.,d));
  vec3 mid27=mix(cameraPosition,p,.54);
  float bank27=billow25(mid27.xz*.0021+vec2(sec25*.0013,0.));
  float veil27=exp(-.031*abs(mid27.y-cameraPosition.y-18.+65.*(bank27-.5)));
  c=mix(c,air25,.29*veil27*smoothstep(50.,285.,d)*smoothstep(.36,.67,bank27));
  if(d>505.)c=mix(c,day25(normalize(p-cameraPosition)),smoothstep(505.,795.,d));
  return mix(air25,c,aperture25);
 }
 `
 function material(code,extra={}){
  return new T.ShaderMaterial({fog:false,toneMapped:false,side:T.DoubleSide,depthWrite:true,
   uniforms,vertexShader:`attribute vec3 aux25;varying vec3 point25,tag25;
   #ifdef MIRROR25
    uniform float sec25,weather25,level25;
   #endif
   void main(){point25=(modelMatrix*vec4(position,1.)).xyz;tag25=aux25;
   // Subtract the trail origin before projection. The lake is 5 km from
   // the origin and a walking step is only a few centimetres.
   vec3 relative32=point25-cameraPosition;
   #ifdef MIRROR25
    // Anchor the reflection at the waterline. A shared capillary wave
    // shifts only the projected image, leaving world-space shading intact.
    float amp31=smoothstep(0.,36.,level25-point25.y)*(.64+weather25);
    float ripple31=sin(dot(point25.xz,vec2(.62,.31))+sec25*1.44)+
                 .46*sin(dot(point25.xz,vec2(1.38,-.54))-sec25*2.16);
    relative32.y+=amp31*ripple31;
   #endif
   gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*relative32,1.);}`,fragmentShader:common+code,...extra})
 }
 const sky=new T.Mesh(new T.SphereGeometry(1,24,12),material(`
  void main(){gl_FragColor=vec4(mix(air25,day25(normalize(point25)),aperture25),1.);}
 `,{side:T.BackSide,vertexShader:`varying vec3 point25,tag25;
  void main(){point25=position;tag25=vec3(0.);vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=clip.xyww;}`}))
 sky.frustumCulled=false;sky.renderOrder=98;sky.name='Mist above Pilchuck';root.add(sky)
 function batch(){
  const p=[],a=[],ix=[]
  return {v(x,y,z,r,g,b){p.push(x,y,z);a.push(r,g,b);return p.length/3-1},
   quad(j,k,l,m){ix.push(j,k,l,l,k,m)},
   tri(j,k,l){ix.push(j,k,l)},
   draw(parent,name,mat,order=4){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.setAttribute('aux25',new T.Float32BufferAttribute(a,3));geo.setIndex(ix)
    const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.renderOrder=order
    parent.add(mesh);return mesh
   }}
 }
 const mirror=(obj,source)=>{
  const mesh=new T.Mesh(obj.geometry,source);mesh.name=obj.name+' • reflection'
  mesh.scale.y=-1;mesh.position.y=lakeY*2;mesh.renderOrder=6;lake.add(mesh)
 }
 const rockCode=`
  uniform sampler2D fissure25;
  void main(){
   vec3 p=point25;
   #ifdef MIRROR25
    p.y=2.*level25-p.y;
    if(p.y<level25)discard;
   #endif
   vec3 norm=normalize(cross(dFdx(p),dFdy(p)));
   norm*=sign(dot(norm,cameraPosition-p));
   vec3 absN=abs(norm);
   vec2 face=vec2(p.z+.63*p.x,p.y+.32*p.x+.22*p.z);
   vec4 detail=texture2D(noise25,face*vec2(.023,.011));
   vec4 slab=texture2D(noise25,face*vec2(.0057,.013)+.014*detail.ba);
   vec4 strata=texture2D(noise25,vec2(face.x+.24*face.y,p.y+.13*p.z)*vec2(.0134,.0023));
   float grit=dot(detail.rgb,vec3(.18,.33,.49));
   float shelf=dot(slab.gba,vec3(.19,.31,.50));
   float seam=abs(fract((face.y+.56*slab.b)*.174+.09*face.x)-.5);
   float breakage=smoothstep(.16,.43,strata.a+.12*(detail.b-.5));
   float cut=mix(.88,1.,smoothstep(.0,.065+fwidth(seam),seam));
   float lum=.45+.42*max(0.,dot(norm,normalize(vec3(.52,.86,-.46))))+.09*absN.y;
   float shadow=tag25.z*(.63+.27*grit+.27*shelf+.13*strata.a)*(.69+.31*breakage)*cut;
   vec3 granite=mix(vec3(.282,.315,.329),vec3(.578,.556,.516),smoothstep(.24,.9,shelf));
   float pocket=tag25.y+.7*(slab.a-.5)+.42*(detail.a-.5)+.18*absN.y;
   vec3 cedar=mix(vec3(.056,.133,.133),vec3(.318,.375,.229),grit);
   vec3 c=mix(granite,cedar,smoothstep(.41,.66,pocket));
   c*=shadow*lum;
   float nearRock=1.-smoothstep(39.,109.,distance(cameraPosition,p));
   if(nearRock>.001){
    vec3 blend27=pow(absN,vec3(4.));
    blend27/=max(.001,dot(blend27,vec3(1.)));
    vec3 basalt=texture2D(fissure25,p.zy*.28).rgb*blend27.x+
      texture2D(fissure25,p.xz*.28).rgb*blend27.y+
      texture2D(fissure25,p.xy*.28).rgb*blend27.z;
    basalt*=.78+.46*slab.b;
    c=mix(c,vec3(.82,.91,1.05)*sqrt(basalt)*(.62+.53*lum),.72*nearRock);
   }
   float field32=tag25.x+.26*(strata.b-.5)+.32*(detail.a-.5);
   float ice32=clamp(.55*fwidth(field32),.07,.22);
   float snow=smoothstep(.85-ice32,.85+ice32,field32+.61*absN.y);
   // Dark vertical seams hold meltwater. Lichen follows the benches
   // and shaded snow fans descend below the exposed summit.
   float elevation31=p.y-level25;
   float headwall31=smoothstep(20.,83.,elevation31)*smoothstep(75.,148.,distance(cameraPosition,p));
   vec2 seam31=vec2(p.z-.16*p.y+.33*p.x+3.1*slab.b,p.y+.14*p.z);
   vec4 rift31=texture2D(noise25,seam31*vec2(.067,.008));
   float fluting31=dot(rift31.rgb,vec3(.28,.46,.26));
   float bench31=smoothstep(.59,.84,.6*shelf+.4*rift31.b+.28*absN.y);
   vec3 schist31=mix(vec3(.092,.133,.166),vec3(.663,.667,.652),smoothstep(.18,.84,fluting31));
   schist31=mix(schist31,vec3(.207,.285,.117),bench31*.89);
   c=mix(c,schist31*lum*(.74+.38*grit),headwall31*.68);
   float bank32=.33*strata.a+.25*slab.g+.19*rift31.a-.13*rift31.b;
   float fringe32=clamp(.55*fwidth(bank32),.06,.19);
   float fan31=smoothstep(.55-fringe32,.55+fringe32,bank32+.42*absN.y);
   snow=max(snow,fan31*headwall31*smoothstep(22.,71.,elevation31)*smoothstep(.17,.48,tag25.x+.44-.66*tag25.y));
   snow*=smoothstep(2.,19.,elevation31);
   c=mix(c,vec3(.914,.942,.963)*(.69+.38*lum),snow);
   // Both the rock and the inverted reflection use the same sun gap.
   float gap30=smoothstep(.34,.71,billow25((p.xz-p.y*vec2(1.,-.6625))*.00146+vec2(-.0015,.00079)*sec25));
   c*=mix(vec3(.78,.84,.91),vec3(1.21,1.115,1.014),gap30*(1.-.72*weather25));
   #ifdef MIRROR25
    c=mix(c,vec3(.086,.201,.19),.22);
   #endif
   vec2 drift31=vec2(.0028*sec25,-.00064*sec25);
   float cloud31=billow25(p.zy*vec2(.00165,.0031)+p.xx*.00088+drift31);
   float cap31=smoothstep(126.,224.,elevation31+92.*(cloud31-.46));
   float vapour31=cap31*smoothstep(.31,.77,cloud31+.1*weather25);
   c=mix(c,air25*1.11,.86*vapour31);
   // Dissolve far waterline ledges at the same depth as the near forest.
   float lip31=(1.-smoothstep(13.,30.,abs(p.x)))*smoothstep(38.,108.,distance(cameraPosition,p));
   gl_FragColor=vec4(mix(mist25(c,p),air25,.66*lip31),1.);
  }`
 const rock=material(rockCode),reverseRock=material(rockCode,{defines:{MIRROR25:1}})
 const treeCode=`
  void main(){
   vec3 p=point25;
   #ifdef MIRROR25
    p.y=2.*level25-p.y;if(p.y<level25)discard;
   #endif
   float h=tag25.y, j=tag25.z;
   float side=tag25.x;
   float phase=(11.+21.*j)*h+j*13.+abs(side)*1.08+side*.23;
   float twigs=texture2D(noise25,vec2(side*.36+17.*j,h*1.37+j)).r;
   phase+=1.38*(twigs-.5);
   // Integrate the branch sawtooth over its projected pixel footprint.
   // Attenuate the finer needle pattern before it crosses Nyquist.
   float span32=max(.001,fwidth(phase));
   float lo32=fract(phase-.5*span32),hi32=fract(phase+.5*span32);
   float rank=.5+.5*(hi32*(hi32-1.)-lo32*(lo32-1.))/span32;
   float fine32=1.-smoothstep(.024,.095,span32);
   float limb32=1.-smoothstep(.13,.64,span32);
   float bough=.09+.33*rank+.11*fine32*sin(phase*37.)+.68*twigs;
   float x=abs(side+.06*limb32*sin(phase*6.)+.24*(j-.5)*h+.023*sin(sec25*1.63+j*27.)*h*h);
   float silhouette32=max(.017,(1.-h)*bough*(.85+.15*sin(h*13.+j*19.)));
   float edge32=max(.002,.58*(fwidth(side)+fwidth(h)));
   float coverage32=smoothstep(-edge32,edge32,silhouette32-x);
   if(coverage32<=.001)discard;
   vec3 green=mix(vec3(.049,.105,.10),vec3(.133,.193,.15),j);
   float detail=mix(.61,1.18,rank)*(.63+.57*h+.25*side)*(.72+.6*twigs);
   gl_FragColor=vec4(mist25(green*detail,p),coverage32);
  }`
 // Coverage chooses MSAA samples. Preserve the background alpha so
 // journal images do not acquire a white fringe from unpremultiplication.
 const needles32={alphaToCoverage:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,
  blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}
 const canopy32=typeof gl!=='undefined'&&gl.getParameter(gl.SAMPLES)<2
  ?treeCode.replace('coverage32<=.001','coverage32<.5'):treeCode
 const conifer=material(canopy32,needles32),reverseConifer=material(canopy32,{...needles32,defines:{MIRROR25:1}})
 function fir(out,x,y,z,height,side){
  // Cross the closer crowns so they retain their width while looking
  // along the slope. One face suffices at the opposite shore.
  const width=random(),t=random(),a=(random()-.5)*1.48
  const aspect=.72+.39*width+.28*noise(x/32,z/41)
  const w=height*(.176+.112*width),h=height*aspect
  const lean=w*(random()-.5)*.59,sweep=w*(random()-.5)*.52
  const top=out.v(x+lean,y+h,z+sweep,0,1,t)
  const crossed=abs(x)<80
  function spray(turn,scale){
   const dx=w*cos(turn)*scale,dz=w*sin(turn)*scale
   const k=out.v(x-dx,y,z-dz,-1,0,t)
   out.v(x+dx,y,z+dz,1,0,t)
   out.tri(k,k+1,top)
  }
  spray(a-side*.55,1)
  if(crossed)spray(a-side*.55+1.57,.78+.13*sin(z*.38))
 }
 // Estimate the opposing shore using the mapped loop. The trail is
 // unrolled, so equal-distance pairs meet at the south end. Blend toward
 // the north–south chord when the hiker rounds that bend.
 const shoreline30=journey25.points
 function chord30(i,j){
  const a=shoreline30[i],b=shoreline30[j]
  return Math.hypot((a[1]-b[1])*74500,(a[2]-b[2])*111190)
 }
 const widths30=Array.from({length:361},(_,i)=>{
  const j=840+i,across=1200-i
  const width=chord30(j,across)
  return width+(.74*chord30(j,840)-width)*curve(225,15,abs(i-180)*5)
 })
 function coast(s){
  const i=clamp((s-4200)/1800)*360,k=min(359,floor(i))
  const w=widths30[k]+(widths30[k+1]-widths30[k])*(i-k)
  return 26+.82*w+min(1,w/80)*(7*sin(.043*s)+9*crags(s/49,29))
 }
 function wall(s,t){
  const opposite=max(4200,min(6000,10200-s))
  const bank=profile26(opposite,2)
  const high=151+267*bowl(s,5020,378)+94*bowl(s,5420,169)+102*bowl(s,4550,158)+58*bank
  const height=high*(.869+.22*crags(s/157,9)+.125*crags(s/44,5))
  const shelf=.63*crags(s/85,t*4)+.37*crags(s/24,t*11)+.085*noise(s/16,t*24)
  const setback=15+height*((.48-.12*bank)*t+.21*curve(.69,1,t)+.12*curve(.02,.15,t))
  const fold=height*(.116*shelf+.051*sin(.048*s+2*t))*curve(.0,.19,t)
  return [-coast(s)-setback-fold,lakeY-4+t*height,-s]
 }
 function landscape(banks,trees,parent,isLake){
  const start=isLake?3650:1660,end=isLake?6600:4100
  function strip(steps,bands,point,cover){
   for(let i=0;i<=steps;i++){
    const s=start+(end-start)*i/steps
    for(let j=0;j<=bands;j++){
     const t=j/bands,x=point(s,t),a=cover(s,t)
     const k=banks.v(...x,...a)
     if(i&&j)banks.quad(k-2-bands,k-1,k-bands-1,k)
    }
   }
  }
  if(isLake){
   strip(354,43,wall,(s,t)=>[.78*curve(.37,.98,t)*bowl(s,5060,845)+.18*crags(s/66,t*2),.91-.86*curve(.038,.42,t)+.38*crags(s/113,t*4),.81+.28*crags(s/123,t*2)+.16*noise(s/27,t*14)])
   for(let i=0;i<4400;i++){
    const s=3850+random()*2560,t=.023+(.172+.082*sin(s*.048)+.082*cos(s*.021))*random()**1.76
    const [x,y,z]=wall(s,t)
    if(noise(s*.028,t*12)<-.21&&t>.065)continue
    fir(trees,x+1.7,y-4,z,7+random()*17+5*noise(s/49,8),1)
   }
  }else{
   strip(208,25,(s,t)=>{
    const h=197+100*sin(.005*s)+230*crags(s/301,51)+42*crags(s/51,7)
    return [-305-198*t-29*crags(s/132,t*3),grade(-s)-153+t*(h+153),-s]
   },(s,t)=>[.31*curve(.66,.99,t),.64-.42*curve(.45,1,t)+.21*crags(s/90,t*13),.83+.27*crags(s/210,t*4)])
   strip(186,23,(s,t)=>[-23-340*t,grade(-s)-18-128*t+52*t*crags(s/280,t*1.8),-s],(s,t)=>[0,.95,.75+.35*t])
   for(let i=0;i<3800;i++){
    const s=1950+random()*1850,t=random()
    fir(trees,-31-164*t,grade(-s)-27-64*t+26*t*crags(s/280,t*.9),-s,16+random()*24,1)
   }
  }
  // The uphill face extends behind the trail-side boulder field.
  strip(312,22,(s,t)=>{
   const h=isLake?140+115*bowl(s,5040,356):183+104*bowl(s,2860,290)
   const x=path(-s)+7.9+163*t
   const off=clamp(t*7)
   const rise=ground(path(-s)+7.9,-s)-grade(-s)-2.3
   return [x,grade(-s)+rise+h*t*(.81+.32*crags(s/152,t*3))+off*10*crags(s/39,t*8),-s]
  },(s,t)=>[.19*curve(.53,.99,t),.25+.24*crags(s/58,t*7)+.23*t,.97+.19*crags(s/76,t*7)])
  for(let i=0;i<1430;i++){
   const s=start+random()*(end-start),t=.063+.86*random()
   if(noise(s/55,t*7)<0)continue
   const h=isLake?140+115*bowl(s,5040,356):183+104*bowl(s,2860,290)
   fir(trees,path(-s)+7.9+163*t,grade(-s)-5+h*t*(.81+.32*crags(s/152,t*3))+clamp(t*7)*10*crags(s/39,t*8),-s,10+17*random(),-1)
  }
  const b=banks.draw(parent,isLake?'Granodiorite headwall':'Stillaguamish hanging valley',rock)
  const c=trees.draw(parent,'Subalpine treeline',conifer,5)
  if(isLake){mirror(b,reverseRock);mirror(c,reverseConifer)}
 }
 landscape(batch(),batch(),lake,true);landscape(batch(),batch(),talus,false)
 // Do the last few metres at boot scale. A moving draw range preserves
 // the same triangulation on approach, when turning, and on the way back.
 const ranges=[]
 function window25(mesh,first,spacing,count,reach){
  ranges.push({mesh,first,spacing,count,reach})
 }
 const margin=batch(),surface=batch(),scree=batch(),shelf=batch(),stones=batch(),autumn=batch()
 const apron31=s=>2.29+2.12*shore31(s)
 const atWater=s=>3.4+1.92*shore31(s)+max(0,grade(-s)-lakeY-.75)*.91+.36*sin(s*.44)+.83*curve(0,1,noise(s/29,8)+.5)
 const shore=(s,t)=>{
  const edge=path(-s)-apron31(s),reach=atWater(s)-apron31(s)
  const y=ground(edge,-s),p=clamp(t)
  const height=y+(lakeY-y)*p+.12*sin(PI*p)*crags(s*.62,3*t)
  return [edge-reach*t,height-.047-1.51*max(0,t-1),-s]
 }
 function broken(out,x,y,z,size,shade){
  const a=random()*PI*2,m=.66+.49*random(),h=.52+.66*random()
  const top=out.v(x+size*.16,y+size*h,z+.18*size,0,shade,.96)
  const base=out.v(x,y-size*.69,z,0,shade,.46)
  for(let i=0;i<6;i++){
   const b=a+PI*i/3
   const q=size*(.78+random()*.42)
   const idx=out.v(x+cos(b)*q,y+size*(random()-.36)*.59,z+sin(b)*q*m,0,shade,.68+random()*.32)
   const last=i?idx-1:idx+5
   out.tri(last,idx,top);out.tri(base,idx,last)
  }
 }
 const edgeFirst=4100,edgeLast=6100
 for(let i=0;i<=(edgeLast-edgeFirst)*2;i++){
  const s=edgeFirst+i*.5
  // Carry the ledge into the wooded hillside beyond the last close
  // terrain page. Terminating at the water-facing lip left a suspended
  // strip against the sky when looking along the length of the lake.
  for(let j=0;j<9;j++){
   const t=(j-3)/4
   const u=j===0?11:j===1?6:.7
   const point=j<3?[path(-s)+u,ground(path(-s)+u,-s)-.38,-s]:shore(s,t)
   const k=margin.v(...point,0,j<3?.82:.3-.22*t,.95-.39*t)
   if(i&&j)margin.quad(k-10,k-1,k-9,k)
  }
  if(i%2===0){
   const reach=atWater(s)
   const first=surface.v(path(-s)-reach+.48,lakeY,-s,-.48,s,0)
   surface.v(path(-s)-reach-7,lakeY,-s,7,s,0)
   surface.v(-coast(s)-23,lakeY,-s,coast(s)+23-reach,s,0)
   if(i){surface.quad(first-3,first,first-2,first+1);surface.quad(first-2,first+1,first-1,first+2)}
  }
  if(i%3===0){
   const t=.14+random()*.98
   broken(stones,...shore(s,t),(.13+.49*random()**2)*(1-.55*shore31(s)),.24+random()*.37)
  }
 }
 window25(margin.draw(lake,'Shoreline ledges',rock),edgeFirst,.5,48,123)
 window25(stones.draw(lake,'Wet granite at the waterline',rock),edgeFirst,1.5,36,103)
 // Shelf and scree on both sides of the exposed traverse.
 for(let i=0;i<=3200;i++){
  const s=2080+.5*i
  for(const sign of [-1,1]){
   const edge=path(-s)+sign*2.47,y=ground(edge,-s)
   for(let j=0;j<6;j++){
    const span=[0,1.23,2.59,5.23,14,34][j],x=edge+sign*span
    const height=y+sign*(.41+.32*curve(4,26,span))*span+clamp(span)*crags(s*.53,j*1.3)*(.57+span*.12)
    const rib=crags((s+span*.52)/11,span*.31)
    const k=shelf.v(x,height-.068+.37*clamp(span*.35)*rib,-s,0,.22+.17*sin(s*.033)+.31*rib,.81+.19*random()+.24*rib)
    if(i&&j)shelf.quad(k-13,k-1,k-12,k)
   }
   const edgeRock=2.13+random()*2.41
   broken(scree,edge+sign*edgeRock,min(ground(edge+sign*edgeRock,-s),y+sign*edgeRock*.48)-.14,-s,.24+random()**2*(sign>0?1.29:.63),random()*.45)
   if(sign<0&&i%17===0)fir(autumn,edge-6+1.1*cos(s*.33),y-5.9,-s+2.6*sin(s*2),3+random()*5.7,1)
  }
 }
 window25(shelf.draw(talus,'Boulder apron',rock),2080,.5,60,153)
 window25(scree.draw(talus,'Detached slabs',rock),2080,.5,72,88)
 window25(autumn.draw(talus,'Valley edge firs',conifer),2080,8.5,6,123)
 const water=material(`
  void main(){
   vec3 p=point25;
   vec3 viewDir=normalize(cameraPosition-p);
   vec2 st=p.xz,drift=vec2(sec25*.0034,-sec25*.0026);
   vec4 s=texture2D(noise25,st*vec2(.039,.115)+drift);
   vec4 r=texture2D(noise25,st*vec2(.11,.063)-drift.yx);
   vec4 q=texture2D(noise25,.014*st+drift*.12);
   float distance25=length(cameraPosition-p);
   float calm=1.-smoothstep(7.,100.,distance25);
   float nearEdge=1.-smoothstep(.0,2.7,tag25.x);
   vec2 slope=(s.ba+r.ab-1.)*(.019+.007*weather25)+(s.rg-r.rg)*calm*.028;
   vec3 n=normalize(vec3(slope.x,1.,slope.y));
   vec3 dir=reflect(-viewDir,n);
   float glance=clamp(dot(viewDir,n),0.,1.);
   float fresnel=.05+.95*pow(1.-glance,4.);
   float riffle=smoothstep(.63,.92,s.g*.42+r.b*.47+q.a*.19)*.24;
   vec3 deep=vec3(.044,.152,.132);
   vec3 edge=mix(vec3(.204,.275,.204),vec3(.217,.394,.328),r.a);
   vec3 c=mix(deep,edge,nearEdge);
   vec3 reflection=day25(dir);
   // Short capillary lines break up the long mountain reflection.
   float crest31=smoothstep(.64,.96,s.g*.43+r.g*.31+q.g*.26);
   c=mix(c,reflection,fresnel*.15+riffle*.62+.16*crest31);
   c*=.90+.15*q.b+.06*s.b;
   float glint30=max(0.,dot(dir,normalize(vec3(-.58,.46,-.55))));
   c+=(pow(glint30,260.)+.26*pow(glint30,36.))*vec3(.48,.42,.31)*(1.-.89*weather25);
   // Rain rings advance at independent phases and broaden near shore.
   vec2 cell=fract(st*2.4)-.5;
   float phase=fract(sec25*1.13+texture2D(noise25,floor(st*2.4)/256.).g);
   float ring=abs(length(cell)-phase*.45);
   float fw=fwidth(ring);
   c+=vec3(.12,.137,.123)*calm*(.3+.7*weather25)*(1.-phase)*(1.-smoothstep(.0,.013+fw,ring))*(1.-smoothstep(.044,.23,fw));
   c+=vec3(.054,.067,.071)*smoothstep(.69,.94,s.a)*nearEdge;
   c=mix(c,reflection*.94,smoothstep(102.,341.,distance25));
   float transmit=clamp(.71-.53*fresnel+.19*(s.a-r.a)+.34*nearEdge+.16*crest31,.19,.95);
   gl_FragColor=vec4(c,aperture25*mix(transmit,1.,smoothstep(205.,380.,distance25)));
  }`,{transparent:true})
 surface.draw(lake,'Lake Twenty-Two • wind ripples',water,7)
 // Thread cascades along existing folds. A bright spray apron breaks up
 // the base before the meltwater passes behind the shoreline canopy.
 const falls=batch()
 for(const [at,width,top] of [[4326,2.66,.68],[4396,2.44,.59],[4756,1.6,.46],[4953,2.65,.88],[4959,1.25,.81],[5278,1.31,.55],[5281,3.54,.73],[5456,1.73,.64],[5690,2.1,.51]]){
  for(let i=0;i<=82;i++){
   const f=i/82,t=.027+(top-.027)*f
   const d=at+2.55*sin(t*7.8)+1.08*sin(t*18.)+.44*cos(t*61)
   const w=width*(.59+.95*(1.-f)**4+.13*sin(t*29.))
   for(const side of [-1,1]){
    const [x,y,z]=wall(d+w*side,t)
    const k=falls.v(x+4.6+abs(sin(t*9.))*.76,y,z,side,f,at*.051)
    if(i&&side===1)falls.quad(k-3,k-1,k-2,k)
   }
  }
 }
 const streams=material(`
  void main(){
   float fall=tag25.y;
   vec2 p=vec2(tag25.x*.041+tag25.z,fall*.66+sec25*.029);
   vec4 s=texture2D(noise25,p);
   float plume27=texture2D(noise25,p*vec2(2.3,1.7)+vec2(.003*sin(fall*12.),sec25*.043)).g;
   // Snowmelt widens over successive shelves. The streaks accelerate
   // downward independently of the turbulent edge and spray.
   float drop31=sqrt(max(.001,1.-fall));
   float pulse31=.5+.5*cos(31.*drop31+tag25.z-3.7*sec25);
   float ledge31=smoothstep(.84,1.,cos(fall*25.+tag25.z));
   float width=.19+.24*plume27+.27*s.g+.21*s.a+.16*(1.-fall)+.33*ledge31+.21*pulse31;
   float a=(1.-smoothstep(.16,.97,abs(tag25.x)/width))*smoothstep(.0,.13,fall)*(1.-smoothstep(.925,1.,fall));
   vec3 foam=mix(vec3(.51,.609,.624),vec3(.827,.895,.895),s.r*.55+s.a*.45);
   foam*=.81+.33*pulse31+.22*ledge31;
   gl_FragColor=vec4(mist25(foam,point25),a*aperture25*(.49+.28*plume27+.3*pulse31));
  }`,{transparent:true,depthWrite:false})
 falls.draw(lake,'Snowmelt threads',streams,8)
 // Each mountain keeps one indexed draw. Bucket complete triangles only once.
 // Mirrored meshes share station ranges with their reflected originals.
 const mountains=[]
 for(const group of [lake,talus])for(const mesh of group.children){
  if(mesh.renderOrder>5||ranges.some(o=>o.mesh===mesh))continue
  const g=mesh.geometry,z=g.attributes.position,indices=g.index.array
  const buckets=Array.from({length:700},()=>[])
  let halo=0
  for(let i=0;i<indices.length;i+=3){
   const a=-z.getZ(indices[i]),b=-z.getZ(indices[i+1]),c=-z.getZ(indices[i+2])
   halo=max(halo,max(a,b,c)-min(a,b,c))
   buckets[floor(a/10)].push(indices[i],indices[i+1],indices[i+2])
  }
  let offset=0
  const station=new Uint32Array(buckets.length+1)
  for(let j=0;j<buckets.length;j++){
   station[j]=offset
   indices.set(buckets[j],offset)
   offset+=buckets[j].length
  }
  station[buckets.length]=offset
  mountains.push({group,g,station,halo:halo+7})
 }
 let lastZone=-1
 return function update(d,x,y,seconds){
  const trail=min(d,10200-d)
  const cirque=d>4130&&d<6070,open=trail>2340&&trail<3435
  const zone=cirque?1:open?(d>5100?3:2):0
  if(lastZone!==zone){
   root.visible=zone!==0;lake.visible=cirque;talus.visible=open
   if(horizon)horizon.visible=zone===0
   talus.position.z=zone===3?-10200:0
   talus.rotation.y=zone===3?PI:0
   lastZone=zone
  }
  if(!zone)return
  uniforms.aperture25.value=cirque?curve(4130,4196,d)*curve(6070,6004,d):curve(2340,2400,trail)*curve(3435,3375,trail)
  uniforms.sec25.value=seconds
  // Exposure thins local fog on the lake. Use actual rain for cloud
  // shadow, surface rings and reflections rather than that thinned fog.
  uniforms.weather25.value=typeof weather!=='undefined'&&weather?weather.wet26:clamp(((scene.fog?.density??.04)-.035)/.026)
  uniforms.air25.value.copyLinearToSRGB(scene.fog?.color||scene.background)
  let low=d-800,high=d+800
  if(typeof cam!=='undefined'&&cam?.isPerspectiveCamera){
   cam.updateMatrixWorld()
   const axes=cam.matrixWorld.elements
   const width=(abs(axes[6])+abs(axes[2])*cam.aspect)*Math.tan(cam.fov*PI/360)/cam.zoom
   low=max(low,-cam.position.z+min(0,axes[10]-width)*cam.far)
   high=min(high,-cam.position.z+max(0,axes[10]+width)*cam.far)
  }
  if(zone===3){const a=10200-low;low=10200-high;high=a}
  for(const {group,g,station,halo} of mountains){
   if(!group.visible)continue
   const first=station[max(0,min(700,floor((low-halo)/10)))]
   const end=station[max(0,min(700,Math.ceil((high+halo)/10)))]
   g.setDrawRange(first,max(end-first,0))
  }
  for(const {mesh,first,spacing,count,reach} of ranges){
   if(!mesh.parent.visible)continue
   const s=cirque?d:trail
   const start=max(0,floor((s-first-reach)/spacing))*count
   const end=min(mesh.geometry.index.count,Math.ceil((s-first+reach)/spacing)*count)
   mesh.geometry.setDrawRange(start,max(0,end-start))
  }
 }
}
