// Fixed station spans. Keep the return aligned with the outbound landmarks.
// The precise crossing structures and boards are a visual interpretation.
function deck25(d){
  return d>=98&&d<=104 || d>=955&&d<=975 || d>=3800&&d<=3980 ||
    d>=4100&&d<=4210 || d>=5350&&d<=5540 || d>=5980&&d<=6100 ||
    d>=6220&&d<=6400 || d>=9225&&d<=9245 || d>=10096&&d<=10102
}
deck25.runs=[[98,104],[955,975],[3800,3980],[4100,4210],[5350,5540],[5980,6100],[6220,6400],[9225,9245],[10096,10102]]
// center, stream half-width, direction of flow, plunge depth, cross-slope
deck25.streams=[[101,.94,1,.45,.29],[965,5.9,1,1.94,.53],[6000,2.48,1,.53,.025],[9235,5.9,-1,1.94,.53],[10099,.94,-1,.45,.29]]
deck25.step=(a,b,x)=>{const v=Math.max(0,Math.min(1,(x-a)/(b-a)));return v*v*(3-2*v)}
deck25.axis=(u,w)=>Math.min(w*.38,.54)*Math.sin(.82*u)+.071*Math.sin(2.34*u)+(w>5?.61*deck25.step(7,15,Math.abs(u))*Math.sin(.31*u):0)
deck25.reach=w=>w>5?17.2:10.3
deck25.width=(u,w)=>w*(1+.067*Math.sin(1.83*u)+.046*Math.sin(3.14*u))
deck25.water=(r,u,s)=>{
  const wave=Math.sin(u*1.7+s*5)*.23+.09*Math.sin(s*7.3+u*2.38),a=u+wave,b=deck25.step
  // Narrow ledges above the crossing break the flow into successive cascades.
  const k=r[4],up=Math.max(0,-u-2.46)
  // Outer banks follow the measured transverse relief at the main
  // crossing. Inner steps and plunge pools remain hand-shaped.
  const relief=r[1]>5?profile26(965,u<0?1:2):0
  const outer=Math.max(0,Math.abs(u)-8.7)
  const ledge=r[1]>5?(u<0?.91*b(-12.4,-13.7,a):-.78*b(10.8,11.94,a)) +outer*(relief*.59):0
  return grade(-r[0])-r[3]-.047*u+ledge + k*(up*.39+1.57*b(-3.08,-3.48,a)+1.27*b(-5.32,-5.78,a)+1.38*b(-8,-8.65,a))
    -(.19+.34*k)*(Math.max(0,u-2.6)*.60+1.17*b(3.67,4.24,a)+1.28*b(6.22,6.64,a))
}
deck25.bank=(x,z,y)=>{
  const d=-z
  if(!(d>=90&&d<=112||d>=952&&d<=978||d>=5991&&d<=6009||d>=9222&&d<=9248||d>=10088&&d<=10110))return y
  for(const r of deck25.streams){
    const [mid,w,dir]=r
    if(Math.abs(d-mid)>w*1.2+3)continue
    const u=(x-path(z))*dir
    const reach=deck25.reach(w)
    if(Math.abs(u)>reach+2.3)continue
    const width=deck25.width(u,w),s=((d-mid)*dir-deck25.axis(u,w))/width
    const bank=(Math.abs(s)-.82)*width
    if(bank>2.2)continue
    const bend=(1-deck25.step(reach-.2,reach+2.3,Math.abs(u)))*(1-deck25.step(.51,2.2,bank))
    const h=deck25.water(r,u,s)-.22-.52*(1-deck25.step(.65,.92,Math.abs(s)))+.093*Math.cos(9*u+6*s)+deck25.step(-.26,.51,bank)*.64+.56*deck25.step(reach-1.06,reach-.26,Math.abs(u))
    y+=(h-y)*bend
  }
  return y
}
// Keep the twigs and their cedar limb together as the follow camera passes.
// Check raw stations because the two legs approach from opposite sides.
function occludes30(at,distance,cameraZ){
 return Math.abs(cameraZ+at)<.8||(distance>at+.65&&cameraZ>-at-.8)
}
function bridges25(T,scene){
  const {sin,cos,PI,hypot,min,max,abs}=Math
  let seed=258011
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const items=[],clock={value:0},density={value:.04},mist={value:new T.Color(0xa2b5b6)}
  const add=(mesh,name,lo,hi)=>{
    mesh.name=name;mesh.visible=false
    scene.add(mesh);items.push([mesh,lo,hi])
  }
  const cedar=new T.MeshPhongMaterial({map:tex('bark'),normalMap:tex('barkN'),normalScale:new T.Vector2(.32,.32),vertexColors:true,shininess:30,specular:0x282b27,side:T.DoubleSide})
  const stone=new T.MeshPhongMaterial({map:tex('rock'),normalMap:tex('rockN'),normalScale:new T.Vector2(.58,.58),vertexColors:true,shininess:37,specular:0x394549,side:T.DoubleSide})
  // The two materials share the native double-sided Phong program.
  cedar.onBeforeCompile=stone.onBeforeCompile=shader=>{
   const light='vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;'
   shader.fragmentShader=shader.fragmentShader.replace(light,light+`
  if(shininess>40.){
    // Tangent space timber grain breaks up the grazing sky reflection.
    vec3 view31=normalize(vViewPosition);
    float facing31=max(0.,dot(normal,view31));
    float glaze31=pow(1.-min(1.,facing31),3.);
    float sky31=smoothstep(.04,.73,(reflect(-view31,normal)*mat3(viewMatrix)).y);
    float grain31=smoothstep(.009,.15,diffuseColor.g);
    float wet31=clamp((shininess-40.)/26.,0.,1.);
    outgoingLight+=vec3(.225,.304,.346)*wet31*(.17+.83*grain31)*(.10+1.12*sky31)*(.14+.86*glaze31);
  }`)
  }
  const patina=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const scale=(c,k)=>[c[0]*k,c[1]*k,c[2]*k]
  function batch(){return {p:[],c:[],uv:[],ix:[]}}
  function quad(dst,a,b,c,d,color,uv,farColor){
    const i=dst.p.length/3
    dst.p.push(...a,...b,...c,...d)
    const other=farColor||color
    dst.c.push(...color,...color,...other,...other)
    dst.uv.push(...uv)
    dst.ix.push(i,i+1,i+2,i,i+2,i+3)
  }
  function emit(b,m,label,lo,hi){
    if(!b.p.length)return
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
    geo.setIndex(b.ix);geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere()
    const mesh=new T.Mesh(geo,m);mesh.receiveShadow=true
    add(mesh,label,lo,hi)
  }
  const plain=[0,0,1,0,1,1,0,1],timber=[.92,.73,.58],brass=[.15,.13,.084]
  // Build structural timbers along an arbitrary segment. The long axis follows
  // the bark grain and the face against the light gets a damp green tint.
  function beam(dst,a,b,w,h,shade){
    const delta=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a))
    const len=delta.length()
    delta.normalize()
    const side=new T.Vector3().crossVectors(delta,abs(delta.y)>.97?new T.Vector3(0,0,1):new T.Vector3(0,1,0)).normalize()
    const up=new T.Vector3().crossVectors(side,delta).normalize()
    side.multiplyScalar(w*.5);up.multiplyScalar(h*.5)
    const ring=c=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([s,t])=>[c[0]+side.x*s+up.x*t,c[1]+side.y*s+up.y*t,c[2]+side.z*s+up.z*t])
    const A=ring(a),B=ring(b),u=rnd(),v=rnd()
    for(let j=0;j<4;j++){
      const k=(j+1)%4,bright=[.65,1.11,.72,.4][j]
      quad(dst,A[j],A[k],B[k],B[j],scale(shade,bright),[u,v,u+w,v,u+w,v+len*.54,u,v+len*.54])
    }
    quad(dst,A[3],A[2],A[1],A[0],scale(shade,.80),plain)
    quad(dst,B[0],B[1],B[2],B[3],scale(shade,.80),plain)
  }
  const at=(d,x,y)=>[path(-d)+x,grade(-d)+.06+y,-d]
  const rail=d=>abs(d-965)<=10||abs(d-9235)<=10||abs(d-6000)<=9
  // Each plank is a separate closed solid. Camera-visible seams, hardware
  // and moss are batched with all planks up to the next 30 m boundary.
  for(const [a,b] of deck25.runs){
    const chunks=Math.ceil((b-a)/30)
    for(let chunk=0;chunk<chunks;chunk++){
      const lo=a+(b-a)*chunk/chunks,hi=a+(b-a)*(chunk+1)/chunks
      const wood=batch(),metal=batch(),n=Math.ceil((hi-lo)/.234),depth=(hi-lo)/n
      for(let i=0;i<n;i++){
        const p=lo+i*depth+.003,q=lo+(i+1)*depth-.003
        const u=rnd(),v=rnd(),c=scale(timber,.79+.28*rnd()+.09*sin(p*2.6))
        const l=-1.57-rnd()*.045,r=1.57+rnd()*.045,offset=(rnd()-.5)*.004
        const vert=(x,d,h=0)=>at(d,x,h+offset)
        const plank=(x1,x2,light)=>{
          const v0=v+x1*.41,v1=v+x2*.41,m=u+depth*.69
          quad(wood,vert(x1,p),vert(x2,p),vert(x2,q),vert(x1,q),light,[u,v0,u,v1,m,v1,m,v0])
        }
        plank(-1.18,1.18,c)
        const moss=[.46,.65,.24]
        plank(l,-1.18,rnd()<.38?scale(moss,.74+.4*rnd()):scale(c,.68))
        plank(1.18,r,rnd()<.41?scale(moss,.79+.35*rnd()):scale(c,.66))
        const A=vert(l,p),B=vert(r,p),C=vert(r,q),D=vert(l,q)
        const a0=vert(l,p,-.104),b0=vert(r,p,-.104),c0=vert(r,q,-.104),d0=vert(l,q,-.104)
        const edge=scale(c,.40),uv=[u,v,u,v+1.3,u+.094,v+1.3,u+.094,v]
        quad(wood,A,a0,b0,B,edge,uv);quad(wood,C,c0,d0,D,edge,uv)
        quad(wood,B,b0,c0,C,edge,plain);quad(wood,D,d0,a0,A,edge,plain)
        quad(wood,a0,d0,c0,b0,scale(c,.27),uv)
        for(const x of [-1.13,1.13]){
          const d=(p+q)*.5,s=.016
          quad(metal,vert(x-s,d-s,.0015),vert(x+s,d-s,.0015),vert(x+s,d+s,.0015),vert(x-s,d+s,.0015),scale(brass,.45+.5*rnd()),plain)
        }
      }
      const count=Math.ceil((hi-lo)/1.8)
      for(const side of [-1,1]){
        for(let i=0;i<count;i++){
          const p=lo+i*(hi-lo)/count,q=lo+(i+1)*(hi-lo)/count
          beam(wood,at(p,side*1.13,-.22),at(q,side*1.13,-.22),.19,.28,scale(timber,.54))
          const mid=(p+q)*.5
          if(rail(mid)){
            for(const d of i===0||!rail(p-.2)?[p,q]:[q]){
              const x=side*1.475
              beam(wood,at(d,x,-.36),at(d,x,1.095),.142,.145,scale(timber,.85))
              beam(metal,at(d,x,.06),at(d,x,.14),.149,.151,[.06,.077,.072])
              beam(metal,at(d,x-side*.080,.50),at(d,x+side*.080,.50),.041,.041,brass)
              beam(wood,at(d,x,.18),at(d,x-side*.09,.37),.068,.066,scale(timber,.65))
            }
            beam(wood,at(p,side*1.475,1.05),at(q,side*1.475,1.05),.18,.122,[.74,.69,.43])
            beam(wood,at(p,side*1.475,.50),at(q,side*1.475,.50),.075,.133,scale(timber,.82))
            if(i%3===0)beam(wood,at(p,side*1.475,.10),at(q,side*1.475,1.01),.065,.091,scale(timber,.76))
          }else{
            beam(wood,at(p,side*1.49,.045),at(q,side*1.49,.045),.089,.096,scale(timber,.67))
            const x=side*1.13
            if(!deck25.streams.some(r=>abs(p-r[0])<=r[1]+.8)){
              const a=at(p,x,-.22),foot=ground(a[0],a[2])
              if(foot<a[1])beam(wood,[a[0],foot-.10,a[2]],a,.11,.13,scale(timber,.48))
            }
          }
        }
      }
      emit(wood,cedar,'Cedar puncheon',lo,hi)
      emit(metal,patina,'Oxidized ties',lo,hi)
    }
  }
  const riverMat=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{clock25:clock,waves25:{value:tex('trailN')},mist25:mist,density25:density},
    vertexShader:`
      uniform float clock25;
      attribute vec3 flow;
      varying vec3 world, current;
      varying vec2 st;
      void main(){
        world=position;
        world.y+=.014*sin(uv.x*11.+uv.y*1.7-4.3*clock25)+.009*cos(uv.x*7.8+uv.y*6.9-3.7*clock25);
        current=flow;st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      uniform float clock25,density25;
      uniform vec3 mist25;
      uniform sampler2D waves25;
      varying vec3 world,current;
      varying vec2 st;
      void main(){
        vec2 q=st+vec2(.074*sin(st.y*3.4+st.x),.081*cos(st.x*1.22+st.y));
        vec2 a=texture2D(waves25,q*vec2(.29,.43)-vec2(clock25*.36,clock25*.031)).rg-.5;
        vec2 b=texture2D(waves25,q.yx*vec2(.73,.54)-vec2(.019, .71)*clock25+.12*a).rg-.5;
        float fizz=texture2D(waves25,q*vec2(.62,1.41)-vec2(clock25*.89,0.)+.13*b).g;
        vec3 N=normalize(vec3(a.x+b.y+current.z*.5,1.,a.y+b.x));
        vec3 V=normalize(cameraPosition-world);
        float fresnel=pow(1.-clamp(dot(V,N),0.,1.),3.);
        float shine=pow(max(0.,dot(N,normalize(V+normalize(vec3(-.43,.91,.24))))),82.);
        float bank=.65*smoothstep(.46,.96,current.y);
        float braid=texture2D(waves25,q*.112+vec2(-.127,.019)*clock25).r;
        // Braid the whitewater along the direction of the channel. Coarse
        // eddies travel more slowly than narrow streaks over the ledge.
        float race31=q.x-.79*clock25;
        float eddy31=.5+.5*sin(q.y*6.2+.49*sin(q.y*13.+race31)+1.6*sin(1.8*race31+q.y)+2.6*b.x);
        float braid31=.5+.5*sin(q.y*14.+1.4*sin(q.y*7.+race31*1.4)+1.8*sin(q.x*4.-clock25*4.37+q.y*3.8)+6.1*a.x);
        float churn31=.30*eddy31+.23*braid31+.35*current.x+.76*(fizz-.5)+.27*abs(current.z)+bank*.11;
        float foam=smoothstep(.585,.858,churn31)*(.55+.45*smoothstep(.32,.68,braid));
        vec3 bed=mix(vec3(.005,.017,.016),vec3(.027,.083,.071),clamp(fizz+.42*(eddy31-.5),0.,1.));
        vec3 reflected=mix(vec3(.025,.058,.046),vec3(.24,.31,.35),smoothstep(.13,.76,reflect(-V,N).y));
        vec3 c=mix(bed,reflected,.09+.48*fresnel)+.42*shine;
        c=mix(c,vec3(.54,.69,.73),foam*(.39+.61*fizz));
        c*=.40+.60*smoothstep(1.23,2.62,abs(st.x));
        // The contact field is negative under each exposed stone.
        c*=1.+.72*min(0.,current.y);
        float depth=distance(cameraPosition,world)*density25*.74;
        gl_FragColor=vec4(mix(c,mist25,1.-exp(-depth*depth)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const rounded31=new T.IcosahedronGeometry(1,1).attributes.position
  const facet=new T.IcosahedronGeometry(1,0).attributes.position
  for(const r of deck25.streams){
    const [mid,w,dir]=r,p=[],uv=[],ix=[],flow=[],stones=batch()
    // Reuse upstream and downstream stone locations when retracing.
    seed=Math.min(mid,10200-mid)*711987
    const reach=deck25.reach(w),rows=w>5?182:166,cols=Math.ceil(w*15)+8
    const frame=(u,s)=>{
      const z=-mid-dir*(deck25.axis(u,w)+deck25.width(u,w)*s)
      return [path(z)+dir*u,deck25.water(r,u,s),z]
    }
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const a=i/(rows-1)*2-1
      const u=reach*(w>5?.72*a+.28*a*a*a:a),s=2*j/(cols-1)-1
      const loc=frame(u,s),gradient=(deck25.water(r,u-.074,s)-deck25.water(r,u+.074,s))/.148
      const jolt=min(1,abs(gradient)*.69)
      const bank=abs(s)
      const scour=.12*sin(u*9+s*8)+.11*cos(s*5-u*6)
      const disturbance=max(0,sin(3.37*u+s*8)*.37+.15)+jolt
      p.push(...loc);uv.push(u,s*w)
      flow.push(min(1,disturbance+.15+scour),bank,dir*min(.65,gradient))
      if(i&&j){
        const k=i*cols+j
        ix.push(k-cols-1,k-1,k,k-cols-1,k,k-cols)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setAttribute('flow',new T.Float32BufferAttribute(flow,3))
    geo.setIndex(ix);geo.computeBoundingSphere()
    add(new T.Mesh(geo,riverMat),'Creek water • '+mid,mid-w-2,mid+w+2)
    // Exposed rock lips break the moving sheet into channels. Moss follows
    // the upward faces of large bank stones. Small gravel sits in the flow.
    const stoneAt=(u,s,radius,bank)=>{
      if(abs(u)<1.8)return
      const [x,y,z]=frame(u,s),rot=rnd()*6.28,c=cos(rot),b=sin(rot)
      const y0=bank?max(y-.14,ground(x,z)-.14*radius):y-radius*.21
      // Bake a contact shadow into the existing flow attribute. Restrict
      // the search to the nearby grid rows, including the compressed lip.
      if(abs(s)<1){
       const center=(u/reach+1)*.5*(rows-1)
       const spread=(radius*1.7/reach+.15)*.5*(rows-1)
       const side=(s+1)*.5*(cols-1),extent=(radius*1.85/w+.22)*.5*(cols-1)
       for(let i=max(0,Math.floor(center-spread));i<min(rows,center+spread);i++){
        for(let j=max(0,Math.floor(side-extent));j<min(cols,side+extent);j++){
         const k=3*(i*cols+j)
         const gap=((p[k]-x)**2+(p[k+2]-z)**2)/(radius*radius)
         if(gap<1.96)flow[k+1]=min(flow[k+1],deck25.step(.15,1.96,gap)-1)
        }
       }
      }
      const height=.47+.43*rnd(),length=.56+.72*rnd(),tone=.62+rnd()*.47
      const shape=w>5&&radius>.4?rounded31:facet
      for(let k=0;k<shape.count;k+=3){
        const start=stones.p.length/3
        for(let j=0;j<3;j++){
          const dx=shape.getX(k+j),dy=shape.getY(k+j),dz=shape.getZ(k+j)
          const scale=radius*(1+.108*sin(dx*7+dy*4+dz*24+rot))
          const X=x+dir*scale*(c*dx-b*dz*length),Y=y0+scale*(min(.86,dy)*height-.125*dx),Z=z+dir*scale*(b*dx+c*dz*length)
          const l=tone*(.49+.28*dy),m=bank?deck25.step(.08,.75,dy)*.76:0
          stones.p.push(X,Y,Z);stones.uv.push(.72*(X+Y*.47),.72*(Z+Y*.71))
          stones.c.push(l*(.57+.23*m),l*(.76+.49*m),l*(.90-.48*m))
        }
        // Per-face projection prevents long streaks on the wet sides.
        const p=stones.p,k0=start*3
        const ax=p[k0+3]-p[k0],ay=p[k0+4]-p[k0+1],az=p[k0+5]-p[k0+2]
        const u=p[k0+6]-p[k0],v=p[k0+7]-p[k0+1],w0=p[k0+8]-p[k0+2]
        const nx=abs(ay*w0-az*v),ny=abs(az*u-ax*w0),nz=abs(ax*v-ay*u)
        for(let j=start;j<start+3;j++){
         stones.uv[j*2]=.61*p[j*3+(nx>max(ny,nz)?2:0)]
         stones.uv[j*2+1]=.61*p[j*3+(ny>max(nx,nz)?2:1)]
        }
        stones.ix.push(start,start+1,start+2)
      }
    }
    for(let u=-reach;u<reach;u+=.32+.26*rnd()){
      for(const side of [-1,1]){
        stoneAt(u,side*(.86+.29*rnd()/w),.18+.76*rnd()**2,true)
        stoneAt(u+.13,side*(.64+.22*rnd()),.08+.20*rnd(),false)
      }
      if(rnd()<.89)stoneAt(u,(rnd()-.5)*1.36,.18+(w>5?.60:.39)*rnd(),false)
    }
    if(w>5){
      // Forked clusters break the lip of the cascade and keep a visible
      // contact edge when runoff raises the channel by a quarter metre.
      for(const [u,s,radius] of [[-2.65,-.46,.79],[-3.42,-.13,1.06],[-3.32,-.33,.65],[-4.1,.49,.83],[-5.82,.21,.94],[-6.13,.32,.71],[2.6,.4,.78],[3.1,.51,1.13],[4.63,-.52,.93],[6.4,.13,1.14]]){
       stoneAt(u,s,radius,false)
      }
      // Boulder aprons and woody debris break up the two banks.
      const drift=batch()
      for(const side of [-1,1]){
       for(let j=0;j<18;j++){
        const u=(j-8.5)*1.78
        stoneAt(u,side*(1.05+rnd()*.2),.43+.66*rnd(),true)
       }
       for(const start of [-12.5,-6.5,4.6,9.4]){
        let first
        for(let i=0;i<=4;i++){
          const p=frame(start+i*.98,side*(1.11+.06*sin(i*.82+start)))
          p[1]=max(p[1],ground(p[0],p[2]))+.055
          if(first)beam(drift,first,p,.14-.01*i,.145-.01*i,[.42,.37,.29])
          first=p
        }
       }
      }
      emit(drift,cedar,'Creek • driftwood',mid-w-3,mid+w+3)
    }
    geo.attributes.flow.array.set(flow)
    emit(stones,stone,'Channel stones',mid-w-3,mid+w+3)
  }
 // Two interpretive overlooks. The downhill channel has a bed shared by
 // the terrain, water and rocks, and the same profile on the way home.
 for(const [at,drop] of falls25)for(const dir of [1,-1]){
  const mid=dir>0?at:10200-at,p=[],uv=[],ix=[],flow=[],stones=batch()
  const N=23,rows=309
  function site(t,v){
   const s=at+t,d=dir>0?s:10200-s
   const u=rill25(t)+v*(2.17+.33*cos(t*.82))
   return [path(-d)+dir*u,fallHeight25(at,t,drop),-d]
  }
  for(let i=0;i<rows;i++){
   const t=-21+i*42/(rows-1)
   const slope=fallHeight25(at,t+.16,drop)-fallHeight25(at,t-.16,drop)
   for(let j=0;j<N;j++){
    const v=j*2/(N-1)-1,pt=site(t,v)
    pt[1]+=.031*cos(t*5+v*8)+.043*sin(v*6+t*2.6)
    const density=min(1,.18+abs(slope)*3+.27*sin(t*3+v*5)+.32*cos(v*7-t)+.47*abs(v)**6)
    p.push(...pt);uv.push(24-t,v*2.1);flow.push(density,abs(v),dir*min(.68,slope))
    if(i&&j){const k=i*N+j;ix.push(k-N-1,k-1,k,k-N-1,k,k-N)}
   }
  }
  const geo=new T.BufferGeometry()
  for(const [k,a,n] of [['position',p,3],['flow',flow,3],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(a,n))
  geo.setIndex(ix);geo.computeBoundingSphere()
  add(new T.Mesh(geo,riverMat),'Falls • '+mid,mid-21,mid+21)
  let st=at*392
  const roll=()=>((st=(Math.imul(st,1664525)+1013904223)>>>0)/4294967296)
  for(let i=0;i<345;i++){
   const t=roll()*40-20,v=(roll()<.5?-1:1)*(i<262?.9+roll()*.45:roll())
   const [x,y,z]=site(t,v),r=.15+roll()**2*(i<262?1.14:.51)
   const light=.27+.49*roll(),angle=roll()*6.28
   for(let j=0;j<facet.count;j++){
    const A=facet.getX(j),B=facet.getY(j),C=facet.getZ(j),k=stones.p.length/3
    const moss=max(0,B)*.35*abs(v)
    stones.p.push(x+dir*r*(A*cos(angle)-C*sin(angle)),y+r*(B*.83-.16),z+dir*r*(A*sin(angle)+C*cos(angle)))
    stones.c.push(light*(1-moss*.63),light*(1+moss*.18),light*(1-moss))
    stones.uv.push((A+.31*B)*r,(C+.57*B)*r)
    stones.ix.push(k)
   }
  }
  emit(stones,stone,'Falls • wet ledges',mid-22,mid+22)
 }
  // A single lettered face on a timber backing. The return has its own signs.
  const labels=[
    [4,'LAKE 22','TRAIL   702'],[91,'HEMPLE','CREEK'],[946,'TWENTYTWO','CREEK'],[1115,'LOWER FALLS','LAKE 22   ·   702'],
    [1604,'LAKE 22','SWITCHBACKS'],[2019,'UPPER FALLS','LAKE 22   ·   702'],[2401,'TALUS SLOPE','LAKE 22   ·   702'],
    [3376,'UPPER FOREST','LAKE 22   ·   702'],[3792,'WETLANDS','BOARDWALK'],[4196,'LAKE 22','SHORE LOOP'],
    [4565,'WEST SHORE','LAKE 22'],[5201,'SOUTH SHORE','PILCHUCK CIRQUE'],[5343,'EAST SHORE','BOARDWALK'],
    [5976,'LAKE 22','RETURN   ·   702'],[6408,'FOREST','RETURN   ·   702'],[6810,'TALUS SLOPE','RETURN   ·   702'],
    [7770,'CEDAR FOREST','RETURN   ·   702'],[9217,'TWENTYTWO','CREEK'],[10089,'HEMPLE','CREEK'],[10197,'TRAILHEAD','LAKE 22   ·   702']
  ]
  const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=1280
  const ctx=atlas.getContext('2d')
  for(let i=0;i<labels.length;i++){
    const [d,name,subtitle]=labels[i],x=(i%4)*512,y=(i>>2)*256
    ctx.fillStyle='#342414';ctx.fillRect(x,y,512,256)
    for(let j=0;j<500;j++){
      ctx.fillStyle=rnd()>.5?'rgba(153,102,69,.14)':'rgba(7,12,5,.14)'
      const l=rnd()*448
      ctx.fillRect(x+l,y+3+rnd()*246,min(506-l,rnd()*263),rnd()*4)
    }
    ctx.strokeStyle='#a58a5c';ctx.lineWidth=3;ctx.strokeRect(x+14,y+15,484,225)
    for(const cx of [26,486])for(const cy of [27,229]){
      ctx.beginPath();ctx.fillStyle='#191715';ctx.arc(x+cx,y+cy,6,0,PI*2);ctx.fill()
    }
    ctx.textAlign='center'
    ctx.font='bold 26px Arial';ctx.fillStyle='#dcbb84'
    ctx.fillText((d/1000).toFixed(1)+' KM   /   '+Math.round(grade(-d)+journey25.points[0][3])+' M',x+256,y+46,350)
    for(const [str,baseline,size,tint] of [[name,133,70,'#f5e7be'],[subtitle,202,46,'#dbc68d']]){
      ctx.font='bold '+size+'px Arial'
      ctx.fillStyle='#1d1209';ctx.fillText(str,x+256,y+baseline-3,442)
      ctx.fillStyle=tint;ctx.fillText(str,x+256,y+baseline,442)
    }
  }
  const face=new T.CanvasTexture(atlas);face.colorSpace=T.SRGBColorSpace;face.anisotropy=4
  const paint=new T.MeshLambertMaterial({map:face,vertexColors:true})
  labels.forEach(([d,name,sub],i)=>{
    const left=path(-d)-2.28,right=path(-d)+2.28
    const x=(d>4200&&d<6000||abs(ground(right,-d)-grade(-d))<=abs(ground(left,-d)-grade(-d)))?right:left
    const y=ground(x,-d),level=max(y+.86,grade(-d)+1.14),wood=batch(),sign=batch()
    beam(wood,[x,min(y,level-.39)-.22,-d],[x,level+.19,-d],.125,.14,timber)
    beam(wood,[x-.588,level,-d+.102],[x+.588,level,-d+.102],.07,.54,timber)
    const u=i%4*.25+.001,v=1-(i>>2)*.2-.001
    {
      const point=(a,b)=>[x+a*.584,level+b*.266,-d+.139]
      quad(sign,point(-1,-1),point(1,-1),point(1,1),point(-1,1),[1,1,1],[u,v-.198,u+.248,v-.198,u+.248,v,u,v])
    }
    emit(sign,paint,name+' • lettering',d,d)
    emit(wood,cedar,name+' • post',d,d)
  })
  // Split cedar at the trailhead. A slatted cap, raised foundation and
  // twin posts frame the existing sign without changing the atlas.
  for(const d of [4,10197]){
   const center=items.find(([m,a])=>a===d&&m.name.endsWith('lettering'))[0].geometry.boundingSphere.center
   const {x,y,z}=center,b=batch()
   for(const s of [-1,1]){
    const u=x+s*.676
    beam(b,[u,min(y-.56,ground(u,z)-.31),z-.14],[u,y+.48,z-.14],.16,.16,timber)
    beam(b,[u,y+.35,z-.49],[u,y+.35,z+.25],.09,.09,timber)
    beam(b,[u,y+.08,z-.12],[u,y+.365,z+.19],.073,.073,timber)
    for(let i=0;i<8;i++){
     const t=x-.923+i*.23
     beam(b,[t,y+.60,z-.13],[t,y+.41,z-.13+s*.48],.24,.048,scale(timber,.54+.24*rnd()))
    }
   }
   beam(b,[x-.99,y+.62,z-.13],[x+.99,y+.62,z-.13],.12,.075,[.61,.65,.38])
   emit(b,cedar,'Trail 702 • shingled cap',d,d)
  }
  // Rest pads are on the hiker's left. Keep the foot lane and the sight
  // line over the seat clear. Sink each leg into its own patch of ground.
  for(const d of restSites25){
   const b=batch(),rail=u=>[path(-d+u)-1.96,-d+u]
   let top=grade(-d)+.44
   for(let k=-5;k<=5;k++){
    const [x,z]=rail(.2*k)
    top=max(top,ground(x,z)+.23)
   }
   for(const s of [-1,1]){
    const [x,z]=rail(s*.68)
    for(const u of [-.116,.116])beam(b,[x+u,ground(x+u,z)-.34,z],[x+u,top-.08,z],.123,.141,scale(timber,.70))
    beam(b,[x-.24,top-.113,z],[x+.24,top-.113,z],.14,.107,scale(timber,.83))
   }
   for(const u of [-.15,0,.15]){
    const [x,z]=rail(-.99),[X,Z]=rail(.99)
    beam(b,[x+u,top-.04,z],[X+u,top-.04,Z],.142,.08,scale(timber,1.23-.23*abs(u)))
   }
   emit(b,cedar,'Split cedar • rest',d-1,d+1)
  }
  // Cylindrical contact surfaces, measured vertically from the same
  // undisturbed tread that drives the rig. Mirror them on the descent.
  function obstruction(d,high,dir){
   const b=batch(),base=path(-d),z=-d,steps=36,N=12
   const h=u=>high?ground(base+dir*min(1.38,max(-1.38,u)),z)+1.648+.033*sin(3*u+(dir>0?d:10200-d))+.38*max(0,u-1.44):ground(base+dir*u,z)+.091-.245*deck25.step(.80,1.24,u)
   function point(i,j){
    const u=5.4*(i/steps-.5),a=j*2*PI/N
    const r=high?(.093-.022*u)*(1-.82*deck25.step(1.48,2.7,u)):.149
    return [base+dir*u,h(u)+r*cos(a),z+dir*r*sin(a)]
   }
   for(let i=0;i<steps;i++)for(let j=0;j<N;j++){
    const a=i*.083,t=j/N
    quad(b,point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),
      scale(high&&cos((j+.5)*2*PI/N)>.55?[.74,1.18,.47]:[.89,.87,.74],.97+.27*cos((j+.5)*2*PI/N)+.12*sin(i*.59)),
      [t,a,t,a+.083,t+1/N,a+.083,t+1/N,a])
   }
   if(high){
    const x=base-dir*2.54
    beam(b,[x,h(-2.54)-.74,z],[x+.76*dir,h(-1.78),z],.12,.10,timber)
   }
   for(let i=0;i<10;i++){
    const u=high?-.24*i+.9:(i%2?1:-1)*(1.79+.08*i),x=base+dir*u
    const y=h(u),s=i%2?1:-1,m=.17+.13*sin(i*41+d)
    const end=[x+m*dir,y+.12+m*.61,z+s*(.08+m)*dir]
    beam(b,[x,y,z],end,.029,.032,scale(timber,.74))
    if(high){
     beam(b,end,[x+(m+.21)*dir,y+.17+m,z+s*(.04+1.3*m)*dir],.012,.013,timber)
     beam(b,end,[x+(m+.06)*dir,y+.18+m*.62,z+s*(.17+1.6*m)*dir],.011,.01,timber)
    }
   }
   emit(b,cedar,high?'Overhanging cedar':'Fallen cedar',d-.4,d+.4)
  }
  obstruction(997,false,1)
  if(typeof logs30!=='undefined'){
   for(const dir of [-1,1]){
    for(const d of logs30)obstruction(dir>0?d:10200-d,false,dir)
    for(const d of branches30)obstruction(dir>0?d:10200-d,true,dir)
   }
  }
  // Driftwood protrudes from the strand at the outlet and the west
  // shore lookout. Embed the roots in the bank above the water plane.
  for(const d of [4216,4245,4564,5205,5757,5971]){
   const b=batch(),level=grade(-4200)-.8
   for(let i=0;i<3;i++){
    // Radius tapers toward the submerged end. Extend under the beach
    // rather than starting at the trail surface, several metres above.
    const a=-d+i*1.25,s=path(a)-1.94-2.55*shore31(-a),len=8+rnd()*4+max(0,grade(a)-level-.75)
    const end=a-2.7+5.4*rnd(),width=.086+.134*rnd(),h=level+.09*rnd()
    function point(j,k){
     const f=j/12,t=2*PI*k/9,r=width*(1-.44*f)*(.95+.07*sin(k*23+i))
     return [s-f*len,h-.23*f+.065*sin(8*f+i)+r*cos(t),a+f*(end-a)+.091*sin(4*f)+r*sin(t)]
    }
    for(let j=0;j<12;j++)for(let k=0;k<9;k++){
     const u=k/9,v=j*.43
     quad(b,point(j,k),point(j+1,k),point(j+1,k+1),point(j,k+1),scale(timber,.72+.39*cos(u*2*PI)),
      [u,v,u,v+.43,u+1/9,v+.43,u+1/9,v])
    }
    for(let j=4;j<11;j+=2){
     const p=point(j,0)
     beam(b,p,[p[0]-.36,p[1]+.29*rnd(),p[2]+.66*(rnd()-.5)],.029,.038,timber)
    }
   }
   emit(b,cedar,'Waterline • driftwood',d-5,d+5)
  }
  // Keep the bridge deck fixed and vary the stage beneath it. The offsets
  // stay below the lowest crossbeams even at full flow. Backtracking uses
  // the corresponding reach on the opposite side of the path.
  const rivers=items.filter(([mesh])=>mesh.material===riverMat&&mesh.name.startsWith('Creek water'))
  return function update(distance,elapsed,runoff=0){
    for(const [mesh,lo,hi] of rivers){
      mesh.position.y=runoff*(hi-lo>12?.255:hi-lo>7?.12:.076)
    }
    cedar.shininess=41+25*max(runoff,deck25.step(.035,.067,density.value))
    clock.value=elapsed;density.value=scene.fog?.density||.04
    if(scene.fog?.color)mist.value.copy(scene.fog.color)
    for(const [mesh,lo,hi] of items){
     const sign=lo===hi
     // Signs face the hiker. As the camera passes behind a sign, keep
     // the pack and both sets of feet visible on screen.
     mesh.visible=distance>=lo-64&&distance<=hi+64
     if(mesh.visible&&mesh.name==='Overhanging cedar'&&typeof cam!=='undefined'&&occludes30((lo+hi)*.5,distance,cam.position.z))mesh.visible=false
     if(sign&&mesh.visible&&distance>lo-.06&&typeof cam!=='undefined'&&cam.position.z> -lo){
       const dx=mesh.geometry.boundingSphere.center.x-cam.position.x
       const dz=-lo-cam.position.z
       if(dx*dx+dz*dz<16)mesh.visible=false
     }
    }
  }
}
