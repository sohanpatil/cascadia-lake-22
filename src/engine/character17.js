// Render only the anatomy exposed by the outfit. All gear shares the
// same rig anchors, so changes in fabric never alter collision contacts.
const roster17=[
 {id:'ember',width:1,chin:1,iris:0x533b2b,shell:0xbf5220,seam:0x87391a,pants:0x414247,boot:0x694b38},
 {id:'sound',width:.973,chin:.94,iris:0x475344,shell:0x358bb2,seam:0x225778,pants:0x343b42,boot:0x534239}
]
function fitHead17(T,neck,person,lid,attention){
 const unpack=(s,type)=>new type(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)
 const points=unpack(anatomy17.positions,Int16Array),indices=Array.from(unpack(anatomy17.faces,Uint16Array))
 const p=[],uv=[],rgb=[],pose=[],sclera=[]
 const bell=(x,w)=>Math.exp(-(x*x)/(w*w)),sat=x=>Math.min(1,Math.max(0,x))
 const keys=[[5.9,1252],[6.16,1245],[6.28,1178],[6.45,1070],[6.604,949],[6.68,881],[6.8,762],[6.928,704],[7.11,558],[7.284,454],[7.45,362],[7.63,264],[7.96,35],[8.2,8]]
 const eyeScale=.1,dx=.104*person.width
 for(let i=0;i<points.length;i+=3){
  const x=points[i]/3500,y=points[i+1]/3500,z=points[i+2]/3500,h=Math.abs(x)
  const ex=h-.308,ey=y-7.284
  const orbital=bell(ex,.15)*bell(ey,.097),lower=sat((6.61-y)*14)
  const jaw=bell(y-6.4,.22)*bell(h-.39,.21)
  const nose=bell(h,.117)*bell(y-6.93,.153),brow=bell(ex,.225)*bell(y-7.46,.085)
  const yy=.698+(y-7.284)*.091+.027*(1-person.chin)*lower-.006*sat((6.60-y)*2.7)
  const chin=bell(y-6.27,.17)*bell(h,.215)
  // Retain the scanned lid fit while giving the cheek, lip border and
  // nose wings relief under side light. Amounts are in metres.
  const cheek=bell(h-.372,.18)*bell(y-7.053,.116)
  const hollow=bell(h-.451,.13)*bell(y-6.81,.19)
  const rim=bell(y-6.649+.094*h,.031)*bell(h,.19)
  const lip=bell(y-6.55,.047)*bell(h,.164)
  const fold=bell(h-(.154+.22*(6.945-y)),.042)*bell(y-6.776,.13)
  const alar=bell(h-.131,.048)*bell(y-6.91,.058)
  const relief=.0034*cheek-.0022*hollow+.00155*rim+.00185*lip-.00132*fold+.0014*alar
  const depth=.033+z*.1+.0039*nose+.0035*brow+.003*chin+.0014*jaw+relief*sat((z-.95)*4)
  // A mild asymmetry in the cheekbone, mandible and nasal bridge
  // leaves the fitted eyelid margins and eyeball centres untouched.
  const side30=(person.id==='sound'?-1:1)*Math.tanh(8*x)
  const malar30=bell(h-.40,.212)*bell(y-7.015,.124)
  const arch30=bell(ex,.19)*bell(y-7.49,.068)
  const bridge30=bell(h,.123)*bell(y-7.086,.106)
  const lip30=bell(h-.174,.063)*bell(y-6.592,.064)
  p.push(-x*dx*(1+.041*jaw+.021*jaw*side30)+.0011*bridge30,
    yy+side30*(.00142*arch30+.00116*lip30),-depth-side30*(.00157*malar30+.0014*jaw)-.0011*bridge30)
  let j=1;while(j<keys.length-1&&keys[j][0]<y)j++
  const [a,b]=keys[j-1],[c,d]=keys[j]
  const v=b+(d-b)*sat((y-a)/(c-a)),u=642+x*(658+86*bell(y-6.62,.105)+38*bell(y-6.85,.13))
  uv.push(u/1254,1-v/1254)
  const shade=(1-.69*sat((h-.42)/.27))*(1-.64*sat((y-7.39)/.35))*(1-.58*sat((6.26-y)/.21))
  const nostril=bell(h-.092,.042)*bell(y-6.85,.033)
  // Shade the upper lash roots, wet inner corner and suborbital groove
  // independently so the lid still reads at oblique viewing angles.
  const lash=bell(ey-.031+.76*ex*ex,.018)*bell(ex,.143)
  const corner=bell(ex+.131,.042)*bell(ey+.02,.034)
  const trough=bell(ey+.089-.24*ex,.028)*bell(ex+.024,.11)
  const ao=shade*(1-.30*orbital-.46*nostril-.33*bell(y-6.604,.018)*bell(h,.195))*
    (1-.43*lash-.18*trough-.14*corner)
  const flush=cheek*.059+alar*.071+lip*.059+.13*corner+.026*malar30
  // Warm the vermilion edge without painting the mouth onto the mesh.
  // Occlusion in the philtrum and under the lower lip moves with the jaw.
  const groove31=bell(y-6.728,.071)*bell(h,.04)
  const roll31=bell(y-6.466,.036)*bell(h,.17)
  const relief31=1-.14*groove31-.21*roll31+.075*rim
  rgb.push(ao*relief31*(1+flush),ao*relief31*(1-.47*flush),ao*relief31*(1-.21*flush))
  // Compress both lid loops to a shared crease when blinking. The brow
  // remains anchored and the inner surface follows the edge of the lid.
  const close=sat((.16-Math.abs(ex))/.058)*sat((.135-Math.abs(ey))/.077)*sat((z-1.28)*16)
  pose.push(close*(7.274-y)*.091,lower*sat((z-.85)*2.8)*(1-.73*sat((h-.15)*2.3)),brow*(1+.24*side30))
  sclera.push(0,0,0)
 }
 // Independent round eyeballs share a batch with the face. The shader
 // rotates their local axes independently of either head or view direction.
 for(const side of [-1,1]){
  const eye=new T.SphereGeometry(1,24,16),n=eye.attributes.position,k=p.length/3
  for(let i=0;i<n.count;i++){
   const x=n.getX(i),y=n.getY(i),z=n.getZ(i)
   p.push(side*.308*dx+x*.145*dx,.698+y*.145*.091,-.157535+z*.145*eyeScale)
   rgb.push(1,1,1);uv.push(.5,.5);pose.push(0,0,0);sclera.push(x,y,z)
  }
  for(let i of eye.index.array)indices.push(k+i)
  eye.dispose()
 }
 // Damp locks under the peak, in the same indexed draw and atlas as the
 // portrait. The widths taper to submillimetre tips over the forehead.
 const side27=person.id==='sound'?-1:1
 for(let j=0;j<62;j++){
  const k=p.length/3
  const side=j%2?1:-1
  const curl=Math.sin(j*4.69),start=side*(21+24*Math.sin(j*2.23))
  const length=23+7*Math.cos(j*4.17)+3*curl
  for(let t=0;t<=5;t++){
   const f=t/5, width=(1-f*f)*(.89+.47*Math.sin(1.49*j))+.065
   const x=start+side27*(9*f+3.3*Math.sin(f*4+j*.18))+curl*2*f
   const h=753-f*length+2*curl
   const depth=189-.0091*x*x-.19*(h-721)+1.3*Math.sin(f*3+j)
   const tone=.34+.13*Math.cos(j*6.1)+.08*f
   for(const d of [-1,1]){
    p.push((x+d*width)*.001*person.width,h*.001,-depth*.001)
    uv.push((380+16*d+j*2)/1254,1-(21+38*f)/1254)
    rgb.push(tone,tone*.91,tone*.87);pose.push(0,0,0);sclera.push(0,0,0)
   }
   if(t){const a=k+2*t-2;indices.push(a,a+1,a+2,a+2,a+1,a+3)}
  }
 }
 const g=new T.BufferGeometry()
 for(const [key,a,n] of [['position',p,3],['uv',uv,2],['color',rgb,3],['expression',pose,3],['orb',sclera,3]])g.setAttribute(key,new T.Float32BufferAttribute(a,n))
 g.setIndex(indices);g.computeVertexNormals()
 const atlas=fitHead17.map??=(typeof complexion11==='string'&&typeof document!=='undefined'?new T.TextureLoader().load(complexion11):new T.Texture())
 atlas.colorSpace=T.SRGBColorSpace
 const m=new T.MeshStandardMaterial({map:atlas,vertexColors:true,roughness:.86})
 m.onBeforeCompile=s=>{
  s.uniforms.lid=lid;s.uniforms.attention=attention;s.uniforms.iris17={value:new T.Color(person.iris)}
  s.vertexShader='attribute vec3 expression,orb; varying vec3 globe;uniform float lid;uniform vec3 attention;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   globe=orb;
   transformed.y+=expression.x*min(1.,.15+lid+.14*attention.y)-.0042*expression.y*attention.z-.0014*expression.z*attention.y;
   transformed.z+=.0019*expression.y*attention.z-.0012*lid*min(1.,abs(expression.x)*310.);
  `)
  s.fragmentShader='varying vec3 globe;uniform vec3 attention,iris17;uniform float lid;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 st=vMapUv;
   vec2 pixel=vec2(st.x,1.-st.y)*1254.;
   float ux=(abs(pixel.x-642.)-209.)/112.;
   float arch=max(0.,1.-ux*ux);
   // Sample only skin on the lid rims. Iris, pupil and sclera are geometry.
   if(arch>0.&&pixel.y>414.-10.*arch&&pixel.y<479.+24.*arch){
    float ty=pixel.y<457.?min(pixel.y,467.-69.*pow(arch,.75)):max(pixel.y,477.+29.*arch);
    st.y=1.-ty/1254.;
   }
   vec3 pigment=texture2D(map,st).rgb;
   float shade=mix(.34,1.,smoothstep(288.,610.,pixel.y));
   // Reduce illumination already baked into the photo. Geometry and the
   // current sky provide the broad light, retaining local skin contrast.
   float exposure17=dot(pigment,vec3(.299,.587,.114));
   diffuseColor.rgb*=pigment*shade*(1.15-.31*smoothstep(.04,.41,exposure17));
   float eye17=step(.5,dot(globe,globe));
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   if(eye17<.5){
    vec3 dx17=dFdx(vViewPosition),dy17=dFdy(vViewPosition);
    vec3 tuft17=cross(dy17,normal),fiber17=cross(normal,dx17);
    float det17=dot(dx17,tuft17);
    vec3 gradient17=(dFdx(exposure17)*tuft17+dFdy(exposure17)*fiber17)*sign(det17)/max(1.e-9,abs(det17));
    normal=normalize(normal+gradient17*(.00048/(1.+length(gradient17)*.0027)));
   }
  `).replace('#include <opaque_fragment>',`
   vec3 wn=normal*mat3(viewMatrix);
   float bounce=max(0.,dot(wn,vec3(.83,.43,-.34)));
   outgoingLight=outgoingLight*(.34+.36*smoothstep(-.66,.42,wn.y))+diffuseColor.rgb*(vec3(.076,.049,.035)+vec3(.30,.36,.41)*bounce);
   if(eye17>.5){
    vec3 n=normalize(globe);
    vec2 iris=n.xy-vec2(.19*attention.x,-.109*attention.y+.035);
    float radius=length(iris);
    float edge=1.-smoothstep(.388,.446,radius);
    float eyelight=.32+.34*(1.-smoothstep(-.27,.26,n.y));
    vec3 brown=mix(iris17*.89,iris17*.36,smoothstep(.27,.373,radius));
    float arc17=clamp(1.-abs(n.x)*.72,.42,1.);
    brown*=.94+.17*sin(atan(iris.y,iris.x+.00001)*32.)-.42*iris.y;
    vec3 eye=mix(vec3(.227,.191,.17)*arc17,brown,edge);
    eye=mix(vec3(.007,.004,.003),eye,smoothstep(.159,.218,radius));
    float glint17=length(n.xy-vec2(.102,.113)-.32*iris);
    outgoingLight=eye*eyelight*.65+vec3(.171,.197,.199)*(1.-smoothstep(.02,.083,glint17))*(1.-lid);
   }
   #include <opaque_fragment>`)
 }
 const face=new T.Mesh(g,m);face.name='Hiker portrait';face.position.copy(neck.position).negate();neck.add(face)
 // The opaque back of the hood hides the entire face from a chase
 // camera. Reject only views deep inside its rear cone. Leave the mesh
 // registered so both renderers prepare the same material on frame one.
 const view27=new T.Vector3(),count27=g.index.count
 face.onBeforeRender=(renderer,scene,camera)=>{
  view27.setFromMatrixPosition(camera.matrixWorld)
  face.worldToLocal(view27)
  view27.y-=.68;view27.z+=.137
  const hidden=view27.z>.43&&view27.z*view27.z>.46*view27.lengthSq()
  g.setDrawRange(0,hidden?0:count27)
 }
 return face
}

// Fit the shell and trousers over HM08 cross-sections sampled in each
// segment's joint frame. Only tailor at build time. Leave the joint
// boundaries and all boot/pole attachments in the original IK frame.
function dress17(limbs,neck,body,head,bag,person,rig){
 const slots={outerwear:[body,head],pants:[],boots:[],gloves:[],pack:[bag],eyewear:[]}
 const lengths={arm:.295,sleeve:.291,thigh:.437,shin:.437}
 for(const L of limbs){
  slots.pants.push(L.thigh,L.shin);slots.outerwear.push(L.arm,L.sleeve)
  slots.gloves.push(L.glove);slots.boots.push(L.boot)
  for(const key of Object.keys(lengths)){
   const g=L[key].geometry,p=g.attributes.position,b=block17[key],length=lengths[key]
   // Assign rain by garment so new colorways keep identical coverage.
   g.attributes.rainPanel.array.fill(key==="thigh"||key==="shin"?.29:1)
   const arm=key==='arm'||key==='sleeve'
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=y/length
    if(t<.025||t>.975)continue
    const r=Math.hypot(x,z)
    if(r<.015)continue
    const a=(Math.atan2(z,x*L.s)*8/Math.PI+16)%16,j=Math.floor(a),f=a-j
    const h=Math.max(0,Math.min(9.999,(t-.05)*10/.9)),n=Math.floor(h)
    const w=row=>b[row][j]*(1-f)+b[row][(j+1)%16]*f
    const skin=.001*(w(n)*(1-h+n)+w(n+1)*(h-n))
    const clearance=arm?.029:.021
    const ease=Math.min(1,(t-.025)*5,(.975-t)*5)
    const d=Math.min(.006,Math.max(-.008,(skin+clearance-r)*.33))*ease
    // Fold cloth into a double-felled outseam. The seam deforms with
    // the fitted joint compression targets baked after this operation.
    const seam31=z+(arm?.016:.008)*Math.sin(5*t+.2*L.s);
    const out31=ease*Math.max(0,x*L.s/r);
    const welt31=out31*Math.exp(-((seam31/.007)**2));
    const pin31=out31*Math.exp(-(((seam31-.011)/.006)**2));
    const tuck31=.0026*welt31-.0022*pin31;
    const c=g.attributes.color,shade=1-.22*pin31+.13*welt31;
    c.setXYZ(i,c.getX(i)*shade,c.getY(i)*shade,c.getZ(i)*shade);
    p.setXYZ(i,x*(1+(d+tuck31)/r),y,z*(1+(d+tuck31)/r))
   }
   g.computeVertexNormals()
  }
 }
 // Stable named anchors independent of player number. Assets may span
 // several deforming meshes, but all players use the same walking rig.
 const eyeLine=new THREE.Group()
 eyeLine.name='Eyewear anchor';eyeLine.position.set(0,.132,-.155);neck.add(eyeLine)
 slots.eyewear.push(eyeLine)
 for(const [name,items] of Object.entries(slots))for(const o of items)o.userData.garment=name
 rig.name=person.id;rig.userData.outfit=Object.keys(slots)
}
