// All dimensions are in meters. Each rigid part is one vertex-colored batch.
function makeHiker(scene,blue=false,visitor35=false) {
  const T=THREE, V=(...a)=>new T.Vector3(...a), pi=Math.PI, up=V(0,1,0);
  const person=roster17[+blue],shell=person.shell,seam=person.seam,pant=person.pants, dark=0x191a1b, pack=0x35393d,
    tape=0x987653, trim=0x252729, rubber=0x1b1918, hide=person.boot, silver=0xc4c4bc;
  const rig=new T.Group(); scene.add(rig);
  // A matte micro-weave with mipmapping so the fabric stays still in motion.
  const fabric=new Uint8Array(192*192*4);
  let thread=713;
  for(let i=0;i<192*192;i++){
    thread=Math.imul(thread,1664525)+1013904223>>>0;
    const x=i%192,y=(i/192)|0;
    const rib=(x%16===0||y%16===0)?-17:0;
    const tone=209+(thread>>>28)*2+((x+(y>>1))%2)*14+rib+Math.floor(2*Math.sin(y*2.24));
    // Fine bias creases in the ripstop, prefiltered with the thread grid.
    const u=2*pi*x/192,v=2*pi*y/192;
    const pucker=Math.sin(9*v+4*u+1.6*Math.sin(2*u-v))+Math.cos(7*v-6*u+2*Math.sin(3*u+v));
    const grain=Math.min(255,tone+8*pucker-31*Math.max(0,pucker-1.24));
    fabric.set([grain,grain,grain,255],4*i);
  }
  const cloth=visitor35?makeHiker.weave35:(makeHiker.weave35=new T.DataTexture(fabric,192,192));
  cloth.wrapS=cloth.wrapT=T.RepeatWrapping;
  cloth.generateMipmaps=true;cloth.minFilter=T.LinearMipmapLinearFilter;
  cloth.magFilter=T.LinearFilter;cloth.needsUpdate=true;
  const material=new T.MeshStandardMaterial({map:cloth,vertexColors:true,roughness:.99});
  // Diffuse sky fill through the bright creek opening. No specular fabric coat.
  const weatherTime={value:0},rainLevel=material.userData.rainLevel={value:.25};
  material.onBeforeCompile=shader=>{
    shader.uniforms.hikeTime=weatherTime;shader.uniforms.rainLevel=rainLevel;
    shader.vertexShader='attribute float rainPanel; varying vec3 fabricCoord; varying float exposedShell;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`
      #include <begin_vertex>
      fabricCoord=position;
      exposedShell=rainPanel;`);
    shader.fragmentShader='uniform float hikeTime,rainLevel; varying vec3 fabricCoord; varying float exposedShell;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`
      #include <color_fragment>
      float beadLight=0.;
      if(exposedShell>.1){
        // Spots darken the weave on impact, then wick outward and fade.
        vec2 fabricP=(fabricCoord.xy+fabricCoord.z*vec2(.78,-.62))*26.;
        vec2 cell=floor(fabricP);
        float seedD=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.545);
        float age=fract(hikeTime*.175+seedD);
        vec2 center=.24+.52*fract(vec2(seedD*73.,seedD*257.)+floor(hikeTime*.175+seedD)*vec2(.47,.28));
        vec2 drop=(fract(fabricP)-center)*vec2(1.,.89);
        float spot=length(drop);
        float w=.065+.15*sqrt(age);
        float wet=(1.-smoothstep(.2*w,w+.048,spot))*smoothstep(0.,.017,age)*(1.-smoothstep(.03,.79,age));
        wet*=smoothstep(-.14,.14,.38+.76*rainLevel-fract(seedD*217.));
        diffuseColor.rgb*=1.-.35*wet*exposedShell;
        // A short-lived reflection in the raised bead before it sinks in.
        float highlight=1.-smoothstep(.015,.066,length(drop-vec2(.023,.027)));
        beadLight=highlight*wet*exposedShell*(1.-smoothstep(.06,.37,age));
      }`).replace('#include <opaque_fragment>',`
      vec3 skyNormal=normalize(mat3(viewMatrix)*vec3(.91,.42,.06));
      float exposed=clamp(.42+dot(normal,mat3(viewMatrix)*vec3(.44,.52,0.)),.0,1.);
      float sideLight=clamp(dot(normal,skyNormal),0.,1.);
      outgoingLight=outgoingLight*(.59+.58*exposed)+diffuseColor.rgb*vec3(.27,.32,.36)*sideLight;
      // A narrow grazing-angle lift outlines the dry woven fibres. The
      // wet panel stays darker while individual raised beads catch sky.
      float grazing26=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      float velvet26=grazing26*grazing26*exposedShell*(1.-.65*rainLevel);
      outgoingLight+=velvet26*(vec3(.018,.023,.027)+.11*diffuseColor.rgb)*(.43+.57*exposed);
      outgoingLight+=vec3(.36,.42,.48)*beadLight*(.18+.82*exposed);
      #include <opaque_fragment>`)
  };
  let positions=[],colors=[],normals=[],indices=[];
  function add(g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
    let base=positions.length/3,c=new T.Color(color);
    positions.push(...g.attributes.position.array); normals.push(...g.attributes.normal.array);
    for(let i=0;i<g.attributes.position.count;i++) colors.push(c.r,c.g,c.b);
    if(g.index) for(let i of g.index.array)indices.push(base+i);
    else for(let i=0;i<g.attributes.position.count;i++)indices.push(base+i);
    g.dispose();
  }
  function finish(parent=rig){
    let g=new T.BufferGeometry();
    for(let [k,a] of [['position',positions],['normal',normals],['color',colors]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));
    g.setIndex(indices);
    const shellPanels=new Float32Array(colors.length/3);
    for(let i=0;i<colors.length;i+=3){
      const r=colors[i],g=colors[i+1],b=colors[i+2];
      shellPanels[i/3]=((r>4.7*g&&g>4.8*b&&r>.055)||(blue&&b>1.4*g&&g>4.4*r&&b>.04))?1:(b>1.14*r&&b<1.25*r&&g<1.06*r&&r>.012?.29:0);
    }
    g.setAttribute('rainPanel',new T.BufferAttribute(shellPanels,1));
    let uv=[];for(let i=0;i<positions.length;i+=3)uv.push(positions[i]*1.95+positions[i+2]*1.21,positions[i+1]*1.95+positions[i+2]*.78);
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    let mesh=new T.Mesh(g,material); mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
    positions=[];colors=[];normals=[];indices=[];return mesh;
  }
  function box(c,x,y,z,w,h,d,rx,ry,rz){add(new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz)}
  function oval(c,x,y,z,w,h,d,rx,ry,rz){add(new T.SphereGeometry(1,Math.max(w,h,d)<.023?7:12,Math.max(w,h,d)<.023?5:9).scale(w,h,d),c,x,y,z,rx,ry,rz)}
  function tube(c,x,y,z,r,h){add(new T.CylinderGeometry(r,r,h,12),c,x,y,z)}
  function cord(c,r,...points){
    add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),points.length*2,r,5,false),c)
  }
  // Tailored cross sections with local darts specified by height, angle,
  // diagonal slope, spread and depth. The long panels stay smooth.
  let seed=7;
  function cut(c,shape,fold=.06,e=.86,n=24,darts=[],panels=[]){
    const offset=positions.length/3,phase=seed++*1.927,rows=[],start=indices.length;
    const f=t=>Math.sign(t)*Math.pow(Math.abs(t),e);
    const col=new T.Color(c);
    for(let i=1;i<shape.length;i++){
      let a=shape[i-1], b=shape[i], count=fold?Math.max(1,Math.ceil((b[0]-a[0])/(darts.length?.009:.022))):1;
      for(let k=0;k<count;k++)rows.push(a.map((v,j)=>v+((b[j]||0)-v)*k/count));
    }
    rows.push(shape[shape.length-1]);
    for(let j=0;j<rows.length;j++){
      const [y,w,d,z=0]=rows[j];
      for(let i=0;i<n;i++){
        const a=i*2*pi/n;
        let r=1+fold*(.34*Math.sin(a*3+y*4+phase)+.18*Math.sin(a*6-y*7+phase));
        // Fold ridges grow out of compressed joints. Tension wrinkles
        // fan away from seam anchors, tapering out on the broad panels.
        let color=.98+.036*Math.sin(a*3+phase+y*9)+.018*Math.sin(7*a+phase-y*15);
        const fabricPart=c===pant||c===shell;
        const isHood=c===shell&&n===32;
        const jacket=c===shell&&n===28;
        const outer=1-Math.max(0,-Math.cos(a));
        const ripple=Math.sin(7*a+22*y+phase)*.009+Math.sin(4*a-12*y)*.014;
        if(fabricPart){
          // Compression fans twist around a bent sleeve or trouser leg.
          const crease=87*y+phase+3*Math.sin(a+phase+y*9)+.74*Math.sin(4*a-y*18);
          const gather=(.58+.42*Math.cos(3*a-12*y+phase))*(jacket?.76:1);
          const tuck=Math.pow(.5+.5*Math.cos(crease),5)*gather;
          const crest=Math.sin(crease+1.12)*gather;
          r+=ripple-.057*tuck+.018*crest;
          color*=1-.31*tuck+.082*crest;
          if(isHood){
            const tape=Math.exp(-(((Math.min(i,n-i)-3)/.67)**2));
            color*=1-.16*tape;
            r-=.016*tape;
          }
          if(jacket)color*=1-.4*outer*Math.exp(-(((y-.053)/.108)**2));
          if(c===pant&&shape[0][0]<-.03)color*=1-.39*Math.exp(-(((y-.42)/.108)**2));
        }
        for(const [at,angle,slope,width,depth,arc=1.1] of darts){
          const q=Math.atan2(Math.sin(a-angle),Math.cos(a-angle));
          const curl=q*q*Math.sin(phase+at*119)*.012;
          const t=(y-at-slope*q-curl-.0023*Math.sin(5*q+phase+at*122))/width;
          if(Math.abs(t)>5)continue;
          const mask=Math.exp(-q*q/(arc*arc));
          const valley=mask*Math.exp(-t*t*1.56);
          const ridge=mask*Math.exp(-((t-1.36)**2)*.96);
          const counter=mask*Math.exp(-((t+1.8)**2)*1.3);
          r+=depth*(.64*ridge+.26*counter-valley);
          color*=1+depth*(.95*ridge-3.63*valley);
        }
        for(const [begin,end,tint] of panels)if(i>=begin&&i<=end)color*=tint;
        let zr=z+d*f(Math.cos(a))*r;
        // Draw the hood lining back from the nose, leaving a projecting brim and storm collar.
        if(c===shell && n===32 && zr<-.093){
          const recess=Math.min(1,Math.max(0,(y-.59)/.046),Math.max(0,(.795-y)/.041));
          zr+=Math.max(0,-.10-zr)*recess;
        }
        if(jacket&&y<.085){
          const hem=Math.min(1,(.085-y)*8),front=Math.max(0,-Math.cos(a));
          zr-=hem*front*(.024+.035*Math.abs(Math.sin(a)));
          r+=.051*hem;
        }
        const shift=isHood?.0048*Math.sin(y*21):0;
        const drape=jacket?-Math.max(0,.06-y)*(.153*Math.cos(a+.19)+.16*Math.min(0,Math.cos(a))):0;
        positions.push(w*f(Math.sin(a))*r+shift,y+drape,zr);
        if(c===shell&&y>.55)color*=Math.min(1,.58+(y-.55)*5);
        const shade=color*(.70+Math.min(j*.14,.3));
        colors.push(col.r*shade,col.g*shade,col.b*shade);
        if(j){let u=offset+j*n+i,v=offset+j*n+(i+1)%n;indices.push(u-n,v-n,u,v-n,v,u)}
      }
    }
    const end=offset+(rows.length-1)*n;
    for(let j=1;j<n-1;j++)indices.push(offset,offset+j+1,offset+j,end,end+j,end+j+1);
    let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions.slice(offset*3),3));
    g.setIndex(indices.slice(start).map(i=>i-offset));g.computeVertexNormals();
    normals.push(...g.attributes.normal.array);g.dispose();
    return function stitch(index,shade=seam,radius=.0015,low=-1,high=2){
      let line=[];
      for(let j=0;j<rows.length;j++){
        if(rows[j][0]<low||rows[j][0]>high)continue;
        let k=(offset+j*n+(index+n)%n)*3;
        line.push([positions[k],positions[k+1],positions[k+2]]);
      }
      if(line.length>1){
        const curve=new T.CatmullRomCurve3(line.map(q=>V(...q)));
        add(new T.TubeGeometry(curve,line.length,radius,4,false),shade);
      }
    }
  }
  oval(pant,0,0,0,.18,.135,.13); const pelvis=finish();
  cut(shell,[[-.071,.202,.144,0],[-.053,.211,.155,0],[.003,.207,.154,0],[.043,.195,.143,0],[.16,.173,.117,0],[.39,.211,.144,0],[.51,.225,.13,0],[.55,.19,.113,0],[.59,.088,.08,0]],.052,.86,28,
    [[-.024,.68,-.039,.011,.063,.76],[-.021,-.81,.032,.009,.072,.53],[-.008,.14,.057,.012,.043,.55],[.147,1.47,-.055,.022,.061],[.126,-1.62,.046,.018,.092]]);
  cord(seam,.0027,[-.209,-.064,.008],[-.168,-.077,.102],[-.083,-.085,.141],[0,-.089,.148],[.082,-.083,.14],[.17,-.074,.102],[.206,-.066,.008]);
  oval(dark,0,.194,0,.203,.153,.152);
  oval(shell,0,.194,-.065,.194,.159,.11);
  oval(trim,0,.095,0,.197,.046,.146);
  box(dark,0,.096,-.149,.07,.047,.02);
  oval(seam,0,.554,0,.133,.037,.12);
  cord(blue?0x16384b:0x60311d,.006,[0,-.027,-.179],[0,.018,-.169],[0,.104,-.147],[0,.248,-.169],[0,.385,-.147],[0,.576,-.142]);
  cord(trim,.013,[-.154,.397,-.142],[0,.378,-.166],[.154,.397,-.142]);
  box(dark,0,.38,-.174,.047,.033,.018);
  box(0x686157,.004,.38,-.186,.014,.014,.004);
  for(let s of [-1,1]){
    oval(shell,s*.167,.477,0,.092,.076,.112);
    cord(trim,.026,[s*.12,.39,.162],[s*.147,.542,.097],[s*.146,.547,-.083],[s*.156,.415,-.132],[s*.162,.29,-.096],[s*.188,.18,.079]);
    box(pack,.2*s,.106,0,.04,.086,.15);
    box(dark,.17*s,.394,-.145,.047,.041,.018);
    cord(blue?0x18384a:0x632e1c,.004,[s*.159,.192,-.066],[s*.123,.115,-.108],[s*.112,.055,-.126]);
    cord(blue?0x578eb1:0xc7834f,.0017,[s*.151,.189,-.076],[s*.119,.114,-.117],[s*.108,.06,-.133]);
  }
  const body=finish();
  // Neck pivot permits a level gaze and anticipation through a turn.
  const neck=new T.Group();body.add(neck);neck.position.set(0,.566,-.037);
  // Both the face and the weather shell use contiguous surfaces. The hood
  // turns in on itself at the edge of the opening, all the way to the lining.
  function panel(columns,rows,wrap,point){
    const start=positions.length/3,faces=[];
    for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
      const [x,y,z,color]=point(i,j);
      positions.push(x*.001,y*.001,z*.001);
      colors.push(color.r,color.g,color.b);
      if(j>0&&(wrap||i+1<columns)){
        const a=(j-1)*columns+i,b=(j-1)*columns+(i+1)%columns;
        faces.push(a,b,a+columns,b,b+columns,a+columns);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions.slice(start*3),3));
    g.setIndex(faces);g.computeVertexNormals();
    normals.push(...g.attributes.normal.array);
    for(const f of faces)indices.push(start+f);
    g.dispose();
  }
  const sq=x=>x*x,bell=(x,w)=>Math.exp(-sq(x/w));
  const unit=x=>Math.max(0,Math.min(x,1)),signed=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e);
  // Section through the crown, temple, chin and throat in millimetres.
  // Each section lists depth, width, top and bottom, peak projection, tint.
  const profile=[
    [136,0,694,694,0,.75],[134,34,745,634,0,.88],
    [121,65,782,590,0,.96],[103,84,805,566,0,.97],
    [78,102,824,547,0,1],[53,112,834,538,0,.99],
    [26,120,837,534,0,.96],[-2,120,838,531,0,.99],
    [-28,119,835,529,0,.96],[-54,116,832,531,0,.96],
    [-82,111,825,536,0,.93],[-107,106,814,542,8,.94],
    [-128,98,801,547,19,.93],[-144,91,785,551,30,.96],
    [-155,84,771,557,42,.93],[-163,78,762,562,50,.94],
    [-167,75,759,565,51,.92],[-169,71,754,569,50,.76],
    [-167,67,750,573,48,.47],[-161,65,748,575,45,.24],
    [-145,66,747,573,23,.19],[-122,69,754,567,7,.14],
    [-96,72,758,564,0,.12],[-73,0,671,671,0,.12]
  ];
  const crownSeams=[[],[]],cinch=[[],[]],sewn=new T.Color(shell);
  panel(48,profile.length+8,true,(i,row)=>{
    const j=row<16?row*.5:row-8;
    const section=Number.isInteger(j)?profile[j]:profile[Math.floor(j)].map((v,k)=>(v+profile[Math.ceil(j)][k])*.5);
    const [d,w,top,base,visor,shade]=section,a=2*pi*i/48,up=Math.cos(a),sx=Math.sin(a);
    const band=unit((j-1)/3)*unit((19-j)/6),collar=unit(-up*1.35);
    const fold=band*(1.45*Math.sin(a*8+j*.49)+1.3*Math.cos(a*4-j*.52)
      +2.5*collar*Math.sin(j*1.74+sx*4)+1.5*Math.sin(a*12-j*1.36)*collar);
    const tension=bell(up+.36+.16*Math.sin(j*.44+sx),.093)*band;
    let x=signed(sx,.87)*(w+fold-5*tension+collar*band*9);
    let y=(top+base)/2+signed(up,.9)*((top-base)/2+fold)-tension-8*unit(up)*band;
    let z=d-visor*Math.pow(Math.max(up,0),2.55)
      +unit((j-10)/5)*(16*collar*collar+5*sx*up)+fold*.42
      +unit((j-8)/8)*unit((23-j)/3)*bell(y-669,65)*25;
    // Rear darts converge on the cinch. Pin the cord channel and leave
    // the peak, face opening and lining on their original pattern.
    const rear=unit((12-j)/6),channel=y-668-.00155*x*x;
    const pull=rear*(1-bell(channel,11));
    const gather=bell(channel-22-.44*Math.abs(x-8),10)*bell(x,92)
      +bell(y-756+.59*x,12)*bell(x-34,51)
      +bell(y-784-.42*x,10)*bell(x+48,47)
      +bell(y-633+.22*x,11)*bell(x,102);
    const puckers=Math.sin(.093*x+.047*y+1.4*Math.sin(.048*y))*
      Math.cos(.068*y-.014*x+.045*z);
    const dart27=bell(y-649+.72*Math.abs(x)+.29*z,7)*bell(z+66,66);
    const temple27=bell(y-726-.33*z+7*Math.sin(z*.045),8)*bell(z+73,45);
    const relief=pull*(4.4*puckers-9.6*gather+3.3*bell(channel-39-.47*Math.abs(x),11));
    x+=relief*x/115;
    y+=relief*(y-691)/147;
    z+=relief*d/135;
    const lateral=Math.min(i,48-i),side=i<24?0:1;
    if(j===.5&&[7,10,13,16,19].includes(lateral))cinch[side].push([x*.001,y*.001,(z+.55)*.001]);
    if(lateral===4&&j>=1&&j<17)crownSeams[side].push([x*.001,(y+.75)*.001,(z+.5*unit(d/115))*.001]);
    const fabric=j<19?sewn.clone():new T.Color(0x352d27);
    const ao=1-.45*unit((622-y)/84);
    return [x,y,z,fabric.multiplyScalar(shade*ao*(1-.34*tension+fold*.024-band*(.27*dart27+.15*temple27))*(1+pull*(.134*puckers-.345*Math.min(1,gather))-.19*rear*bell(channel,5)))];
  });
  for(let side=0;side<2;side++){
    cinch[side].sort((a,b)=>a[1]-b[1]);
    cord(seam,.00135,...cinch[side],...crownSeams[side]);
  }
  // Rear drawcord channel joins the lower hood darts and the keeper.
  cord(seam,.0022,[-.115,.689,.05],[-.104,.681,.079],[-.085,.676,.104],[-.066,.672,.121],[-.034,.669,.134],[0,.668,.136],[.034,.669,.134],[.066,.672,.121],[.085,.676,.104],[.104,.681,.079],[.115,.689,.05]);
  box(0x362b22,0,.667,.136,.017,.013,.008);
  cord(0x292727,.0018,[0,.666,.14],[-.005,.649,.139],[.006,.646,.138],[.007,.657,.139]);
  // The storm collar follows the jaw, leaving the mouth clear of the zipper.
  cut(shell,[[.512,.132,.122,-.015],[.537,.139,.139,-.016],[.557,.125,.136,-.024],[.584,.108,.13,-.033]],.059,.91,26,[[.547,.47,.014,.011,.084],[.56,1.57,-.018,.011,.058],[.55,-1.56,.029,.011,.07]]);
  cord(seam,.004,[0,.535,-.155],[0,.56,-.164],[0,.579,-.16]);
  box(0x322b25,0,.567,-.165,.013,.023,.007);
  // Ribbed merino neck gaiter gathered below the jaw.
  cut(0x302d29,[[.552,.070,.065,-.054],[.572,.079,.067,-.056],[.586,.081,.074,-.061],[.602,.081,.078,-.066],[.626,.079,.072,-.067],[.654,.071,.069,-.066]],.07,.91,32,
    [[.598,.45,.019,.007,.077],[.589,-.91,.021,.006,.062],[.601,-.44,-.018,.009,.062]]);
  cord(0x232324,.0024,[-.076,.613,-.106],[-.054,.601,-.128],[-.012,.593,-.141],[.035,.596,-.149],[.078,.615,-.112]);
  const head=finish(neck);head.position.copy(neck.position).negate();
  const lid={value:0},focus16={value:new T.Vector3()};
  const faceMesh=fitHead17(T,neck,person,lid,focus16);
  function blink(time){
    const cycle=(time+(blue?1.35:0))%12.76;
    // Blink quickly, reopen slowly. Keep the hikers out of sync.
    const target=cycle<5?2.61:cycle<9?7.49:10.96;
    const delayed=Math.abs(cycle-target)/(cycle<target?.071:.136);
    const k=unit((1-delayed)/.88);
    lid.value=k*k*(3-2*k);
  }
  const bag=typeof createAlpinePack==='function'?createAlpinePack(body,material):fallbackPack();
  if(!bag.geometry.attributes.rainPanel)bag.geometry.setAttribute('rainPanel',new T.BufferAttribute(new Float32Array(bag.geometry.attributes.position.count).fill(.47),1));
  // Webbing presses into the shell. Warp the sewn pieces together to
  // keep the bindings tight against the filled pockets on either pack.
  const packGeo=bag.geometry, packP=packGeo.attributes.position,packC=packGeo.attributes.color;
  for(let k=0;k<packP.count;k++){
    const x=packP.getX(k),y=packP.getY(k),z=packP.getZ(k);
    const front=Math.max(0,Math.min(1,(z-.29)*12));
    const pinch=Math.exp(-(((Math.abs(x)-.12)/.028)**2));
    const zip=Math.exp(-(((y-.278-.86*x*x)/.024)**2));
    const bow=Math.sin(14*y+12*x)*.003+Math.sin(5*x-26*y)*.002;
    const welt=Math.exp(-(((y-.202-.52*x)/.022)**2))*Math.exp(-((x/.101)**2));
    const shade=1-front*(.22*zip+.21*pinch+.27*welt);
    packP.setXYZ(k,x+front*.004*Math.sin(11*y),y+.003*front*Math.sin(24*x+4*y),
      z+front*(bow-.007*pinch-.003*zip-.006*welt));
    const webbing=packC.getX(k)>1.38*packC.getY(k);
    const pull=Math.sin(105*y-33*x+2*Math.sin(22*x+9*y));
    // Settle wear along the lid piping and the base of the exterior pouch.
    const rim=bell(y-.476-.053*x*x,.006)+bell(y-.128+.41*x*x,.007);
    const valley=bell(y-.461-.053*x*x,.008)+bell(y-.116+.41*x*x,.009);
    const abrasion=front*(.20*rim-.31*valley);
    const tone=webbing?1.06:shade*(1+abrasion+front*(.092*pull-.15*Math.max(0,.12-pull)*pinch));
    packC.setXYZ(k,packC.getX(k)*tone,packC.getY(k)*tone,packC.getZ(k)*tone);
  }
  packGeo.computeVertexNormals();
  function fallbackPack(){
    // Split top lid, cinched main body and reinforced stretch pocket.
    cut(pack,[[.04,.117,.089,.247],[.085,.159,.112,.254],[.182,.181,.118,.254],[.38,.173,.11,.247],[.477,.152,.121,.247],[.524,.135,.1,.227]],.033,.65);
    cut(0x51555c,[[.458,.163,.119,.245],[.477,.184,.131,.246],[.504,.188,.135,.241],[.562,.166,.126,.223],[.592,.13,.09,.215],[.608,.055,.062,.22]],.034,.67);
    cut(trim,[[.044,.112,.082,.265],[.066,.148,.094,.267],[.094,.166,.117,.262],[.146,.175,.118,.255]],.024,.61);
    cut(0x42474c,[[.115,.123,.035,.331],[.148,.151,.061,.34],[.254,.159,.069,.35],[.33,.149,.066,.343],[.413,.132,.045,.329],[.437,.118,.031,.332]],.045,.62);
    cord(0x171a1c,.006,[-.144,.332,.377],[-.073,.297,.407],[0,.289,.421],[.082,.303,.41],[.144,.338,.377]);
    cord(0x686b6b,.003,[-.144,.345,.377],[-.073,.31,.407],[0,.302,.418],[.082,.316,.41],[.144,.351,.377]);
    cord(dark,.006,[-.174,.486,.3],[-.134,.477,.357],[0,.486,.38],[.136,.491,.36],[.174,.488,.3]);
    cord(0x161a1d,.007,[-.147,.146,.361],[0,.121,.399],[.147,.146,.361]);
    cord(trim,.005,[-.157,.174,.35],[0,.153,.408],[.157,.174,.35]);
    box(dark,0,.531,.374,.065,.025,.006);
    box(0xaf9168,0,.53,.378,.044,.006,.003);
    for(let s of [-1,1]){
      cord(0xaf8e5f,.004,[s*.009,.486,.386],[s*.031,.426,.401],[s*.016,.418,.401],[s*.009,.486,.386]);
      let a=s*.126;
      cord(dark,.011,[a,.084,.353],[s*.141,.211,.387],[s*.127,.361,.384],[s*.119,.476,.362],[s*.115,.537,.348],[s*.102,.579,.318]);
      cord(tape,.0078,[s*.135,.114,.377],[s*.14,.224,.397],[s*.127,.365,.396],[s*.119,.476,.375],[s*.111,.545,.354]);
      for(let [x,y,z] of [[.134,.184,.41],[.123,.413,.398]]){
        box(rubber,s*x,y,z,.033,.045,.016);
        box(tape,s*x,y+.009,z+.009,.023,.011,.002);
        box(0x68645b,s*x,y-.012,z+.009,.024,.005,.002);
      }
      let low=s<0?-.054:.009;
      cord(tape,.0058,[s*.137,.165,.412],[s*.144,.073,.424],[s*.153,low,.417],[s*.173,low+.009,.41],[s*.17,.092,.401],[s*.147,.15,.402]);
      cord(trim,.008,[s*.152,.178,.386],[s*.195,.129,.349],[s*.213,.057,.319],[s*.225,low-.013,.33]);
      cord(tape,.005,[s*.128,.39,.403],[s*.153,.356,.412],[s*.178,.322,.401],[s*.18,.31,.398]);
      oval(0x282d31,s*.189,.188,.241,.053,.105,.095);
      tube(pack,s*.199,.224,.244,.051,.103);
      tube(0x191919,s*.199,.272,.244,.052,.014);
      cord(trim,.009,[s*.162,.299,.364],[s*.21,.263,.301],[s*.238,.245,.245],[s*.205,.26,.189],[s*.167,.283,.145]);
      cord(tape,.006,[s*.162,.4,.336],[s*.208,.398,.25],[s*.164,.389,.152]);
    }
    tube(silver,.201,.325,.242,.04,.103);
    oval(0xe4e2de,.201,.376,.242,.04,.022,.04);
    tube(dark,.201,.403,.242,.028,.025);
    tube(0x797c7b,.201,.389,.242,.03,.008);
    cord(dark,.005,[.197,.404,.252],[.217,.432,.253],[.238,.41,.249],[.221,.388,.252]);
    return finish(body);
  }
  seed=14; // Keep the same garment creases with either pack.
  const limbs=[-1,1].map(s=>{
    const leg=cut(pant,[[-.064,.054,.064,0],[-.022,.073,.083,0],[.049,.081,.088,0],[.16,.092,.102,-.004],[.3,.106,.121,-.005],[.398,.111,.129,.006],[.458,.085,.107,.001]],.053,.86,24,
      [[.037,.44*s,-.022*s,.014,.102],[.091,-.78*s,.035*s,.017,.064],[.144,.23*s,-.081*s,.012,.097,.94],[.213,-.72*s,.052*s,.017,.071,.89],[.291,-.39*s,.071*s,.017,.065],[.349,.36*s,-.037*s,.015,.071,.7]],[[0,3,.91],[21,23,.91]]);
    leg(s*5,0x292a2d,.002,.02,.391);
    cord(0x303034,.0023,[s*.098,.304,.036],[s*.068,.288,.084],[s*.017,.283,.112],[-.045*s,.291,.105]);
    box(0x333539,s*.099,.252,0,.008,.111,.099,0,0,-s*.056);
    box(0x242529,s*.103,.291,0,.008,.011,.102,0,0,-s*.056);
    const thigh=finish();
    const calf=cut(pant,[[.023,.042,.052,0],[.048,.046,.056,0],[.073,.052,.061,0],[.088,.065,.072,0],[.107,.068,.078,0],[.19,.073,.084,.008],[.263,.077,.091,.011],[.324,.077,.086,.007],[.39,.068,.076,0],[.443,.063,.067,0]],.044,.87,24,
      [[.049,.06,-.03*s,.012,.093],[.078,.91*s,.026*s,.011,.093],[.132,-.69*s,.062*s,.014,.076],[.201,.37*s,-.064*s,.015,.065,.94],[.282,-.9*s,.085*s,.014,.068,.68],[.323,.62*s,-.046*s,.011,.092],[.353,-.27*s,.021*s,.013,.117],[.387,.29*s,-.029*s,.012,.08]],[[0,3,.86],[21,23,.86]]);
    calf(s*5,0x2e3033,.002,.081,.4);
    // A padded gaiter wraps the ankle above the rigid heel counter.
    // It follows the shin as the foot rolls onto the toe.
    cut(0x49392e,[[.013,.047,.055,0],[.048,.058,.066,0],[.072,.06,.068,.002]],.019,.92,16);
    cut(0x252524,[[.062,.061,.069,0],[.075,.064,.073,0],[.084,.059,.066,0]],.022,.9,16);
    const shin=finish();shin.scale.x=1.05;
    cut(hide,[[.036,.063,.151,-.049],[.077,.067,.156,-.049],[.103,.062,.146,-.044],[.144,.061,.089,-.008],[.19,.058,.071,.004]],.022,.76);
    cut(rubber,[[.007,.068,.148,-.044],[.029,.071,.16,-.049],[.05,.07,.156,-.049]],0,.69);
    cut(0x5a5145,[[.04,.072,.162,-.05],[.054,.07,.158,-.05]],0,.69);
    oval(0x3a332c,0,.067,.066,.065,.032,.046);
    oval(0x443d35,0,.063,-.162,.065,.031,.052);
    box(0x8e6c4c,0,.105,.099,.019,.067,.01);
    cord(0x2c2923,.004,[-.062,.106,.03],[-.048,.093,.091],[0,.091,.106],[.048,.093,.091],[.062,.106,.03]);
    for(let k=-3;k<=3;k++)for(let side of [-1,1])box(0x302e28,.032*side,.008,-.044+k*.039,.054,.016,.021,0,.27*side);
    for(let i=0;i<4;i++){
      const z=-.069-i*.02,h=.148-i*.009;
      cord(0xbd9a70,.0025,[-.049,h-.016,z],[0,h,z-.017],[.049,h-.015,z]);
      for(let side of [-1,1])oval(0x373633,side*.049,h-.017,z,.006,.006,.006);
    }
    oval(0x47372c,0,.157,.003,.064,.026,.076);
    // Reinforced heel counter, webbing pull loop and mud on the lug edges.
    cord(0x3a3027,.006,[0,.084,.107],[0,.131,.101],[0,.166,.086],[0,.145,.079]);
    cord(0xa57649,.003,[0,.088,.112],[0,.133,.104],[0,.165,.089]);
    for(const side of [-1,1]){
      cord(0x453429,.0035,[side*.06,.115,.022],[side*.052,.118,.061],[side*.031,.118,.089],[0,.122,.094]);
      cord(0x977a51,.0017,[side*.059,.09,.053],[side*.039,.083,.098],[0,.085,.11]);
      for(let m=0;m<4;m++)box(0x4b3a28,side*.058,.025,.078-.061*m,.016,.014,.026,0,.18*side);
    }
    const boot=finish();
    const upper=cut(shell,[[-.042,.046,.053,0],[-.019,.063,.064,0],[.034,.067,.071,0],[.112,.074,.08,.004],[.22,.082,.089,.002],[.275,.086,.087,0],[.309,.077,.077,0],[.34,.056,.055,0],[.353,.025,.024,0]],.061,.89,24,
      [[.028,-.37*s,.033*s,.014,.077],[.076,.72*s,-.042*s,.012,.113],[.119,-.48*s,.059*s,.014,.116,.89],[.164,-.88*s,.043*s,.012,.082],[.204,.2*s,-.054*s,.014,.084,.89],[.24,1.29*s,-.044*s,.017,.071],[.279,-.56*s,.074*s,.011,.057,.81]],[[0,2,.92],[22,23,.92]]);
    upper(s*4,seam,.0023,.018,.337);
    const arm=finish();arm.scale.x=.91;arm.scale.z=.96;
    const sleeveShape=cut(shell,[[.008,.046,.049,0],[.032,.051,.053,0],[.061,.061,.061,0],[.127,.062,.064,0],[.19,.071,.074,.004],[.229,.073,.073,.003],[.272,.071,.069,0],[.306,.063,.063,0],[.334,.039,.043,0]],.055,.92,24,
      [[.055,.47*s,.013*s,.011,.073],[.103,-.61*s,.055*s,.012,.118],[.137,.69*s,-.044*s,.01,.091,.83],[.175,-.36*s,.052*s,.014,.088],[.187,1.38*s,-.029*s,.018,.075],[.22,-.77*s,.032*s,.014,.079],[.27,.72*s,-.027*s,.012,.076]],[[0,3,.88],[21,23,.88]]);
    sleeveShape(s*4,seam,.0023,.033,.306);
    tube(trim,0,.013,0,.048,.029);
    tube(seam,0,.031,0,.057,.033);
    box(blue?0x143042:0x663017,s*.052,.032,.019,.015,.022,.049);
    const sleeve=finish();sleeve.scale.x=.89;sleeve.scale.z=.92;
    // Padded full-finger gloves wrapped around the cork grips.
    tube(0x75553a,0,.002,0,.019,.144);
    tube(rubber,0,.071,0,.022,.022);
    tube(tape,0,-.077,0,.016,.021);
    oval(0x292928,.011*s,0,.026,.037,.052,.035);
    oval(0x343535,.033*s,.003,.018,.019,.048,.037);
    for(let i=0;i<4;i++){
      const h=.034-.022*i,r=.0117-.00043*i;
      cord(i<3?0x252724:0x1b1d1c,r,[s*.032,h,.009],[s*.026,h,-.018],[s*.011,h,-.03],[-s*.014,h,-.028],[-s*.025,h,-.012],[-s*.021,h,.004]);
      oval(0x404140,s*.027,h,-.016,.011,.009,.011);
    }
    cord(0x333331,.014,[-s*.009,.019,.042],[-s*.029,.035,.013],[-s*.03,.036,-.013],[-s*.014,.022,-.031]);
    cord(0x181817,.006,[0,.066,.02],[s*.022,.055,.064],[s*.021,.035,.09],[-s*.019,-.006,.066],[0,.052,.021]);
    const glove=finish();
    // Retain the grip topology for the baked occlusion mask. Darken
    // knuckle gaps and pick out the leather over each bent finger.
    const fingers=glove.geometry.attributes;
    for(let j=0;j<fingers.position.count;j++){
      const d=fingers.position.getZ(j),h=fingers.position.getY(j);
      const u=s*fingers.position.getX(j);
      const crease=Math.cos(2*Math.PI*(h-.034)/.022);
      const pad=bell(u-.033,.018)*bell(d+.012,.033)*bell(h,.054);
      const dye=(1+pad*(.24+.31*crease))*(1-.36*bell(h+.046,.012));
      const c=fingers.color;
      c.setXYZ(j,c.getX(j)*dye*(1+.14*pad),c.getY(j)*dye*(1+.06*pad),c.getZ(j)*dye);
    }
    tube(0x262526,0,.54,0,.009,.92);
    tube(0x555454,0,.261,0,.006,.522);
    tube(0x151515,0,.04,0,.032,.006);
    tube(tape,0,.551,0,.011,.022);
    const pole=finish();
    return {s,thigh,shin,boot,arm,sleeve,glove,pole};
  });
  dress17(limbs,neck,body,head,bag,person,rig);
  // Bake coordinated fabric shapes once. The stitched trim follows the
  // same displacement field as the panel beneath it. Preserve split normals
  // on buckles and piping by applying just the change in surface direction.
  function tailor(mesh,...shapes){
    const g=mesh.geometry,base=g.attributes.position;
    const normals=p=>{
      const temp=new T.BufferGeometry();
      temp.setAttribute('position',p);temp.setIndex(g.index);temp.computeVertexNormals();
      return temp.attributes.normal;
    };
    const ref=normals(base);
    g.morphAttributes.position=[];g.morphAttributes.normal=[];
    for(const shape of shapes){
      const p=base.clone();
      for(let i=0;i<p.count;i++)shape(p,i,base.getX(i),base.getY(i),base.getZ(i));
      const n=normals(p);
      for(let k=0;k<n.array.length;k++)n.array[k]+=g.attributes.normal.array[k]-ref.array[k];
      g.morphAttributes.position.push(p);g.morphAttributes.normal.push(n);
    }
    mesh.updateMorphTargets();
  }
  // The inside of each joint gathers in diagonal ridges, while the
  // opposite panel stretches over the kneecap or the point of the elbow.
  function compress(mesh,center,sign,side,proximal){
    tailor(mesh,(p,i,x,y,z)=>{
      const d=y-center;
      const zone=bell(d,proximal?.091:.078);
      const inner=unit(.54+sign*z*5.7);
      const angle=(proximal?-89:97)*d+side*24*x-12*z+.61*Math.sin(31*x+20*d);
      const ridge=Math.cos(angle);
      const bias=side*x*(proximal?21:-18);
      const crimp=Math.cos(angle*1.74+bias);
      // Secondary diagonal compression folds die out before the cuffs.
      const fan=bell(d+(proximal?-.086:.079),.051)*Math.sin(77*d-side*19*x+31*z);
      const k=1+zone*(inner*(.035+.082*ridge+.031*crimp)-.026*(1-inner))+.041*fan*inner;
      const bunch=zone*inner*((proximal?-.006:.006)-d*.057+.0023*Math.sin(angle));
      p.setXYZ(i,x*k,y+bunch,z*k);
    });
  }
  for(const L of limbs){
    compress(L.sleeve,.239,-1,L.s,false);compress(L.arm,.068,-1,L.s,true);
    compress(L.shin,.37,1,L.s,false);compress(L.thigh,.083,1,L.s,true);
  }
  // Jacket hem rides up on the swinging hip. A second set of short folds
  // bunches under the lower edge of the pack as its weight settles.
  tailor(body,(p,i,x,y,z)=>{
    const free=unit((.121-y)/.14);
    if(!free)return;
    const hip=free*x*4.9;
    const fold=hip*Math.sin(y*86+x*22+z*12);
    const gather=free*bell(y+.028,.046)*Math.sin(53*x+24*z+1.6*Math.sin(19*z));
    p.setXYZ(i,x+.012*free+.005*fold,y+.021*hip+.003*gather,z-.014*hip+.007*fold+.005*gather);
  },(p,i,x,y,z)=>{
    const back=unit((z+.035)/.155)*unit((.154-y)/.1);
    if(!back)return;
    const gather=back*bell(y+.005,.075);
    const crease=102*y+30*x+1.45*Math.sin(23*x+z*17);
    p.setXYZ(i,x*(1+.037*gather),y+.013*gather+.002*back*Math.sin(crease),
      z+gather*(.005+.01*Math.cos(crease)));
  });
  function connect(obj,from,to,length){
    const dir=to.clone().sub(from);
    obj.position.copy(from);obj.scale.y=dir.length()/length;
    obj.quaternion.setFromUnitVectors(up,dir.normalize());
  }
  function joint(a,b,length,bias){
    const axis=b.clone().sub(a), dsq=axis.lengthSq();axis.normalize();
    bias.addScaledVector(axis,-axis.dot(bias)).normalize();
    return a.clone().lerp(b,.5).addScaledVector(bias,Math.sqrt(Math.max(.001,length*length-dsq*.25)));
  }
  // Soft occlusion under the contact points.
  const rgba=new Uint8Array(32*32*4);
  for(let i=0;i<1024;i++)rgba[i*4+3]=Math.round(242*Math.max(0,1-((i%32-15.5)**2+((i>>5)-15.5)**2)/246)**2);
  const tex=visitor35?makeHiker.contact35:(makeHiker.contact35=new T.DataTexture(rgba,32,32));tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  for(let L of limbs){
    L.shadow=new T.Mesh(new T.PlaneGeometry(.42,.65),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
    L.shadow.rotation.x=-pi/2;rig.add(L.shadow);
  }
  let tumble=null;
  // Only the giving hiker owns the packet in flight. Both rigs publish
  // glove anchors in the hiking world's coordinate system.
  const hands7=visitor35?[{},{}]:(makeHiker.transferHands??=[{},{}]), own7=hands7[+blue], peer7=hands7[+!blue];
  const supplies7=[];
  function storeProp7(){
    const prop=finish();prop.visible=false;prop.castShadow=false;
    supplies7.push(prop);
  }
  box(0xe4ad36,0,0,0,.062,.138,.037);
  box(0xa23021,0,-.039,0,.064,.061,.039);
  box(0xf8f1ce,0,.006,0,.064,.022,.039);
  box(0x875232,0,.083,0,.049,.043,.029);
  storeProp7();
  tube(0xb8c0c3,0,0,0,.044,.174);
  tube(0xd1e7e6,0,.03,0,.045,.022);
  tube(0x215677,0,-.084,0,.045,.02);
  oval(0xaab4ba,0,.087,0,.044,.034,.044);
  tube(0x25282b,0,.123,0,.024,.03);
  tube(0xe1e6d8,0,.141,0,.014,.012);
  storeProp7();
  box(0xcb4929,0,0,0,.162,.125,.076);
  box(0xf3e7be,0,0,0,.024,.084,.08);
  box(0xf3e7be,0,0,0,.083,.024,.081);
  storeProp7();
  tube(0x989645,0,0,0,.076,.206);
  for(const side of [-1,1])tube(0x292b29,0,side*.069,0,.078,.021);
  box(0xe1bc59,0,0,.076,.043,.056,.007);
  storeProp7();
  // Swap silhouettes after the visibility bake. Keep the toe/heel probes
  // and the outer contact lugs in exactly the same place across all shoes.
  let wearing25=0;
  function fitFootwear25(index){
    wearing25=index;
    const sandal=index===2;
    const sole=new T.Color(sandal?0x433837:0xb5afa0);
    const upper=new T.Color(sandal?0x777263:blue?0x31565b:0x2d4147);
    const strap=new T.Color(sandal?0x262e34:blue?0xe3a358:0xe3723d);
    const lace=new T.Color(sandal?0x2a3536:0xc6d6a8);
    const rubberCap=new T.Color(0x282928);
    const row=new T.Color();
    for(const L of limbs){
      const boot=L.boot,{position:p,color:c,normal:n}=boot.geometry.attributes;
      const base=L.last25??={p:p.array.slice(),c:c.array.slice(),n:n.array.slice()};
      p.array.set(base.p);c.array.set(base.c);n.array.set(base.n);
      if(index)for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        if(y<.019)continue;
        const r=c.getX(i),g=c.getY(i);
        const midsole=y<.055&&g>.062;
        const lacing=r>.42&&y>.084;
        const loop=z>.075&&y>.082;
        const trim=r>.199&&!lacing;
        const webbing=loop||trim||(sandal&&Math.abs(z+.056+.23*x)<.016&&y>.052);
        const cap=y<.094&&(z<-.151||z>.07);
        const tint=y<.055?(midsole?sole:rubberCap):lacing?lace:webbing?strap:cap?rubberCap:upper;
        row.copy(tint).multiplyScalar(.88+.12*unit((y-.04)*13)+.056*Math.sin(103*x+45*z));
        c.setXYZ(i,row.r,row.g,row.b);
        // The ankle opening stays high enough to meet the wool sock.
        // Thin out the toe box, heel counter and midsole progressively.
        const thin=sandal?.74:.88;
        const k=unit((y-.066)/.085);
        const sy=thin+(1-thin)*.57*k;
        const sx=1-(sandal?.114:.061)*k,sz=1-(sandal?.106:.042)*k;
        p.setXYZ(i,x*sx,.019+sy*(y-.019),z*sz);
        const a=n.getX(i)/sx,b=n.getY(i)/sy,d=n.getZ(i)/sz,m=1/Math.max(.001,Math.hypot(a,b,d));
        n.setXYZ(i,a*m,b*m,d*m);
      }
      if(boot.userData.fit25)boot.userData.fit25();
      else p.needsUpdate=c.needsUpdate=n.needsUpdate=true;
    }
  }
  let session=null,idleRain=0,wipeBlend=0;
  // All targets are per rig. A supporting hand stays anchored in world space.
  let purchase23=null,search23=0,helper23=null,breathLoad23=0;
  let passSide7=1,prevAct7=-1,release7=null;
  let packRoll=0,packPitch=0,packLift=0,rollVelocity=0,pitchVelocity=0,liftVelocity=0;
  // Slide response is local to this rig. The game owns displacement and
  // success/failure, while the animation owns only the weight transfer.
  let skid=0,skidSide=0,catchAge=1,slideAge=1,wasSliding=false,braceStop=0;
  let sideVelocity=0,forwardVelocity=0,catchSide=0,catchWeight=0,skidFore=0;
  let moving=0,hipHeight=0,lastPhase=0,lastPos=null,clock=0,progress=0,swing=-1;
  let pace=0,lead=.335,landing=0,suspension=0;
  let braceAmount=0,stride=.67,transfer=0,twist=0,slope=0,bodyLean=0,step=null;
  let stopBend=0,biasLean=0,scanYaw=0,tired=0;
  let fitting30=false,loadout30='',strapTime30=0,release30=0;
  let gaze=0,breathing=0,effort=0,turn=0,lastYaw=0;
  // CMU 07_01, as credited alongside the pelvis channels below.
  // FK at 30 Hz. R/L ankle travel, toe pitch, ankle elevation relative
  // to the endpoint chord and knee offset from the hip/ankle line.
  // Values are in thousandths of a stride, milliradians and millimetres.
  const bootCapture26=[[[0,15,43,85,138,196,261,329,401,478,563,652,750,844,928,981,1000],[-533,-689,-930,-1193,-1246,-1095,-1072,-991,-828,-654,-450,-220,22,259,439,481,383],[0,23,51,87,125,159,173,172,153,119,78,37,5,-7,2,8,0],[8,7,9,18,30,37,40,36,30,25,17,5,-8,-17,-18,-16,-15]],[[0,8,24,51,99,157,222,291,363,444,530,625,724,827,916,975,1000],[-219,-338,-555,-835,-1046,-995,-901,-854,-719,-597,-397,-182,48,265,454,551,489],[0,24,51,87,131,165,183,182,164,130,89,48,13,-4,1,10,0],[-13,-16,-20,-31,-49,-62,-64,-62,-58,-52,-44,-33,-21,-9,3,2,4]]];
  function channel26(row,t){
    const phase=16*t,j=Math.min(15,Math.floor(phase)),f=phase-j;
    const a=row[Math.max(0,j-1)],b=row[j],c=row[j+1],d=row[Math.min(16,j+2)];
    return .001*(b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))));
  }
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),ease=t=>t*t*(3-2*t);
  const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
  // Keep a little knee flex even as the ankle reaches the edge of its travel.
  function bend(a,b,length,bias){
    const span=b.clone().sub(a),d=length*length-span.lengthSq()*.25;
    span.normalize();bias.addScaledVector(span,-span.dot(bias)).normalize();
    return a.clone().lerp(b,.5).addScaledVector(bias,Math.sqrt(.00052+.5*(d+Math.hypot(d,.005))));
  }
  return function update(x,y,z,yaw,phase,speed,lean,ground,dt=.016,braced=false,exertion=0,onPlant=null,fallProgress=-1,injury=0,action=null,hasWater=true,player=null){
    dt=clamp(dt,.001,.09);clock+=dt;
    const shoe=player?.shoe25===1?1:player?.shoe25===2?2:0;
    if(shoe!==wearing25)fitFootwear25(shoe);
    weatherTime.value=clock;blink(clock);
    rig.position.set(x,y,z);rig.rotation.y=yaw;
    const damp=rate=>1-Math.exp(-rate*dt),c=Math.cos(yaw),sn=Math.sin(yaw);
    const world=(lateral,forward)=>V(x+c*lateral-sn*forward,0,z-sn*lateral-c*forward);
    const toLocal=p=>V(c*(p.x-x)-sn*(p.z-z),p.y-y,sn*(p.x-x)+c*(p.z-z));
    // The cedar is laid perpendicular to the trail. Fold its curved crown
    // into the same contact solver as the terrain, including palms and poles.
    // Keep the simulation's ground and camera reference free of the bump.
    let branch30=0,log30=0;
    if(player&&typeof logs30!=='undefined'&&typeof branches30!=='undefined'){
      const station=z< -6000?10200+z:-z;
      for(const d of (z< -994&&z> -1000?[997]:logs30))if(Math.abs(d-station)<2.1){
        const floor30=ground,center=z< -6000?d-10200:-d;
        const across=z< -6000?-1:1;
        const base31=typeof path==='function'?path(center):x;
        const sink31=u=>ease(clamp(((u-base31)*across-.8)/.44,0,1));
        log30=ease(clamp((1.19-Math.abs(z-center))/.73,0,1))*(1-sink31(x));
        ground=(u,v)=>{
          const h=floor30(u,v),a=(v-center)/.158;
          const r=Math.abs(a);
          if(r>=1.28)return h;
          // Feather the lip just outside the bark. This keeps a planted
          // heel from jumping when the toe rolls onto the leading edge.
          const top=floor30(u,center)-.245*sink31(u)+.105+.146*Math.sqrt(Math.max(0,1-a*a));
          return h+Math.max(0,top-h)*ease(clamp((1.28-r)/.28,0,1));
        };
        break;
      }
      for(const d of branches30)if(Math.abs(d-station)<2){
        // Stay low until the trailing pack, not just the visor, is clear.
        branch30=ease(clamp((1.72-Math.abs(d-station))/.98,0,1));
        break;
      }
    }
    const contact=(a,b,heading)=>{
      const cs=Math.cos(heading),ss=Math.sin(heading);
      const sample=(u,v)=>ground(a+cs*u-ss*v,b-ss*u-cs*v);
      const heel=sample(0,-.076),toe=sample(0,.162),mid=sample(0,.047);
      const pitch=clamp(Math.atan2(toe-heel,.238),-.48,.48);
      const bank=clamp(Math.atan2(sample(.055,.034)-sample(-.055,.034),.11),-.29,.29);
      const h=Math.max(heel+.076*Math.sin(pitch),toe-.162*Math.sin(pitch),mid-.047*Math.sin(pitch),sample(0,0));
      // A ledge under the toe can otherwise leave a heel suspended above a void.
      const uneven=Math.max(0,h-Math.min(heel+.076*Math.sin(pitch),toe-.162*Math.sin(pitch),mid-.047*Math.sin(pitch)));
      return {p:V(a,h+.004,b),heading,pitch,bank,uneven};
    };
    const foothold=(s,reach)=>{
      const steer=fallProgress>=0?0:turn;
      const width=.094+.025*braceAmount+.013*(1-moving)+Math.abs(lean)*.04+.042*Math.abs(steer);
      // Open the stance into a turn. The leading foot aims into the new
      // heading before the hips turn over the planted ankle.
      const open=reaction*(.051+.061*Math.max(0,s*skidSide))+.039*catchWeight*Math.max(0,s*catchSide);
      const p=world(s*(width+open)-steer*Math.min(.22,Math.max(0,reach))*.22,reach);
      return contact(p.x,p.z,yaw-s*.08+.39*steer);
    };
    const polePlant=(s,reach)=>{
      const spread=reaction*(.125+.087*Math.max(0,-s*skidSide));
      const p=world(-s*(.424+spread)-.07*lean-s*.07*braceAmount,reach-.07+.023*clamp(slope/.28,0,1));
      p.y=ground(p.x,p.z);return p;
    };
    // A contact stores the boot and the contralateral pole as a pair in world space.
    const packing30=!!player?.packing30;
    const switched=packing30?!fitting30:fitting30||(player?!session?.has(player):session!==null);
    fitting30=packing30;
    if(switched)session=player?new WeakSet([player]):null;
    const reset=switched||!lastPos||rig.position.distanceToSquared(lastPos)>.55**2||phase<lastPhase;
    // Per-rig inertial channels in local space. The analytic critically
    // damped response remains bounded across frame times and sudden stops.
    const gait=reset?(pelvis.userData.gait=new Float64Array(100)):pelvis.userData.gait;
    const follow=(i,target,rate)=>{
      const error=gait[i]-target,velocity=gait[i+1];
      const delta=(velocity+rate*error)*dt,decay=Math.exp(-rate*dt);
      gait[i+1]=(velocity-rate*delta)*decay;
      return gait[i]=target+(error+delta)*decay;
    };
    const sliding=!!player?.slide&&fallProgress<0&&!action;
    const recovering=!!player?.recover&&!sliding&&fallProgress<0&&!action;
    if(reset){
      idleRain=wipeBlend=0;
      purchase23=helper23=null;search23=0;breathLoad23=player?.exertion||0;
      wasSliding=false;skid=skidFore=skidSide=sideVelocity=forwardVelocity=braceStop=catchWeight=0;
      slideAge=catchAge=1;
      clock=weatherTime.value=dt;blink(clock);
      moving=effort=breathing=stopBend=biasLean=scanYaw=tired=gaze=0;
      slope=braceAmount=turn=catchSide=0;lead=.335;tumble=null;
      prevAct7=-1;release7=null;passSide7=1;
      for(const L of limbs){
        L.prevWrist=L.lastTipWorld=L.lastTip8=L.priorSole=L.shelf=null;
        L.lastLift=L.obstacleY=undefined;
      }
    }
    // The direction of the trail can differ from both the camera and the
    // chest. Sample actual lateral velocity at the hips to plan a side step.
    const mx=reset?0:(player?.stepX??(x-lastPos.x)),mz=reset?0:(player?.stepZ??(z-lastPos.z));
    sideVelocity+=((c*mx-sn*mz)/dt-sideVelocity)*damp(17);
    forwardVelocity+=((-sn*mx-c*mz)/dt-forwardVelocity)*damp(17);
    const axis=yaw+(player?.trailAngle||0);
    const lateral=sliding?player.slide*Math.cos(axis):0;
    const fore=sliding?-player.slide*Math.sin(axis):0;
    skidFore+=(fore-skidFore)*damp(13);
    if(sliding&&!wasSliding){
      slideAge=0;catchAge=1;
      skidSide=lateral;
    }
    if(recovering&&wasSliding){
      catchAge=0;
      catchSide=Math.abs(skidSide)>.22?-skidSide:(player.correction||-skidSide)*Math.cos(axis);
    }
    if(!sliding&&!recovering)catchAge=1;
    const brake=sliding?clamp((player.braking||0)/.38,0,1):0;
    const urgency=sliding?clamp(1-player.slideTime/Math.max(.01,player.window||1),0,1):0;
    const lurch=sliding?Math.sin(pi*clamp(slideAge/.34,0,1)):0;
    const settle=1-ease(clamp(catchAge/.41,0,1));
    const recoil=Math.sin(pi*clamp(catchAge/.32,0,1));
    if(sliding)skidSide+=(lateral-skidSide)*damp(11);
    skid+=((sliding?(.76+.24*urgency)*(1-.68*brake):0)-skid)*damp(sliding?14:9);
    braceStop+=(brake-braceStop)*damp(15);
    catchWeight+=(recoil-catchWeight)*damp(20);
    const reaction=fallProgress>=0||action?0:clamp(skid+.48*braceStop+.41*settle,0,1);
    const sideslip=clamp(sideVelocity,-.87,.87);
    const stagger=skidSide*skid,foreLoad=skidFore*skid;
    wasSliding=sliding;
    slideAge+=dt;catchAge+=dt;
    effort+=(clamp(exertion,0,1)-effort)*damp(6);
    breathLoad23+=(clamp(player?.exertion||0,0,1)-breathLoad23)*damp(3.7);
    // Breathing lags the climb. Hikers who start together fall out of
    // phase naturally, without tying chest movement to a planted foot.
    breathing+=dt*(blue?1.81:1.74)+dt*(1.28*effort+.47*moving+1.56*breathLoad23+.43*tired);
    const angularRate=reset?0:angle(yaw-lastYaw)/dt;
    turn+=(clamp(angularRate*.24,-1,1)-turn)*damp(14);
    lastYaw=yaw;
    let advance=reset?0:clamp((phase-lastPhase)/pi,0,.45);
    if(reset){
      for(const L of limbs){
        L.start=foothold(L.s,(player?.leadLeft20?-.176:.228)*L.s);
        L.anchor=polePlant(L.s,(player?.leadLeft20?-.165:.206)*L.s);
      }
      progress=0;swing=player?.leadLeft20?1:-1;step=null;moving=transfer=bodyLean=pace=suspension=landing=0;twist=swing*.067;
      packRoll=packPitch=packLift=rollVelocity=pitchVelocity=liftVelocity=0;
      hipHeight=y+.884;turn=0;stride=.67;braceAmount=0;slope=0;
      effort=clamp(exertion,0,1);
    }
    lastPos=rig.position.clone();lastPhase=phase;
    const falling=fallProgress>=0;
    const kind=falling?player?.fallKind:null;
    const seated=kind==='back', lateralFall=kind==='side', trip=kind==='trip', kneel=kind==='knee';
    const grounded=seated||lateralFall;
    // A second missed recovery on the same terrain can be arrested by
    // one arm instead of both. The saved fall count makes this reproducible
    // across a resume and leaves the two race attempts on equal terms.
    const oblique34=falling&&player?.slips>0&&player.slips%2===0;
    const hurt=player?.hurtSide===-1?-1:1;
    const walkingPose=!falling&&!action;
    // Preview objects are rebuilt by the menu. Only changes in actual
    // contents trigger the shoulder-strap pull, which can be interrupted.
    if(packing30){
      const key=player.items.join('/')+'/'+shoe+'/'+player.layer26;
      if(reset)strapTime30=0;
      else if(key!==loadout30&&strapTime30>.81){
        // Reverse a release in progress, avoiding a jump to neutral
        // when the player adjusts several pieces in quick succession.
        strapTime30=.36*clamp((1.2-strapTime30)/.39,0,1);
      }
      loadout30=key;strapTime30+=dt;
    }
    // The Mac launch screen uses a still preview. Finish settling the
    // straps on arrival, yielding to the first step or action.
    if(!packing30){
      if(reset)release30=player?.elapsed<.1&&player.origin25===-z?0:1;
      strapTime30=player?.elapsed||0;
      if(release30||player?.origin25!==-z||!walkingPose||braced||sliding||player?.assist23)
        release30=Math.min(1,release30+dt/.22);
    }
    const fit30=(packing30?1:1-ease(release30))*ease(clamp(strapTime30/.36,0,1))*(1-ease(clamp((strapTime30-.81)/.39,0,1)));
    const tug30=fit30*ease(clamp((strapTime30-.44)/.26,0,1));
    const duck30=branch30;
    // A resting hiker first recovers their breath, then shifts weight
    // onto the opposite leg and looks out from under the brim.
    const survey30=walkingPose&&!sliding&&!braced&&!player?.assist23&&speed<.025
      ?ease(clamp(((player?.resting||0)-2.8)/2.1,0,1))*(1-duck30):0;
    const watch30=follow(82,survey30,7);
    const restSide30=watch30*Math.sin(.52*clock+(blue?2.1:0));
    // Lead with the eyes before the loaded leg arrives. On a high step
    // fold over that leg. Across sliding gravel shorten both strides and
    // widen the pole sweep instead, preserving the planted tips.
    const approach35=walkingPose&&!sliding&&!player?.assist23&&speed>.035;
    const high35=follow(96,approach35?player?.stepUp35||0:0,19);
    const gravel35=follow(98,approach35?player?.scree35||0:0,14);
    const wear=player?.energy==null?effort:1-clamp(player.energy/Math.max(1,player.cap||100),0,1);
    tired+=(clamp(wear*wear+.46*breathLoad23,0,1)-tired)*(reset?1:damp(4));
    // An exhausted hiker takes shorter steps and spends more of each
    // stride with both feet carrying weight. Affect movement only via pose.
    const drag25=follow(34,walkingPose&&!sliding?tired*moving:0,8);
    const rough25=follow(36,walkingPose&&player?.footing?
      clamp((1-player.footing.grip)+.24*Math.abs(player.footing.cross),0,1):0,13);
    const rest23=follow(32,walkingPose&&!sliding&&speed<.04&&!player?.assist23&&!player?.action&&player?.resting>.7
      ? (.24+.76*breathLoad23)*(1-ease(clamp((player.resting-3.4)/2.4,0,1))):0,7);
    const mass29=clamp(player?.packLoad29??(((player?.items?.[0]||0)*.35+(player?.items?.[1]||0)*.5)/3.2),0,1.7);
    // A load change takes tension off the belt over the transfer interval.
    if(reset)gait[70]=mass29;
    const load23=follow(70,mass29,9);
    const stand31=player?.assist23?.kind==='stand';
    const handoff23=(walkingPose||stand31&&falling)&&player?.assist23;
    const wind31=follow(84,clamp(player?.gust31||0,-1,1),10);
    const gust31=wind31*(1-.52*clamp(player?.saturation18||0,0,1));
    // The outside shoulder keeps a free lane for the other hiker's poles.
    const peer31=player?.partner31;
    const social31=walkingPose&&!action&&!sliding&&!handoff23&&!braced&&!player?.busy;
    const local31=peer31?toLocal({x:peer31.x,y,z:peer31.z}):null;
    const lane31=follow(86,local31&&social31&&speed>.15?
      Math.sign(local31.x)*ease(clamp((1.34-Math.abs(local31.x))/.81,0,1))*
      ease(clamp((1.15-Math.abs(local31.z))/.56,0,1)):0,10);
    // Glance back when the shared lead limit is reached. Stagger the
    // repeated glances, so neither head locks onto the companion.
    const waiting31=peer31&&social31&&speed<.14&&(peer31.waiting||local31.z>1.29);
    const glanceTime31=waiting31?(gait[88]+=dt):(gait[88]=0);
    const turn31=waiting31?Math.sign(-local31.x|| (player.id?1:-1)):0;
    const listen31=follow(89,turn31*ease(clamp((glanceTime31-.09)/.35,0,1))*
      (.6+.4*Math.sin(2.1*glanceTime31)),9);
    // Point with the tip of the pole. Choose a hand only at the start
    // and retain it until the gesture has fully released.
    const remaining31=social31&&!duck30&&!log30?player?.point31||0:0;
    const point31=follow(91,Math.min(1,remaining31*3.6),16);
    if(remaining31>0&&!gait[95]){
      const rel=(player.bearing31??yaw)-yaw;
      gait[93]=clamp(Math.atan2(Math.sin(rel),Math.cos(rel)),-1.35,1.35);
      gait[94]=Math.abs(gait[93])>.14?-Math.sign(gait[93]):player.id?-1:1;
    }
    gait[95]=remaining31;
    const angle31=gait[93],side31=gait[94];

    if(handoff23){
      const p=toLocal(handoff23);
      if(!helper23||helper23.role!==handoff23.role||Math.abs(p.x)>.18&&p.x*helper23.s<0){
        helper23={s:Math.abs(p.x)>.02?Math.sign(p.x):player?.id?-1:1,role:handoff23.role};
      }
      const phase29=clamp(handoff23.progress29??1,0,1);
      const catch29=handoff23.kind==='catch';
      // Take the slack, sink with the partner's momentum and pull them
      // back upright. Both hands follow the identical world-space arc.
      const pull=catch29?Math.sin(pi*ease(clamp((phase29-.09)/.81,0,1))):ease(phase29);
      const share=.5+(handoff23.role==='anchor'?-1:1)*pull*(catch29?.065:.038);
      helper23.point=V(x+share*(handoff23.x-x),1.218+(handoff23.y+y)*.5+(catch29?-.114:.069)*pull,z+share*(handoff23.z-z));
      if(stand31){
        // First squat to meet the partner below chest height, then shift
        // toward the supporting foot together as the knees straighten.
        const up=ease(clamp((phase29-.09)/.69,0,1));
        helper23.point.y=(handoff23.y+y)*.5+.875+.395*up;
        helper23.low31=1-up;
      }else helper23.low31=0;
      helper23.pull=pull;
    }
    const help23=follow(20,handoff23?1:0,handoff23?21:15);
    if(help23<.002&&!handoff23)helper23=null;
    const linking23=(walkingPose||stand31)&&helper23?help23:0;
    const grip23=linking23?toLocal(helper23.point):null;
    const anchor23=helper23?.role==='anchor';
    const resist29=linking23*(helper23?.pull||0);
    const squat31=anchor23?linking23*(helper23?.low31||0):0;
    biasLean+=(clamp(player?.bias||0,-1,1)-biasLean)*(reset?1:damp(7));
    const halt=walkingPose?clamp(player?.stopLoad||0,0,1):0;
    const stumble=follow(16,walkingPose&&!braced?clamp(player?.stumble20||0,0,1):0,34);
    stopBend+=(halt-stopBend)*(reset?1:damp(halt>stopBend?21:7));
    const descent=clamp(-slope/.29,0,1)*moving;
    const f=clamp(fallProgress,0,1),limp=clamp(injury,0,1);
    // Let the leg start guarding as the walker pushes back up. Remember
    // which side is sore through pauses, turns and changes of speed.
    const guarding=follow(0,hurt*Math.sqrt(limp)*(falling?ease(clamp((f-.61)/.31,0,1)):1),15);
    const protect=Math.abs(guarding);
    const ramp=(a,b)=>ease(clamp((f-a)/(b-a),0,1));
    const down=ramp(seated?.06:trip?.046:.085,.35)*(1-ramp(kneel?.49:seated?.618:.565,seated?.958:.925));
    const catchArm=ramp(.046,.318)*(1-ramp(.565,.82));
    const flail=Math.sin(pi*ramp(0,.205)),shock=Math.sin(pi*ramp(.308,.418));
    const floor=(a,b)=>{const p=world(a,-b);return ground(p.x,p.z)-y};
    if(falling&&(!tumble||reset||f<tumble.time)){
      // Capture the airborne boot exactly where the stride was interrupted.
      const stance=limbs.map(L=>reset?toLocal(L.start.p):L.boot.position.clone());
      const side=player?.fallSide===-1||player?.fallSide===1?player.fallSide:(stance[0].z>stance[1].z?-1:1);
      tumble={side,time:f};
      for(const L of limbs){
        L.fallHand=reset?null:L.glove.position.clone();
        L.fallPole=reset?null:L.pole.position.clone();
        L.braceGrip=null;
      }
      step=null;progress=0;swing=side;
      limbs.forEach((L,i)=>{
        const rear=L.s===side,p=stance[i],from=world(p.x,-p.z);
        from.y=p.y+y;
        const heading=reset?L.start.heading:yaw+L.boot.rotation.y;
        L.caught={p:from,heading,pitch:reset?L.start.pitch:L.boot.rotation.x,bank:reset?0:L.boot.rotation.z};
        // The rear toe catches, then the opposite foot takes a short emergency stride.
        const hold=!seated&&rear&&p.z>.135&&p.z<.43&&p.x*side>.042&&Math.abs(p.x)<.235;
        const reach=oblique34?(seated?(rear?.394:.15):lateralFall?(rear?-.265:.39):rear?-.248:trip?.406:.462):
          seated?(rear?.233:.414):lateralFall?(rear?-.193:.276):rear?-.274:kneel?.372:.524;
        L.drop=hold?contact(from.x,from.z,heading):foothold(L.s,reach);
        L.returnTo=rear&&seated?foothold(L.s,-.137):rear?L.drop:foothold(L.s,.22);
        L.hold=hold;L.landed=false;L.returned=false;
      });
    }
    if(falling){
      tumble.time=f;advance=0;
      for(const L of limbs){
        const rear=L.s===tumble.side;
        const place=oblique34?(rear?ramp(.013,.209):ramp(.025,.186)):rear?ramp(0,.166):ramp(.071,.264);
        const back=rear?(seated?ramp(.639,.813):0):ramp(.79,.965);
        const A=back>0?L.drop:L.caught,B=back>0?L.returnTo:L.drop,q=back>0?back:place;
        const p=A.p.clone().lerp(B.p,q);
        p.y+=Math.sin(pi*q)*(L.hold?0:oblique34&&seated&&!back?.019:rear?.045:back>0?.086:.122);
        p.y=Math.max(p.y,ground(p.x,p.z)+.004);
        L.start={p,heading:A.heading+angle(B.heading-A.heading)*q,pitch:A.pitch+(B.pitch-A.pitch)*q,bank:A.bank+(B.bank-A.bank)*q};
        if((place===1&&!L.landed)||(back===1&&!L.returned)){
          if(!L.hold&&typeof onPlant==='function')onPlant(p.x,p.y,p.z,L.start.heading,L.s);
          L.landed=true;if(back===1)L.returned=true;
        }
      }
    }else tumble=null;
    const struck=tumble?tumble.side:1;
    const walking=advance>.0001&&speed>.045;
    if(!walking)advance=0;
    // A pivot also consumes a step. Limit how far the support foot twists
    // while a nearly stationary walker is changing direction.
    if(walking&&Math.abs(angularRate)>1.1)advance=Math.max(advance,Math.min(.32,Math.abs(angularRate)*dt*.66));
    moving+=((walking?Math.min(1,speed*1.75):0)-moving)*damp(walking?12:7);
    bodyLean+=(lean-bodyLean)*damp(8);
    // Shorten the next step on a climb without changing horizontal speed.
    pace+=(speed-pace)*damp(9);
    const climb=clamp(slope/.35,0,1);
    const desiredLead=clamp(.229-.049*high35-.059*gravel35-.034*drag25-.018*rough25+.009*(shoe===1)-.017*breathLoad23+.078*pace-.039*climb-.024*braceAmount-.022*effort-.018*limp-.026*descent-.04*stopBend,.178,.338);
    const setStride=(support,remainder)=>{
      lead=desiredLead;
      stride=clamp(lead-toLocal(support.start.p).z+remainder,.27,.697);
    };
    // A sliding foot must catch the load even when the player has stopped
    // pushing forward. Let a braking hiker finish the plant and stay put.
    const catchNow=recovering&&catchAge<=dt+.001;
    if(!step&&!falling&&(sliding&&slideAge<=dt+.001||catchNow)){
      const side=catchNow?catchSide:skidSide;
      swing=Math.sign(side)||swing;
      advance=Math.max(advance,.001);
    }
    let active=limbs.find(L=>L.s===swing);
    if(step){
      const behind=limbs.find(L=>L.s!==swing);
      const offset=toLocal(behind.start.p);
      const pressure=Math.max(
        clamp((.099-(offset.x-angularRate*offset.z*.083)*behind.s)*10,0,1),
        clamp((Math.abs(angle(behind.start.heading-yaw))-.64)*2.6,0,1));
      advance=Math.max(advance,dt*pressure*4.55*stride/.67);
    }
    // Replant one foot at a time when pivoting, including on a blocked turn.
    if(!step&&!walking&&!falling&&!sliding&&!catchNow){
      let best=.112;
      for(const L of limbs){
        const p=toLocal(L.start.p);
        const nextX=p.x-angularRate*p.z*.138;
        const error=Math.abs(nextX-L.s*.11)+Math.max(0,Math.abs(p.z)-.28)+.21*Math.abs(angle(yaw-L.start.heading));
        if(error>best){best=error;active=L;swing=L.s}
      }
      if(best>.112)advance=.001;
    }
    // Predict a landing once and gradually commit to it before the sole meets the ground.
    function plan(L){
      const shortening=clamp(1-Math.max(0,Math.abs(angle(L.start.heading-yaw))-.11)*.52,.28,1);
      const turnFactor=shortening*(1-.46*Math.abs(turn));
      const leadDistance=(lead+Math.max(0,1-progress-advance)*stride)*turnFactor;
      const reach=walking?leadDistance*(1-reaction*(1-clamp(forwardVelocity/1.2,-.44,.91)))+.064*foreLoad:L.s*(.117-.086*Math.abs(turn));
      const target=foothold(L.s,reach),pole=polePlant(L.s,reach);
      // Inspect a few nearby landing patches once at lift-off. Favour an
      // even tread under the whole foot, never reaching across the other boot.
      if(walking&&!sliding&&!recovering&&!falling&&Math.abs(turn)<.38){
        // A flat centre strip can hide a root under one side of the toe.
        // Only compare the outer lugs during the takeoff search.
        const cost=q=>{
          const {p,heading,pitch,bank}=q,cs=Math.cos(heading),ss=Math.sin(heading);
          const fore=.156*Math.cos(pitch),mx=p.x-ss*fore,mz=p.z-cs*fore;
          const left=ground(mx-.05*cs,mz+.05*ss),right=ground(mx+.05*cs,mz-.05*ss);
          const lip=Math.abs(right-left-.1*Math.sin(bank))+.6*Math.max(0,(left+right)*.5-p.y-.156*Math.sin(pitch));
          return q.uneven*1.5+.089*Math.abs(pitch)+.11*Math.abs(bank)+lip;
        };
        let delta=step?.shift23;
        let best;
        if(!step&&(best=cost(target))>.056){
          for(const [side,forward] of [[.065,0],[.018,-.072],[.038,.054]]){
            const dx=side*L.s*c-forward*sn,dz=-side*L.s*sn-forward*c;
            const q=contact(target.p.x+dx,target.p.z+dz,target.heading);
            const score=cost(q)+.011+.19*Math.max(0,Math.abs(q.p.y-target.p.y)-.085);
            if(score<best){best=score;delta={dx,dz}}
          }
        }
        if(delta){
          Object.assign(target,contact(target.p.x+delta.dx,target.p.z+delta.dz,target.heading));
          target.shift23=delta;
        }
      }
      if(reaction>.01){
        // Predict the sideways travel until touchdown; only swing anchors
        // move. The supporting boot and pole stay fixed in world space.
        const extra=clamp(sideslip*reaction*(.074+.19*(1-progress)),-.134,.134);
        const move=extra*L.s>0?extra:.32*extra;
        target.p.x+=c*move;target.p.z-=sn*move;
        Object.assign(target,contact(target.p.x,target.p.z,target.heading-.12*stagger));
        pole.x+=c*extra;pole.z-=sn*extra;pole.y=ground(pole.x,pole.z);
      }
      // Test the rock top ahead of the moving pole. A small, local rise
      // above both its neighbours is a usable purchase if the shoulder can
      // reach it with the fixed shaft. Keep the choice for this swing.
      if(!falling&&!action&&!sliding&&walking&&slope>.046&&lead>.18){
        if(!step || !step.checkedShelf){
          const sx=-L.s*.438;
          let best=0,ledge=null;
          for(const forward of [.42,.58,.72]){
            const r=world(sx,forward);
            r.y=ground(r.x,r.z);
            const height=r.y-y;
            const relief=height-Math.max(.11,slope*forward/.78);
            if(relief<.074||height>.62||height<.195)continue;
            const stable=Math.abs(r.y-floor(sx+.048, -forward)-y);
            if(stable>.083)continue;
            const reach=Math.hypot(.245,forward-.16,1.35-height);
            if(reach<.63||reach>1.53||relief<best)continue;
            best=relief;ledge=r;
          }
          L.shelf=ledge;
        }
        if(L.shelf&&Math.abs(turn)<.38){
          const r=toLocal(L.shelf);
          if(r.z<-.024&&r.x*L.s<-.22&&Math.abs(r.x)<.682)pole.copy(L.shelf);
        }
      }else L.shelf=null;
      // The terrain is static. Keep the clearance profile while both ends of
      // the predicted stride stay within the same small patch of ground.
      // The toe, heel and lateral lugs are still checked every frame below.
      if(step&&step.arcFoot&&step.arcFoot.distanceToSquared(target.p)<.046**2&&
          step.arcPole.distanceToSquared(pole)<.055**2&&Math.abs(angle(yaw-step.arcYaw))<.086){
        return {target,pole,height:step.arcHeight,poleLift:step.arcPoleLift};
      }
      // Clear roots with the outside of a boot on uneven ground. A
      // smooth trail needs only the centre and toe probes.
      const rail29=rough25>.23||target.uneven>.025||Math.abs(target.bank)>.13;
      let height=.081+.02*braceAmount+.014*effort-.009*drag25,poleLift=.071+.015*braceAmount;
      // Plan the toe arc over the highest point along the swing, including stair edges.
      for(let i=1;i<7;i++){
        const t=i/7,p=L.start.p.clone().lerp(target.p,t);
        const tx=p.x-.147*sn,tz=p.z-.147*c;
        const toeHeight=rail29?Math.max(ground(tx,tz),ground(tx+.049*c,tz-.049*sn),ground(tx-.049*c,tz+.049*sn)):ground(tx,tz);
        height=Math.max(height,(Math.max(ground(p.x,p.z),toeHeight-.041)-p.y+.051)/Math.max(.55,Math.sin(pi*t)));
        const q=L.anchor.clone().lerp(pole,t);
        poleLift=Math.max(poleLift,(ground(q.x,q.z)-q.y+.052)/Math.max(.45,Math.sin(pi*t)));
      }
      const span=L.start.p.distanceTo(target.p);
      const next={target,pole,shift23:target.shift23,checkedShelf:true,poleLift:Math.min(.32,poleLift),height:clamp(height,.076,.303+.071*log30)*clamp(span/.55,.44,1)};
      const cache=step||next;
      cache.arcFoot=target.p.clone();cache.arcPole=pole.clone();cache.arcYaw=yaw;
      cache.arcHeight=next.height;cache.arcPoleLift=next.poleLift;
      return next;
    }
    if(!step&&advance>0){
      const support=limbs.find(L=>L!==active);
      setStride(support,advance*.67);
      advance*=.67/stride;
      step=plan(active);
    }else if(step)advance*=.67/stride;
    if(step){
      // Finish an interrupted stride before settling into the idle pose.
      if(!walking)advance=dt*(3.88+Math.abs(turn)*2.31);
      if(sliding||settle>.05)advance=Math.max(advance,dt*(3.62+urgency*.63+settle*.82));
      // Spend less time loading the injured side, compensating on the
      // other phase to retain the same gameplay velocity.
      if(walking&&!sliding)advance/=1+.147*swing*guarding*(1-.62*Math.abs(turn));
      advance=Math.min(advance,.57);
      const next=plan(active);
      const k=damp(walking?15:12)*(walking?1:ease(clamp((1-progress)*1.68,0,1)));
      step.target.p.lerp(next.target.p,k);
      if(Math.abs(turn)>.001){
        const side=active.s;
        const q=toLocal(step.target.p);
        // A moving destination can drift across the centre line while its
        // world-space coordinates are being filtered. Keep the landing clear.
        const gap=Math.max(0,.096+.025*Math.abs(turn)-q.x*side)*Math.min(1,Math.abs(turn)*4);
        step.target.p.x+=c*side*gap;step.target.p.z-=sn*side*gap;
      }
      // A sudden stop in mid-swing removes the forecast travel. Bound the
      // landing distance to a stance the legs can reach without a hip snap.
      if(!walking){
        const p=step.target.p;
        const reach=Math.hypot(p.x-x,p.z-z);
        const bound=.294+.32*(1-progress)**2;
        if(reach>bound){
          const scale=bound/reach;
          p.x=x+(p.x-x)*scale;p.z=z+(p.z-z)*scale;
          const tile=contact(p.x,p.z,step.target.heading);
          p.y=tile.p.y;
          step.target.pitch=tile.pitch;step.target.bank=tile.bank;
        }
      }
      step.target.pitch+=(next.target.pitch-step.target.pitch)*k;
      step.target.bank+=(next.target.bank-step.target.bank)*k;
      step.pole.lerp(next.pole,k);
      step.target.heading+=angle(next.target.heading-step.target.heading)*k;
      step.height+=(next.height-step.height)*damp(10);
      step.poleLift+=(next.poleLift-step.poleLift)*damp(10);
      // Resolve the actual surface under the filtered target before contact,
      // since averaging elevations across a ledge can put the boot in midair.
      if(progress>.46){
        const weight=ease(clamp((progress-.53)*2.25,0,1));
        const q=contact(step.target.p.x,step.target.p.z,step.target.heading);
        step.target.p.y+=(q.p.y-step.target.p.y)*weight;
        step.target.pitch+=(q.pitch-step.target.pitch)*weight;
        step.target.bank+=(q.bank-step.target.bank)*weight;
        step.pole.y+=(ground(step.pole.x,step.pole.z)-step.pole.y)*weight;
      }
      progress+=advance;
      if(progress>=1){
        const p=step.target.p;
        if(active.priorSole){
          const px=p.x-active.priorSole.x,pz=p.z-active.priorSole.z;
          const span=Math.hypot(px,pz),limit=(2.43+1.48*pace+.6*Math.abs(turn))*dt;
          if(span>limit){
            p.x=active.priorSole.x+px*limit/span;
            p.z=active.priorSole.z+pz*limit/span;
          }
        }
        active.start=contact(p.x,p.z,step.target.heading);
        // The lead knee absorbs the drop and pack load on touchdown.
        const drop=clamp((limbs.find(L=>L!==active).start.p.y-active.start.p.y)*4,0,1);
        landing=(.012+.019*drop+.007*effort+.018*catchWeight+.011*drop*load23)*clamp(pace/1.8+.28*reaction,.32,1);
        if(typeof onPlant==='function'){
          const plant=active.start.p;
          onPlant(plant.x,plant.y,plant.z,active.start.heading,active.s);
        }
        active.anchor=step.pole;active.anchor.y=ground(active.anchor.x,active.anchor.z);
        swing*=-1;progress=walking?progress-1:0;step=null;
        active=limbs.find(L=>L.s===swing);
        if(progress>0){
          const remainder=progress*stride;
          setStride(limbs.find(L=>L!==active),remainder);
          progress=Math.min(.93,remainder/stride);
          advance=0;step=plan(active);
        }
      }
    }
    const t=progress,sine=Math.sin(pi*t),arc=sine*sine;
    const double25=.052*drag25+.039*rough25+.041*braceAmount;
    const u=ease(clamp((t-double25)/(1-2*double25),0,1));
    // Store the direction on contact so the knee and shoulders decelerate
    // on the loaded side while the free arm trails the corrective step.
    const check25=follow(38,walkingPose?catchSide*catchWeight+stagger*.27:0,27);
    const uphillStep=step?clamp((step.target.p.y-active.start.p.y)*3.2,-1,1):0;
    const climbing=step?arc*uphillStep:0;
    const breath=Math.sin(breathing),cycle=Math.cos(pi*t)*swing;
    // Drive loading from actual IK support and touchdown phase. Preload
    // just before contact to allow the centre of mass time to cross over.
    const support=limbs[swing===1?0:1];
    const stance=toLocal(support.start.p);
    const widthFactor=clamp(.74+.26*stance.x*support.s/.094,.78,1.27);
    const pressure=step&&!falling?Math.max(moving,.85*Math.abs(turn),.36):0;
    const preload=clamp(.33*pace+.11*Math.abs(turn),.14,.55);
    const weight=-pressure*(swing*sine+cycle*preload)*(1-.18*arc)*widthFactor;
    const supportShare25=step&&!falling?.5+.5*ease(clamp(arc*2.8,0,1)):0.5;
    // On a pivot shift towards the loaded boot before releasing the other.
    // Under load, a high step needs more lateral commitment than level gait.
    const edgeLoad=walkingPose&&step?clamp((stance.x-.094*support.s)*1.45,-.16,.16)*arc:0;
    transfer=follow(2,clamp(weight*(1+.12*Math.max(0,climbing)+.05*effort)+edgeLoad,-1.16,1.16),28);
    // The chest leads acceleration; the belt follows the loaded shoulders
    // into turns. Use the observed ground speed so blocked steps settle.
    const drive=follow(4,walkingPose?clamp((forwardVelocity-pace)*2.5,-1,1)*(1-reaction):0,18);
    const bankTurn=follow(6,walkingPose?turn*clamp(.15+.64*pace,.18,1):0,17);
    // Eyes and shoulders lead the pelvis into the turn. The belt and
    // loaded pack settle after the torso stops turning.
    const turnLead26=follow(46,walkingPose?clamp(angularRate*.18,-1,1):0,33);
    const beltLag26=follow(48,turnLead26,10);
    const turnLoad26=(turnLead26-beltLag26)*(1-.68*reaction);
    // An involuntary check precedes the longer weight shift in a skid.
    const reflex26=follow(50,sliding?skidSide*lurch:0,24);
    const after26=follow(52,reflex26,12);
    const hitch=follow(8,swing===-hurt?protect*pressure*arc:0,31);
    const passing=follow(10,swing===hurt?protect*pressure*arc:0,28);
    const shoulderLead=follow(12,walkingPose?turn:0,24);
    const pivotLead=follow(18,walkingPose?turn*(1-.68*moving)*(1-reaction):0,23);
    // The data used in this project was obtained from mocap.cs.cmu.edu.
    // The database was created with funding from NSF EIA-0196217.
    // CMU 07_01 walk, codepawl/cmu-mocap-glb conversion, 60 Hz samples
    // 30..94 (zero based), left heel strike to left heel strike. FK world
    // landmarks, loop detrended, centred and retargeted to face -Z. Rows
    // are lateral and vertical pelvis motion (mm), hip and shoulder line
    // roll/yaw slopes (thousandths). Terrain IK still owns the contacts.
    const capture=pelvis.userData.walk07??=[
      [9,7,4,-1,-6,-11,-15,-18,-20,-22,-22,-21,-21,-20,-18,-17,-12,-7,-2,4,10,14,17,20,21,22,21,21,18,17,13,11],
      [-29,-26,-21,-13,-2,10,21,27,28,23,16,9,4,-2,-8,-14,-20,-24,-21,-15,-5,6,18,25,25,19,11,6,-1,-10,-18,-22],
      [131,92,60,25,-35,-67,-51,-47,-38,-42,-52,-64,-80,-86,-99,-107,-109,-100,-61,-49,4,50,49,40,39,49,61,79,84,100,109,116],
      [-113,-113,-103,-86,-92,-95,-83,-63,-29,5,34,59,79,85,92,94,78,63,58,57,72,85,88,76,53,32,9,-19,-45,-68,-96,-115],
      [18,26,34,37,40,33,31,17,11,2,-5,-10,-6,-6,-8,-10,-19,-18,-26,-29,-26,-30,-26,-25,-13,-6,-3,-3,-1,4,7,9],
      [58,67,72,70,69,47,30,11,0,-10,-25,-25,-32,-36,-45,-54,-72,-82,-105,-108,-98,-74,-40,-3,21,41,55,52,55,56,55,54],
      // Same take, FK millimetres relative to each shoulder and the upper
      // spine. The solver maps the captured +Z stride to our -Z trail.
      // Left wrist XYZ, right wrist XYZ, head lateral and fore-aft.
      [20,14,10,9,13,19,26,22,18,12,6,-2,-10,-17,-24,-28,-32,-35,-36,-35,-32,-31,-25,-17,-7,3,13,21,27,32,36,30],
      [-22,-20,-24,-31,-39,-49,-55,-59,-57,-46,-28,-7,22,48,72,90,102,106,101,87,68,43,18,-6,-23,-37,-47,-51,-49,-44,-35,-28],
      [-268,-273,-266,-248,-222,-186,-144,-91,-33,24,79,122,167,199,222,236,241,238,227,208,188,163,133,96,59,17,-33,-83,-132,-177,-218,-247],
      [15,9,6,6,6,6,5,3,2,1,0,-1,-2,-4,-1,-1,-5,-2,-3,-7,-7,-10,-11,-12,-10,-10,-7,-3,3,7,12,14],
      [64,59,50,39,27,16,5,-3,-8,-12,-13,-13,-15,-16,-17,-16,-18,-21,-22,-24,-26,-28,-30,-31,-31,-27,-17,-4,10,26,42,55],
      [167,162,147,131,113,96,75,53,31,10,-12,-34,-57,-80,-102,-122,-140,-152,-158,-156,-146,-132,-111,-84,-53,-17,19,55,88,116,138,155],
      [5,7,8,9,9,9,8,4,2,0,-2,-3,-2,-1,-2,-2,-3,-4,-6,-6,-6,-6,-6,-6,-4,-3,-2,-2,0,1,2,2],
      [7,4,1,-1,-2,0,-1,-1,-2,-1,-2,0,3,5,4,4,2,2,-1,-4,-5,-5,-3,-6,-5,-4,-5,-2,4,5,5,6]
    ];
    const frame=(swing===1?0:16)+t*16,index=Math.floor(frame),frac=frame-index;
    const sampleWalk=i=>{
      const q=capture[i],a=q[(index-1)&31],b=q[index&31],c=q[(index+1)&31],d=q[(index+2)&31];
      return .001*(b+.5*frac*(c-a+frac*(2*a-5*b+4*c-d+frac*(3*(b-c)+d-a))));
    };
    const blend=follow(14,walkingPose&&step?moving*(1-.69*Math.abs(turn))*(1-.47*reaction):0,22);
    // Reduce the captured contribution on ledges and when changing direction.
    // IK still resolves the final planted position and sole clearance.
    const channels26=bootCapture26[swing>0?0:1];
    const stride26=step&&walkingPose?clamp(blend*(1-.62*Math.abs(uphillStep))*
      (1-.67*reaction)*(1-.44*braceAmount)*(1-.33*rough25),0,1):0;
    // Bend the stance knee as the other foot feels for a lower tread.
    // Resolve the drop before contact, then absorb the landing by degrees.
    const braking27=follow(58,walkingPose&&step?Math.max(0,-uphillStep)*
      (.3+.7*ease(clamp((t-.32)/.54,0,1)))*moving*(1-.74*reaction):0,23);
    const arrest27=follow(60,walkingPose?clamp((.77*stumble+.62*braceStop+.42*catchWeight+
      .16*rough25*descent),0,1):0,18);
    const settle27=follow(62,arrest27,9);
    // Preload the supporting knee ahead of the step up. Absorb a drop
    // through both knees before the pack and shoulders settle.
    const rise29=follow(72,walkingPose&&step?Math.max(0,uphillStep)*moving*(1-reaction)*ease(clamp(t*1.8,0,1)):0,16);
    const brace29=follow(74,walkingPose?clamp(.7*descent+.58*braking27,0,1)*(.47+.53*load23):0,14);
    const travel26=clamp(channel26(channels26[0],t),0,1);
    const arc26=channel26(channels26[2],t);
    const timing26=u+.55*stride26*(travel26-u);
    const toe26=channel26(channels26[1],t);
    const knee26=clamp(channel26(channels26[3],t)*3.4,-.18,.18)*stride26*sine;
    transfer+=blend*(sampleWalk(0)*32-.52*transfer);
    suspension+=(landing-suspension)*damp(27);
    landing*=Math.exp(-dt*17);
    const counterSwing=(.086+.023*clamp(pace,0,1.6)-.026*braceAmount-.019*climb)*(cycle-.19*swing*sine);
    twist+=((counterSwing*moving-.067*(1-moving)+.03*hurt*hitch)-twist)*damp(21);
    let heightLimit=Infinity,base=0;
    const relief=guarding*(.032-.017*moving)+hurt*(.016*passing-.012*hitch);
    const pelvisX=.012*check25+(.047+.008*braceAmount-.007*clamp(pace-1,0,1))*transfer+.032*bodyLean-.022*bankTurn-relief-.013*biasLean
      +.041*stagger+.032*catchSide*catchWeight;
    for(const L of limbs){
      const movingFoot=L===active&&step;
      const a=L.start,b=movingFoot?step.target:a;
      const p=a.p.clone().lerp(b.p,timing26);
      if(movingFoot){
        // On a step up, raise the knee early. On descent, keep it high until
        // the heel has travelled past the lip.
        p.y+=(b.p.y-a.p.y)*arc*.086*uphillStep;
      }
      const local=toLocal(p);
      // A small outward arc clears the supporting ankle on tight turns.
      if(movingFoot){
        const support=toLocal(limbs.find(M=>M!==L).start.p);
        const near=ease(clamp(1-Math.abs(local.z-support.z)/.36,0,1));
        const clear=Math.max(.081, support.x*L.s+.186*near);
        local.x+=L.s*(arc*(.016+.037*Math.abs(turn)+.021*Math.max(0,L.s*guarding))+Math.max(0,clear-local.x*L.s)*ease(clamp(arc*5,0,1)));
      }
      const yawDelta=angle(a.heading+angle(b.heading-a.heading)*u-yaw);
      // Pivot around the ball of the supporting foot before the knee twists.
      const heading=falling?yawDelta:clamp(yawDelta,-.565,.565);
      if(!falling&&Math.abs(yawDelta)>.565){
        const ball=.044;
        local.x+=ball*(Math.sin(heading)-Math.sin(yawDelta));
        local.z+=ball*(Math.cos(heading)-Math.cos(yawDelta));
      }
      if(movingFoot&&!falling){
        // In a rapid reversal the old world anchor can rotate under the
        // opposite hip. Roll out around the forefoot, then replant.
        if(!reset&&L.priorSole){
          const previous=toLocal(L.priorSole);
          const dx=local.x-previous.x,dz=local.z-previous.z;
          const dist=Math.hypot(dx,dz),limit=(2.43+1.48*pace+.6*Math.abs(turn))*dt;
          if(dist>limit){
            local.x=previous.x+dx*limit/dist;
            local.z=previous.z+dz*limit/dist;
          }
        }
      }
      const pitch=a.pitch+(b.pitch-a.pitch)*u,bank=a.bank+(b.bank-a.bank)*u;
      // The captured toe drops during early swing and rises for heel strike.
      // Add the measured lift only where it exceeds the clearance solution.
      const extra26=Math.max(0,.78*arc26-arc*.081);
      const lift=movingFoot?arc*(step.height+.053*high35)*(1+.075*Math.cos(pi*t))+.42*extra26*stride26:0;
      const roll=movingFoot?((-.212+.036*drag25+.043*rough25)*Math.sin(2*pi*t)*sine*(1-.72*stride26)
        +toe26*stride26*.50*ease(clamp(t/.31,0,1))*ease(clamp((1-t)/.154,0,1)))*clamp(a.p.distanceTo(b.p)/.68,.24,1):0;
      let floorY=local.y;
      // Unload the planted heel as the pelvis passes the toe. The toe itself
      // remains fixed in world space through push-off.
      const push=ease(clamp((local.z-.10)/.215,0,1))*moving*(movingFoot?1-ease(clamp(t*3,0,1)):1);
      const dropHeel=falling&&!grounded&&L.s===struck?ramp(.12,.331)*(1-ramp(.625,.91)):0;
      const heelRock34=seated?(oblique34&&L.s!==struck?.09:.33)*down:0;
      const angleX=(pitch+roll-.401*push)*(1-dropHeel)-1.16*dropHeel+heelRock34;
      local.y+=lift+Math.max(0,-roll)*.09;
      const toe=.167+.031*dropHeel;
      const pivot=toe*(Math.cos(angleX)-Math.cos(pitch+roll));
      local.x+=Math.sin(heading)*pivot;
      local.z+=Math.cos(heading)*pivot;
      local.y+=toe*(Math.sin(pitch+roll)-Math.sin(angleX));
      if(!falling){
        // Project the heel, arch and toe through the same rotations as the
        // boot. A look-ahead sample starts the lift before a tall rock edge.
        const cs=Math.cos(heading),ss=Math.sin(heading);
        const rise=Math.sin(angleX),run=Math.cos(angleX);
        if(!movingFoot&&t<.69)L.obstacleY=undefined;
        const sole=forward=>floor(local.x-ss*run*forward,local.z-cs*run*forward)-rise*forward;
        let bound=Math.max(sole(-.08),sole(.16),sole(.19)-.019,sole(.046));
        // Probe the actual outer lugs through YXZ rotation. On a cross-slope
        // the centre line alone can leave a boot cutting into the high side.
        const rail=Math.cos(bank)*.048,edgeY=Math.sin(bank)*.048;
        const edge=(sign,fwd)=>{
          const u=rail*sign,v=rise*edgeY*sign-run*fwd;
          return floor(local.x+cs*u+ss*v,local.z-ss*u+cs*v)-rise*fwd-run*edgeY*sign;
        };
        bound=Math.max(bound,edge(-1,-.073),edge(1,-.073),edge(-1,.161),edge(1,.161),
                       edge(-1,.044),edge(1,.044));
        if(log30){
          // Rolling a toe projects the upper rand past the usual lug probes.
          // Additional rails are needed only while crossing a fallen trunk.
          for(const side of [-1,1]){
            bound=Math.max(bound,edge(side,-.127)-.018,edge(side,-.096),
              edge(side,-.016),edge(side,.103),edge(side,.194),edge(side,.229)-.018);
          }
        }
        if(movingFoot || (moving&&t>.69&&step)){
          // Start unloading the rear heel before the opposite boot lands.
          // Check both the immediate lip and the next 12 cm of its swing.
          let obstacle=Math.max(sole(.231)-.019,sole(.289)-.075,sole(.343)-.134);
          if(!reset&&L.obstacleY!==undefined)obstacle=Math.min(obstacle,L.obstacleY-y+dt*3.3);
          L.obstacleY=obstacle+y;
          if(movingFoot&&L.priorSole&&!reset){
            const old=toLocal(L.priorSole);
            const vx=(local.x-old.x)/dt,vz=(local.z-old.z)/dt;
            const aheadLip=delay=>floor(local.x-ss*run*.16+vx*delay,local.z-cs*run*.16+vz*delay)-rise*.16;
            const preview=Math.max(aheadLip(.034)-.035,aheadLip(.067)-.085);
            bound+=Math.max(0,preview-bound)*ease(clamp(arc*3,0,1));
          }
          const pre=movingFoot?1:ease(clamp((t-.84)/.16,0,1))*moving*.28;
          const early=movingFoot?ease(clamp(t/.162,0,1)):0;
          const liftWeight=(.16*pre+.84*early)*(movingFoot?ease(clamp((1-t)*3.7,0,1)):1);
          bound=Math.max(bound,bound+(obstacle-bound)*liftWeight,sole(-.021)-.01);
        }
        // The forecast samples an unrotated sole. Once the boot tips over a
        // ledge, that forecast can still hold it above the actual tread.
        // Settle the contact and its shadow together, preserving swing lift.
        const seat=movingFoot?1-ease(clamp(arc*4,0,1)):1;
        const correction=clamp(floorY-bound,0,.078)*seat;
        floorY-=correction;
        local.y=Math.max(local.y-correction,bound+.002);
        // Recover the full sole progressively after a ledge drops away.
        if(L.lastLift!==undefined&&!reset){
          const previous=L.lastLift-y;
          local.y=Math.max(local.y,previous-dt*(1.23+.66*pace));
        }
      }
      L.priorSole=world(local.x-pivot*Math.sin(heading),-local.z+pivot*Math.cos(heading));
      // A skidding boot rolls about its heel, not its toe. Restore the
      // rear sole over the terrain after applying the ordinary toe pivot.
      if(seated){
        const heelZ=.08*Math.cos(angleX);
        const heelY=floor(local.x+Math.sin(heading)*heelZ,local.z+Math.cos(heading)*heelZ);
        local.y=Math.max(local.y,heelY+.08*Math.sin(angleX)+.004);
      }
      L.lastLift=local.y+y;
      L.boot.position.copy(local);
      L.boot.rotation.set(angleX,heading,bank,'YXZ');
      L.ankle=V(0,.113,0).applyQuaternion(L.boot.quaternion).add(local);
      L.shadow.position.set(local.x,floorY+.018,local.z-.035);
      const contactGap25=Math.max(0,local.y-floorY-.012-lift);
      L.shadow.material.opacity=(.73+(L===support?.095:-.04)*arc)*Math.exp(-lift*17-contactGap25*8)*(1-dropHeel*.7);
      L.shadow.rotation.set(pitch-pi/2,heading,bank,'YZX');
      const dx=L.ankle.x-(pelvisX+L.s*.095);
      heightLimit=Math.min(heightLimit,L.ankle.y+Math.sqrt(Math.max(.32,.859**2-L.ankle.z**2-dx*dx)));
      // Do not float the hips with a foot that is still in mid-air.
      // Bias the support average on the loaded sole and release before landing.
      base+=floorY*.5+(L===support?1:-1)*clamp(floorY,-.17,.17)*(supportShare25-.5)*.61;
      // A slipping sole kicks out just before loading. Only move a free
      // boot, after saving the gait anchors and mechanical reach bounds.
      // The arc and its velocity both vanish at the planted endpoints.
      if(movingFoot&&walkingPose&&!recovering&&!braced&&player){
        const warning=sliding?1-ease(clamp(slideAge/.47,0,1)):clamp((.31-(player.balance??1))/.17,0,1)*.46;
        const onset=sliding?ease(clamp(slideAge/.107,0,1)):1;
        const scrub=warning*onset*arc*ease(clamp((t-.28)/.39,0,1));
        if(scrub>.001){
          const dx=scrub*(L.s*.081+.044*lateral),dz=scrub*(-.067-.043*fore);
          const toeOut=-L.s*.24*scrub;
          const a=heading+toeOut,cs=Math.cos(a),ss=Math.sin(a);
          const h=q=>floor(local.x+dx-ss*q,local.z+dz-cs*q)-q*Math.sin(angleX);
          const clearance=Math.max(h(-.08),h(.046),h(.167))+.004;
          const gate=1-ease(clamp((clearance-local.y-.012)/.042,0,1));
          L.boot.position.x+=gate*dx;L.boot.position.z+=gate*dz;
          L.boot.position.y+=gate*(Math.max(clearance,local.y-.068*scrub)-local.y);
          L.boot.rotation.y+=gate*toeOut;L.boot.rotation.z+=L.s*.103*gate*scrub;
          // The kick rotates the sole *after* IK. Test the final, blended
          // pose against the high side of the rock before moving the ankle.
          const foot=L.boot.position,rot=L.boot.rotation;
          const ux=Math.cos(rot.y),uz=Math.sin(rot.y),rise=Math.sin(angleX),run=Math.cos(angleX);
          const railWidth20=Math.cos(rot.z)*.048,liftEdge=Math.sin(rot.z)*.048;
          for(let rail=-1;rail<=1;rail++){
            const u=rail*railWidth20,up=rail*liftEdge;
            for(let lug=0;lug<3;lug++){
              const fwd=lug===0?-.08:lug===1?.045:.167,v=rise*up-run*fwd;
              const h20=floor(foot.x+ux*u+uz*v,foot.z-uz*u+ux*v);
              foot.y=Math.max(foot.y,h20-rise*fwd-run*up+.002)
            }
          }
          L.shadow.position.x+=gate*dx;L.shadow.position.z+=gate*dz;
          L.ankle.set(0,.113,0).applyQuaternion(L.boot.quaternion).add(L.boot.position);
        }
      }
      const opposite=limbs.find(M=>M.s!==L.s);
      // Advance the opposite pole a fraction before the boot and keep it
      // planted through the transition while the other pole clears the ground.
      const swingTime=clamp(t/.96,0,1);
      const tip=L.anchor.clone().lerp(movingFoot?step.pole:L.anchor,ease(swingTime));
      opposite.supporting=!movingFoot||swingTime===0||swingTime===1;
      if(!opposite.supporting){
        const clearance=step.poleLift;
        tip.y+=clearance*Math.sin(pi*swingTime);
        const sign=t<.5?1:-1;
        const near=ground(tip.x,tip.z);
        const beyond=ground(tip.x-sign*sn*.067,tip.z-sign*c*.067)-.063;
        tip.y=Math.max(tip.y,near+.018*arc,beyond*arc+(1-arc)*near);
      }
      opposite.realTip=tip;opposite.plant=toLocal(tip);
    }
    // Damp the absolute hip level so a moving ground reference does not shake the torso.
    // Look up the face of a scramble while the trailing foot still carries
    // the hiker. Test both sides and refuse narrow or unstable ledges.
    const seeking23=walkingPose&&(braced||high35>.43)&&!sliding&&!recovering&&!helper23&&
      (player?.scramble23||slope>.17)&&Math.abs(turn)<.47&&speed>.04;
    search23-=dt;
    if(seeking23&&!purchase23&&search23<=0){
      search23=.095;
      let best=-1;
      for(const side of [-1,1])for(const reach of [.49,.68,.85]){
        const lateral=side*.312;
        const ledge=world(lateral,reach);
        ledge.y=ground(ledge.x,ledge.z);
        const rise=ledge.y-y;
        if(rise<.298||rise>.79)continue;
        const edge=Math.max(Math.abs(rise-floor(lateral+.046,-reach)),Math.abs(rise-floor(lateral-.046,-reach)));
        if(edge>.098)continue;
        const score=rise-edge*.85-.16*Math.abs(reach-.67);
        if(score>best){purchase23={point:ledge,s:side,age:0};best=score}
      }
    }
    const palm23=purchase23?toLocal(purchase23.point):null;
    if(purchase23)purchase23.age+=dt;
    const engage23=palm23&&seeking23&&palm23.z<-.25&&palm23.z>-.93&&palm23.y>.213&&
      palm23.x*purchase23.s>.08&&Math.abs(palm23.x)<.62&&purchase23.age<1.45;
    const hand23=follow(22,engage23?1:0,engage23?18:17);
    if(!engage23&&hand23<.003)purchase23=null;
    const support23=purchase23&&walkingPose&&!sliding&&!helper23?hand23:0;
    const bend23=support23?clamp(.59-palm23.y,.095,.275)*support23:0;
    // The palm takes load after making contact. Resist twisting until
    // the boot reaches the shelf, then pull the shoulder over the hand.
    const pull27=follow(64,support23&&engage23?ease(clamp((purchase23.age-.13)/.35,0,1))*
      clamp((.82+palm23.z)*2.4,0,1):0,21);
    const natural=base+.89-.018*rise29-.024*brace29-.021*resist29-.026*braking27-.011*arrest27-.019*effort-.029*braceAmount+.022*moving*arc-.008*climbing+.004*breath*(1-moving)-suspension
      +blend*(.47*sampleWalk(1)-.009*(arc-.5))
      -.015*Math.abs(bankTurn)-.012*protect-.008*hitch;
    const compressionSlide=.076*skid+.039*lurch+.072*braceStop+.082*catchWeight+.047*stumble;
    const wanted=y+Math.min(natural-.042*gravel35-.033*high35*(1-.66*arc)-.215*duck30-.018*fit30-bend23-.045*linking23-.031*rest23-compressionSlide-.067*stopBend-.036*descent-.014*tired,heightLimit);
    hipHeight+=(wanted-hipHeight)*(reset?1:damp(12.5));
    if(!falling){const cap=y+heightLimit+.019+.018*Math.abs(turn)+.015*(1-moving); hipHeight-=Math.max(0,hipHeight-cap)*damp(19);}
    // On the far side of the log the free foot drops faster than the
    // normal pelvis damper. The stance knee yields before the leg stretches.
    if(log30&&!falling){
      const excess=hipHeight-(y+heightLimit);
      hipHeight-=.5*log30*(excess+Math.hypot(excess,.043));
    }
    pelvis.position.set(pelvisX+.038*restSide30,hipHeight-y-.029*hitch,.091*duck30-.014*climbing-.062*foreLoad+.049*stopBend+.027*descent+.012*drive+.012*hitch);
    if(grounded){
      // A backward skid lands on the seat; on an oblique spill the outer
      // hip takes the weight. Sample and freeze the resting point at impact.
      if(!tumble.rest){
        const rx=struck*(seated?(oblique34?.152:.034):.217);
        const rz=seated?(oblique34?.192:.262):oblique34?.052:.092;
        tumble.rest=V(rx,Math.max(floor(rx,rz),floor(rx+.065*struck,rz))+(seated?.158:.199),rz);
      }
      pelvis.position.lerp(tumble.rest,down);
      pelvis.position.y-=.019*shock;
      pelvis.position.z+=.04*flail;
    }
    if(falling&&!grounded){
      // Fix the kneecap one shin length from the trailing ankle. Solve the
      // corresponding hip height to let the leg fold without lengthening it.
      const rear=limbs.find(L=>L.s===struck);
      const a=rear.ankle,k=V(a.x+.032*struck,0,a.z-.415);
      for(let i=0;i<3;i++){
        k.y=floor(k.x,k.z)+.083-.012*shock;
        k.z=a.z-Math.sqrt(Math.max(.058,.437**2-(a.y-k.y)**2-(a.x-k.x)**2));
      }
      const hipZ=k.z+.163+.056*ramp(.42,.59);
      const hipX=.034*struck;
      const hipY=k.y+Math.sqrt(Math.max(.075,.437**2-(hipZ-k.z)**2-(hipX+.095*struck-k.x)**2));
      pelvis.position.lerp(V(hipX,hipY,hipZ),down);
      pelvis.position.z-=flail*.061;
      rear.kneeHit=k;
    }
    // A secondary recoil lags the impact, followed by transfer onto the
    // uninjured knee. The envelope vanishes before ordinary locomotion resumes.
    const rebound23=falling?Math.sin(pi*ramp(.392,.535)):0;
    const driveUp23=falling?Math.sin(pi*ramp(.59,.913)):0;
    pelvis.position.x+=struck*(.018*rebound23-.042*driveUp23);
    pelvis.position.y+=.026*rebound23-.032*driveUp23;
    if(support23)pelvis.position.x+=.036*support23*purchase23.s;
    const pause35=player?.unpack35||0
    const squat35=ease(clamp((pause35-.28)/.72,0,1))
    pelvis.position.y-=.413*squat35
    pelvis.position.z+=.107*squat35
    pelvis.position.y-=.129*squat31+.022*Math.abs(listen31);
    pelvis.position.x-=.026*lane31;
    pelvis.rotation.set(.025*drive,-twist*.67-.083*shoulderLead-.071*pivotLead,.051*transfer+.038*hurt*passing-.019*guarding);
    pelvis.rotation.y+=blend*(.53*sampleWalk(3)+.35*twist);
    pelvis.rotation.z+=blend*(.54*sampleWalk(2)-.021*transfer);
    const ahead=world(0,.39),behind=world(0,-.39);
    slope+=(clamp(ground(ahead.x,ahead.z)-ground(behind.x,behind.z),-.32,.42)-slope)*damp(5);
    braceAmount+=((braced?1:0)-braceAmount)*damp(9);body.position.copy(pelvis.position);
    const winded29=follow(76,walkingPose?clamp(.75*breathLoad23+.65*tired,0,1):0,6);
    const inhale29=winded29*(.5+.5*breath);
    const load=.153+.054*braceAmount+.292*slope+.026*moving+.068*effort+.036*climbing
      +rise29*(.047+.059*load23)-.038*brace29+.061*winded29-.038*inhale29;
    body.position.y+=.009*inhale29;
    body.rotation.set(-load+(.009+.011*effort)*breath+.012*arc*moving-.37*suspension,twist+.04*turn,-.225*bodyLean-.031*transfer+.063*turn-.028*climbing*swing);
    body.rotation.z+=hurt*(.109*hitch+.029*passing)+.036*guarding+.051*biasLean+.066*bankTurn-.027*transfer;
    body.rotation.y+=.071*shoulderLead+.086*pivotLead+.092*turnLoad26;
    body.rotation.z-=.042*(reflex26-after26);
    pelvis.rotation.y-=.045*turnLoad26;
    body.rotation.y+=blend*(.61*sampleWalk(5)-.5*twist);
    body.rotation.z+=blend*(.67*sampleWalk(4)+.021*transfer);
    body.rotation.x+=.166*stopBend+.096*descent-.061*tired-.077*drive-.058*hitch-.021*protect;
    // The pack carries the chest downhill. The pelvis pushes back under it
    // on the catch; the head remains comparatively level.
    body.rotation.z+=-.089*stagger-.062*skidSide*lurch-.113*catchSide*catchWeight;
    body.rotation.y+=.178*stagger+.095*skidSide*lurch+.18*catchSide*catchWeight;
    body.rotation.x+=.071*braking27+.086*(settle27-arrest27);
    body.rotation.z-=.041*braking27*transfer;
    body.rotation.x-=.123*high35*(1-support23)+.043*gravel35;
    body.rotation.z+=.066*gravel35*transfer;
    body.rotation.x-=.079*skid+.245*foreLoad+.097*braceStop+.126*catchWeight+.153*stumble;
    if(falling){
      const pushUp=Math.sin(pi*ramp(.548,.901));
      // Rotate into the planted hand, then unwind before the assisted
      // lift. A buckled knee now has a one-palm catch, a sideways spill
      // can pitch forward, and a heel skid can settle on one hip.
      const sweep34=oblique34?ramp(.096,.336)*(1-ramp(.49,.739)):0;
      const pitch=oblique34?(seated?.195:lateralFall?-.864:kneel?-1.433:-1.226):
        seated?.418:lateralFall?-.28:kneel?-.564:trip?-1.36:-1.18;
      body.rotation.x+=(seated?.24:trip?-.42:-.184)*flail;
      body.rotation.x+=(pitch+(seated?.093:-.087)*shock-body.rotation.x)*down;
      body.rotation.x+=(seated?-.56:lateralFall?-.304:.113)*pushUp;
      body.rotation.y+=struck*((lateralFall?.427:trip?.098:.264)*catchArm-.189*flail);
      body.rotation.z-=struck*((lateralFall?.883:seated?.094:trip?.103:.208)*down+.124*flail);
      body.rotation.y+=struck*(seated?.422:lateralFall?-.366:trip?.357:-.457)*sweep34;
      body.rotation.z+=struck*(lateralFall?.33:seated?-.362:-.301)*sweep34;
      pelvis.rotation.y+=struck*.116*down;
      if(lateralFall)pelvis.rotation.z-=struck*.44*down;
    }
    body.rotation.x-=.33*squat35
    if(pause35)body.rotation.y-=player.packSide35*.33*Math.sin(pause35*pi)
    body.rotation.x+=.072*rebound23-.117*driveUp23-.217*rest23+.023*breathLoad23*breath;
    body.rotation.z+=.047*struck*driveUp23;
    body.rotation.x-=.409*duck30+.081*log30+.081*fit30-.063*watch30;
    body.rotation.y+=.143*restSide30-.077*tug30;
    body.rotation.z+=.051*restSide30+.033*tug30+.071*lane31+.024*wind31;
    body.rotation.y+=.593*listen31+.36*angle31*point31;
    body.rotation.x-=.359*squat31;
    pelvis.rotation.z-=.074*restSide30;
    if(support23){
      body.position.z-=.036*pull27*support23;
      body.rotation.x-=(.48-.065*pull27)*support23;
      body.rotation.y+=purchase23.s*(.113+.118*pull27)*support23;
      body.rotation.z-=purchase23.s*.17*support23;
    }
    if(linking23){
      // Lean into an uphill grip and sit back into a catch. Transfer load
      // through the hips as the clasp tightens before releasing the wrists.
      const press25=helper23.s*linking23*linking23*(anchor23?-.015-.047*resist29:.032+.032*resist29);
      body.position.x+=press25;pelvis.position.x+=press25;
      const face=Math.sign(-helper23.s);
      const aim=face*clamp(Math.atan2(Math.abs(grip23.x),-grip23.z),0,1.87);
      body.rotation.y+=aim*.49*linking23;
      body.rotation.x+=(anchor23?.036+.124*resist29:-.147+.058*resist29)*linking23;
      body.rotation.z+=helper23.s*(anchor23?.078:-.088)*linking23;
      // A hiker facing away can miss the clasp even at legal spacing.
      // Solve the remaining reach through the spine, keeping both boots
      // fixed and reserving a little elbow flex under the partner's load.
      const socket=V(helper23.s*.193,.494-.008*effort+.009*inhale29-.009*winded29,.005).applyQuaternion(body.quaternion);
      const hold=grip23.clone().sub(body.position);
      hold.x-=helper23.s*.027;hold.y-=.046*linking23*linking23;
      if(hold.distanceToSquared(socket)>.556**2){
        const a=socket.length(),b=hold.length();
        const freeAngle=Math.acos(clamp((a*a+b*b-.556**2)/(2*a*b),-1,1));
        const pivot=new T.Quaternion().setFromUnitVectors(socket.normalize(),hold.normalize());
        const angle29=2*Math.acos(clamp(pivot.w,-1,1));
        const reach=clamp(angle29-freeAngle,0,.59)*linking23;
        if(angle29>.0001)body.quaternion.premultiply(new T.Quaternion().slerp(pivot,reach/angle29));
      }
    }
    // Lead the next steep landing with the gaze, then look back up.
    const focus=step&&!falling&&!action?clamp(Math.abs(step.target.p.y-active.start.p.y)*.54,0,.15)*moving:0
    gaze=reset?0:gaze+(focus-gaze)*damp(7)
    neck.rotation.set(.115-gaze-.31*body.rotation.x+.042*effort+.024*moving*arc,-.64*twist+.29*turn,-.54*body.rotation.z,'YXZ');
    const landingPoint=step&&walkingPose?toLocal(step.target.p):null;
    const scan=landingPoint?Math.atan2(-landingPoint.x,Math.max(.33,-landingPoint.z))*.38:0;
    scanYaw+=(scan-scanYaw)*damp(6);
    neck.rotation.y+=scanYaw+.096*(turn-shoulderLead)+.122*turnLoad26;
    neck.rotation.z+=stride26*sampleWalk(12)*1.83;
    neck.rotation.x-=.062*braking27+stride26*sampleWalk(13)*2.17;
    neck.rotation.z+=.06*reflex26-.038*after26;
    neck.rotation.x-=.085*tired+.087*descent+.042*stopBend;
    neck.rotation.x+=.22*duck30-.22*fit30+.112*watch30-.091*log30;
    neck.rotation.y+=.4*restSide30-.104*fit30+.952*listen31+.51*angle31*point31;
    neck.rotation.x+=.133*point31-.056*Math.abs(listen31);
    // Mount the pack to the shoulders, with compression on heel strike.
    neck.rotation.x-=.092*high35+.133*gravel35;
    neck.rotation.x-=.081*skid+.11*catchWeight+.053*stumble;
    neck.rotation.y-=.128*stagger;
    neck.rotation.x-=.072*rest23+.088*support23-.04*driveUp23;
    if(linking23){
      neck.rotation.y-=helper23.s*.57*linking23;
      neck.rotation.x+=clamp(grip23.y-1.27,-.46,.28)*.37*linking23;
    }
    // A small trailing phase of shoulder motion keeps the head level
    // through a catch before returning attention to the next foothold.
    neck.rotation.z+=.063*check25+.028*drag25*cycle;
    neck.rotation.x+=.047*check25*check25-.028*rough25*moving;
    const compression=moving*(1-arc)*(.007+.005*effort);
    // A tightly cinched load follows the shoulders with a short damped
    // rebound. Integrate in bounded steps for the same feel at lower FPS.
    // The contents continue moving into braking/rotation. Separate slow
    // mass transfer from the high-frequency shell and hip belt response.
    // Mass lowers the natural frequency. The wet shell still lags the
    // belt, while the shoulder harness limits the travel of the load.
    const inertia29=1.12-.32*load23;
    const damping29=Math.sqrt(inertia29);
    const packSway23=follow(24,clamp(-.051*bankTurn+.022*sideVelocity+.051*biasLean*body.rotation.x,-.073,.073),14-4*load23);
    const packDrag23=follow(26,clamp(.083*drive+.061*support23-.081*driveUp23+.048*climbing,-.103,.103),16-4*load23);
    const sideLag25=follow(40,walkingPose?clamp(.011*sideVelocity-.026*check25-.014*shoulderLead,-.048,.048):0,14-4*load23);
    const impact25=follow(42,walkingPose?clamp(landing*1.32+.029*stopBend+.024*catchWeight,0,.054):0,26-7*load23);
    const flutter25=follow(44,walkingPose?clamp((sideLag25*13+check25*.43+climbing*.28)*(.55+.28*pace),-.65,.65):0,13);
    const substeps=Math.ceil(dt/.013),h=dt/substeps;
    for(let j=0;j<substeps;j++){
      rollVelocity+=((.043*transfer+.04*bodyLean-.034*turn-.065*stagger-.092*catchSide*catchWeight-.103*biasLean-.027*biasLean*arc*moving-packRoll)*420*inertia29-31*damping29*rollVelocity)*h;
      pitchVelocity+=((.019*arc*moving+.018*climbing+.004*breath+.067*catchWeight-.079*stopBend+.036*brace29-.042*rise29-packPitch)*355*inertia29-29*damping29*pitchVelocity)*h;
      liftVelocity+=((.003*breath-compression-(.41+.24*load23)*suspension-packLift)*654*inertia29-36*damping29*liftVelocity)*h;
      packRoll+=h*rollVelocity;packPitch+=h*pitchVelocity;packLift+=h*liftVelocity;
    }
    bag.position.set(-.14*packRoll+.011*biasLean,packLift,.002+.25*packPitch);
    bag.rotation.set(packPitch+packDrag23,-.23*twist-.035*turn-.46*packSway23,packRoll+packSway23);
    bag.position.x-=.16*packSway23+sideLag25;
    bag.rotation.y+=sideLag25*1.34-.097*turnLoad26;
    bag.rotation.z+=.067*(reflex26-after26);
    bag.rotation.x+=.86*impact25+.082*(arrest27-settle27)*(.67+.33*load23);
    bag.position.z+=.014*braking27-.011*pull27;
    bag.position.y-=.37*impact25;
    bag.position.z+=.23*impact25;
    bag.position.y-=.013*load23+.008*support23+.016*duck30-.026*tug30;
    bag.position.z-=.012*tug30;
    bag.rotation.z-=.049*tug30;
    const fabric23=follow(28,clamp(-.7*shoulderLead+.45*pivotLead+.56*stagger+.42*sideVelocity,-1,1),19);
    const cinch23=follow(30,.22*support23+.17*rest23+.23*driveUp23+.11*breathLoad23*breath,23);
    // The outer hem reverses after the torso. Tightening the belt or
    // wetting the jacket damps that free motion.
    const strap29=bag.userData.tails29;
    if(strap29){
      // The sewn ends follow the pack immediately, the free ends retain
      // momentum during reversals. Dampen the wet webbing.
      const rate=15-3*clamp(player?.saturation18||0,0,1);
      strap29[0]=follow(78,clamp(-.61*transfer+.48*gust31+.89*turnLoad26+.31*sideVelocity+.68*stagger,-1,1),rate);
      strap29[1]=follow(80,clamp(.15*arc*moving+.22*Math.abs(gust31)+8*impact25+1.3*arrest27-.68*drive+.34*rise29,-.56,1),rate+1);
    }
    const drag26=follow(54,clamp(-.59*turnLoad26+.72*reflex26-.28*transfer+.24*sideVelocity,-1,1),15);
    const fringe26=follow(56,drag26,9);
    const snap26=(drag26-fringe26)*(1-.34*load23-.18*clamp(player?.saturation18||0,0,1));
    // Tension builds across the chest when planting a hand. When the
    // climber lets go, let the slack return with the weight of wet cloth.
    const soak27=clamp(player?.saturation18||0,0,1);
    const shell27=follow(66,clamp((purchase23?.s||0)*support23*.44+
      .43*check25+.25*sideVelocity+.31*(helper23?.s||0)*resist29,-1,1),17-6*soak27);
    const fold27=follow(68,clamp(.41*braking27+.29*arrest27+.19*pull27+.15*rise29+.12*winded29-.16*inhale29,0,1),22-6*soak27);
    const hem=body.morphTargetInfluences;
    hem[0]+=(clamp(shell27+.43*gust31+.61*snap26+.36*flutter25+.55*fabric23-.76*transfer+1.8*twist-.17*turn+.24*bodyLean,-1,1)-hem[0])*(reset?1:damp(18));
    hem[1]+=(clamp(.18+.081*Math.abs(gust31)+.31*duck30+.24*tug30+fold27+cinch23+6.4*impact25-31*packLift-.57*liftVelocity+.28*down+.18*braceAmount,0,1)-hem[1])*(reset?1:damp(25));
    if(falling){
      neck.rotation.x+=(grounded?-.171:kneel?.203:.49)*down-.12*shock;
      // Tuck before impact and turn away from the striking shoulder.
      const tuck=ramp(.054,.254)*(1-ramp(.335,.565));
      neck.rotation.x-=tuck*(seated?.27:.139);
      neck.rotation.y+=struck*(.177*tuck-.071*driveUp23);
      bag.position.y+=.031*shock;
      bag.rotation.x-=.134*shock;
      bag.rotation.z+=.088*catchArm*struck;
    }
    // Unload the straps, pivot the pack clear of the hip, then settle
    // the bottom on the terrain. Reverse the same arc on departure.
    let hand35=null
    if(pause35>0){
      const side=player.packSide35,free=ease(clamp((pause35-.18)/.51,0,1))
      const drop=ease(clamp((pause35-.46)/.54,0,1))
      const movingBag=body.quaternion.clone().invert()
      const packY=floor(.54*side,.04)+.058
      const center=V(.54*side,packY,.04).sub(body.position).applyQuaternion(movingBag)
      const q=movingBag.multiply(new T.Quaternion().setFromAxisAngle(up,side*1.38))
      center.sub(V(0,0,.265).applyQuaternion(q))
      bag.position.lerp(center,drop)
      bag.position.x+=side*.42*free*(1-drop)
      bag.position.y+=.061*Math.sin(free*Math.PI)
      bag.quaternion.slerp(q,free)
      hand35=V(0,.565,.203).applyQuaternion(bag.quaternion).add(bag.position).applyQuaternion(body.quaternion).add(body.position)
    }
    const act7=action&&action.t>=0&&action.t<1?action:null;
    for(const prop of supplies7)prop.visible=false;
    const a7=act7?act7.t:0, snack7=act7?.role==='eat', give7=act7?.role==='give';
    const gate7=(a,b)=>ease(clamp((a7-a)/(b-a),0,1));
    const raise7=gate7(.015,.31)*(1-gate7(.69,.995));
    const sip7=gate7(.235,.435)*(1-gate7(.61,.82));
    const dst7=act7?.target?toLocal(act7.target):null;
    if(dst7&&!Number.isFinite(dst7.y))dst7.y=0;
    // When partners are within reach their palms meet around a shared
    // object. A longer emergency pass retains the existing throw.
    const span29=dst7?dst7.length():0;
    const close29=dst7&&span29<1.34;
    const meet29=gate7(.14,.39)*(1-gate7(.615,.9));
    // The Blender export ends with bottle, cap, loop, and a small pocket pull.
    const bottleOut=act7?.kind===1?(act7.role==='take'?a7<.89:a7>.10&&(a7<.89||!hasWater)):!hasWater
    if(packP.count===12136)packGeo.setDrawRange(0,bottleOut?21436*3:Infinity);
    if(!act7||prevAct7<0||a7<prevAct7){
      passSide7=dst7&&dst7.x<0?-1:1;
      release7=null;
    }
    prevAct7=act7?a7:-1;
    if(act7&&!falling){
      if(snack7){
        // Two swallows separated by a short pause. The bottle target
        // follows the lips through both nods and the return to neutral.
        const swallow=bell(a7-.436,.046)+bell(a7-.59,.047);
        neck.rotation.x+=sip7*(act7.kind===1?.249+.046*swallow:-.046+.023*Math.sin(a7*39));
        if(act7.kind===1)body.rotation.x+=.051*sip7;
        body.rotation.y-=.65*raise7;neck.rotation.y-=.37*raise7;
      }else if(dst7){
        const look7=clamp(Math.atan2(-dst7.x,-dst7.z),-1.64,1.64);
        body.rotation.y+=look7*(close29?.49:.39)*raise7;
        if(close29){
          const lean29=clamp((span29-.7)*.21,0,.13)*meet29;
          body.rotation.z-=passSide7*lean29;
          body.rotation.x-=.047*meet29;
          neck.rotation.x-=.131*meet29;
          // Receive on a yielding elbow. A slight hand dip lets the
          // item carry its weight for the first beat of the transfer.
          const receive=bell(a7-.667,.096);
          body.rotation.x-=give7?.032*meet29:.064*receive;
          neck.rotation.y+=look7*.061*meet29;
        }
        neck.rotation.y+=look7*.41*raise7;
      }
    }
    // A brief glove sweep under the brim after stopping in heavy rain.
    // It's cosmetic and never holds up the next movement or item action.
    const resting=!helper23&&player?.raining&&walkingPose&&!sliding&&!recovering&&!braced&&speed<.01&&!player.regroup&&!player.arrived;
    if(resting)idleRain+=dt;
    else if(wipeBlend<.001)idleRain=0;
    const cycleRain=idleRain%10.8;
    const wipe=resting?ease(clamp((cycleRain-1.35)/.45,0,1))*(1-ease(clamp((cycleRain-2.16)/.49,0,1))):0;
    wipeBlend+=clamp((wipe-wipeBlend)*damp(24),-dt*3.25,dt*3.25);
    const wipeNow=falling?0:wipeBlend*(1-linking23)*(1-support23)*(1-point31);
    const sweep=ease(clamp((cycleRain-1.74)/.48,0,1));
    neck.rotation.x-=wipeNow*.134;neck.rotation.y-=wipeNow*.096;
    // Short fixations between steps, anticipating the direction of a turn.
    const sight=focus16.value,acquire=reset?1:damp(19);
    const glance=.16*Math.tanh(5*Math.sin(clock*1.84+.73*Math.sin(clock*3.7)))*(1-.83*moving);
    const aim27=linking23?clamp(grip23.x*1.5,-1,1)*linking23:
      support23?purchase23.s*.76*support23:landingPoint?clamp(landingPoint.x*1.68,-.51,.51):0;
    sight.x+=(clamp(aim27-.71*listen31-.39*point31*angle31-turn*1.4+glance+.32*restSide30+.27*fit30+(dst7?passSide7*.86*raise7:0),-1,1)-sight.x)*acquire;
    sight.y+=(clamp(.26+.47*moving+.21*Math.sin(phase*2)*moving+.4*braceAmount-.44*sip7+.45*fit30+.33*log30-.25*watch30,0,1)-sight.y)*acquire;
    sight.z=snack7?sip7*(act7.kind===1?.31:.62+.34*Math.cos(a7*39)):.13*effort*(1+Math.sin(clock*4))+.31*winded29*inhale29+.31*shock;
    lid.value=Math.max(lid.value,.27*duck30,.17*sip7,.11*winded29,wipeNow*.92,.84*shock,.53*lurch,.12*arrest27);
    if(player)player.poleSupport=0;
    if(player?.hello35)neck.rotation.x-=.29*player.hello35
    neck.updateMatrix();
    body.updateMatrix();
    for(const L of limbs){
      const s=L.s,hip=V(s*.095,0,0).applyQuaternion(pelvis.quaternion).add(pelvis.position);
      const bootYaw=clamp(L.boot.rotation.y,-.7,.7);
      const knee=bend(hip,L.ankle,.439,V(s*(.137+.127*Math.max(0,s*guarding))-.37*bootYaw-.066*shoulderLead+(L===active?knee26:0),0,-1));
      if(falling&&!grounded&&s===struck){
        const guide=knee.clone().lerp(L.kneeHit,down*down).sub(hip);
        knee.copy(bend(hip,L.ankle,.437,guide));
      }
      connect(L.thigh,knee,hip,.437);connect(L.shin,L.ankle,knee,.437);
      const shoulder=V(s*.193,.494-.008*effort+.009*inhale29-.009*winded29,.005).applyMatrix4(body.matrix);
      const tip=L.plant;
      const reach=clamp(tip.z-.066,-.43,.43);
      const wrist=shoulder.clone().add(V(s*(.113+Math.abs(bodyLean)*.075+.024*braceAmount),-.374-.215*reach-.019*effort,-.208+.53*reach-.026*climbing));
      wrist.x+=clamp(tip.x-wrist.x,-.15,.15)*.16;
      // Spread the free arm as a counterweight. Lower the loaded hand and
      // plant its pole wider, maintaining the fixed-length shaft constraint.
      const outside=Math.max(0,s*skidSide);
      const counter=(1-outside)*skid;
      if(!falling&&!act7){
        // Use the free-walk arm trace as a bias, never as a constraint.
        // Project back to the pole sphere below so planted tips stay fixed.
        const handRow27=s<0?6:9, sway27=stride26*(1-.8*support23)*(1-linking23);
        wrist.x-=sway27*sampleWalk(handRow27)*.51;
        if(lane31*s>0){
          wrist.x-=.083*lane31;
          wrist.z+=.071*lane31;
        }
        wrist.y+=sway27*sampleWalk(handRow27+1)*.38;
        wrist.z-=sway27*sampleWalk(handRow27+2)*.19;
        wrist.x+=s*.121*gravel35*(1-Math.max(0,s*lane31));
        wrist.z-=.114*high35*(1-support23);
        wrist.z-=.049*braking27+.084*arrest27;
        wrist.x+=s*(.045*braking27+.066*arrest27);
        wrist.x+=s*(.12*reaction+.128*counter+.09*lurch+.068*catchWeight);
        wrist.y+=.173*counter+.103*lurch-.068*braceStop;
        wrist.z+=.095*counter-.098*outside*skid-.105*catchWeight;
        wrist.x+=.092*check25-.064*(reflex26-after26);
        wrist.y-=.053*s*reflex26;
        wrist.y-=.041*s*check25+.027*drag25;
        wrist.z+=.023*drag25;
        if(!L.supporting){
          tip.x+=s*.106*gravel35*arc*(1-Math.max(0,s*lane31));
          tip.y+=.095*high35*arc;
          wrist.z-=.084*stumble*arc;
          wrist.x+=s*.041*stumble*arc;
          const clearance=arc*counter;
          tip.x+=s*.18*clearance;
          tip.y+=.185*clearance;
        }
      }
      // Intersect the pole-length sphere with the reachable shoulder sphere.
      // This locks both the tip and the length rather than scaling the shaft.
      const shaftLength=1.013;
      const axis=shoulder.clone().sub(tip);
      let gap=axis.length();axis.normalize();
      if(gap>shaftLength+.579){
        // Let an overstretched rear pole lift free on a high step.
        tip.addScaledVector(axis,gap-shaftLength-.579);gap=shaftLength+.579;
      }
      const ideal=wrist.clone().sub(tip).setLength(shaftLength);
      const armReach=ideal.clone().add(tip).distanceTo(shoulder);
      const targetReach=clamp(armReach,.246,.579);
      const along=clamp((shaftLength**2+gap**2-targetReach**2)/(2*Math.max(.001,gap)),0,shaftLength);
      ideal.addScaledVector(axis,-ideal.dot(axis)).setLength(Math.sqrt(Math.max(0,shaftLength**2-along**2)));
      wrist.copy(tip).addScaledVector(axis,along).add(ideal);
      if(falling){
        // Rotate the weighted shafts back and out instead of compressing them
        // into the ground. The catching glove lands just outside the shoulder.
        const catchSide=s===struck;
        const bx=pelvis.position.x+s*(lateralFall?.55:seated?.389:.414);
        const bz=pelvis.position.z+(seated?.327:lateralFall?-.324:trip?-.673:-.608);
        const planting=oblique34?catchSide:!kneel&&(catchSide||trip||seated);
        const bracePoint=L.braceGrip||V(bx,floor(bx,bz)+.059,bz);
        if(planting&&!L.braceGrip&&f>.286){
          // Choose a reachable palm contact once. The shoulders can then
          // compress and rebound over a fixed glove on a sloping rock.
          for(let i=0;i<2;i++){
            const span=Math.sqrt(Math.max(.004,.562**2-(shoulder.y-bracePoint.y)**2));
            const dx=bracePoint.x-shoulder.x,dz=bracePoint.z-shoulder.z;
            const k=Math.min(1,span/Math.max(.001,Math.hypot(dx,dz)));
            bracePoint.x=shoulder.x+dx*k;bracePoint.z=shoulder.z+dz*k;
            bracePoint.y=floor(bracePoint.x,bracePoint.z)+.059;
          }
          if(f>=.344)L.braceGrip=bracePoint;
          else bracePoint.lerp(V(bx,floor(bx,bz)+.059,bz),1-ramp(.286,.344));
        }
        const reachPoint=planting?bracePoint:shoulder.clone().add(V(.355*s,-.114,-.281));
        if(oblique34&&!catchSide){
          // The free pole sweeps clear of the loaded shoulder, then
          // lowers in time to push off or take the partner's hand.
          reachPoint.copy(shoulder).add(V(s*.427,.19-.42*ramp(.32,.585),seated?-.29:.182));
        }else if(kneel&&!planting)reachPoint.copy(shoulder).add(V(s*.131,-.396,catchSide?-.313:-.094));
        wrist.x+=s*.19*flail;
        wrist.y+=.16*flail;
        const plantWeight=planting?ramp(catchSide?.055:.101,catchSide?.297:.342)*(1-ramp(catchSide?.61:.56,.816)):catchArm;
        wrist.lerp(reachPoint,plantWeight);
        wrist.sub(shoulder).clampLength(.247,.589).add(shoulder);
        const shaft=tip.clone().sub(wrist).normalize();
        const out=V(s*(catchSide?.67:.83),0,seated?-.62:catchSide?.742:.56).normalize();
        const rise=floor(wrist.x+out.x,wrist.z+out.z)+.024-wrist.y;
        out.y=clamp(rise,-.78,.62);
        shaft.lerp(out,Math.max(catchArm,down,.43*flail)).setLength(1.013);
        // Keep a fixed shaft length while deflecting the tip over the ground.
        for(let i=0;i<2;i++){
          const h=floor(wrist.x+shaft.x,wrist.z+shaft.z)+.011-wrist.y;
          if(h<=shaft.y)break;
          shaft.y=clamp(h,-1.012,1.012);
          const ratio=Math.sqrt(1.013**2-shaft.y**2)/Math.max(.0001,Math.hypot(shaft.x,shaft.z));
          shaft.x*=ratio;shaft.z*=ratio;
        }
        tip.copy(wrist).add(shaft);
        // Start at the interrupted hand and shaft poses. A slide may leave
        // the pole far from the last planted anchor at the instant of impact.
        if(f<.094&&L.fallHand){
          const blend=ease(f/.094);
          wrist.lerp(L.fallHand,1-blend).sub(shoulder).clampLength(.225,.589).add(shoulder);
          tip.lerp(L.fallPole,1-blend).sub(wrist).setLength(shaftLength).add(wrist);
        }
      }
      if(!falling&&!reset&&L.prevWrist){
        const travel=wrist.clone().sub(L.prevWrist);
        const maxTravel=dt*(1.78+.70*pace+.86*Math.abs(turn)+.26*L.supporting);
        if(travel.length()>maxTravel){
          wrist.copy(L.prevWrist).add(travel.setLength(maxTravel));
          wrist.sub(shoulder).clampLength(.238,.584).add(shoulder);
          const idealTip=tip.clone().sub(wrist).setLength(shaftLength).add(wrist);
          if(idealTip.y<tip.y){
            // On a rising surface use a more oblique shaft angle.
            const dy=clamp(tip.y-wrist.y,-shaftLength,shaftLength);
            const horizontal=idealTip.sub(wrist);horizontal.y=0;
            horizontal.setLength(Math.sqrt(Math.max(0,shaftLength**2-dy**2)));
            tip.copy(wrist).add(horizontal);tip.y+=dy;
          }else tip.copy(idealTip);
        }
      }
      if(!falling&&!reset&&!act7){
        // Preserve the pole plant whenever the forearm can reach it. Feather
        // into contact on the last part of the swing instead of snapping.
        const lockPoint=toLocal(L.realTip);
        const lock=L.supporting?1:0;
        const lockedWrist=wrist.clone().sub(lockPoint).setLength(shaftLength).add(lockPoint);
        if(lock>0&&lockedWrist.distanceTo(shoulder)<.587&&lockedWrist.distanceTo(wrist)<dt*.57){
          tip.lerp(lockPoint,lock);
          wrist.sub(tip).setLength(shaftLength).add(tip);
        }
      }
      if(!falling&&!reset&&!act7&&L.lastTip8&&!L.supporting){
        const delta=tip.clone().sub(L.lastTip8);
        const maxStep=dt*(2.45+2.7*pace+1.3*Math.abs(turn));
        if(delta.length()>maxStep){
          const pivot=L.lastTip8.clone().add(delta.setLength(maxStep));
          pivot.y=Math.max(pivot.y,floor(pivot.x,pivot.z));
          const seated=wrist.clone().sub(pivot).setLength(shaftLength).add(pivot);
          if(seated.distanceTo(shoulder)<.59&&seated.distanceTo(wrist)<dt*.73){
            wrist.copy(seated);tip.copy(pivot);
          }
        }
      }
      if(!act7&&!falling&&!reset&&L.lastTipWorld){
        const prior=toLocal(L.lastTipWorld);
        const move=tip.clone().sub(prior);
        const limit=dt*(4.48+2.1*pace+.7*Math.abs(turn));
        if(move.length()>limit){
          const softened=prior.add(move.setLength(limit));
          softened.y=Math.max(softened.y,floor(softened.x,softened.z));
          const reseated=wrist.clone().sub(softened).setLength(shaftLength).add(softened);
          if(reseated.distanceTo(shoulder)<.59 && reseated.distanceTo(wrist)<dt*1.8){
            wrist.copy(reseated);tip.copy(softened);
          }
        }
      }
      L.lastTipWorld=tip.clone().applyQuaternion(rig.quaternion).add(rig.position);
      L.lastTip8=tip.clone();
      L.prevWrist=wrist.clone();
      if(hand35){
        const carry=s===player.packSide35
        const lift=ease(clamp(pause35/.22,0,1))
        const belt=V(s*.13,.395,-.16).applyMatrix4(body.matrix)
        const hand=belt.lerp(carry?hand35:knee.clone().add(V(0,.12,-.04)),ease(clamp((pause35-.18)/.4,0,1)))
        wrist.lerp(hand,lift).sub(shoulder).clampLength(.16,.577).add(shoulder)
        const shaft=tip.clone().sub(wrist).lerp(V(s*.33,-.23,1),lift).setLength(shaftLength)
        tip.copy(wrist).add(shaft)
      }
      if(fit30>.001){
        const weight=fit30*(s===1?1:ease(clamp((strapTime30-.13)/.38,0,1)));
        const hand=V(s*.128,.402-.093*tug30-(s<0?.061:0),-.157-.027*tug30).applyMatrix4(body.matrix);
        const shaft=tip.clone().sub(wrist).lerp(V(.37*s,-.96,.088),weight).setLength(shaftLength);
        wrist.lerp(hand,weight).sub(shoulder).clampLength(.184,.586).add(shoulder);
        tip.copy(wrist).add(shaft);
      }
      if(wipeNow>.001&&s===1){
        const target=V(-.035+sweep*.137,.692-.028*sweep,-.238).sub(neck.position).applyMatrix4(neck.matrix).applyMatrix4(body.matrix);
        const shaft=tip.clone().sub(wrist).lerp(V(.36,-.9,.12),wipeNow).setLength(shaftLength);
        wrist.lerp(target,wipeNow).sub(shoulder).clampLength(.22,.584).add(shoulder);
        tip.copy(wrist).add(shaft);
      }
      if(act7&&s===passSide7){
        const poleVec=tip.clone().sub(wrist);
        const sip=act7.kind===1, size7=sip?.146:.102;
        const tilt7=snack7?sip7*(sip?1.75+.091*Math.sin(39*a7):1.04):0;
        const toolRotation=new T.Quaternion().setFromEuler(new T.Euler(tilt7,-.88*raise7,.14*passSide7*sip7,"YXZ"));
        const offset7=V(-s*.036,.028,-.035);
        if(!falling){
          let desired;
          if(snack7){
            const lip=V(0,.636,-.185).sub(neck.position).applyMatrix4(neck.matrix).applyMatrix4(body.matrix);
            const hold=lip.sub(V(0,size7,0).applyQuaternion(toolRotation)).sub(offset7);
            desired=shoulder.clone().add(V(s*.08,-.213,-.38)).lerp(hold,sip7);
          }else if(close29){
            const offset=clamp(.061/Math.max(.1,span29),.036,.13);
            desired=dst7.clone().multiplyScalar(.5-offset);
            desired.y=1.163+dst7.y*.5+(give7?.03:-.03)+.049*Math.sin(pi*a7);
            // Ease into the clasp from the outside of the torso. Avoid
            // crossing the other hiker's wrist on the return stroke.
            desired.z-=.124*(1-meet29);
            desired.y-=.039*bell(a7-.662,.081);
          }else{
            const dest=dst7?dst7.clone():V(s,0,-.3);
            dest.y=clamp(dest.y*.45-.117,-.35,.24)+shoulder.y;
            const separation=dst7?Math.max(.01,Math.hypot(dst7.x,dst7.z)):1;
            dest.x*=.45;dest.z=dest.z*.40-.222*clamp((1.52-separation)/.85,0,1)*Math.abs(dst7.x)/separation;
            dest.sub(offset7);
            desired=dest.sub(shoulder).clampLength(.205,.55).add(shoulder);
            desired.y+=.058*Math.sin(a7*2*Math.PI)*(give7?1:-1);
          }
          wrist.lerp(desired,raise7).sub(shoulder).clampLength(.217,.583).add(shoulder);
          // Pole swings from its wrist strap and keeps its length.
          poleVec.lerp(snack7?V(.28*s,-.94,.24):V(-.12*s,-.92,.32),raise7).setLength(shaftLength);
          tip.copy(wrist).add(poleVec);
          const minY=floor(tip.x,tip.z)+.008;
          if(tip.y<minY){
            const rise=clamp(minY-wrist.y,-shaftLength,shaftLength);
            poleVec.y=0;poleVec.setLength(Math.sqrt(Math.max(0,shaftLength**2-rise**2)));
            tip.copy(wrist).add(poleVec);tip.y=wrist.y+rise;
          }
        }
        const held=wrist.clone().add(offset7);
        own7.pos=held.clone().applyQuaternion(rig.quaternion).add(rig.position);
        own7.role=act7.role;own7.t=a7;
        if(snack7||give7){
          const prop=supplies7[act7.kind];
          prop.position.copy(held);
          prop.quaternion.copy(toolRotation);
          if(give7&&dst7&&a7>.34){
            if(!release7)release7=own7.pos.clone();
            const dst=peer7.role==='take'&&Math.abs(peer7.t-a7)<.175&&peer7.pos?toLocal(peer7.pos):dst7.clone().add(V(0,1.13,0));
            const from=toLocal(release7), dist=from.distanceTo(dst);
            const k=clamp((a7-.34)/.32,0,1);
            prop.position.lerpVectors(close29?held:from,dst,close29?ease(k):k);
            if(!close29)prop.position.y+=4*k*(1-k)*Math.min(1.54,.048+.205*dist);
            prop.rotation.z+=Math.sin(k*Math.PI)*Math.min(1.5,dist*.41)*s;
          }
          const appear=gate7(.065,.20)*(1-gate7(snack7?.71:.78,.939));
          prop.visible=appear>.008;
          prop.scale.setScalar(appear*(snack7&&!sip?1-.55*gate7(.45,.69):1));
        }
      }
      const gesture31=side31===s&&walkingPose?point31*(1-linking23)*(1-support23):0;
      if(gesture31>.001){
        const dir=V(-Math.sin(angle31),.137+.042*Math.sin(4*clock),-Math.cos(angle31)).normalize();
        const target=shoulder.clone().addScaledVector(dir,.546);
        target.x+=.024*s;
        const shaft=tip.clone().sub(wrist).lerp(dir,gesture31).setLength(shaftLength);
        wrist.lerp(target,gesture31);
        tip.copy(wrist).add(shaft);
      }
      // The free pole folds back along the forearm from the wrist loop.
      // The grip target remains fixed in world space until the palm unloads.
      const linkHand23=linking23&&helper23.s===s?linking23:0;
      const braceHand23=support23&&purchase23.s===s?support23:0;
      const contact23=linkHand23+braceHand23;
      if(contact23>.001){
        const aim=linkHand23?grip23.clone():palm23.clone();
        if(linkHand23){
          aim.x-=s*.027;
          // Both hands settle slightly once the partnership bears weight.
          aim.y-=.046*contact23*contact23;
        }
        else aim.y+=.064;
        const shaft=tip.clone().sub(wrist);
        wrist.lerp(aim,contact23).sub(shoulder).clampLength(.185,.588).add(shoulder);
        shaft.lerp(linkHand23?V(-s*.31,-.83,.49):V(s*.5,-.34,.82),contact23).setLength(shaftLength);
        for(let trial=0;trial<2;trial++){
          const needed=floor(wrist.x+shaft.x,wrist.z+shaft.z)+.018-wrist.y;
          if(needed<=shaft.y)break;
          shaft.y=clamp(needed,-1.012,1.012);
          const k=Math.sqrt(shaftLength**2-shaft.y**2)/Math.max(.00001,Math.hypot(shaft.x,shaft.z));
          shaft.x*=k;shaft.z*=k;
        }
        tip.copy(wrist).add(shaft);
      }
      const elbowGuide=V(s*(.25+.12*braceAmount+.51*catchArm-.091*reach),.38*down-.066*climb,1);
      if(falling&&!kneel)elbowGuide.x+=s*(.47*shock+.23*catchArm);
      if(!falling&&!act7)elbowGuide.x+=s*(.38*reaction+.21*counter);
      if(wipeNow>.001&&s===1)elbowGuide.lerp(V(.91,-1,-.46),ease(clamp(wipeNow*1.55,0,1)));
      if(act7&&s===passSide7)elbowGuide.lerp(V(.64*s,-1,snack7?-.24:.46),raise7);
      if(fit30)elbowGuide.lerp(V(s*.74,-1,.22),fit30);
      if(gesture31)elbowGuide.lerp(V(.6*s,-1,.17),gesture31);
      if(contact23)elbowGuide.lerp(V(s*.59,-.78,.69),contact23);
      const elbow=bend(wrist,shoulder,.297,elbowGuide);
      connect(L.arm,elbow,shoulder,.295);connect(L.sleeve,wrist,elbow,.291);
      const kneeFlex=clamp((.868-hip.distanceTo(L.ankle))/.218,0,1);
      const armFlex=clamp((.58-shoulder.distanceTo(wrist))/.244,0,1);
      const pant=L.shin.morphTargetInfluences,cuff=L.sleeve.morphTargetInfluences;
      const grounded26=L===active?1-arc:1;
      const cuffFlex=clamp(armFlex+.21*Math.max(0,s*reflex26)+.13*catchWeight+.23*linkHand23*resist29,0,1);
      const pantFlex=clamp(kneeFlex+.17*braking27*grounded26+grounded26*(.12*braceAmount+4.1*suspension),0,1);
      pant[0]+=(pantFlex-pant[0])*(reset?1:damp(36-11*soak27));
      cuff[0]+=(cuffFlex-cuff[0])*(reset?1:damp(32-8*soak27));
      // The upper fabric follows the hinge with a slight settling delay.
      const upperSleeve=L.arm.morphTargetInfluences,upperLeg=L.thigh.morphTargetInfluences;
      upperSleeve[0]+=(armFlex-upperSleeve[0])*(reset?1:damp(23));
      upperLeg[0]+=(kneeFlex-upperLeg[0])*(reset?1:damp(21));
      connect(L.pole,tip,wrist,1);
      if(player&&L.supporting&&!falling&&!action&&contact23<.05){
        // Evaluate the final tip after reach corrections. A planted point that
        // has lifted away, slipped, or trails too far behind carries no load.
        const heightError=Math.abs(tip.y-floor(tip.x,tip.z));
        const anchorError=tip.distanceTo(toLocal(L.realTip));
        const reach=Math.hypot(tip.x,tip.z);
        const seated=clamp(1-heightError/.042,0,1)*clamp(1-anchorError/.085,0,1);
        const usable=clamp((.95-reach)/.27,0,1)*clamp((wrist.y-tip.y-.51)/.38,0,1);
        player.poleSupport=Math.min(1,player.poleSupport+.68*seated*usable);
      }
      L.glove.position.copy(wrist);L.glove.quaternion.copy(L.pole.quaternion);
      if(fit30)L.glove.rotateY(s*.49*fit30);
      if(contact23) L.glove.rotateY(s*(linkHand23?.48:-.34)*contact23);
    }
  };
}
