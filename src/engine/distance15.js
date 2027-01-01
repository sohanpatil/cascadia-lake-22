// Far ridges and illumination occupy RG. The near hemlock silhouettes in
// B occupy a world-space shell around the trail. Both layers share one
// texture, weather response and projection in the terrain and sky passes.
function ridge15(T,scene,cam){
  const canvas=document.createElement('canvas'),W=4096,H=1024,skyline=599;
  canvas.width=W; canvas.height=H;
  const base=canvas.getContext('2d',{alpha:false});
  let ctx=base,near=null;
  let seed=7731;
  const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const {sin,cos,PI,pow}=Math;
  const blank=ctx.createLinearGradient(0,0,0,H);
  blank.addColorStop(0,'#00ed00');blank.addColorStop(.25,'#00af00');
  blank.addColorStop(.48,'#004300');blank.addColorStop(.69,'#000000');
  blank.addColorStop(1,'#000000');
  ctx.fillStyle=blank;ctx.fillRect(0,0,W,H);
  // Each contour tiles exactly. Elevation rises up-trail (-Z) and falls
  // away on the eastern drainage (+X). Overlapping ridges shear apart.
  function land(x,l){
    // Inverse of the diamond projection used in the shader. Only
    // the contour generator needs an angle, once during construction.
    const q=4*(x/W-.5),d=Math.abs(q);
    const a=Math.atan2(Math.sign(q)*Math.min(d,2-d),1-d);
    return skyline+33*l-(105-7*l)*cos(a)+73*sin(a)
      +34*sin(3*a+l*1.47)+15*sin(7*a+l*.71)+8*cos(17*a+l*2.5)+4*sin(37*a-l);
  }
  function ink(d){
    const v=Math.round(255*d);
    return near?'rgb(0,0,'+v+')':'rgb('+v+',0,0)';
  }
  for(let l=0;l<4;l++){
    if(l===3){
      near=document.createElement('canvas');near.width=W;near.height=H;
      ctx=near.getContext('2d',{alpha:false});
    }
    const density=[.19,.33,.48,.62][l];
    const height=[95,161,279,433][l];
    const count=[353,202,125,73][l];
    ctx.fillStyle=ink(density*.79);
    ctx.beginPath();ctx.moveTo(0,H);
    for(let x=0;x<=W;x+=4)ctx.lineTo(x,land(x,l));
    ctx.lineTo(W,H);ctx.closePath();ctx.fill();
    ctx.lineCap='round';
    for(let i=0;i<count;i++){
      const x=(i+.92*roll())*W/count,foot=land(x,l)+6;
      const h=height*(.59+.57*roll())*(1+.095*cos(x*.028));
      const top=foot-h,lean=h*(roll()-.5)*.119,rad=h*(.004+.007*roll());
      const fir=roll()<.42,snag=roll()<.088&&l>0;
      const width=h*(fir?.084+.054*roll():.117+.052*roll());
      const tier=snag?6:9+3*l;
      const tone=density*(.84+.28*roll()),curve=h*(roll()-.5)*.033;
      const baseState=seed;
      const shift=x<width*2?-1:x>W-width*2?1:0;
      for(let copy=0;copy<=(shift?1:0);copy++){
        seed=baseState;
        const X=x-copy*W*shift;
        const trunk=t=>X+lean*(1-t)+curve*sin(t*PI);
        const shade=ctx.createLinearGradient(0,top,0,foot);
        shade.addColorStop(0,ink(.84*tone));
        shade.addColorStop(.37,ink(tone));
        shade.addColorStop(.74,ink(.86*tone));
        shade.addColorStop(1,ink(.59*tone));
        ctx.fillStyle=shade;ctx.strokeStyle=shade;ctx.beginPath();
        ctx.moveTo(X-rad,foot);
        for(let j=6;j>=0;j--)ctx.lineTo(trunk(j/7)-rad*j/7-.38,top+h*j/7);
        for(let j=0;j<=7;j++)ctx.lineTo(trunk(j/7)+rad*j/7+.38,top+h*j/7);
        ctx.closePath();ctx.fill();
        const crown=snag?.71:fir?.53+.27*roll():.39+.3*roll();
        // Woody scaffolding and drooping sprays are separate strokes.
        // Leave gaps both within and between whorls for the farther trees.
        ctx.beginPath();
        for(const side of [-1,1]){
          for(let k=1;k<=tier;k++){
            const t=(k-.8*roll())*crown/tier;
            if(k>4&&roll()<.15)continue;
            const root=trunk(t),y=top+h*t;
            const span=width*(.45+.69*roll())*pow(t/crown,fir?.73:.51)*(snag?.42:1);
            const droop=span*((fir?.07:.22)+.48*roll());
            const sag=(fir?.31:.56)*span;
            const yy=f=>y+droop*f+sag*f*(1-f);
            ctx.moveTo(root,y);
            ctx.quadraticCurveTo(root+side*span*.52,y+.5*(droop+sag),root+side*span,yy(1));
            if(snag)continue;
            const n=3+l*2;
            for(let j=0;j<n;j++){
              const f=(j+roll())/n;
              const len=(.18+.39*roll())*width*(.45+.55*t/crown)*(1-.61*f);
              const start=root+side*f*span,alt=yy(f);
              const dx=side*len*(.21+.55*roll()),dy=len*(fir?.28:.54)+len*.61*roll();
              ctx.moveTo(start,alt);
              ctx.lineTo(start+dx*.71,alt+dy*.26);
              ctx.lineTo(start+dx,alt+dy);
              if(l>1){
                for(let m=1;m<=3;m++){
                  const a=.24*m,s=(m%2?1:-1)*len*(.13+.17*roll());
                  ctx.moveTo(start+dx*(.6+.4*a),alt+dy*a);
                  ctx.lineTo(start+dx*(.6+.4*a)+s,alt+dy*(a+.17+roll()*.26));
                }
              }
            }
          }
          if(l>1)for(let j=0;j<6;j++){
            const t=crown+(1-crown)*roll()*.77;
            const len=side*width*(.08+.27*roll());
            ctx.moveTo(trunk(t),top+h*t);
            ctx.lineTo(trunk(t)+len,top+h*t+len*(roll()-.45));
          }
        }
        ctx.lineWidth=Math.max(.69,h*(snag?.004:.0058));
        ctx.stroke();
      }
    }
    // A ragged understory breaks the straight seam between trunks and earth.
    if(l===3){
      const saveSeed=seed
      for(let n=0;n<3800;n++){
        const x=roll()*W,y=land(x,l)+roll()*143-8
        const h=9+roll()*58
        ctx.fillStyle=ink(.24+.34*roll())
        ctx.beginPath()
        for(const shift of (x<28?[0,W]:x>W-28?[0,-W]:[0])){
          const X=x+shift
          ctx.moveTo(X,y-h)
          for(let k=1;k<=6;k++){
            const r=h*k*.027,t=y-h+k*h*.15
            ctx.lineTo(X+r,t);ctx.lineTo(X+r*.47,t-h*.04)
          }
          for(let k=6;k>=1;k--){
            const r=h*k*.026,t=y-h+k*h*.15
            ctx.lineTo(X-r,t);ctx.lineTo(X-r*.47,t-h*.12)
          }
          ctx.closePath()
        }
        ctx.fill()
      }
      seed=saveSeed
    }
    const veil=ctx.createLinearGradient(0,0,0,H);
    veil.addColorStop(0,'rgba(0,0,0,0)');veil.addColorStop(.33,'rgba(0,0,0,.02)');
    veil.addColorStop(.54,'rgba(0,0,0,.17)');veil.addColorStop(.78,'rgba(0,0,0,.06)');
    veil.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=veil;ctx.fillRect(0,0,W,H);
  }
  // Pack the nearby layer once. Additive composition only affects blue,
  // since the other two channels of the temporary canvas are zero.
  ctx=base;ctx.globalCompositeOperation='lighter';
  ctx.drawImage(near,0,0);
  ctx.globalCompositeOperation='source-over';
  near.width=near.height=1;near=null;
  // Bake the zenith/nadir transitions here rather than executing them
  // for each shaded fragment. No yaw information reaches either pole.
  const poles=ctx.createLinearGradient(0,0,0,H);
  poles.addColorStop(0,'#00ed00');
  poles.addColorStop(.22,'rgba(0,237,0,0)');
  poles.addColorStop(.76,'rgba(153,0,0,0)');
  poles.addColorStop(.94,'#990000');
  ctx.fillStyle=poles;ctx.fillRect(0,0,W,H);
  const map=new T.CanvasTexture(canvas);
  map.wrapS=T.RepeatWrapping;map.wrapT=T.ClampToEdgeWrapping;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  // Intersect each air ray with a fixed sphere. Scale into unit sphere
  // space first: the far exit is positive everywhere along the 60 m hike.
  // With the camera inside, the shell is always behind the fully fogged
  // boundary (23 m). No billboard updates, transitions or culling seams.
  const glsl=`
    uniform sampler2D ridgeMap;
    vec2 ridgeUV17(vec3 d){
      float q=d.x/max(1.0e-7,abs(d.x)+abs(d.z));
      float yaw=mix(q,mix(-2.,2.,step(0.,d.x))-q,step(0.,d.z));
      return vec2(.5+.25*yaw,.41503906+.97*d.y);
    }
    vec3 ridgeColor(vec3 ray,vec3 mist){
      vec3 dir15=normalize(ray);
      float back=max(0.,-cameraPosition.z-60.);
      vec3 origin17=(cameraPosition-vec3(0.,8.+back*.16,-30.-back))*(1./62.);
      float depth17=dot(origin17,dir15);
      float exit17=sqrt(max(.0001,1.-dot(origin17,origin17)+depth17*depth17))-depth17;
      vec2 farUV17=ridgeUV17(dir15);
      vec2 nearUV17=ridgeUV17(origin17+exit17*dir15);
      // Explicit filtering keeps both layers continuous at the panorama
      // seam and inside the terrain's nonuniform distance branch.
      #if __VERSION__ >= 300
        vec2 bands15=textureLod(ridgeMap,farUV17,1.05).rg;
        float trees17=textureLod(ridgeMap,nearUV17,clamp(.13+.64*exit17,.52,1.22)).b;
      #else
        vec2 bands15=texture2D(ridgeMap,farUV17).rg;
        float trees17=texture2D(ridgeMap,nearUV17).b;
      #endif
      float contrast15=.64+.36*smoothstep(.56,.79,mist.r);
      float near17=trees17*clamp(1.18-.24*exit17,.78,1.05);
      float depth15=max(bands15.r,near17)+.21*min(bands15.r,near17);
      return mist*(vec3(1.)-vec3(.48,.416,.437)*depth15*contrast15)+vec3(.041,.042,.039)*bands15.g*(1.-near17);
    }`;
  const color=new T.Color();
  const skyMaterial=new T.ShaderMaterial({
    uniforms:{ridgeMap:{value:map},skyMist15:{value:new T.Vector4()}},
    side:T.BackSide,depthTest:true,depthWrite:false,fog:false,toneMapped:false,
    vertexShader:`
      varying vec3 skyRay15;
      void main(){
        skyRay15=position;
        vec4 clip15=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=clip15.xyww;
      }`,
    fragmentShader:glsl+`
      varying vec3 skyRay15;
      uniform vec4 skyMist15;
      void main(){
        vec3 mist=skyMist15.rgb;
        vec3 ridge=ridgeColor(skyRay15,mist);
        gl_FragColor=vec4(mix(ridge,mist*vec3(.955,.997,.992),skyMist15.a),1.);
      }
    `
  });
  const sky=new T.Mesh(new T.SphereGeometry(1,20,12),skyMaterial);
  sky.frustumCulled=false;sky.renderOrder=99;
  sky.name='Distant hemlocks';
  // Match the terminal canopy fog in storms. Otherwise sky silhouettes
  // appear to float where the last terrain rows disappear into the fog.
  sky.onBeforeRender=()=>{
    color.copyLinearToSRGB(scene.fog.color)
    const veil=T.MathUtils.smoothstep(scene.fog.density,.023,.056)
    skyMaterial.uniforms.skyMist15.value.set(color.r,color.g,color.b,veil)
  };
  scene.add(sky);
  const fog='\n#define ridgeFog16 ridgeColor\n';
  return {map,glsl,fog};
}
