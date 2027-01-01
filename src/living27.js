// Two ravens crossing the trail. Articulated wrists trail the shoulder beat.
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
 let last=-1,anchor=0,level=0
 return (d,seconds)=>{
  const flight=Math.floor(seconds/47),local=seconds%47
  if(flight!==last||Math.abs(d-anchor)>200||seconds===0){last=flight;anchor=d+14;level=grade(-anchor)}
  // Keep the material ready on the first frame for both native and browser.
  birds.visible=local<10
  if(!birds.visible)return
  for(let b=0;b<2;b++){
   const t=local-.61*b,s=flight%2?-1:1,k=b*26
   const x=path(-anchor)+s*(6.5*t-32),y=level+6.2+1.3*b+1.26*Math.sin(t*.81)+.53*t
   const z=-anchor-t*1.6-b*3,phase=t*21.4+b,beat=Math.max(0,Math.min(1,1.4*Math.cos(1.8*t)+.6))
   const roll=.26*Math.sin(t*1.81),flap=.08+beat*.61*Math.sin(phase)
   function pt(i,u,v,w){pos.setXYZ(k+i,x+s*u,y+v+roll*w,z+s*w-.19*u)}
   pt(0,.37,0,0);pt(1,.09,.09,0);pt(2,.04,0,-.088);pt(3,.085,-.084,0);pt(4,.04,0,.088)
   pt(5,-.21,0,0);pt(6,-.35,-.04,-.114);pt(7,-.42,-.05,0);pt(8,-.35,-.04,.114)
   for(let sign of [-1,1]){
    const j=sign<0?9:17,w=sign*.33*Math.cos(flap),h=.34*Math.sin(flap)
    const tip=flap-.47*beat*Math.cos(phase)
    pt(j,.136,h,w);pt(j+1,-.18,h,w);pt(j+2,.1,h+.095*Math.sin(tip),1.16*w);pt(j+3,-.16,h,w*1.16)
    for(let i=0;i<4;i++)pt(j+4+i,.13-.083*i,h+(.34-i*.021)*Math.sin(tip),w+sign*(.355-.014*i*i)*Math.cos(tip))
   }
  }
  pos.needsUpdate=true
 }
}
