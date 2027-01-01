// Flow follows the local fall line, with minima at 15 and 90 m. Store turbulence on a fixed
// channel mesh, so spray and eddies stay put while the water moves.
function makeCreek(scene, ground, path, grade, length=60) {
  const T = THREE, { sin, cos, min, max, abs, pow, exp, PI } = Math;
  let seed = 93376;
  function rand() {
    seed = Math.imul(seed, 1664525) + 1013904223 | 0;
    return (seed >>> 0) / 4294967296;
  }
  const center = z => path(z) + 5.7;
  // Suppress tread-scale ripples in the stream surface. The sampled
  // terrain descends toward the lower basin from both approaches.
  const level = z => grade21(z) - 1.32;
  const clamp = x => max(0,min(x,1));
  const base = [new T.IcosahedronGeometry(1,0), new T.IcosahedronGeometry(1,1)];
  const rp=[], rn=[], rc=[], ru=[], wakes=[];
  const a = new T.Vector3(), b = new T.Vector3(), normal = new T.Vector3();
  function rock(u,z,r,bank){
    const x=center(z)+u, h=level(z), floor=ground(x,z);
    const y = bank ? max(floor-r*.14,min(h-r*.22,floor+r*.27)) : h-r*(.10+rand()*.26);
    const foundation=max(0,y-floor+.12-r*.48);
    const aspect=.54+.44*rand(), depth=.65+.45*rand();
    const phi=6.28*rand(), cp=cos(phi), sp=sin(phi);
    const g=base[+(r>.19)].attributes.position;
    const tint=.64+.4*rand(), moss=bank && rand()<.68;
    if(r>.21 && abs(u)<2) wakes.push([u,z,r]);
    for(let i=0;i<g.count;i+=3) {
      let j=rp.length;
      for(let k=i;k<i+3;k++){
        const vx=g.getX(k), vy=g.getY(k), vz=g.getZ(k);
        // Clip the apex and skew the fracture planes.
        const skew=1+.112*sin(vx*6+vy*7+vz*4+phi);
        const dx=r*skew*(vx+.13*vy), dz=r*depth*skew*vz;
        const dy=r*aspect*skew*(min(.81,vy)+.14*vx)-foundation*clamp(-vy*2.9);
        rp.push(x+cp*dx-sp*dz,y+dy,z+sp*dx+cp*dz);
      }
      a.fromArray(rp,j+3); b.fromArray(rp,j+6); normal.fromArray(rp,j);
      a.sub(normal); b.sub(normal); normal.crossVectors(a,b).normalize();
      const {x:nx,y:ny,z:nz}=normal;
      const up=abs(ny)>max(abs(nx),abs(nz));
      for(let k=j;k<j+9;k+=3) {
        // Soften the granite edges without smoothing away the fracture planes.
        const px=rp[k]-x,py=rp[k+1]-y,pz=rp[k+2]-z;
        const bevel=.58/max(.001,Math.hypot(px,py,pz));
        normal.set(nx+px*bevel,ny+py*bevel,nz+pz*bevel).normalize();
        rn.push(normal.x,normal.y,normal.z);
        ru.push(.59*rp[k+(!up && abs(nx)>abs(nz) ? 2:0)], .59*rp[k+(up ? 2:1)]);
        const wet=clamp((rp[k+1]-level(rp[k+2]))*4.5), bright=tint*(.22+.51*wet);
        const green=moss ? wet*clamp((ny+.18)*1.4) : 0;
        rc.push(bright*(.66-.06*green),bright*(.89+.19*green),bright*(1.34-.85*green));
      }
    }
  }
  for(let z=-71.6;z<5.9;z+=.61+rand()*.46){
    for(let side of [-1,1]){
      rock(side*(1.42+rand()*.86),z,.28+pow(rand(),2)*.76,true);
      for(let n=0;n<4;n++) rock(side*(1.28+rand()*1.1),z+rand()*.56,.055+.13*rand(),true);
    }
    if(rand()<.83) rock((rand()-.5)*2.83,z,.29+.51*rand(),false);
  }
  function chute(u,z){
    return (z+1.2)*1.39+.66*sin(u*2+z*.43)+.31*sin(z*.83);
  }
  for(let z=-68;z<6;z+=4.52) {
    for(let i=0;i<3;i++) {
      const u=rand()*2.8-1.4;
      rock(u,z-(chute(u,z)-Math.round(chute(u,z)/(2*PI))*2*PI)/1.39,.23+.23*rand(),false);
    }
  }
  // Build the downstream reach first. The RNG state for water noise and
  // spray is independent of any further reaches added above the trailhead.
  const noiseSeed=seed, chunks=[];
  function closeReach(){
    chunks.push([rp,rn,rc,ru].map(a=>Float32Array.from(a)));
    rp.length=rn.length=rc.length=ru.length=0;
  }
  closeReach();
  // Feed the same range culler as the trail. No texture, simulation or
  // collision allocation occurs while the player moves between reaches.
  const span=length>60?length+24:72;
  for(let start=72;start<span;start+=60){
    const end=min(span,start+60);
    seed=93376+start*931;
    for(let s=start+.36;s<end;s+=.62+rand()*.47){
      const z=-s, chasm=.5+.5*sin(s*.12+sin(s*.3));
      for(const side of [-1,1]){
        if(side===-1 && abs(s-146.7)<1.24)continue;
        rock(side*(1.39+rand()*.84),z,.25+pow(rand(),2)*(.54+.31*chasm),true);
        for(let j=0;j<4;j++)rock(side*(1.28+rand()*1.1),z+rand()*.58,.055+.13*rand(),true);
      }
      if(rand()<.63+.28*chasm)rock((rand()-.5)*2.8,z,.25+(.42+.22*chasm)*rand(),false);
    }
    for(let s=start+1.52;s<end;s+=4.52){
      for(let i=0;i<3;i++){
        const u=rand()*2.8-1.4,q=chute(u,-s);
        rock(u,-s-(q-Math.round(q/(2*PI))*2*PI)/1.39,.22+.26*rand(),false);
      }
    }
    closeReach();
  }
  seed=noiseSeed;
  base.forEach(g=>g.dispose());
  function geometry(attrs){
    const geo=new T.BufferGeometry();
    for(const [key,values] of Object.entries(attrs))
      geo.setAttribute(key,new T.BufferAttribute(values instanceof Float32Array?values:Float32Array.from(values),key==='uv'?2:3));
    return geo;
  }
  function join(k){
    if(chunks.length===1)return chunks[0][k];
    const out=new Float32Array(chunks.reduce((n,c)=>n+c[k].length,0));let i=0;
    for(const c of chunks){out.set(c[k],i);i+=c[k].length;c[k]=null}
    return out;
  }
  const stones=new T.Mesh(geometry({position:join(0),normal:join(1),color:join(2),uv:join(3)}),
      new T.MeshPhongMaterial({map:tex('rock'),normalMap:tex('rockN'),normalScale:new T.Vector2(.51,.51),vertexColors:true,specular:0x485455,shininess:42}));
  stones.receiveShadow=true;
  stones.name='Creek • granite';
  scene.add(stones);
  // Lookup turbulence sources once per metre rather than testing the whole
  // watercourse at every cross-section. Preserve local wake ordering.
  const byMetre=new Map();
  for(const wake of wakes){
    for(let k=Math.floor(wake[1]-2.5);k<=Math.floor(wake[1]+2.5);k++){
      if(!byMetre.has(k))byMetre.set(k,[]);
      byMetre.get(k).push(wake);
    }
  }
  const pos=[], flow=[], deflection=[], uv=[], index=[];
  const cols=23, rows=1+(span+6)*6;
  for(let i=0;i<rows;i++){
    const z=-span+i/6, x=center(z), y=level(z);
    const speed=clamp(abs(level(z-2.8)-level(z+2.8))*.75);
    const chutePower=.08+.92*speed, downstream=z<-90||z>=-30&&z< -15?1:-1;
    const near=(byMetre.get(Math.floor(z))||[]).filter(w=>abs(w[1]-z)<2.5);
    for(let j=0;j<cols;j++){
      const u=(j/(cols-1)-.5)*4.22;
      const angle=chute(u,z);
      const drop=pow(max(0,cos(angle-.46)),4);
      let churn=drop*.36, crest=0, contact=0, lateral=0, swirl=0;
      for(const [wx,wz,r] of near) {
        const dx=(u-wx)/r, dz=(z-wz)*downstream/r;
        // The pressure face splits the current. A pair of opposing curls
        // reforms behind each boulder, leaving a longer aerated tail.
        const wake=exp(-dx*dx*1.06-(dz-1.39)**2*.74);
        const split=exp(-dx*dx*.86-dz*dz*.88);
        lateral+=dx*(split*1.19-wake*.61);
        swirl+=dx*wake;
        // Aeration gathers along the shoulders, leaving recessed, dark
        // water immediately behind the rock before the trails recombine.
        const shoulder=exp(-((abs(dx)-.91)**2)*6.4-dz*dz*.85);
        churn=max(churn,wake*.63,shoulder*.79,split*.31);
        contact=max(contact,exp(-.77*(dx*dx+dz*dz)));
        crest+=exp(-dx*dx*.81-(dz+.7)**2*.9)*.052;
      }
      const elevation=-.098*sin(angle)-.042*sin(angle*2)+crest+.024*sin(u*6+z*4);
      pos.push(x+u,y+elevation*chutePower,z);
      uv.push(u,-abs(z+90)+2*max(0,min(15,z+30)));
      deflection.push(max(-1,min(1,lateral)),max(-1,min(1,swirl)),contact);
      flow.push(clamp(churn)*(.22+.78*speed),max(clamp((abs(u)-1.19)*1.2),clamp(contact*1.37)),drop*chutePower);
      if(i && j) {
        const v=i*cols+j;
        index.push(v-cols-1,v-1,v,v-cols-1,v,v-cols);
      }
    }
  }
  const waterGeo=geometry({position:pos,uv,flow,deflection});
  waterGeo.setIndex(index);
  // Tileable multi-scale noise. One channel per independent wave field.
  const size=256, pixels=new Uint8Array(4*size*size);
  for(let ch=0;ch<3;ch++) {
    const field=new Float32Array(size*size);
    for(let n=8,amp=.43;n<=128;n*=2,amp*=.6) {
      const cells=Float32Array.from({length:n*n},rand);
      for(let y=0;y<size;y++) for(let x=0;x<size;x++){
        const fx=x*n/size, fy=y*n/size;
        const x0=fx|0,y0=fy|0,x1=(x0+1)%n,y1=(y0+1)%n;
        let tx=fx-x0, ty=fy-y0;
        tx*=tx*(3-2*tx); ty*=ty*(3-2*ty);
        const low=cells[y0*n+x0]*(1-tx)+cells[y0*n+x1]*tx;
        const high=cells[y1*n+x0]*(1-tx)+cells[y1*n+x1]*tx;
        field[y*size+x]+=amp*(low*(1-ty)+high*ty);
      }
    }
    for(let i=0;i<field.length;i++)pixels[4*i+ch]=255*field[i];
  }
  const noise=new T.DataTexture(pixels,size,size);
  noise.wrapS=noise.wrapT=T.RepeatWrapping;
  noise.generateMipmaps=true; noise.minFilter=T.LinearMipmapLinearFilter;
  noise.magFilter=T.LinearFilter; noise.needsUpdate=true;
  const water=new T.ShaderMaterial({
    fog:true,transparent:true,depthWrite:false,side:T.FrontSide,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog), t:{value:0}, waves:{value:noise}},
    vertexShader:`
      #include <fog_pars_vertex>
      uniform float t;
      attribute vec3 flow,deflection;
      varying vec2 local;
      varying vec3 eddy;
      varying vec3 eyeWater;
      varying vec3 froth;
      void main(){
        local=uv;
        froth=flow;
        eddy=deflection;
        vec3 p=position;
        p.y+=(.012+.037*flow.x)*sin(uv.y*8.-t*9.+sin(uv.x*8.))*cos(uv.x*7.-t*2.);
        eyeWater=cameraPosition-p;
        vec4 mvPosition=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      #include <fog_pars_fragment>
      uniform float t;
      uniform sampler2D waves;
      varying vec2 local;
      varying vec3 eddy;
      varying vec3 eyeWater;
      varying vec3 froth;
      void main(){
        vec2 st=local;
        vec3 curls=texture2D(waves,st*.23-vec2(.011,.12)*t).rgb;
        float turn=eddy.y*sin(4.1*t+st.y*4.7+curls.g*4.);
        st.x+=(curls.x-.5)*.36+.055*sin(st.y*2.)-.21*eddy.x+.19*turn;
        st.y+=.16*turn+.3*eddy.z+.32*(curls.z-.5);
        vec3 rolls=texture2D(waves,vec2(st.x*.57,(st.y-t*1.14)*.46)).rgb;
        vec3 fizz=texture2D(waves,vec2(st.x*2.24,(st.y-t*1.53)*1.64)+rolls.rg*.29).rgb;
        float strength=froth.x+.32*froth.z;
        float breakup=(rolls.g-.49)*1.64+(fizz.b-.49)*1.38;
        float foam=smoothstep(.34,.82,strength+breakup)*smoothstep(.045,.45,strength);
        float streak=smoothstep(.68,.84,rolls.g*.76+fizz.x*.34);
        foam=clamp(foam+.36*streak*(.13+strength),0.,1.);
        // Lacy foam collects where rock wakes meet the main current.
        float lace=smoothstep(.53,.71,fizz.r+.20*turn-.13*rolls.g);
        foam=mix(foam,foam*(.83+.17*lace)+.37*lace*strength,smoothstep(.18,.62,strength));
        foam=clamp(foam,0.,1.);
        // Cool skylight and broken warm highlights from the upstream right.
        vec3 V=normalize(eyeWater);
        vec2 chop=(rolls.rb-.5)*1.47+(fizz.rg-.5)*.94;
        vec3 N=normalize(vec3(chop.x-.33*eddy.x,1.,.16+.41*froth.z+chop.y));
        vec3 H=normalize(V+vec3(.625,.625,-.469));
        float glint=max(0.,dot(N,H));
        glint*=glint; glint*=glint; glint*=glint;
        glint*=glint; glint*=glint; glint*=glint;
        float grazing=1.-clamp(dot(N,V),0.,1.);
        float sky=smoothstep(.30,.81,.53*curls.g+.38*rolls.b+.31*chop.y+.23*grazing);
        vec3 deep=mix(vec3(.006,.020,.018),vec3(.024,.064,.059),rolls.x);
        float pool=1.-smoothstep(.04,.6,strength);
        vec3 col=mix(deep,vec3(.32,.417,.46),.023+sky*(.20-.095*pool+.33*grazing*grazing));
        col+=vec3(.49,.49,.45)*glint*(.17+.74*fizz.b);
        col=mix(col,vec3(.77,.88,.95)*(.32+fizz.g*.85+.23*rolls.b),foam);
        col*=1.-.76*froth.y;
        float bank=1.-smoothstep(1.78,2.1,abs(local.x));
        gl_FragColor=vec4(col,bank*min(.97,.71+.19*sky+.27*foam+.14*froth.y));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });
  const mesh=new T.Mesh(waterGeo,water);
  mesh.name='Creek • current';
  scene.add(mesh);
  // Only aerated crests launch droplets. Store launch parameters once,
  // letting the vertex shader integrate each short arc in world metres.
  const spray=[],launch=[],spraySeed=seed;
  const sprayStarts=new Int32Array(rows+1);
  for(let i=0;i<flow.length;i+=3){
    if(i%(3*cols)===0){
      sprayStarts[i/(3*cols)]=spray.length/3;
      if(pos[i+2]===-72)seed=spraySeed;
    }
    if(flow[i]<.57||flow[i+1]>.88||rand()>.38)continue
    for(let k=0;k<3;k++){
      spray.push(pos[i]+(rand()-.5)*.19,pos[i+1],pos[i+2]+rand()*.14)
      launch.push(rand(),.82+rand()*1.16,rand()-.5)
    }
  }
  const drops=new T.Points(geometry({position:spray,launch}),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{t:water.uniforms.t},
    vertexShader:`
      attribute vec3 launch;
      uniform float t;
      varying float opacity;
      void main(){
        float age=fract(t*(1.03+launch.x*.82)+launch.x*12.);
        float dt=age*launch.y*.204;
        vec3 pt=position+vec3(launch.z*dt,dt*(launch.y-4.905*dt),dt*(position.z< -90.||(position.z>=-30.&&position.z< -15.)?.92:-.92));
        float dist=length(pt-cameraPosition);
        opacity=(1.-smoothstep(7.,15.,dist))*.47*4.*age*(1.-age);
        gl_PointSize=clamp(11.*launch.y/max(1.,dist),1.,3.);
        gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
      }`,
    fragmentShader:`
      varying float opacity;
      void main(){
        gl_FragColor=vec4(.83,.91,.95,opacity*(1.-smoothstep(.09,.49,length(gl_PointCoord-.5))));
      }`
  }))
  drops.name='Creek • crest spray';drops.renderOrder=4;scene.add(drops)
  sprayStarts[rows]=spray.length/3;
  // The shader reaches zero opacity at 15 m. Pad for ballistic drift.
  drops.onBeforeRender=(_renderer,_scene,camera)=>{
    const row=(camera.position.z+span)*6;
    const start=sprayStarts[max(0,min(rows,Math.floor(row-102)))];
    const stop=sprayStarts[max(0,min(rows,Math.ceil(row+102)))];
    drops.geometry.setDrawRange(start,stop-start);
  };
  return seconds=>{water.uniforms.t.value=seconds;};
}
