// A black-tailed doe. Axial sections are [station, radius up, radius across,
// vertical offset]. Animate the sections into a single indexed draw. The
// hooves track four separate samples of the trail rather than a flat plane.
function doe35(T,scene){
 const rest=[],rgb=[],idx=[],parts=[]
 const {cos,sin,PI}=Math
 const dun=0x956f50,dark=0x604636,cream=0xe3d5b8,black=0x241e1b
 function skin(rows,tint,n=9,bib=false){
  const part={start:rest.length,frame:new T.Object3D()}
  for(let k=0;k<rows.length;k++){
   const [x,y,z,offset=0]=rows[k],base=rest.length/3
   for(let j=0;j<n;j++){
    const a=2*PI*j/n,b=cos(a),c=new T.Color(tint)
    if(bib&&b<-.54)c.lerp(new T.Color(cream),(-b-.54)*.92)
    if(bib&&b>.42)c.lerp(new T.Color(dark),.4*(b-.42))
    c.multiplyScalar(.89+.09*b+.042*cos(k*8+j*5))
    rest.push(x,y*b+offset,z*sin(a));rgb.push(c.r,c.g,c.b)
    if(k){const i=base+j,r=base+(j+1)%n;idx.push(i-n,r-n,i,r-n,r,i)}
   }
  }
  part.end=rest.length;parts.push(part)
  return part.frame
 }
 const torso=skin([[-.551,.01,.018,.033],[-.52,.115,.108,.035],[-.43,.189,.164,.018],[-.3,.19,.164,.003],[-.19,.193,.143,-.006],[.035,.227,.169,-.032],[.23,.229,.173,-.023],[.34,.21,.151,-.016],[.413,.13,.094,-.014],[.444,.013,.012]],dun,14,true)
 const neck=skin([[-.07,.12,.121],[.052,.157,.133],[.19,.121,.1],[.35,.092,.076],[.47,.078,.066],[.508,.025,.034]],dun,11,true)
 const skull=skin([[-.088,.03,.04],[-.047,.095,.077],[.023,.098,.077],[.085,.079,.062],[.158,.056,.047,-.014],[.24,.05,.046,-.012],[.256,.026,.025,-.012]],dun,12,true)
 const tail=skin([[0,.026,.031],[.075,.044,.047],[.175,.025,.026],[.21,.002,.004]],dark,8,true)
 const limbs=[]
 function detail(parent,x,y,z,r,h,w,tint){
  const m=skin([[-r,0,0],[-r*.6,.85*h,.85*w],[0,h,w],[r*.65,.81*h,.81*w],[r,0,0]],tint,8)
  parent.add(m);m.position.set(x,y,z);return m
 }
 detail(skull,.239,.003,0,.035,.035,.049,black)
 const ears=[]
 for(const s of [-1,1]){
  detail(skull,.058,.031,s*.066,.022,.015,.012,black)
  detail(skull,.047,.053,s*.061,.034,.006,.01,cream)
  const ear=skin([[0,.014,.028],[.07,.028,.05],[.139,.019,.036],[.195,.002,.002]],dark,8,true)
  skull.add(ear);ear.position.set(-.036,.069,.04*s);ears.push(ear)
  detail(ear,.092,-.019,0,.074,.009,.036,0xbca088)
  for(const f of [-1,1]){
   const thigh=skin([[0,.076,.063],[.28,.099,.071],[.66,.058,.04],[1,.031,.03]],dun)
   const shin=skin([[0,.038,.027],[.15,.042,.032],[.7,.023,.02],[1,.026,.025]],dun)
   const pastern=skin([[0,.03,.025],[.64,.017,.016],[1,.022,.02]],dark,7)
   const hoof=skin([[-.028,.012,.02],[0,.033,.022],[.055,.027,.023,-.007],[.079,0,0,-.022]],black,7)
   limbs.push({thigh,shin,pastern,hoof,s,f})
  }
 }
 const g=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(rest),3).setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',pos);g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx)
 const doe=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 scene.add(doe);doe.visible=false;doe.name='Black-tailed doe';doe.receiveShadow=true
 // A conforming contact patch uses the same feathered alpha as the boots.
 const shade=new T.Mesh(new T.PlaneGeometry(1.55,.84,6,4),new T.MeshBasicMaterial({
  map:makeHiker.contact35,transparent:true,depthWrite:false,opacity:.64,
  polygonOffset:true,polygonOffsetFactor:-1
 }))
 const patch=shade.geometry.attributes.position
 shade.rotation.x=-PI/2;doe.add(shade)
 g.boundingSphere=new T.Sphere(new T.Vector3(0,.8,0),1.7)
 const v=new T.Vector3()
 function bone(b,x,y,z,u,w){
  b.position.set(x,y,z);b.rotation.z=Math.atan2(w-y,u-x);b.scale.x=Math.hypot(w-y,u-x)
 }
 function pose(x,z,s,t,look,run,travel,step){
  const walkCycle=step*2*PI,walkWeight=4*step*(1-step)*(1-run)
  const y=walk(x,z),stride=travel*3.18,heave=run*(.093+.105*cos(stride))
  const height=.775+.006*sin(3*t)+heave
  doe.position.set(x,y,z);doe.rotation.y=s<0?PI:0
  shade.visible=run<.95
  if(shade.visible){
   shade.material.opacity=.64*(1-run)
   for(let i=0;i<patch.count;i++)patch.setZ(i,walk(x+s*patch.getX(i),z-s*patch.getY(i))-y+.015)
   patch.needsUpdate=true
  }
  torso.position.y=height;torso.rotation.z=.09*run*sin(stride)
  tail.position.set(-.493,height+.091,0);tail.rotation.z=4.3-.95*run+.16*sin(4*t)
  const tilt=-.856+1.84*look-.45*run+.049*sin(t*4),turn=-s*(look-run)*1.12
  neck.position.set(.293,height+.039,0);neck.rotation.set(0,turn*.27,tilt,'YXZ')
  const reach=.461*cos(tilt)
  skull.position.set(.293+reach*cos(turn*.27),height+.039+.461*sin(tilt),-reach*sin(turn*.27))
  skull.rotation.set(0,turn,-1.12+.83*look+.064*cos(t*4),'YXZ')
  for(let j=0;j<2;j++)ears[j].rotation.set(0,(1-j*2)*(.54+.3*sin(t*4+j)**12),1.2+.27*look+.2*run,'YXZ')
  for(const {thigh,shin,pastern,hoof,s:side,f} of limbs){
   const a=stride+(f===1?0:2.12)+side*.51,across=side*.107
   const walkAngle=walkCycle+(f===side?0:PI)
   const hip=f*.31,heel=hip+side*.063-.043+.303*run*sin(a)+.139*walkWeight*sin(walkAngle)
   const floor=walk(x+s*heel,z+s*across)-y+.034+.072*walkWeight*Math.max(0,cos(walkAngle))+run*(.076+.123*Math.max(0,cos(a))+.13*Math.max(0,cos(stride)))
   const hock=heel-.046*run-.017,fetlock=floor+.214-.04*run
   const knee=hip*.64+heel*.36-.077*f+.063*run*sin(a+.7),top=height-.008
   bone(thigh,hip,top,across,knee,top-.282)
   bone(shin,knee,top-.282,across,hock,fetlock)
   bone(pastern,hock,fetlock,across,heel,floor)
   hoof.position.set(heel,floor,across);hoof.rotation.z=-.35*run
  }
  for(const {start,end,frame} of parts){
   if(!frame.parent)frame.updateMatrixWorld()
   for(let i=start;i<end;i+=3)v.fromArray(rest,i).applyMatrix4(frame.matrixWorld).toArray(pos.array,i)
  }
  g.computeVertexNormals();pos.needsUpdate=true
 }
 return {doe,pose}
}

// One downhill walker shares the pose solver but has a private state and
// lichen-green shell. It never enters the player array, save slots or scores.
function encounters35(T,scene,seed){
 const {doe,pose}=doe35(T,scene),walker=new T.Group()
 walker.name='Returning hiker';walker.visible=false;scene.add(walker)
 const stride=makeHiker(walker,true,true)
 optimize18(T,[walker])
 if(renderer.capabilities.isWebGL2&&renderer.capabilities.maxAttributes>=9)rig19(T,[walker])
 walker.traverse(o=>{
  if(!o.isMesh)return
  if(!o.material.transparent)o.renderOrder=-1
  const a=o.geometry.attributes,c=a.color,p=a.rainPanel
  if(c&&p)for(let i=0;i<p.count;i++)if(p.getX(i)>.94){
   const l=c.getY(i);c.setXYZ(i,.89*l,1.05*l,.38*l)
  }
 })
 const ease=a=>a<0?0:a>1?1:a*a*(3-2*a)
 let lastPose=-1,lastDeer=-1
 let previous=-1,last=0,first,second,passing,alert,fled,end,station,offset,person,direction,lane
 function reset(n){
  lastPose=lastDeer=-1
  seed=n
  let bits=Math.imul((n|0)^0x93ac7,2654435761)>>>0
  first=936+bits%6;second=1281+(bits>>>6)%13
  direction=(bits&128)?1:-1
  passing=bits&512?1198:1032
  alert=fled=station=null;end=false;offset=lane=direction*.36
  person={items:[1,1],id:2,layer26:0,shoe25:0}
 }
 reset(seed)
 return (d,t,people,n=seed)=>{
  if(t<last||seed!==n)reset(n)
  const dt=Math.min(.09,Math.max(0,t-last));last=t
  doe.visible=walker.visible=false
  if(d<920||d>1320||!people.length)return
  const at=d<1120?first:second
  if(previous!==at){previous=at;alert=fled=null}
  const dist=at-d
  if(dist<34&&dist> -17&&(fled===null||t-fled<2.6)){
   const speed=Math.max(...people.map(q=>q.speed||0))
   if(alert===null&&dist<12+1.8*speed)alert=t
   if(fled===null&&dist<5.6+1.7*speed)fled=t
   const u=fled===null?0:t-fled,run=ease(u/.45),travel=4.75*u*ease(u/.71)
   const s=at===first?direction:-direction,z=-at-.42*travel
   // Edge out of the sword ferns into the opening before bolting.
   const step=alert===null?0:ease((t-alert)/1.65)
   const x=path(z)+s*(travel-.9+.72*step)
   const look=Math.max(alert===null?0:ease((t-alert)/.53),run)
   doe.visible=true
   // Distant grazing is subpixel at trail speed. Keep the alert, run
   // and nearby leg motion at the full presentation rate.
   if(dist<16||fled!==null||t-lastDeer>=.032){
    pose(x,z,s,t,look,run,travel,step);lastDeer=t
   }
  }
  if(end||passing-d>40)return
  if(station===null){
   station=passing
   if(d>station-5){end=true;return}
  }
  if(d-station>24){end=true;return}
  const near=Math.abs(station-d)
  // Keep clear of the cedar crossing if the party stops to take pictures.
  const speed=(1.15-.29*ease((4-near)/3))*ease((station-passing+32)/2)
  station-=dt*speed
  const z=-station
  // Choose the open shoulder before we meet. Retain that choice unless
  // the party cuts across. If both shoulders are occupied, use the gap.
  const clearance=u=>{
   let margin=3
   for(const q of people)margin=Math.min(margin,Math.abs(u-(q.x-path(q.z))))
   return margin
  }
  if(near>8)lane=.36*direction
  else if(near>2.4){
   const active=Math.abs(lane)<.39||clearance(lane)<.54
   if(active){
    let best=-1
    for(const u of [direction*1.11,-direction*1.11,0]){
     const score=Math.min(.78,clearance(u))-.05*Math.abs(u-offset)
     if(score>best){best=score;lane=u}
    }
   }
  }
  // A last moment sidestep stays on the same side of the other hiker.
  let target=lane
  for(const q of people){
   const dz=Math.abs(z-q.z)
   if(dz>1.35)continue
   const qx=q.x-path(q.z)
   if(Math.abs(target-qx)<.62)target=qx+Math.sign(offset-qx||direction)*.62
  }
  offset+=Math.max(-dt*1.2,Math.min(dt*1.2,Math.max(-1.65,Math.min(1.65,target))-offset))
  const x=path(z)+offset,angle=Math.PI+Math.atan2(path(z+.4)-path(z-.4),.8)
  person.partner31=people[0];person.elapsed=t
  // A passing nod, timed by distance rather than repeated on idle.
  person.hello35=ease((7-near)/1.6)*(1-ease((5.4-near)/1.6))*(station>d?1:0)
  walker.visible=true
  if(near<14||t-lastPose>=.032){
   const elapsedPose=lastPose<0?dt:Math.min(.09,t-lastPose)
   stride(x,walk(x,z),z,angle,(passing-station)*Math.PI/.67,speed,0,walk,elapsedPose,false,.2,null,-1,0,null,true,person)
   lastPose=t
  }
 }
}
