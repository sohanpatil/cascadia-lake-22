// Both the soundscape and the foliage read this clock. The leading edge of
// each gust travels through the existing world-space frond phase field.
function gustClock29(t){
 return t+.52*Math.sin(.59*t)+.37*Math.sin(.94*t)+.28*Math.sin(.28*t)
}
function flightTime29(t){
 const n=Math.floor(t/79)
 return t-n*79-(n===0?0:26+23*Math.sin(2.4*n))
}
const ravenDirection29=[1,-1,-1,1,-1]
// Bend the handful of plants alongside the tread. Contact is calculated
// independently of visibility, including the second hiker and return leg.
function bend29(plants,people,seconds){
 for(let i=0;i<plants.length;i++){
  const sprig=plants[i],m=sprig.matrix.elements
  let weight=0,near=null
  for(let j=0;j<people.length;j++){
   const q=people[j],dx=m[12]-q.x,dz=m[14]-q.z
   const touch=1-(dx*dx+dz*dz)/sprig.reach29
   if(touch>weight){weight=touch;near=q}
  }
  if(weight>.19&&!sprig.touched29&&near.speed>.15&&seconds>=(near.rustle29||0)){
   trailAudio.cue(near,'rustle')
   near.rustle29=seconds+.52
  }
  if(weight>.19)sprig.touched29=true
  else if(weight<.03)sprig.touched29=false
  const dt=seconds-sprig.last29
  sprig.last29=seconds
  // Follow the passing body quickly, then spring upright more slowly.
  const relax=dt<0||dt>.5?1:1-Math.exp(-dt*(weight>sprig.bend29?19:5))
  sprig.bend29+=(weight-sprig.bend29)*relax
  if(sprig.bend29<.003)sprig.bend29=0
 }
}
// One or two ravens crossing the trail. Articulated wrists trail the shoulder beat.
// Anchor each flyby in world space so turning and backtracking leave it in place.
function ravens27(T,scene){
 const xyz=new Float32Array(2*26*3),idx=[],geo=new T.BufferGeometry()
 const pos=new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',pos)
 for(let i=0;i<52;i+=26){
  const tri=(...v)=>idx.push(...v.map(n=>i+n))
  tri(0,1,2,0,2,3,0,3,4,0,4,1,5,1,2,5,2,3,5,3,4,5,4,1,5,6,7,5,7,8)
  for(let j of [9,17]){
   const root=j===9?2:4;tri(root,j,j+1,root,j+1,5,j,j+2,j+1,j+2,j+3,j+1)
   for(let k=4;k<8;k++)tri(j+2,j+k,j+3)
  }
 }
 geo.setIndex(idx)
 const birds=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x263338,side:T.DoubleSide}))
 birds.name='Ravens';birds.frustumCulled=false;scene.add(birds)
 let last=-1,anchor=0
 const perBird=idx.length/2
 let x,y,z,s,k,roll,sweep
 function pt(i,u,v,w){pos.setXYZ(k+i,x+s*u,y+v+roll*w,z+s*w+sweep*u)}
 const sides=[-1,1]
 return (d,seconds)=>{
  const flight=Math.floor(seconds/79),local=flightTime29(seconds),count=flight%3===1?1:2
  if(local<0){birds.visible=false;last=-1;return}
  if(flight!==last||Math.abs(d-anchor)>50||seconds===0){
   last=flight;anchor=d+16-Math.cos(flight*5.3)
   geo.setDrawRange(0,perBird*count)
  }
  // Keep the material ready on the first frame for both native and browser.
  birds.visible=local>=0&&local<11
  if(!birds.visible)return
  s=ravenDirection29[flight%5];sweep=-.17+.09*Math.sin(flight*4)
  for(let b=0;b<count;b++){
   const t=local-.61*b,phase=t*21.4+b,beat=Math.max(0,Math.min(1,1.4*Math.cos(1.8*(t-5.26)+flight)+.6))
   k=b*26
   z=-anchor+(t-5.26)*7.6*sweep-b*2
   x=path(z)+s*(7.6*t-40)
   // Dip through the gap over the trail and climb back above the canopy.
   y=grade(z)+2.3+.64*b+.34*(t-5.26)**2+.3*Math.sin(t*1.6+flight)
   roll=.26*Math.sin(t*1.81)
   const flap=.08+beat*.61*Math.sin(phase)
   pt(0,.37,0,0);pt(1,.09,.09,0);pt(2,.04,0,-.088);pt(3,.085,-.084,0);pt(4,.04,0,.088)
   pt(5,-.21,0,0);pt(6,-.35,-.04,-.114);pt(7,-.42,-.05,0);pt(8,-.35,-.04,.114)
   for(let sign of sides){
    const j=sign<0?9:17,w=sign*.33*Math.cos(flap),h=.34*Math.sin(flap)
    const tip=flap-.47*beat*Math.cos(phase)
    pt(j,.136,h,w);pt(j+1,-.18,h,w);pt(j+2,.1,h+.095*Math.sin(tip),1.16*w);pt(j+3,-.16,h,w*1.16)
    for(let i=0;i<4;i++)pt(j+4+i,.13-.083*i,h+(.34-i*.021)*Math.sin(tip),w+sign*(.355-.014*i*i)*Math.cos(tip))
   }
  }
  pos.needsUpdate=true
 }
}
