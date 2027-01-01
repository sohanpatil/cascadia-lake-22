// Lake Twenty-Two • old growth cedar and hemlock
function makeForest(scene,ground,path,finish=300) {
  let seed=73510;
  const rnd=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const range=(a,b)=>a+(b-a)*rnd(),tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
  function paint(w,h,draw) {
    const cn=document.createElement('canvas');cn.width=w;cn.height=h;
    const c=cn.getContext('2d');draw(c,w,h);
    const t=new THREE.CanvasTexture(cn);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
  }
  function line(c,x,y,u,v,s,col) {
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=s;c.strokeStyle=col;c.stroke()
  }
  const fern=typeof fernAsset!=='undefined'?null:paint(256,1024,(c,w,h)=>{
    c.translate(128,0);line(c,0,0,0,h,5,'#a1ac54');
    for(let i=0;i<52;i++)for(let s of [-1,1]){
      const t=i/52,y=25+905*t+rnd()*10,l=(.07+Math.pow(sin(Math.PI*t*.85),.84))*range(95,113);
      c.save();c.translate(0,y);c.scale(s,1);c.rotate(-.55+.38*t+rnd()*.1);
      const gr=c.createLinearGradient(0,0,l,0);
      gr.addColorStop(0,'#4b722c');gr.addColorStop(.63,'#799e39');gr.addColorStop(1,'#b8ce5f');
      c.fillStyle=gr;c.beginPath();c.moveTo(-2,0);
      c.bezierCurveTo(9,-14,l*.82,-10,l,-5);c.bezierCurveTo(l*.74,0,10,13,-2,3);c.fill();
      line(c,0,-2,l*.94,-5,1.7,'#b4cb66');
      for(let j=8;j<l*.9;j+=6)line(c,j,0,j+6,4,1,'#556e2b');
      c.restore()
    }
  });
  // A hemlock spray, with layered forks and distinct terminal shoots.
  // Keep canopy randomness independent of the established terrain layout.
  seed=528976894; // The optional fern canvas would consume 312 draws.
  const branch=paint(768,1024,(c,w,h)=>{
    c.translate(w*.5,h); c.lineCap='round';
    const tip=['#829358','#5c8051','#456941','#517249','#96a766'];
    const dark=['#1f382f','#264634','#365a39','#283f32','#3b6244'];
    function twig(x,y,dx,dy,palette){
      const len=Math.hypot(dx,dy),px=-dy/len,py=dx/len;
      line(c,x,y,x+dx,y+dy,4,palette[2]);
      const hue=palette[Math.floor(rnd()*palette.length)];
      for(let k=1;k<len;k+=2.5){
        const t=k/len,X=x+t*dx,Y=y+t*dy;
        for(let side of [-1,1]){
          const r=side*range(11,21)*(1-.65*t*t),l=range(6,15)/len;
          line(c,X,Y,X+l*dx+px*r,Y+l*dy+py*r,3.5,hue);
        }
      }
    }
    // A broken silhouette survives the low-resolution alpha mip levels:
    // preserve open sky between sprays and taper the outer shoots.
    const spine=t=>23*sin(t*6.18)*sin(t*Math.PI);
    for(let j=0;j<24;j++){
      const t=j/24;
      line(c,spine(t),-t*992,spine(t+1/24),-(t+1/24)*992,21-16*t,'#503e2b');
      line(c,spine(t)+2,-t*992,spine(t+1/24)+2,-(t+1/24)*992,7-5*t,'#62503a');
    }
    for(const side of [-1,1]){
      const sites=side>0?[.08,.19,.25,.44,.50,.57,.72,.84]:[.15,.21,.34,.38,.51,.66,.71,.79,.9];
      for(const t of sites){
        const length=range(.62,1.11)*Math.min(1,(1-t)*1.94);
        const X=spine(t),Y=-992*t,dx=side*274*length,dy=-range(79,183)*length;
        const sweep=range(32,97)*length;
        const turn=Math.atan2(dy,dx);
        const palette=rnd()<.37?dark:tip;
        for(let j=0;j<10;j++){
          const u=j*.1,v=u+.1;
          const x=X+dx*u,y=Y+dy*u+sweep*u*(1-u);
          line(c,x,y,X+dx*v,Y+dy*v+sweep*v*(1-v),8-4*u,'#484634');
          if(!j)continue;
          const angle=turn+side*(j%2?1:-1)*range(.53,1.3);
          const L=range(58,118)*(.28+.72*length)*(1-.37*u);
          twig(x,y,L*cos(angle),L*sin(angle),palette);
          twig(x,y,L*.83*cos(angle-.51*side),L*.83*sin(angle-.51*side),j%3?palette:dark);
        }
        twig(X+dx,Y+dy,side*34*length,-56*length,tip);
      }
    }
    twig(spine(.82),-.82*992,2,-162,tip);
    // Preserve the thin stem and let the tips break up the bough outline.
    // Fade the cropped needles at the edge of the atlas before mipmapping.
    c.globalCompositeOperation='destination-in'
    const fade=c.createLinearGradient(-384,0,384,0)
    for(const [t,alpha] of [[0,0],[.09,1],[.91,1],[1,0]])fade.addColorStop(t,'rgba(255,255,255,'+alpha+')')
    c.fillStyle=fade;c.fillRect(-384,-1024,768,1024)
  });
  branch.anisotropy=1;
  const oldSeed=309528295;
  // Single curved salal twig; asymmetrical waxy leaves, alternating sides.
  const shrub=paint(384,640,(c,w,h)=>{
    c.translate(192,640);
    line(c,0,0,0,-550,5,'#6a5731');
    // Curved young leaves. Paint soft edge light and a branching vein
    // network directly into this sheet so grazing views keep their tone.
    for(let j=0;j<16;j++){
      c.save();c.translate(0,-95-j*30);c.rotate((j%2?1:-1)*range(.67,1.54)*(1-j*.023));
      const l=range(102,167)*(1-j*.022),w=range(34,50),gr=c.createLinearGradient(-w,0,w,-l*.32);
      gr.addColorStop(0,'#304129');gr.addColorStop(.21,'#3d5832');gr.addColorStop(.48,'#688345');gr.addColorStop(.52,'#435f35');
      gr.addColorStop(.76,'#52713a');gr.addColorStop(.975,'#748e46');gr.addColorStop(1,'#97a959');
      c.fillStyle=gr;c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(-w*.83,-8,-w*1.07,-l*.72,8,-l);
      c.bezierCurveTo(w*.91,-l*.67,w,-19,0,0);c.fill();
      c.clip();c.globalAlpha=.38;
      for(let k=0;k<95;k++){
        c.fillStyle=k%4?'#2b4321':'#9aaa68';
        c.fillRect(range(-w,w),range(-l,0),range(.6,3.1),range(1,5));
      }
      for(let k=1;k<9;k++)for(let d of [-1,1]){
        let y=-l*k*.093;
        c.strokeStyle='#adb774';c.lineWidth=.83;c.beginPath();c.moveTo(7*k*k/100,y);
        c.quadraticCurveTo(w*.48*d,y-5,w*.91*d,y-28);c.stroke();
      }
      c.globalAlpha=.7;c.strokeStyle='#a4a75e';c.lineWidth=1.8;c.beginPath();c.moveTo(0,0);
      c.quadraticCurveTo(-2,-l*.65,8,-l);c.stroke();c.restore();
    }
  });
  shrub.anisotropy=1;
  seed=oldSeed;
  for(let j=0;j<288;j++)rnd();
  const shade=paint(128,128,c=>{
    let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(7,12,4,.92)');g.addColorStop(.45,'rgba(10,11,4,.58)');g.addColorStop(1,'rgba(11,13,6,0)');c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  // Mesh buffers are finalized in 60 m sections. The next section reuses
  // these builders and all textures, with no material copies at boundaries.
  const batches=[];
  const end21=Math.max(60,Math.min(300,finish))+24;
  const rest21=z=>z <= -270 && z >= -287;
  // Widths include the exposed root flare around each trunk.
  function channel21(x,z,r){
    if(z< -143&&z> -153&&Math.abs(x-path(-148))<6.5&&
       Math.abs(z+148-.32*(x-path(-148)))<1.64+r)return true;
    if(z< -97&&z> -105&&Math.abs(x-path(-101))<6.2&&
       Math.abs(z+101-.21*(x-path(-101)))<1.17+r)return true;
    return false;
  }
  const edge21=(side,z)=>side<0&&rest21(z)?2.85:1.49;
  const fernBatches21=[];

  function batch(map,alphaTest=0,basic=false){
    const options={map,side:THREE.DoubleSide,vertexColors:true,alphaTest};
    const mat=basic?new THREE.MeshBasicMaterial({...options,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}):new THREE.MeshLambertMaterial(options);
    let b={p:[],uv:[],c:[],i:[],mat};batches.push(b);return b
  }
  const wood=batch(tex('bark')), needles=batch(branch,.32),sword=batch(fern,.32),bush=batch(shrub,.42),ao=batch(shade,0,true);
  // Paint light directly into the needles. A single diffuse mask pass
  // avoids underside lighting discontinuities through overlapping sprays.
  needles.mat=new THREE.MeshBasicMaterial({map:branch,side:THREE.DoubleSide,alphaTest:.32,blending:THREE.NoBlending,alphaToCoverage:true,vertexColors:true});
  bush.mat=new THREE.MeshBasicMaterial({map:shrub,side:THREE.DoubleSide,alphaTest:.37,vertexColors:true,blending:THREE.NoBlending,alphaToCoverage:true});
  // Dark fissures and moss islands are sampled at independent scales.
  const mossMap=tex('moss');
  // Lambert keeps the wet ground shader off these surfaces while retaining
  // Three's tangent-space normal_fragment_maps pass after the color blend.
  wood.mat.normalMap=tex('barkN');
  wood.mat.normalScale.set(1.62,1.20);
  wood.mat.onBeforeCompile=shader=>{
    shader.uniforms.lichen={value:mossMap};
    shader.fragmentShader='uniform sampler2D lichen;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      // Two frequency bands of cedar grain. Narrow splits remain darkest
      // at the base of the cambium, with weathered silver on the high ribs.
      vec3 cedar=texture2D(map,vMapUv).rgb;
      vec3 grain=texture2D(map,vMapUv*vec2(1.83,.43)+.17).rgb;
      float ridge=smoothstep(.024,.103,cedar.r*.58+grain.r*.42);
      float split=smoothstep(.014,.044,min(grain.r*1.13,cedar.r));
      vec3 fiber=cedar*vec3(2.25,2.66,3.11)+grain*vec3(.31,.32,.39);
      vec3 bark=mix(vec3(.011,.009,.007),fiber,.29+.48*split+.23*ridge);
      bark*=mix(vec3(.62,.66,.68),vec3(1.09,.98,.88),ridge);
      bark+=vec3(.021,.027,.031)*smoothstep(.073,.151,grain.r)*split;
      // Independent irregular patches leave exposed bark between the moss
      // cushions. Pale lichen grows along the boundary in finer speckles.
      vec2 wall=vMapUv*vec2(1.08,1.76);
      vec3 lichenTint=texture2D(lichen,wall).rgb;
      vec3 micro=texture2D(lichen,wall.yx*vec2(2.91,3.57)+.37).rgb;
      float lowWood=clamp((vColor.g/max(vColor.r,.008)-.91)*1.92,0.,1.);
      float growth=lichenTint.g+lowWood*.128-grain.r*.74+micro.g*.26;
      float coverage=smoothstep(.212,.306,growth);
      float pale=smoothstep(.178,.267,micro.g+lichenTint.r*.27)*smoothstep(.11,.24,growth);
      vec3 moss=lichenTint*vec3(.85,.77,.225)*(.43+ridge*.38+micro.g*2.26);
      vec3 flecks=mix(bark,moss,coverage);
      diffuseColor.rgb*=mix(flecks,vec3(.119,.157,.104)+micro*.29,pale*.25);
    `);
  };
  let canopySide21=1;
  function vertex(b,x,y,z,u,v,r,g,bl){
    // An entire low spray remains on its trunk's side of the switchback.
    // A per-vertex choice here could stretch one triangle across a bend.
    if(b===needles&&z< -59){
      const center=path(z),offset=canopySide21*(x-center),width=edge21(canopySide21,z)+.08;
      if(offset<width&&y<ground(center,z)+3.45)x=center+canopySide21*width;
    }
    b.p.push(x,y,z);b.uv.push(u,v);b.c.push(r,g,bl)
  }
  function quad(b,i,j){b.i.push(i,i+1,j,j,i+1,j+1)}
  function shadow(x,z,r){
    const n=r>1?5:2;
    for(let j=0;j<=n;j++){
      for(let i=0;i<=n;i++){
        const X=x+r*(i/n-.5)*2,Z=z+r*(j/n-.5)*2;
        if(i<n&&j<n)quad(ao,ao.p.length/3,ao.p.length/3+n+1);
        vertex(ao,X,ground(X,Z)+.034,Z,i/n,j/n,1,1,1)
      }
    }
  }
  // Draped foliage sheets: preserve legibility at grazing angles.
  function frond(b,x,y,z,a,L,w,rise,bend,tint,n){
    const dx=cos(a),dz=sin(a),tilt=range(-.25,.25),bright=range(.66,1.17)*tint;
    for(let j=0;j<=n;j++){
      const t=j/n,h=y+rise*t+bend*t*(1-t);
      const k=bright*(b===bush?(.14+.82*t)*(.96+.18*sin(a+z*.65)):.31+.67*t);
      if(j<n)quad(b,b.p.length/3,b.p.length/3+2);
      for(let s of [-1,1])vertex(b,x+L*dx*t+s*w*dz,h+s*w*tilt,z+L*dz*t-s*w*dx,(s+1)/2,t,k,k,k)
    }
  }
  // A bough near the trail uses twelve triangles: four for the bent
  // leader and eight for four independent, downward-facing lateral sprays.
  // The original two layout draws stay fixed across all levels of detail.
  function bough(x,y,z,a,L,w,rise,bend,tint,n){
    if(z< -53)canopySide21=x<path(z)?-1:1;
    const dx=cos(a),dz=sin(a),tilt=range(-.29,.29),bright=range(.7,1.23)*tint;
    const phase=a*5.95+z*1.409+x*2.8;
    const near=n===3, segments=near?2:n;
    const mirror=sin(phase)<0?1:-1;
    const width=near?w*.65:w*(.89+.12*sin(phase));
    const bendSide=L*.075*sin(phase*1.185);
    const across=tilt+.17*sin(phase*.67);
    for(let j=0;j<=segments;j++){
      const t=j/segments,h=y+rise*t+bend*t*(1-t);
      if(j<segments)quad(needles,needles.p.length/3,needles.p.length/3+2);
      for(let side of [-1,1]){
        const offset=side*width*(.63+.52*t+.21*sin(phase+t*5))+bendSide*t;
        const light=bright*(.43+.59*t)*(.89+.18*side*cos(a+phase));
        vertex(needles,x+L*dx*t+offset*dz,h+width*side*(across+.22*t*cos(phase)),
          z+L*dz*t-offset*dx,(side*mirror+1)*.5,t,light*.91,light,light*.9);
      }
    }
    if(!near)return;
    for(let j=0;j<4;j++){
      const side=mirror*(j%2?-1:1),phi=phase+2.4*j;
      const t=.16+j*.156+.042*cos(phi);
      // Sample the centerline of the triangulated leader; the tip of each
      // secondary points down but the attachment stays on the parent.
      const X=x+t*(L*dx+bendSide*dz),Z=z+t*(L*dz-bendSide*dx);
      const Y=y+rise*t+bend*.5*Math.min(t,1-t);
      const heading=a+side*(.86+.42*sin(phi)),ux=cos(heading),uz=sin(heading);
      const span=L*(.38-.18*t+.063*sin(phase+j*.7));
      const droop=span*(.58+.41*cos(phi*.76)),bank=side*(.48+.36*sin(phi));
      const tone=bright*(.58+.23*t+.14*cos(phi));
      quad(needles,needles.p.length/3,needles.p.length/3+2);
      for(let k=0;k<=1;k++)for(let s of [-1,1]){
        const spread=s*span*(.24+.13*k);
        const value=tone*(.73+.38*k+.15*s*side);
        vertex(needles,X+ux*k*span+uz*spread,Y-droop*k+bank*spread,
          Z+uz*k*span-ux*spread,(s*side+1)*.5,k,value*.9,value,value*.86);
      }
    }
  }
  // Distribute tiny epiphytes on the actual lower bark, not a second
  // approximation of the trunk radius. Their RNG runs after the canopy.
  const mossAnchors=[];
  const trees=[];
  scene.userData.trees=trees;
  function tree(x,z,r){
    if(trees.some(t=>(x-t.x)**2+(z-t.z)**2<(r+t.r+1.11)**2))return;
    if(z<-3&&z>-10&&x>path(z)+2&&x<path(z)+4){r=.87;x=path(z)+2.76}
    const y=ground(x,z),H=range(19,31)+r*9,dx=range(-.05,.05),dz=range(-.05,.05);
    trees.push({x,z,r,dx,dz});
    const near=Math.abs(x-path(z))<10,large=near&&r>.51&&Math.abs(x-path(z))<5.6;
    const steps=large?88:near?30:9, offset=rnd()*tau;
    const rings=[[-2,2.2],[.1,1.6],[.68,1.24],[2.3,1.01],[6,.9],[13,.73],[H*.8,.42],[H,.06]];
    if(large)rings.splice(2,2,[.36,1.41],[.68,1.24],[1.36,1.11],[2.3,1.01],[3.52,.97],[4.61,.94]);
    const tint=range(.93,1.7),u0=rnd(),v0=rnd();
    rings.forEach(([h,f],k)=>{
      for(let j=0;j<=steps;j++){
        let a=tau*j/steps+offset;
        const groove=large?Math.pow(.5+.5*sin(a*27+1.55*sin(a*6+h*.24)+.5*sin(a*12+h*.8)),4):0;
        const flare=.5+.5*sin(a*7+sin(a*3)),radius=r*f*(1+(.42*Math.exp(-Math.max(0,h)*1.6)+.09)*(flare-.4)+.034*sin(17*a+h*.5)-groove*.061);
        const moss=Math.max(0,Math.min(1,1.28-h*.43+.4*sin(4*a+.34*h)+.16*cos(11*a+h)));
        let light=tint*(.64+.57*flare)*(.94+.25*sin(a*17+h*.5))*(k<1?.18:k===1?.53:1)*(1-.52*groove);
        if(k<rings.length-1&&j<steps)quad(wood,wood.p.length/3,wood.p.length/3+steps+1);
        if(large&&k>0&&k<5&&j<steps&&moss>.71&&cos(a)*Math.sign(x-path(z))<.36&&
          sin(14*a+z)+cos(5*a+h*2)>.52){
          mossAnchors.push([x+cos(a)*radius+dx*h,y+h,z+sin(a)*radius+dz*h,a]);
        }
        vertex(wood,x+cos(a)*radius+dx*h,y+h,z+sin(a)*radius+dz*h,u0+j/steps*Math.max(1,Math.round(r*4.3)),v0+h*.34+.046*sin(a*4+.33*h),light*(1-.19*moss),light*(.9+.28*moss),light*(.9-.15*moss))
      }
    });
    if(near) shadow(x,z,r*3.5);
    const low=range(2.1,7)+r*2;
    for(let h=low;h<H;h+=near?.51:.85){
      const a=h*3.83+offset,L=range(2.4,5.4)*Math.pow(1-h/H,.47);
      const stemHeight=h+Math.max(0,6.9-Math.abs(x-path(z)))*.54;
      // Consume the same random draws when the shifted limb clears the treetop.
      if(stemHeight>H-.22){for(let i=0;i<5;i++)rnd();continue}
      const span=L*(near?1.06:1.13);
      const drop=Math.min(span*range(.065,.33),Math.max(.17,stemHeight-3.68));
      const detail=near&&h<11?3:near&&h<16?2:1;
      bough(x+dx*stemHeight,y+stemHeight,z+dz*stemHeight,a,span,span*.356,-drop,-span*range(.17,.58),range(.47,.91),detail)
    }
  }
  for(let z=-4;z>-70;z-=range(6,12))tree(path(z)-range(2.7,3.4),z,range(.62,1));
  for(let i=0;i<675;i++){
    const z=range(-81,7),x=range(-26,26),d=x-path(z),r=range(.15,.67);
    if(Math.abs(d)<2.28+r||Math.abs(d-5.7)<2.18+r)continue;
    tree(x,z,r)
  }
  const veteran22=trees.slice()
  // Preserve the original layout RNG while replacing fronds with scanned fern clumps.
  const clumps=typeof fernAsset==='undefined'?null:[[],[],[],[]];
  for(let i=0;i<2150;i++){
    const z=range(-72,5),d=range(-10,12),x=path(z)+d;
    if(Math.abs(d)<1.68||Math.abs(d-5.7)<1.98)continue;
    const y=ground(x,z),size=range(.46,1.19)*Math.min(1,Math.abs(d)-1.21);
    if(size<.21)continue;
    const a=rnd()*tau,tint=range(.59,1.27);
    if(Math.abs(d)<5)shadow(x,z,size*.83);
    if(clumps){
      const close=Math.abs(d)<4.6, index=(Math.abs(d)<3.7&&size>.59&&i%5!==0?0:2)+(i%2);
      const scale=size*(index<2?2.17:2.24);
      // Keep broad sweeps of mature fronds, with smaller clumps where gaps
      // open between the creek bank, old trunks and the trail margin.
      const edge=Math.abs(d),hidden=trees.some(t=>Math.abs(z-t.z)<1.9&&
        (x-t.x)**2+(z-t.z)**2<(t.r*1.07)**2);
      const onFork=(d<0&&d>-2.1&&z< -12.5&&z> -20.5)||(d>0&&d<2.64&&z< -42.9&&z> -54);
      const keep=!onFork&&(close||(edge<8.85?i%4===1:i%24===0));
      if(!hidden&&keep){
        clumps[index].push({x,y,z,a,tint,scale});
        if(close&&index<2&&size>.8&&i%3===0){
          const X=x+.3*cos(a),Z=z+.46*sin(a);
          if(Math.abs(X-path(Z))>1.69)
            clumps[2+i%2].push({x:X,y:ground(X,Z),z:Z,a:a+1.9,tint:tint*.83,scale:scale*.63});
        }
      }
      for(let k=0;k<39;k++)rnd();
      continue;
    }
    for(let j=0;j<13;j++){
      const l=size*range(.76,1.13),t=j/13;
      frond(sword,x,y-.03,z,a+j*2.4,l*(1-.54*t),l*.104,l*(.09+.64*t),l*(1.67-.61*t),tint,4)
    }
  }
  for(let i=0;i<3300;i++){
    const z=range(-77,6),d=range(-18,18),x=path(z)+d;
    if(Math.abs(d)<1.69||Math.abs(d-5.7)<1.89)continue;
    const y=ground(x,z),size=range(.32,1.02)*Math.min(1,(Math.abs(d)-1.42)*.7),a=rnd()*tau;
    for(let j=0;j<(Math.abs(d)<5?7:4);j++){
      const l=size*range(.57,1.05);
      const hiddenByFork=(d<0&&d>-2.1&&z< -12.5&&z> -20.5)||(d>0&&d<2.64&&z< -42.9&&z> -54);
      if(hiddenByFork||Math.abs(d)>10.4&&i%2||Math.abs(d)<5&&j>=3){for(let skip=0;skip<4;skip++)rnd();continue}
      frond(bush,x,y-.05,z,a+j*2.4,l*range(.34,.94),l*.27,l*(.3+.09*j),l*.83,range(.53,1.34),Math.abs(d)<5?2:1);
    }
  }
  // Formerly this was a curtain across the end of the trail. Preserve
  // the distribution of mature trees without planting any inside the path.
  for(let i=0;i<65;i++){
    const x=range(-8,9),z=range(-81,-69),r=range(.3,.9),d=x-path(z);
    if(Math.abs(d)>2.12+1.92*r&&Math.abs(d-5.7)>2.08+r)tree(x,z,r)
  }
  // Deflect roots around the walking envelope, including the two forks.
  // A root under tension follows the hillside in short bridges and then
  // disappears into the duff. Preserve the original three draws per root.
  function verge18(side,z){
    if(side<0&&z<-11.8&&z>-21.1)return 1.79;
    if(side>0&&z<-42&&z>-54.8)return 2.45;
    return z<=-60?edge21(side,z)+.07:1.51;
  }
  const drape18=[];
  function buttress18(x,y,z,angle,radius,len,w,phase,secondary){
    const side=Math.sign(x-path(z)),dx=cos(angle),dz=sin(angle);
    const steps=secondary?4:8,around=secondary?4:6;
    const offset=secondary?0:radius*.72;
    const ridge=.07+.067*sin(phase*3.6);
    let fork;
    for(let i=0;i<=steps;i++){
      const t=i/steps,run=offset+t*len;
      const wave=len*(.064*sin(6*t+phase)+.028*sin(12*t+2*phase))*t;
      let X=x+run*dx-wave*dz,Z=z+run*dz+wave*dx;
      const deflect=Math.max(0,verge18(side,Z)+w*1.17-side*(X-path(Z)));
      Z+=Math.sign(dz)*deflect*.75;
      X=path(Z)+side*Math.max(verge18(side,Z)+w*(1.08-.76*t),side*(X-path(Z)));
      const rad=w*(1-.84*t)*(.96+.1*cos(t*14+phase));
      const anchor=(1-t)**3;
      const groundY=ground(X,Z);
      const bridge=(.5+.5*cos(phase+7*t))*Math.sin(Math.PI*t);
      const Y=(y+radius*.68)*anchor+groundY*(1-anchor)+ridge*bridge-t*t*.108;
      if(!secondary&&i===4)fork=[X,Y,Z];
      for(let k=0;k<=around;k++){
        const theta=tau*k/around,ca=cos(theta),sa=sin(theta);
        const rail=sa*rad*(1+.18*ca);
        const vertexZ=Z+rail*dx;
        const vertexX=path(vertexZ)+side*Math.max(verge18(side,vertexZ),side*(X-rail*dz-path(vertexZ)));
        const stem=ca*rad*(1.2+2.15*anchor+.21*sin(phase+t*8));
        const exposed=ca>.2?.91:.46;
        const tone=(.74+.53*ca)*(.94+.16*sin(k+t*5));
        const cushion=Math.max(0,.46+.54*sin(phase+6*t+theta))*.81*exposed;
        if(i<steps&&k<around)quad(wood,wood.p.length/3,wood.p.length/3+around+1);
        vertex(wood,vertexX,Y+stem,vertexZ,phase+w*theta*.63,t*len*.78,tone*(.92-.34*cushion),tone*(.8+.43*cushion),tone*.63);
        if(!secondary&&k===0&&(i===3||i===5)&&cushion>.48&&Y+stem>groundY+.08)
          drape18.push([vertexX,Y+stem,vertexZ,angle,.12]);
      }
    }
    if(fork&&w>.095&&sin(phase)>.12)
      buttress18(...fork,angle+(cos(phase)>.0?.76:-.83),0,len*.64,w*.56,phase+1.5,true);
  }
  for(const {x,z,r} of trees){
    if(Math.abs(x-path(z))>5.5||r<.28)continue;
    const y=ground(x,z);
    for(let k=0;k<7;k++){
      const a=k*tau/7+range(-.29,.29),L=r*range(1.12,2.43),width=r*range(.14,.32);
      if(k===6&&r<.52)continue;
      buttress18(x,y,z,a,r,L*1.14,width*1.03,z*1.36+k*7.3,false);
    }
  }
  // Short understory around rocks, varying from copper to pale green.
  for(let i=0;i<1200;i++){
    const z=range(-70,4),d=(rnd()>.5?1:-1)*range(1.48,3.5),x=path(z)+d;
    const size=range(.14,.48),y=ground(x,z),a=rnd()*tau;
    for(let j=0;j<5;j++){
      const l=size*range(.68,1.11);
      frond(bush,x,y-.025,z,a+j*2.4,l*range(.42,.89),l*.3,l*range(.18,.83),l*.92,range(.67,1.54),2)
    }
  }
  // Young conifers fill pockets below the canopy. Their lower branches
  // stay away from the trail and from the open water in the creek.
  for(let i=0;i<304;i++){
    const z=range(-79,6),d=i%2?range(8.2,20.7):-range(4.15,18.3);
    const x=path(z)+d;
    if(trees.some(tree=>Math.abs(tree.z-z)<2.2&&(tree.x-x)**2+(tree.z-z)**2<(tree.r+.71)**2))continue;
    const y=ground(x,z),H=range(2.24,8.72),w=H*range(.13,.24),a0=range(0,tau);
    const dx=range(-.06,.06),dz=range(-.06,.06),r=H*.012;
    for(let j=0;j<2;j++)for(let p=0;p<=5;p++){
      const a=p*tau/5,rad=r*(1-j*.89);
      if(!j&&p<5)quad(wood,wood.p.length/3,wood.p.length/3+6);
      vertex(wood,x+cos(a)*rad+j*dx*H,y+(j?H:-.22),z+sin(a)*rad+j*dz*H,p*.12,j*H*.34,.47,.62,.43);
    }
    const levels=Math.ceil(15+H*1.72),value=range(.51,.98);
    for(let j=0;j<levels;j++){
      const t=j/levels,h=H*(.1+.89*t),a=a0+2.4*j;
      const span=w*range(.74,1.35)*Math.pow(1-t,.62);
      bough(x+h*dx,y+h,z+h*dz,a,span,.41*span,span*(.49*t-.18),-.62*span,value*(.78+.42*t),Math.abs(d)<9?2:1);
    }
  }
  // Slender sedge blades grow in irregular tufts on the wet bank.
  // Entire clumps share a small cutout instead of hundreds of grass meshes.
  const sedgeTexture=paint(256,256,c=>{
    for(let j=0;j<63;j++){
      const x=range(89,167),dx=range(-104,104),height=range(86,232)*(1-.48*Math.abs(dx)/104);
      const mid=x+dx*.22,h=255-height,tip=x+dx;
      c.fillStyle=['#839340','#63762f','#99a446','#4c6126','#617333','#88763b'][j%6];
      c.beginPath();c.moveTo(x,256);c.quadraticCurveTo(mid,h,tip,h+Math.abs(dx)*.42);
      c.quadraticCurveTo(mid+4,h+3,x+4,256);c.fill();
    }
  });
  sedgeTexture.anisotropy=1;
  const sedge=batch(sedgeTexture,.35);
  sedge.mat=new THREE.MeshBasicMaterial({map:sedgeTexture,side:THREE.DoubleSide,vertexColors:true,alphaTest:.35});
  for(let k=0;k<740;k++){
    const z=range(-71,5),edge=k%3===1?range(7.65,9.3):(k%2?1:-1)*range(1.66,3.9);
    const value=range(.48,.86);
    for(let j=0;j<4;j++){
      const Z=z+range(-.31,.31),x=path(Z)+edge+range(-.18,.18);
      const s=range(.12,.43),a=range(0,tau),y=ground(x,Z)-.049;
      for(let i=0;i<2;i++){
        const b=a+i*1.57;
        frond(sedge,x,y,Z,b,s*.19,s*.55,s,.04,value,1);
      }
    }
  }
  // Folded salal and moss tufts share the existing undergrowth batches.
  // Only the short inward-facing edges are allowed near the hiking line.
  for(const [x,y,z,a] of mossAnchors){
    const d=x-path(z);
    if(Math.abs(d)<1.68||y<ground(x,z)-.08)continue;
    if((d<0&&d>-2.2&&z< -12&&z> -21)||(d>0&&d<2.7&&z< -42&&z> -54))continue;
    const size=range(.073,.196),v=range(.58,1.11);
    for(let k=0;k<3;k++){
      const turn=a+range(-1.19,1.19),w=size*range(.54,1.2);
      frond(sedge,x,y,z,turn,w*.64,w*.59,w*range(-.78,.52),w*.78,v,1);
    }
    if(rnd()<.29)frond(bush,x,y,z,a,size*1.11,size*.42,size*.44,size*1.15,.86,2);
  }
  // Pockets of fallen brown fronds lie flat between the green clumps.
  // Reject the footpath, alternate trails and the open channel.
  for(let i=0;i<560;i++){
    const z=range(-65,2),d=(i%3===0?1:-1)*range(1.84,3.65),x=path(z)+d;
    if((d<0&&d>-2.4&&z< -12&&z> -21)||(d>0&&d<2.98&&z< -42&&z> -54))continue;
    const y=ground(x,z),angle=range(0,tau);
    for(let j=0;j<3;j++){
      const l=range(.16,.42),a=angle+j*2.4;
      const X=x+l*cos(a),Z=z+l*sin(a),dy=ground(X,Z)-y;
      if(Math.abs(dy)>l*.72)continue;
      const first=bush.c.length;
      frond(bush,x,y+.023,z,a,l,l*.23,dy,l*.68,.96,2);
      const autumn=range(.54,1.54);
      for(let m=first;m<bush.c.length;m+=3){
        bush.c[m]*=1.81*autumn;bush.c[m+1]*=.49*autumn;bush.c[m+2]*=.43*autumn;
      }
    }
  }
  if(clumps){
    // In sheltered pockets, older ferns rise above an outer ring of
    // juveniles. Bound each added crown by its maximum scanned radius.
    // Leave both branch paths and creek corridor open.
    function plant(z,side,edge,variant,scale,tint,a){
      const x=path(z)+edge*side;
      const fork=side<0&&z<-11.5&&z>-21.5?1.76:side>0&&z<-42&&z>-55?2.48:1.44;
      const radius=variant<2?.59:.40;
      scale=Math.min(scale,(edge-fork)/(radius*1.2));
      if(scale<.45||z<-70||z>4.4)return;
      if(side>0&&edge<6&&edge+radius*scale>4.18)return;
      if(trees.some(t=>Math.abs(z-t.z)<2.1&&(x-t.x)**2+(z-t.z)**2<(t.r*1.22+.064)**2))return;
      const y=ground(x,z);
      clumps[variant].push({x,y,z,a,tint,scale});
      shadow(x,z,Math.min(.89,scale*.31));
    }
    for(const side of [-1,1]){
      for(let z=3.9;z>-69;z-=range(.63,1.51)){
        const edge=range(2.18,3.28),a=range(0,tau),v=range(.61,1.02);
        plant(z,side,edge,edge<2.45?2:rnd()>.66?0:1,range(1.54,2.47),v,a);
        for(let j=0;j<3;j++){
          const Z=z+range(-.71,.71),d=edge+range(-.72,.44),scale=range(.8,1.96),tint=v*range(.72,1.36);
          if(j!==2||d>2.85)plant(Z,side,d,2+(j%2),scale,tint,a+j*2.4);
        }
      }
    }
    // Short lower hemlock fans frame the creek and conceal distant open
    // ground. Foliage is only placed on the outward side of each trunk.
    for(const {x,z,r} of trees){
      const d=x-path(z);
      if(!(d<-3.8&&d>-11||d>8.4&&d<16))continue;
      const h=range(1.92,4.44),a0=range(0,tau),y=ground(x,z);
      for(let j=0;j<9;j++){
        const a=a0+j*2.4,L=Math.min(range(1.1,2.83),Math.abs(d)-2.81);
        const height=y+h+j*.22;
        bough(x,height,z,a,L,L*.34,-.21*L,-.43*L,range(.42,.81),2);
        for(const side of [-1,1]){
          const at=a+side*.72;
          bough(x+.41*L*cos(a),height-.18*L,z+.41*L*sin(a),at,L*.45,L*.146,-.14*L,-.19*L,range(.47,.81),1);
        }
      }
    }
    // Overlapping fern shelves along the far bank.
    for(let z=3;z>-66;z-=range(.38,.91)){
      for(let j=0;j<2;j++)plant(z+range(-.28,.28),1,range(7.37,8.95),j===0&&z%2<-1?1:2,range(1.42,2.69),range(.56,.99),range(0,tau))
    }
    // Large, upright sword ferns among the stones of the uphill verge.
    // Separate vertical and lateral scale on tight shelves; let only the
    // tips arch toward the trail. The crown envelope is tested below.
    function shelf(z,edge,size,variant,a,tint){
      const x=path(z)-edge, y=ground(x,z);
      if(z<-11.4&&z>-21.5||trees.some(t=>Math.hypot(x-t.x,z-t.z)<t.r*1.23))return;
      clumps[variant].push({x,y,z,a,tint,scale:size,high:true});
      shadow(x,z,.78);
    }
    for(const row of [
      [-.86,1.97,2.47,1,2.16,.94],[-1.57,2.08,2.93,0,2.79,1.28],
      [-2.01,2.47,2.92,1,.75,.81],[-2.67,2.17,2.57,0,1.56,1.13],
      [-3.64,2.04,2.48,1,-.62,.93],[-5.6,2.22,2.92,0,.34,1.17]
    ])shelf(...row);
    for(let z=-6.6;z>-67;z-=range(.79,1.97))
      shelf(z,range(1.99,2.76),range(2.14,2.94),rnd()<.5?0:1,range(0,tau),range(.79,1.19));
    // Pendulous lateral sprays arch from the trunk. Sag the tip as the
    // spray narrows, and keep branches on their own side of the trail.
    for(const {x,z,r} of trees){
      const d=x-path(z),edge=Math.abs(d);
      if(edge<2.63||edge>12||z<-72||z>1)continue;
      const y=ground(x,z),side=Math.sign(d);
      const base=side>0&&edge<4.5?4.7:range(2.55,4.85);
      for(let k=0;k<4;k++){
        const a=range(-.92,.92)+(side<0?Math.PI:0)+k*.18;
        const L=range(1.5,3.36),h=y+base+k*.39;
        const tone=range(.42,.79);
        bough(x,h,z,a,L,.33*L,-.48*L,-.47*L,tone,3);
        for(let j=1;j<=5;j++){
          const t=j*.155,s=j%2===1?1:-1,len=L*(.54-.32*t);
          const u=x+t*L*cos(a),v=z+t*L*sin(a),height=h-.48*L*t-.47*L*t*(1-t);
          if(Math.abs(u-path(v))<2.51+len)continue;
          bough(u,height,v,a+s*.94,len,.31*len,-.91*len,.48*len,tone*range(.72,1.25),2);
        }
      }
    }
    const loader=new THREE.TextureLoader();
    const map=loader.load(fernAsset.diffuse),alphaMap=loader.load(fernAsset.alpha);
    for(const t of [map,alphaMap]){t.flipY=false;t.anisotropy=1}
    map.colorSpace=THREE.SRGBColorSpace;
    const material=new THREE.MeshBasicMaterial({
      map,alphaMap,blending:THREE.NoBlending,alphaToCoverage:true,alphaTest:.21,side:THREE.DoubleSide,vertexColors:true
    });
    // Test the mask before fetching diffuse color on empty texels.
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <alphamap_fragment>','')
        .replace('#include <alphatest_fragment>','')
        .replace('#include <map_fragment>',`
          #include <alphamap_fragment>
          #include <alphatest_fragment>
          diffuseColor.a=smoothstep(.15,.73,diffuseColor.a);
          // Preserve the scanned leaflets and midribs with a small bias on
          // diffuse only. The alpha mask retains stable distance filtering.
          vec3 leafInk=texture2D(map,vMapUv,-.32).rgb;
          float leafEdge=smoothstep(.048,.23,leafInk.g);
          diffuseColor.rgb*=leafInk*mix(vec3(.77,.81,.95),vec3(1.21,1.07,.88),leafEdge);
          // Wet ridges scatter the sky. Retain the scan's highlights
          // instead of applying a uniform gloss to the flat leaf cards.
          float vein=smoothstep(.206,.415,leafInk.g);
          diffuseColor.rgb+=vec3(.055,.069,.079)*vein*vein;
        `);
    };
    const transform=new THREE.Object3D();
    const read=(src,Type=Float32Array)=>new Type(Uint8Array.from(atob(src),ch=>ch.charCodeAt(0)).buffer);
    fernAsset.mesh.forEach(([p,n,u,ix],variant)=>{
      const geo=new THREE.BufferGeometry();
      const positions=read(p),normals=read(n),colors=[];
      for(let j=0;j<positions.length;j+=3){
        // Baked soft skylight across the whole frond, with deeper shade
        // at the rosette. Back and front share the same diffuse response.
        const x=positions[j],h=positions[j+1],z=positions[j+2],r=Math.hypot(x,z);
        const sky=Math.min(1,Math.max(0,(h*.77+r*.42)*(variant<2?3.38:4.9)));
        const lobe=.90+.22*sin(x*21+z*9+h*13)+.111*cos(x*9-z*28+h*14);
        // Fold normals distinguish overlapping blades without a lighting
        // pass. Give the underside a cool sky bounce and a warm translucent tip.
        const tilt=Math.abs(normals[j+1]),exposure=.77+.29*tilt;
        const light=(.096+1.23*sky)*lobe*exposure;
        colors.push(light*(.75+.24*sky),light*(1.01+.06*sky),light*(1.38-.31*sky));
      }
      geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
      geo.setAttribute('normal',new THREE.BufferAttribute(normals,3));
      geo.setAttribute('uv',new THREE.BufferAttribute(read(u),2));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      geo.setIndex(new THREE.BufferAttribute(read(ix,Uint16Array),1));
      fernBatches21.push(()=>{
      // Trail sections are culled independently, sharing geometry and material.
      for(let start=-74-16*Math.ceil((end21-74)/16);start<6;start+=16){
        const group=clumps[variant].filter(v=>v.z>=start&&v.z<start+16).sort((a,b)=>b.z-a.z);
        if(!group.length)continue;
        const inst=new THREE.InstancedMesh(geo,material,group.length);
        group.forEach(({x,y,z,a,scale,tint,high},j)=>{
          transform.position.set(x,y-.031,z);
          // Vary maturation and spread without changing the scan anchors.
          // Older fronds sprawl downhill; young plants stand more upright.
          const age=.5+.5*sin(x*7.4+z*3.8+a*2.2);
          const spread=.89+.19*age;
          transform.rotation.set(.16*sin(a)+.055*cos(z),a,.18*cos(2*a+z*.17));
          transform.scale.set(scale*spread,scale*(1.22-.26*age+.19*sin(a*3)),scale*(1.05+.21*cos(a*5)));
          transform.updateMatrix();
          // Check the actual tilted crown against the walking envelope.
          // Account for the more pronounced bends beyond the first section.
          const d=x-path(z),limit=d<0&&z<-11.6&&z>-21.3?1.65:
            d>0&&z<-42&&z>-54.8?2.30:z < -59?edge21(Math.sign(d),z):1.40;
          const mat=transform.matrix.elements;
          let inward=0;
          for(let k=0;k<positions.length;k+=3){
            const px=positions[k],py=positions[k+1],pz=positions[k+2];
            const wx=px*mat[0]+py*mat[4]+pz*mat[8];
            const wz=px*mat[2]+py*mat[6]+pz*mat[10];
            inward=Math.max(inward,-Math.sign(d)*wx+(z<-59?.80:.45)*Math.abs(wz));
          }
          if(inward>Math.abs(d)-limit){
            const fit=Math.max(.001,Math.abs(d)-limit)/inward;
            if(high){
              // Scale in world horizontal axes without pulling low leaves
              // underground. Apply the tilt before fitting to the verge.
              const M=transform.matrix.elements;
              for(const k of [0,2,4,6,8,10])M[k]*=fit;
            }else {transform.scale.multiplyScalar(fit);transform.updateMatrix()}
          }
          inst.setMatrixAt(j,transform.matrix);
          const shade=(.72+.18*sin(.9*z+x)*cos(x*1.36-z*.33)+.13*cos(z*.44))*tint*(high?.96:.94);
          const bronze=Math.max(0,age-.82)*5.55;
          inst.setColorAt(j,new THREE.Color(shade*(1.15+.21*sin(a)+.73*bronze),shade*(1.42-.33*bronze),shade*(1.81+.22*cos(a*4)-.31*bronze)));
        });
        inst.receiveShadow=false;
        inst.renderOrder=2;
        inst.computeBoundingSphere();
        scene.add(inst);
      }
      });
    });
  }
  // Streamside hemlocks in the strip between the trail and the waterline.
  // These are outside the existing walking envelope, including the forks.
  // Retain camera clearance and use the original bark and needle batches.
  seed=715412;
  function spray14(x,y,z,a,len,drop,tint){
    const dx=cos(a),dz=sin(a);
    bough(x,y,z,a,len,.35*len,-drop,-.28*len,tint,3);
    for(let n=0;n<6;n++){
      const u=.17+.122*n, l=len*range(.21,.43)*(1-.54*u);
      const drift=len*.075*sin((a*5.95+z*1.409+x*2.8)*1.185)*u;
      const X=x+len*dx*u+drift*dz,Z=z+len*dz*u-drift*dx,Y=y-drop*u-.14*len*Math.min(u,1-u);
      bough(X,Y,Z,a+(n%2?1:-1)*range(.67,1.32),l,l*.34,-l*range(.41,.93),.37*l,tint*range(.68,1.21),2)
    }
  }

  for(let z=-8.65;z>-73;z-=range(4.38,7.72)){
    const edge=z<-41&&z>-56?3.41:range(2.73,3.43);
    const x=path(z)+edge;
    if(trees.some(t=>(t.x-x)**2+(t.z-z)**2<(t.r+.72)**2))continue;
    const y=ground(x,z),r=range(.139,.324),H=range(11,18),lean=range(-.06,.078);
    const twist=range(-.031,.031),rings=[[-.62,1.74],[.32,1.08],[3,.91],[H*.64,.67],[H,.23]];
    for(let k=0;k<rings.length;k++){
      const [h,w]=rings[k]
      for(let j=0;j<=10;j++){
        const a=tau*j/10,d=r*w*(1+.091*cos(a*4.)),v=.53+.21*sin(a*3.2+z)+.097*k;
        if(k<4&&j<10)quad(wood,wood.p.length/3,wood.p.length/3+11)
        vertex(wood,x+lean*h+cos(a)*d,y+h,z+twist*h+sin(a)*d,j/10,.34*h,v,(k<2?1.23:.94)*v,.83*v)
      }
    }
    trees.push({x,z,r,dx:lean,dz:twist})
    shadow(x,z,1.21)
    for(let h=1.65;h<H;h+=range(.28,.53)){
      const a=h*4.72+z,dir=cos(a);
      let L=range(1.68,3.31)*Math.pow(1-h/H,.41)
      if(h<6.2&&dir<.5)L=Math.min(L,Math.max(.16,edge-2.43))
      if(h<6.2&&z<-41&&z>-56){
        if(dir<.84)continue
        L=Math.min(L,1.37)
      }
      if(L<.33)continue
      if(h<5.5)spray14(x+h*lean,y+h,z+h*twist,a,L,.32*L,range(.48,.81))
      else bough(x+h*lean,y+h,z+h*twist,a,L,.39*L,-.34*L,-.45*L,range(.46,.98),h<7?3:1)
    }
  }
  // Drooping crowns frame the path above the player's unobstructed view.
  for(const {x,z,r,dx,dz} of trees){
    const d=x-path(z)
    if(Math.abs(d)>4.42||z<-74||z>1)continue
    const y=ground(x,z)
    for(let j=0;j<3;j++){
      const a=(d>0?Math.PI:0)+range(-.88,.88),h=range(4.64,5.56)+j*.57
      const H=Math.max(y+h,ground(path(z),z)+4.65+j*.37)
      const X=x+dx*(H-y),Z=z+dz*(H-y),L=range(2.56,4.31)
      const start=needles.p.length
      spray14(X,H,Z,a,L,range(.48,1.11),range(.53,.96))
      // Arch tips over the camera, including where the slope rises under them.
      for(let k=start;k<needles.p.length;k+=3){
        const Ztip=needles.p[k+2],minimum=ground(path(Ztip),Ztip)+3.85;
        needles.p[k+1]=Math.max(minimum,needles.p[k+1])
      }
    }
  }
  // Nurse logs follow the edges of the channel. Keep all wood and
  // sprouts outside the walking line, including the side trails.
  function nurseLog(z0,z1,edge0,edge1,R,heights){
    const x0=path(z0)+edge0,x1=path(z1)+edge1;
    const [y0,y1]=heights||[ground(x0,z0)+R*.37,ground(x1,z1)+R*.32];
    const axis=new THREE.Vector3(x1-x0,y1-y0,z1-z0),len=axis.length();
    axis.normalize()
    const u=new THREE.Vector3(0,1,0).cross(axis).normalize(),v=axis.clone().cross(u)
    const slices=28,n=36,phase=range(0,tau)
    for(let k=0;k<=slices;k++){
      const f=k/slices
      for(let j=0;j<=n;j++){
        const a=tau*j/n,ca=cos(a),sa=-sin(a)
        const rib=sin(9*a+phase+.93*f)*.054+cos(15*a+f*2)*.045
        const r=R*(1-.24*f+rib+.035*sin(f*14+3*a))
        const t=f*len+(k===slices?(.085*sin(7*a)+.042*sin(a*12)):0)
        const X=x0+t*axis.x+r*(u.x*ca+v.x*sa)
        const Y=y0+t*axis.y+r*(u.y*ca+v.y*sa)
        const Z=z0+t*axis.z+r*(u.z*ca+v.z*sa)
        const light=(.76+2.4*rib)*(.81+.27*sa+.07*cos(t*8))
        const moss=Math.max(0,sa+.28*sin(t*5+4*a))
        if(k<slices&&j<n)quad(wood,wood.p.length/3,wood.p.length/3+n+1)
        vertex(wood,X,Y,Z,j/n,t*.5,light*(1-.29*moss),light*(.71+.57*moss),light*(.59-.17*moss))
      }
      if(k>1&&k<slices-2&&rnd()>.45){
        const X=x0+axis.x*f*len,Y=y0+axis.y*f*len+R*(.77-.23*f),Z=z0+axis.z*f*len;
        for(let j=0;j<6;j++)frond(bush,X,Y,Z,j*2.4+k,range(.12,.38),.088,range(.04,.27),.23,range(.69,1.16),2)
      }
    }
    // Inset splintered end grain.
    const rim=wood.p.length/3-n-1
    for(let j=0;j<n;j++){
      const start=wood.p.length/3
      for(const b of [rim+j,rim+j+1])vertex(wood,wood.p[b*3],wood.p[b*3+1],wood.p[b*3+2],.55*cos(b*tau/n),.55*sin(b*tau/n),1.41,.94,.67)
      vertex(wood,x1-axis.x*.075,y1-axis.y*.075,z1-axis.z*.075,0,0,1.04,.63,.43)
      wood.i.push(start,start+1,start+2)
    }
  }
  nurseLog(-4.22,-.63,2.94,4.12,.32)
  nurseLog(-28.41,-25.72,3.19,4.68,.26)
  nurseLog(-39.71,-35.53,3.08,4.43,.33)
  // Share the bank vegetation batch. Each quarter of the atlas contains
  // one full-height plant so its UV height still drives the wind animation.
  const wetAtlas=paint(1024,1024,(c,w,h)=>{
    c.drawImage(sedgeTexture.image,0,0,256,1024);
    for(let variant=0;variant<2;variant++){
      c.save();c.translate(384+256*variant,0);
      c.lineCap='round';
      line(c,0,1019,0,9,5.5,'#39542c');line(c,-1,1019,-1,12,2.4,'#b8b575');
      const count=variant?44:35;
      for(let j=0;j<count;j++)for(let side of [-1,1]){
        const t=(j+.39)/count,Y=897-850*t+side*4.7;
        if((j===6||j===17)&&variant&&side===1)continue;
        const len=(.22+.78*Math.pow(sin(Math.PI*(.16+.84*t)),.68))*range(94,118);
        const span=(variant?8:10)*range(.79,1.13);
        const sweep=len*range(.19,.45)+13*t;
        c.save();c.translate(0,Y);c.scale(side,1);
        c.rotate(-Math.atan2(sweep,len));
        const light=range(.84,1.24),gr=c.createLinearGradient(0,-span,0,span);
        gr.addColorStop(0,'#455e32');gr.addColorStop(.30,variant?'#77893b':'#69803b');
        gr.addColorStop(.46,'#91a362');gr.addColorStop(.55,'#455f32');gr.addColorStop(1,'#283e26');
        c.fillStyle=gr;c.beginPath();c.moveTo(0,0);
        c.quadraticCurveTo(len*.17,-span*1.7,len*.75,-span*.69);
        c.quadraticCurveTo(len*.93,-span*.54,len,-span*.42);
        c.bezierCurveTo(len*.85,span*.14,len*.34,span*1.36,0,span*.27);
        c.fill();c.clip();
        for(let k=0;k<11;k++){
          const px=k*len/11;
          line(c,px,0,px+8,-span,.95,'rgba(208,226,160,.39)');
          line(c,px,0,px+10,span,1.35,'rgba(19,48,22,.41)');
        }
        c.globalAlpha=.55*light;line(c,1,0,len*.91,-span*.24,1.55,'#b8c187');
        if(rnd()<.53){
          const q=range(.14,.62)*len;
          line(c,q,-2,q+range(3,19),-3,range(1.55,3.95),'#d0e3db');
          line(c,q+16,-3,q+18,-3,2.7,'#dbeaf1');
        }
        c.restore();
      }
      c.restore();
    }
    // Moss spore stalks and feathery shoots on the exposed flares.
    c.save();c.translate(896,1024);c.scale(1,4);
    for(let k=0;k<114;k++){
      const x=range(-76,76),dx=range(-42,42),len=range(72,221)*(1-.47*Math.abs(x)/76);
      const tone=['#617533','#809538','#445b2a','#768634'][k%4];
      line(c,x,0,x+dx,-len,2.5,'#535728');
      for(let j=4;j<18;j++){
        const t=j/18;
        line(c,x+t*dx,-len*t,x+dx*t+(j%2?1:-1)*range(4,10),-len*t-11,range(2.5,5),j===17?'#a3ac54':tone);
      }
    }
    c.restore();
  });
  wetAtlas.anisotropy=1;sedge.mat.map=wetAtlas;sedgeTexture.dispose();
  sedge.mat.alphaToCoverage=true;sedge.mat.blending=THREE.NoBlending;
  for(let i=0;i<sedge.uv.length;i+=2)sedge.uv[i]=.003+.244*sedge.uv[i];
  // Fold each blade along its central rib, then let the tip hang over
  // the stones. Separate horizontal and vertical reach on narrow banks.
  function vergePlant(z,side,edge,size,count){
    const x=path(z)+side*edge, y=ground(x,z)-.036;
    if(trees.some(q=>(q.x-x)**2+(q.z-z)**2<(q.r*1.18)**2))return;
    const limit=side<0&&z<-11&&z>-22?1.72:side>0&&z<-41&&z>-56?2.4:1.455;
    if(edge<limit+.31)return;
    const rot=range(0,tau);
    for(let k=0;k<count;k++){
      const a=rot+k*2.4,dx=cos(a),dz=sin(a),length=size*range(.72,1.18);
      const width=length*range(.078,.122),blade=(k%2+1.5)*.25;
      const rise=range(.17,.62),tilt=range(-.46,.46),curl=range(-.09,.09);
      const shade=range(.66,1.15),steps=length>.72?6:4;
      const first=sedge.p.length;
      for(let j=0;j<=steps;j++){
        const t=j/steps,run=length*(.64*t+.28*t*t),h=y+length*(rise*t+1.51*t*(1-t));
        const hue=shade*(.27+t*.61+.29*sin(t*3.14))*(.92+.08*sin(t*14+a));
        for(let s=-1;s<=1;s++){
          if(j<steps&&s<1)quad(sedge,sedge.p.length/3,sedge.p.length/3+3);
          const lateral=width*s+curl*run*t;
          const X=x+run*dx+lateral*dz,Z=z+run*dz-lateral*dx;
          const Y=h+width*(s*(tilt+.28*sin(5*t+a))-.3*Math.abs(s));
          const v=hue*(s===0?1.07:.91+.22*s*cos(a+t*4));
          vertex(sedge,X,Y,Z,blade+s*.123,t,v*.88,v,v*(.88+.14*t));
        }
      }
      let reach=0;
      for(let i=first;i<sedge.p.length;i+=3)
        reach=Math.max(reach,-side*(sedge.p[i]-x)+.45*Math.abs(sedge.p[i+2]-z));
      if(reach>edge-limit){
        const scale=(edge-limit)/reach;
        for(let i=first;i<sedge.p.length;i+=3){
          sedge.p[i]=x+(sedge.p[i]-x)*scale;
          sedge.p[i+2]=z+(sedge.p[i+2]-z)*scale;
        }
      }
    }
  }
  seed=991178;
  for(const [z,side,edge,size] of [[-.54,-1,1.96,1.04],[-1.44,-1,2.13,1.32],[-2.16,-1,2.06,.97],[-3.4,-1,2.38,1.12],[.06,1,2.24,1.04],[-.94,1,2.41,1.28],[-2.53,1,2.11,1.03]])
    vergePlant(z,side,edge,size,12);
  for(let z=-4;z>-66;z-=range(.59,1.25)){
    const side=rnd()<.58?-1:1;
    vergePlant(z,side,range(1.85,2.79),range(.51,1.19),9);
  }
  for(const [x,y,z,a] of mossAnchors){
    const d=x-path(z);
    if(Math.abs(d)<1.95||y<ground(x,z)||rnd()>.63||
       (d<0&&z<-11&&z>-22)||(d>0&&z<-41&&z>-56))continue;
    for(let j=0;j<3;j++){
      const start=sedge.uv.length,size=range(.067,.214);
      frond(sedge,x,y,z,a+j*1.57,size*.46,size*.56,size*range(-.82,.81),size*.62,range(.65,1.09),1);
      for(let i=start;i<sedge.uv.length;i+=2)sedge.uv[i]=.752+.246*sedge.uv[i];
    }
  }
  // Storm-broken stubs grow out of actual trunk axes. Retain the dark
  // bark on the underside and a jagged, lighter splintered end grain.
  seed=718441;
  for(const {x,z,r,dx,dz} of trees){
    const side=Math.sign(x-path(z)),edge=Math.abs(x-path(z));
    if(edge>5.5||r<.26||z<-69||z>3)continue;
    const base=ground(x,z);
    for(let k=0;k<3;k++){
      const angle=range(0,tau),length=range(.32,.96);
      const ax=cos(angle),az=sin(angle),height=range(.91,3.31)+.43*k;
      const originX=x+dx*height,originZ=z+dz*height;
      const endZ=originZ+az*(r+length),endX=originX+ax*(r+length);
      const clearance=Math.min(side*(originX-path(originZ)),side*(endX-path(endZ)));
      if(clearance<verge18(side,endZ)+.32)continue;
      const rad=range(.062,.14),rise=range(-.38,.48),start=wood.p.length/3;
      for(let ring=0;ring<4;ring++){
        const t=[-.21,.09,.62,1][ring],radius=rad*[1.87,1.43,.79,.63][ring];
        for(let v=0;v<=7;v++){
          const theta=tau*v/7,lateral=radius*sin(theta);
          const splinter=ring===3?.079*sin(theta*3+angle)*cos(theta):0;
          const dist=r+t*length+splinter;
          const X=originX+ax*dist-az*lateral,Z=originZ+az*dist+ax*lateral;
          const Y=base+height+rise*t+radius*cos(theta)+.056*sin(t*3.14);
          const tone=.67+.29*cos(theta);
          if(v<7&&ring<3)quad(wood,wood.p.length/3,wood.p.length/3+8);
          vertex(wood,X,Y,Z,theta*rad,t*.61,tone*.89,tone*.9,tone*.68);
          if(ring===2&&v===4)drape18.push([X,Y,Z,angle,range(.16,.41)]);
        }
      }
      const rim=start+24;
      for(let v=0;v<7;v++){
        const n=wood.p.length/3;
        for(let k=0;k<2;k++){
          const j=3*(rim+v+k);
          vertex(wood,wood.p[j],wood.p[j+1],wood.p[j+2],.5+.21*cos(tau*(v+k)/7),.5+.21*sin(tau*(v+k)/7),1.64,1.17,.68);
        }
        vertex(wood,endX-ax*.046,base+height+rise,endZ-az*.046,.5,.5,1.18,.79,.49);
        wood.i.push(n,n+2,n+1);
      }
    }
  }
  for(const [x,y,z,angle,size] of drape18){
    const side=Math.sign(x-path(z));
    if(Math.abs(x-path(z))<verge18(side,z)+.34)continue;
    for(let k=0;k<4;k++){
      const L=size*range(.59,1.36),w=range(.033,.074),a=angle+1.7*k;
      const start=sedge.uv.length;
      frond(sedge,x,y,z,a,w*.66,w,-L,.082,range(.65,1.14),2);
      for(let i=start;i<sedge.uv.length;i+=2)sedge.uv[i]=.752+.245*sedge.uv[i];
    }
  }
  // Cedar snags alternate with young hemlock stands on the narrow bench
  // above the water. Leave entire windows open around the two crossings,
  // viewpoints, navigable forks and the rest clearing. No new materials.
  function bank22(index){
    const saved=seed;
    seed=0x941ade+index*7811;
    const pockets=[
      [[21,28,1],[31,35,0],[56,60,0]],
      [[60,74,2],[81,91,1],[111,120,0]],
      [[120,132,1],[153,160,0],[169,180,2]],
      [[180,194,1],[201,219,2],[229,238,0]],
      [[240,251,0],[261,269,1],[286,295,2]]
    ];
    const heads=[wood,needles,bush,sedge].map(b=>[b,b.p.length]);
    for(const [a,b,kind] of pockets[index]){
      if(a>=finish)break;
      const stop=Math.min(b,finish);
      // Torn sapwood, scarfed rims and radial flutes on broken red cedar.
      // Buttresses follow the ground and fork along the outside of the trail.
      const z=-range(a+.7,stop-.41),r=range(.41,.66),x=path(z)+2.33+r*.92;
      if(!trees.some(t=>Math.hypot(x-t.x,z-t.z)<r+t.r+.39)){
        const y=ground(x,z),H=kind===2?range(6.4,9.4):range(1.85,4.12);
        const n=23,dx=range(.01,.11),dz=range(-.084,.084);
        trees.push({x,z,r,dx,dz});
        const rings=[[-1.1,1.71],[.17,1.49],[.59,1.18],[1.21,1.03],[H-.46,.92],[H,.86],[H-.19,.53],[H-.34,.04]];
        for(let i=0;i<rings.length;i++)for(let j=0;j<=n;j++){
          const angle=tau*j/n,[h,w]=rings[i],flute=sin(angle*7+z)+.58*cos(angle*5-h*.29);
          const jag=.14*flute+.29*cos(angle*3)+.19*Math.max(0,sin(angle*8))**5;
          const Y=h+(i<5?0:i===5?jag:jag*.18);
          const R=r*w*(1+(.056+.112*Math.max(0,1-h))*flute);
          const light=(.84+.21*flute)*(i===0?.22:i===1?.54:1);
          if(i<7&&j<n)quad(wood,wood.p.length/3,wood.p.length/3+n+1);
          vertex(wood,x+dx*Y+R*cos(angle),y+Y,z+dz*Y+R*sin(angle),j/n*2.0,Y*.47,
            light*(i>=6?1.98:.94),light*(i<3?1.24:.94),light*(i>=6?.52:.73));
        }
        shadow(x,z,r*2.9);
        for(let k=0;k<7;k++)buttress18(x,y,z,k*tau/7+range(-.19,.19),r,range(1.28,2.26),r*range(.22,.36),z+k*1.72,false);
      }
      if(kind===2&&stop-a>7)nurseLog(-stop+.3,-stop+4.92,2.64,3.7,.41);
      for(let d=a+.4;d<stop;d+=range(1.3,2.55)){
        if(kind!==0||rnd()<.46)sapling21(-d,range(2.54,3.54));
        const D=range(2.23,3.04),X=path(-d)+D,Y=ground(X,-d);
        // Tall salal in irregular domes, shaded down near its woody base.
        const H=range(1.21,2.36)*(kind===0?1.27:.92),rot=rnd()*tau;
        for(let j=0;j<12;j++){
          const theta=rot+2.39996*j,L=range(.27,.91),h=H*(1.11-.48*L)*range(.78,1.1);
          frond(bush,X,Y-.09,-d,theta,L,.24*h,h,.43*h,range(.59,1.04),2);
        }
        if(clumps)clumps[2+index%2].push({x:X,z:-d,y:Y,a:rot,tint:.82,scale:2.21,high:true});
      }
    }
    // Clip whole pocket to the river side, even on the outside of bends.
    for(const [b,start] of heads)for(let i=start;i<b.p.length;i+=3){
      const z=b.p[i+2],center=path(z);
      if(b.p[i]<center+1.61&&b.p[i+1]<ground(center,z)+3.68)b.p[i]=center+1.61;
    }
    seed=saved;
  }
  let section23=0
  function sealSection21(){
   // Keep the distribution independent of the tree and fern generators.
   const previous25=seed,lo25=-60*section23
   seed=429217+section23*98219
   for(const tr of trees){
    const {x,z,r,dx,dz}=tr,bank=x-path(z)
    if(z>lo25||z<=lo25-60||Math.abs(bank)>8||r<.31)continue
    const y=ground(x,z),baseAngle=bank<0?0:Math.PI
    // Little shelves of licorice fern emerge from the moss seams.
    for(let j=0;j<(r>.55?4:2);j++){
     const a=baseAngle+range(-1.38,1.38),h=range(.82,4.5)
     const R=r*(1.12-.053*(h-.8))
     const cx=x+h*dx+cos(a)*R,cz=z+h*dz+sin(a)*R
     for(let k=-2;k<=2;k++){
      const size=range(.27,.63)
      frond(bush,cx,y+h,cz,a+k*.57,size,.082*size,range(-.25,.04),range(.21,.47),range(.63,1.15),4)
     }
    }
   }
   // Small contrasting cohorts between the woody roots and dark humus.
   for(let j=0;j<56;j++){
    const z=lo25-range(.1,59.9),side=rnd()<.5?-1:1
    const x=path(z)+side*range(edge21(side,z)+.32,3.9)
    if(channel21(x,z,.45)||z< -43&&z> -54&&side>0)continue
    const y=ground(x,z),size=range(.12,.45)
    shadow(x,z,size*.92)
    for(let k=0;k<6;k++)frond(bush,x,y-.03,z,k*2.4,size*.79,size*.21,size*range(.3,1.12),.29*size,range(.49,1.56),2)
   }
   seed=previous25
   const root=scene.userData.rootTreads23?.[section23++]
   for(const b of batches){
    if(!b.i.length)continue;
    if(b!==ao&&b!==needles)for(let i=0;i<b.p.length;i+=3){
      // Keep all banks outside the traversable width on a tight bend.
      const z=b.p[i+2];
      if(z> -59)continue;
      const center=path(z),dx=b.p[i]-center,side=dx<0?-1:1;
      const margin=edge21(side,z)+.052;
      if(Math.abs(dx)<margin&&b.p[i+1]<ground(center,z)+3.34)
        b.p[i]=center+side*margin;
    }
    // Roots cross the tread intentionally. Merge them after clipping verge
    // foliage, and retain the winding used for their collision triangles.
    if(b===wood&&root){
      const start=b.p.length/3
      for(const name of ['p','c','uv'])for(const entry of root[name])b[name].push(entry)
      for(let i=0;i<root.i.length;i+=3)b.i.push(start+root.i[i],start+root.i[i+2],start+root.i[i+1])
    }
    if(b!==ao){
     for(let vi=0;vi<b.p.length;vi+=3){
      const x=b.p[vi],z=b.p[vi+2],h=b.p[vi+1],canopy=sin(x*.69+z*.44+h*.14)*cos(z*.71-h*.24)
      const cool=.5+.5*sin(z*.19+x*.32),light=1+.22*canopy+.06*sin(h*2.1+z)
      b.c[vi]*=light*(1.09-.17*cool)
      b.c[vi+1]*=light*.995
      b.c[vi+2]*=light*(.94+.18*cool)
     }
    }
    const g=new THREE.BufferGeometry();
    for(let [name,arr,n] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(name,new THREE.Float32BufferAttribute(arr,n));
    if(b===wood){
      // The original rings sweep clockwise. Turn faces outward so normal
      // mapping follows the visible exterior of each cedar.
      for(let i=0;i<b.i.length;i+=3){
        const j=b.i[i+1];b.i[i+1]=b.i[i+2];b.i[i+2]=j;
      }
    }
    g.setIndex(b.i);
    // Basic cutout shaders do not use normal data. Preserve all bark normals.
    if(!b.mat.isMeshBasicMaterial)g.computeVertexNormals();
    b.p=[];b.c=[];b.i=[];b.uv=[];
    const mesh=new THREE.Mesh(g,b.mat);mesh.receiveShadow=b===wood;
    // Solid terrain and trunks write depth first. Delaying cutout cards
    // avoids shading masked vegetation hidden behind nearby rocks.
    if(b.mat.alphaTest>0)mesh.renderOrder=b===needles?3:1;
    scene.add(mesh)
  }
  }
  // A windthrow caught above the tread. The first forest sequence in the
  // hiking reference shows this form, but its exact chainage is unknown.
  function windthrow22(){
    const nearest=side=>(side<0?veteran22:trees).filter(t=>{
      const d=(t.x-path(t.z))*side
      return d>2.1&&d<5&&t.r>.21&&t.z< -21&&t.z> -42
    }).sort((a,b)=>Math.abs(a.z+31)-Math.abs(b.z+31))[0]
    const a=nearest(-1),b=nearest(1)
    if(!a||!b)return
    const save=seed
    const ap=ground(a.x,a.z),bp=ground(b.x,b.z),h=ground(path((a.z+b.z)/2),(a.z+b.z)/2)+3.58
    const z0=a.z+a.dz*(h+.37-ap),z1=b.z+b.dz*(h-.32-bp)
    nurseLog(z0,z1,a.x+a.dx*(h+.37-ap)-path(z0),b.x+b.dx*(h-.32-bp)-path(z1),.236,[h+.37,h-.32])
    seed=save
    scene.userData.windthrow22=[z0,z1,h]
  }
  windthrow22()
  bank22(0);
  sealSection21();
  // The stream, occasional side gullies and an opening on the uphill bank
  // govern the plant communities. Keep a full visibility margin at the end.
  function emptyBank21(d,z,r){
    if(channel21(path(z)+d,z,r))return true;
    if(d>0&&Math.abs(d-5.7)<1.95+r)return true;
    return false;
  }
  // Juvenile hemlock silhouettes with a tilted leader under the red cedars.
  // These use the same masks and bark as the mature canopy.
  function sapling21(z,d){
    const x=path(z)+d;
    if(trees.some(q=>Math.abs(q.z-z)<2&&(q.x-x)**2+(q.z-z)**2<(q.r+.78)**2))return;
    const y=ground(x,z),height=range(2.65,8.21),rad=height*.013;
    const dx=range(-.084,.084),dz=range(-.075,.075),rot=range(0,tau);
    const levels=15+Math.floor(height*1.62),width=height*range(.146,.25);
    for(let j=0;j<2;j++)for(let k=0;k<=6;k++){
      const a=rot+tau*k/6,taper=rad*(1-.87*j);
      if(!j&&k<6)quad(wood,wood.p.length/3,wood.p.length/3+7);
      vertex(wood,x+dx*height*j+cos(a)*taper,y-.14+height*j,z+dz*height*j+sin(a)*taper,k/6,height*.38*j,.48,.55,.39);
    }
    const value=range(.51,1.09);
    for(let j=0;j<levels;j++){
      const t=j/levels,h=height*(.092+.91*t),a=rot+j*2.4;
      const span=width*range(.79,1.27)*Math.pow(1-t,.62);
      bough(x+dx*h,y+h,z+dz*h,a,span,.39*span,span*(.44*t-.2),-.68*span,value*(.7+.56*t),Math.abs(d)<10?2:1);
    }
  }
  // Forest sections own their layout seed and geometry ranges. Culling is
  // independent of these boundaries, so an overhanging branch always stays
  // visible across a section change. The original 0–60 m uses a deeper
  // existing backdrop at the join.
  function populate21(index,profile){
    const first=index*60,last=Math.min(first+(index===4?84:60),end21);
    if(first>=last)return;
    seed=0x13137b+index*178391;
    const grove=index===1,water=index===2,gap=index===4;
    const clear=(d,z)=>gap&&z<=-258&&z>=-294&&d> -10&&d<15&&
      ((z+278)/17)**2+((d-1.8)/11)**2<1;
    const from=Math.max(first,grove?78:0),edgeStart=Math.max(first,grove?69:0);
    const begin=trees.length;
    mossAnchors.length=0;drape18.length=0;
    // Widely flared, old trunks above the trail. The lower bank leaves a
    // window to the crossing and thicker, alternating cover at the bends.
    for(let d=edgeStart+1.3;d<last;d+=range(...profile.spacing)){
      const z=-d,side=(rnd()<profile.left?-1:1);
      const r=range(...profile.radii);
      const margin=side<0?2.14+r*1.61:2.26+r*1.26;
      const offset=side*(margin+range(.03,.49));
      if(!clear(offset,z)&&!emptyBank21(offset,z,r*2.15))tree(path(z)+offset,z,r);
    }
    for(let j=0;j<Math.max(0,last-from)*profile.density;j++){
      const z=-range(from,last),d=range(-24,24),r=range(.14,.69);
      if(Math.abs(d)<2.32+1.52*r||emptyBank21(d,z,r)||channel21(path(z)+d,z,r*2.15)||clear(d,z))continue;
      tree(path(z)+d,z,r);
    }
    for(let i=begin;i<trees.length;i++){
      const {x,z,r,dx,dz}=trees[i],d=x-path(z),edge=Math.abs(d),y=ground(x,z);
      if(edge<5.8&&r>.24){
        const legs=r>.53?7:4;
        for(let j=0;j<legs;j++){
          const a=j*tau/legs+range(-.33,.33);
          buttress18(x,y,z,a,r,r*range(1.32,grove?3.4:2.54),r*range(.17,.319),z*1.37+j*5.1,false);
        }
        for(let j=0;j<3;j++){
          const a=(d<0?0:Math.PI)+range(-.89,.89);
          const h=Math.max(ground(path(z),z)-y+4.92,range(4.03,6))+j*.56;
          const k0=needles.p.length;
          spray14(x+h*dx,y+h,z+h*dz,a,range(2.12,4.39),range(.55,1.01),range(.49,.99));
          for(let k=k0;k<needles.p.length;k+=3){
            const zz=needles.p[k+2];
            needles.p[k+1]=Math.max(needles.p[k+1],ground(path(zz),zz)+3.91);
          }
        }
      }else if(edge<14){
        const a0=range(0,tau),base=range(1.87,4.14);
        for(let j=0;j<11;j++){
          const a=a0+2.4*j,L=range(1.23,2.79),h=base+j*.24;
          bough(x+h*dx,y+h,z+h*dz,a,L,L*.32,-.25*L,-.53*L,range(.44,.82),2);
        }
      }
    }
    for(let k=0;k<(last-from)*3.75;k++){
      const z=-range(from,last),d=rnd()<.45?range(8.32,20.3):-range(4.99,19.2);
      if(!clear(d,z))sapling21(z,d);
    }
    // Nurse logs are anchored in the duff at both ends, with stems,
    // splintered breaks and shoots using the existing materials.
    for(const [start,end,d0,d1,r] of profile.logs)
      if(start<last)nurseLog(-start,-end,d0,d1,r);
    if(clumps)for(const side of [-1,1]){
      for(let z=-edgeStart;z>-last;z-=range(.65,1.32)){
        const edge=range(1.99,3.15)+(side<0&&rest21(z)?1.53:0);
        const x=path(z)+side*edge;
        if(emptyBank21(side*edge,z,.18)||trees.some(t=>Math.abs(t.z-z)<2&&(x-t.x)**2+(z-t.z)**2<(1.17*t.r)**2))continue;
        const tone=range(.71,1.12)*profile.tint;
        const size=range(1.64,2.81)*(gap&&clear(side*edge,z)?.67:1);
        clumps[rnd()<.5?0:1].push({x,z,y:ground(x,z),a:rnd()*tau,tint:tone,scale:size,high:true});
        shadow(x,z,.78);
        for(let j=0;j<4;j++){
          const Z=z+range(-.54,.54),D=edge+range(-.52,.81),X=path(Z)+side*D;
          if(D<edge21(side,Z)+.19||emptyBank21(side*D,Z,.11))continue;
          clumps[j%2+2].push({x:X,z:Z,y:ground(X,Z),a:rnd()*tau,tint:tone*range(.79,1.25),scale:range(.83,1.91)});
        }
      }
    }
    for(let j=0;j<(last-edgeStart)*23;j++){
      const z=-range(edgeStart,last),d=range(-9.9,10.81),x=path(z)+d;
      if(Math.abs(d)<edge21(Math.sign(d),z)+.24||emptyBank21(d,z,.04))continue;
      const y=ground(x,z),scale=range(.66,2.4);
      if(clumps&&(Math.abs(d)<4.9||d>7.63||j%5===1)){
        clumps[2+j%2].push({x,y,z,a:rnd()*tau,tint:range(.53,1.13)*profile.tint,scale});
        if(Math.abs(d)<5.1&&scale>1.15)shadow(x,z,scale*.36);
      }
      const a=rnd()*tau;
      for(let k=0;k<3;k++){
        const L=range(.3,.96);
        frond(bush,x,y-.03,z,a+2.4*k,L*.78,L*.28,L*range(.27,.92),L*.85,range(.56,1.27)*profile.tint,Math.abs(d)<5?2:1);
      }
    }
    for(let j=0;j<(last-edgeStart)*13;j++){
      const z=-range(edgeStart,last),side=rnd()<.5?-1:1;
      const edge=edge21(side,z)+range(.17,1.56),d=side*edge;
      if(emptyBank21(d,z,.06))continue;
      const x=path(z)+d,y=ground(x,z),a=rnd()*tau;
      for(let k=0;k<4;k++){
        const L=range(.146,.446);
        frond(bush,x,y-.02,z,a+2.4*k,L*.87,L*.27,L*range(.28,.88),L*.88,range(.71,1.49)*profile.tint,2);
      }
      if(j%11===1)vergePlant(z,side,edge,range(.46,1.1),9);
      const start=sedge.uv.length;
      for(let k=0;k<4;k++){
        const L=range(.13,.39)*(water?1.18:1);
        frond(sedge,x,y-.042,z,a+2.4*k,L*.21,L*.53,L,.04,range(.52,.91)*profile.tint,1);
      }
      for(let k=start;k<sedge.uv.length;k+=2)sedge.uv[k]=.003+.244*sedge.uv[k];
    }
    for(const [x,y,z,a] of mossAnchors){
      if(Math.abs(x-path(z))<1.98||rnd()>.75)continue;
      const start=sedge.uv.length;
      for(let k=0;k<3;k++){
        const L=range(.067,.224);
        frond(sedge,x,y,z,a+k*1.57,L*.43,L*.52,L*range(-.78,.76),L*.62,range(.62,1.19),1);
      }
      for(let k=start;k<sedge.uv.length;k+=2)sedge.uv[k]=.752+.246*sedge.uv[k];
    }
    bank22(index);
    sealSection21();
  }
  // Grove, tributary, winding climb, then a break in the canopy.
  populate21(1,{spacing:[4.7,7.6],left:.77,radii:[.74,1.18],density:8.9,tint:.96,
    logs:[[83,87,-2.75,-4.05,.39],[93,96,3.14,4.37,.36],[109,114,-3.68,-2.63,.3]]});
  populate21(2,{spacing:[6.31,9.1],left:.68,radii:[.42,.92],density:7.7,tint:1.08,
    logs:[[126,130,3.14,4.79,.25],[138,143,-3.19,-4.29,.33],[162,165,3.38,3.13,.3]]});
  populate21(3,{spacing:[5.55,9.23],left:.48,radii:[.48,.99],density:8.2,tint:1,
    logs:[[188,191,-3.58,-2.92,.25],[206,211,3.31,4.74,.31],[228,231,-3.04,-3.84,.32]]});
  populate21(4,{spacing:[6.74,9.92],left:.58,radii:[.44,.88],density:7.65,tint:1.12,
    logs:[[249,253,3.27,4.17,.29],[288,291,-3.19,-3.97,.29],[302,305,3.34,4.28,.37]]});

  delete scene.userData.rootTreads23
  for(const assemble of fernBatches21)assemble();
}
