// A constructed tributary vignette. Its channel is distinct from the
// documented bridge over Twentytwo Creek, farther up the real route.
function brookAxis21(u){
 return -148+.32*u+.081*Math.sin(2.2*u)+.037*Math.sin(4.87*u)
}
function brookWidth21(u){return 1.04+.12*Math.cos(2*u)+.065*Math.sin(u*3.7)}
function brookSurface21(u){
 // A low shelf at the ford, cascading off the right bank into the creek.
 const left=Math.max(0,-u-1.43),right=Math.max(0,u-1.35)
 return grade(-148)-.167-.063*u+left*(.449+.035*Math.sin(4*u))-right*(.525+.027*Math.cos(4.7*u))
}
function brookEase21(q){q=Math.min(1,Math.max(0,q));return q*q*(3-2*q)}
// Smaller runoff crossing near the mapped Hemple Creek intersection.
// The wooden tread design is illustrative, not a surveyed structure.
function hempAxis21(u){return -101+.21*u+.062*Math.sin(3*u)}
function hempWidth21(u){return .544+.063*Math.sin(2.41*u)}
function hempSurface21(u){
 return grade(-101)-.14-.034*u+.42*Math.max(0,-u-1.28)-.47*Math.max(0,u-1.4)
}
function brook21(x,z){
 if(Math.abs(z+101)<3.4){
  const u=x-path(-101)
  return u< -6.5||u>5.4?0:1-brookEase21((Math.abs(z-hempAxis21(u))/hempWidth21(u)-.69)/.45)
 }
 if(Math.abs(z+148)>5)return 0
 const u=x-path(-148)
 if(u< -6.5||u>5.5)return 0
 const v=Math.abs(z-brookAxis21(u))/brookWidth21(u)
 return 1-brookEase21((v-.77)/.34)
}
function brookGround21(x,z,base){
 if(Math.abs(z+101)<4){
  const u=x-path(-101),v=Math.abs(z-hempAxis21(u))/hempWidth21(u)
  if(u< -7||u>5.5||v>2.63)return base
  const bed=hempSurface21(u)-.077+.011*Math.cos(z*9.5-u*5.7)+.172*brookEase21((v-.63)/.62)
  const blend=brookEase21((2.63-v)/1.29)*brookEase21(u+7)*brookEase21(5.5-u)
  return base+blend*(bed-base)
 }
 if(Math.abs(z+148)>6)return base
 const u=x-path(-148)
 if(u< -7||u>5.5)return base
 const v=Math.abs(z-brookAxis21(u))/brookWidth21(u)
 if(v>=4.15)return base
 const bed=brookSurface21(u)-.086+.017*Math.sin(u*12.7+z*7.1)+.014*Math.cos(z*15.6-u*2.6)+.163*brookEase21((v-.58)/.54)
 // Flatten the banks locally. Blend back to the sampled hillside over
 // several strides to avoid abrupt, near-vertical joins on steep terrain.
 const width=2.5+1.65*(1-brookEase21((Math.abs(u)-1.4)/1.75))
 const blend=brookEase21((width-v)/(width-1.16))*brookEase21(u+7)*brookEase21(5.5-u)
 return base+blend*(bed-base)
}
function makeCross21(T,scene,path,ground,walk,collide){
 if(typeof LENGTH21==='number'&&LENGTH21<95)return
 let x0=path(-101)
 const {sin,cos,PI,abs,max,min}=Math,rocks=[],wood=[],wakes=[]
 let seed=865382
 function rnd(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
 function tri(batch,a,b,c,color,material){
  batch.push(a,b,c,color)
  if(material)collide(a,b,c,material)
 }
 function quad(batch,a,b,c,d,tint,material){
  tri(batch,a,b,c,tint,material);tri(batch,c,d,a,tint,material)
 }
 function flush(batch,log,label='Tributary'){
  const count=batch.length/4*3,geo=new T.BufferGeometry()
  const pos=new Float32Array(count*3),uv=new Float32Array(count*2),col=new Float32Array(count*3)
  let k=0
  for(let j=0;j<batch.length;j+=4){
   const a=batch[j],b=batch[j+1],c=batch[j+2],shade=batch[j+3]
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],ex=c[0]-a[0],ey=c[1]-a[1],ez=c[2]-a[2]
   const nx=abs(dy*ez-dz*ey),ny=abs(dz*ex-dx*ez),nz=abs(dx*ey-dy*ex)
   const wall=max(nx,nz)>ny
   for(const p of [a,b,c]){
    pos.set(p.slice(0,3),3*k);col.set(shade,3*k)
    if(log)uv.set([p[3],p[4]],2*k)
    else uv.set([p[wall&&nx>nz?2:0]*1.12,p[wall?1:2]*1.12],2*k)
    k++
   }
  }
  for(const [key,data,n] of [['position',pos,3],['color',col,3],['uv',uv,2]])geo.setAttribute(key,new T.BufferAttribute(data,n))
  geo.computeVertexNormals()
  const m=new T.Mesh(geo,new T.MeshPhongMaterial({
   map:tex(log?'bark':'rock'),normalMap:tex(log?'barkN':'rockN'),normalScale:new T.Vector2(.72,.72),
   specular:log?0x323326:0x3b4c54,shininess:log?21:38,vertexColors:true
  }))
  m.name=label+(log?' • cedar':' • stones')
  m.userData.route=true;m.receiveShadow=true;scene.add(m)
 }
 // Chipped edges on broad treads. Only actual tops offer the step grip.
 function block(u,z,r,depth,top,step=false){
  const x=x0+u,n=step?13:7,spin=rnd()*6.28
  const ring=[],shelf=[],foot=[],center=[x,top,z],lean=.23*sin(spin*7.2)
  for(let i=0;i<n;i++){
   const a=spin+2*PI*i/n,q=.86+rnd()*.23
   const dx=r*q*(cos(a)+lean*sin(a)),dz=-depth*q*sin(a)
   const cap=step?.61+.085*cos(a*3+spin):.51+.09*sin(a*2)
   ring.push([x+dx*cap,top-(step?.014:.018)*rnd()-.052*dx+.043*dz,z+dz*cap])
   shelf.push([x+dx*.92,top-r*(.18+.18*rnd()+.053*cos(2*a)),z+dz*.92])
   const xx=x+dx*(1.39+.16*sin(i*7)),zz=z+dz*(1.38+.14*cos(i*6.7))
   foot.push([xx,min(top-r*.55,ground(xx,zz)-.049),zz])
  }
  const tone=.65+.36*rnd()
  for(let i=0;i<n;i++){
   const j=(i+1)%n,v=tone*(.87+.19*rnd())
   tri(rocks,center,ring[i],ring[j],[.44*v,.58*v,.74*v],step?'steps':'stone')
   quad(rocks,ring[i],shelf[i],shelf[j],ring[j],[.31*v,.46*v,.53*v],'stone')
   quad(rocks,shelf[i],foot[i],foot[j],shelf[j],[.15*v,.23*v,.25*v],'stone')
  }
  if(r>.14)wakes.push([u,z,r])
 }
 // Centered wood crossing. Two rough sleepers support eight weathered
 // treads. The slight V grooves between planks share collision edges.
 const plank=(x1,x2,za,zb,top1,top2,thick,scale,material)=>{
  const corners=[[x1,top1,za,0,0],[x2,top1,za,1.24,0],[x2,top2,zb,1.24,.26],[x1,top2,zb,0,.26]]
  const lower=corners.map(([x,y,z,u,v])=>[x,y-thick,z,u,v+.11])
  quad(wood,...corners,[1.24*scale,1.12*scale,1.01*scale],material)
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   quad(wood,corners[j],lower[j],lower[k],corners[k],[.48*scale,.43*scale,.35*scale],null)
  }
 }
 const deck=z=>grade(-101)+.071-(z+101)*.018+.025*cos((z+101)*1.35)
 for(const side of [-1,1]){
  const a=x0+.39*side
  plank(a-.067,a+.067,-99.72,-102.28,deck(-99.72)-.071,deck(-102.28)-.071,.137,.66,'cedar')
 }
 for(let j=0;j<9;j++){
  const z=-99.83-.26*j,w=.615+.028*rnd(),tone=.83+.3*rnd()
  for(const [a,b,v,gapA,gapB] of [[0,.016,.57,.016,0],[.016,.244,1,0,0],[.244,.26,.54,0,.016]]){
   plank(x0-w,x0+w,z-a,z-b,deck(z-a)-gapA,deck(z-b)-gapB,.079,tone*v,'cedar')
  }
 }
 for(let j=0;j<69;j++){
  const u=-4.7+8.4*rnd()
  if(abs(u)<.8)continue
  const z=hempAxis21(u)+(rnd()-.5)*1.77,r=.065+rnd()**2*(abs(u)<1.8?.067:.253)
  block(u,z,r,.94*r,ground(x0+u,z)+r*.58)
 }
 flush(rocks,false,'Hemple');flush(wood,true,'Hemple')
 water(hempAxis21,hempWidth21,hempSurface21,true)
 if(typeof LENGTH21==='number'&&LENGTH21<144)return
 rocks.length=wood.length=wakes.length=0;seed=865382;x0=path(-148)
 for(let i=0;i<5;i++){
  const z=-147.28-i*.467,u=path(z)-x0-.65+.07*sin(i*4.1)
  const top=max(ground(x0+u,z)+.067,brookSurface21(u)+.091+i*.013)
  block(u,z,.34+.057*rnd(),.294,top,true)
 }
 for(let i=0;i<135;i++){
  const u=-5.4+9.2*rnd(),offset=(rnd()-.5)*3.2,z=brookAxis21(u)+offset
  const inTrail=abs(x0+u-path(z))<1.65
  if(inTrail&&abs(u)>.2)continue
  const r=inTrail?.037+.05*rnd():.057+.33*rnd()**2
  block(u,z,r,.85*r,ground(x0+u,z)+r*(.31+.46*rnd()))
 }
 // One hewn windfall laid along the bank-to-bank grade. Explicitly flatten
 // only the upper strip. Curved flanks are bark, not safe tread.
 const from=-146.61,to=-149.27,ux=.79,rows=[]
 // A sawn tread only occupies the crown. Rough uncut cambium and
 // curling bark are part of the same cross-section as the collision.
 const profile=[[-.142,0],[.142,0],[.164,-.009],[.182,-.037],[.203,-.082],[.218,-.15],[.213,-.205],[.181,-.26],[.13,-.314],[.063,-.341],[-.032,-.347],[-.115,-.32],[-.174,-.27],[-.207,-.213],[-.221,-.152],[-.197,-.082],[-.179,-.043],[-.159,-.009]]
 for(let j=0;j<=24;j++){
  const t=j/24,z=from+(to-from)*t,x=path(z)+ux+.036*sin(PI*t)
  const top=brookSurface21(ux)+.154+.146*t+.018*sin(t*PI*1.7)
  const swell=1.15-.22*t+.1*cos(PI*t*4.6)
  rows.push(profile.map(([dx,dy],i)=>{
   const fibrous=i>1&&i<profile.length-1
   const curl=fibrous?.013*sin(i*7+j*.64)+.009*sin(i*2.6+j*2.9):0
   return [x+dx*(swell+.044*sin(j*1.67+i*.23))+curl,top+dy+curl,z,i*.079,1.55*t]
  }))
  if(!j)continue
  const a=rows[j-1],b=rows[j]
  for(let i=0;i<a.length;i++){
   const k=(i+1)%a.length
   const v=.72+.27*sin(3*i+j*.45)+.14*sin(i*5.1+j*.1)
   const edge=i===1||k===0
   const tint=i===0?[1.72,1.43,1.06]:edge?[1.06,.87,.62]:[.52*v,.62*v,.43*v]
   quad(wood,a[i],a[k],b[k],b[i],tint,i===0?'cedar':'stone')
  }
 }
 // End circles taper to the pith. Slightly inset heartwood creates a
 // broken shadow around the bark without extra material draws.
 for(const row of [rows[0],rows[24]]){
  const outline=row===rows[0]?[...row].reverse():row
  const cx=(row[0][0]+row[1][0])*.5,cy=row[0][1]-.14
  const ring=(pt,r)=>[cx+(pt[0]-cx)*r,cy+(pt[1]-cy)*r,pt[2],.45+(pt[0]-cx)*r,.71+(pt[1]-cy)*r]
  for(let i=0;i<outline.length;i++){
   const a=outline[i],b=outline[(i+1)%outline.length]
   for(let k=1;k<=14;k++){
    const r=k/14,q=(k-1)/14,v=k>12?.4:k%2?1.63:1.04
    const tint=[v,v*.82,v*.61]
    if(k===1)tri(wood,ring(a,0),ring(a,r),ring(b,r),tint,null)
    else quad(wood,ring(a,q),ring(a,r),ring(b,r),ring(b,q),tint,null)
   }
  }
 }
 flush(rocks,false);flush(wood,true)
 water(brookAxis21,brookWidth21,brookSurface21,false)
 function water(axis,radius,surface,small){
 // Reuse the main creek's compiled program, time and wave fields. The
 // transverse UVs make this water travel left to right towards the outfall.
 const pos=[],uv=[],flow=[],deflection=[],indices=[],width=small?13:19
 for(let i=0;i<=94;i++){
  const u=-6.5+11.6*i/94,x=x0+u
  for(let j=0;j<width;j++){
   const v=2*j/(width-1)-1,z=axis(u)+radius(u)*v
   let foam=.045+.19*brookEase21(abs(u)-1.17),bend=0,contact=0
   for(const [a,b,r] of wakes){
    const dx=(u-a)/r,dz=(z-b)/r
    if(abs(dx)>4||abs(dz)>3)continue
    const hit=Math.exp(-dx*dx-dz*dz)
    const tail=Math.exp(-(dx-1.2)*(dx-1.2)*.67-dz*dz*1.07)
    contact=max(contact,hit);foam=max(foam,.61*tail,.51*hit)
    bend+=dz*(hit-.63*tail)
   }
   pos.push(x,surface(u)+.011*sin(u*8+z*12),z)
   uv.push(v*2.1,u);flow.push(foam,max(contact,abs(v)**5),.074+.42*brookEase21(abs(u)-1.27))
   deflection.push(bend,bend*.67,contact)
   const k=i*width+j
   if(i&&j)indices.push(k-width-1,k-width,k,k-width-1,k,k-1)
  }
 }
 const g=new T.BufferGeometry()
 for(const [name,array,n] of [['position',pos,3],['uv',uv,2],['flow',flow,3],['deflection',deflection,3]])g.setAttribute(name,new T.Float32BufferAttribute(array,n))
 g.setIndex(indices)
 const ford=new T.Mesh(g,scene.getObjectByName('Creek • current').material)
 ford.name=small?'Hemple • current':'Tributary • current';ford.renderOrder=1;scene.add(ford)
 }
}
