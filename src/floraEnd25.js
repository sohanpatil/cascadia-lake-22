  // Assemble reusable tree families from Trailward's cedar branch generator.
  const variants=[]
  // Keep the central twig fixed and roll the two sprays independently.
  // The incoming strips have two vertices per row and restart at v=0.
  // Build this once per plant family, in the same instance and atlas.
  function foldSprays33(b){
   const {p,uv,c}=b,shrub=b===bush
   const dst={p:[],uv:[],c:[],i:[]}
   const point=i=>new THREE.Vector3().fromArray(p,3*i)
   const emit=(pt,u,v,r,g,blue)=>{
    const id=dst.p.length/3
    dst.p.push(pt.x,pt.y,pt.z);dst.uv.push(u,v);dst.c.push(r,g,blue)
    return id
   }
   for(let base=0;base<uv.length/2;){
    let end=base+2
    while(end<uv.length/2&&uv[2*end+1]!==0)end+=2
    const phase=base*1.739
    const center=i=>point(i).lerp(point(i+1),.5)
    const root=center(base),tip=center(end-2)
    const axis=tip.clone().sub(root).normalize()
    const across=point(base+1).sub(point(base)).normalize()
    const down=new THREE.Vector3().crossVectors(axis,across).normalize()
    if(down.y>0)down.negate()
    // Fold the exposed salal leaders and lower cedar sprays. Narrow
    // secondary twigs bank in place, keeping the distant crown cheap.
    const fold=shrub?sin(phase)>.12:root.y<10&&(root.y<1||
     (end-base===6&&point(base).distanceTo(point(base+1))>.46))
    for(let i=base;i<end;i+=2){
     const offset=dst.p.length/3,v=uv[2*i+1],mid=center(i)
     if(i>base){
      if(fold){quad(dst,offset-3,offset);quad(dst,offset-2,offset+1)}
      else quad(dst,offset-2,offset)
     }
     for(let side=0;side<=1;side++){
      const j=i+side,q=point(j)
      let light=1
      if(fold){
       const theta=(shrub?.58:.44)+.28*sin(phase+3.8*v+side*2.3)
       const length=q.distanceTo(mid)
       q.lerp(mid,1-cos(theta)).addScaledVector(down,length*sin(theta))
       light=.91-.14*sin(theta)+.09*cos(phase+side*3+v*5)
      }else{
       // Vary the two ends of each narrow twig in opposite directions.
       // This gives the silhouette depth without another row of vertices.
       const bank=(side?1:-1)*(.15*sin(phase)+(.58+.22*cos(phase))*(v-.5))
       const length=q.distanceTo(mid)
       q.lerp(mid,1-cos(bank)).addScaledVector(down,length*sin(bank))
       light=.96-.23*bank
      }
      emit(q,uv[2*j],v,c[3*j]*light,c[3*j+1]*light,c[3*j+2]*light)
      if(fold&&!side)emit(mid,.5,v,...[0,1,2].map(k=>.53*(c[3*i+k]+c[3*i+3+k])))
     }
    }
    if(shrub&&fold){
     // The isolated leaf at (192,125) in the 384×640 salal atlas.
     // A terminal pair grows at a different angle from the lower leaves.
     // Give each blade its own raised midrib, drooping tip and shaded side.
     const width=point(end-2).distanceTo(tip)
     const glow=c[3*(end-1)]
     for(const direction of [-1,1]){
      const length=width*(.61+.18*sin(phase+direction))
      const start=tip.clone().lerp(center(end-4),direction>0?.06:.23)
      const out=axis.clone().multiplyScalar(.74).addScaledVector(across,direction*.5)
       .addScaledVector(down,direction*(.64+.23*cos(phase))).normalize()
      const wing=new THREE.Vector3().crossVectors(axis,out).normalize()
      const at=(t,s,h,u,v,k)=>emit(start.clone().addScaledVector(out,length*t)
       .addScaledVector(wing,length*s).addScaledVector(down,length*h),
       u/384,v/640,glow*k*.94,glow*k,glow*k*.89)
      const stem=at(0,0,0,193,125,.71)
      const vein=at(.51,0,-.1,251,128,1.12)
      const left=at(.51,-.28,-.035,251,94,.81)
      const right=at(.51,.28,.056,251,164,.91)
      const apex=at(1,0,.07,313,131,1.03)
      dst.i.push(stem,left,vein,stem,vein,right,left,apex,vein,vein,apex,right)
     }
    }
    base=end
   }
   Object.assign(b,dst)
  }
  function geom(b){
   if(b===needles||b===bush)foldSprays33(b)
   const g=new THREE.BufferGeometry()
   for(const [k,v,n] of [['position',b.p,3],['uv',b.uv,2],['color',b.c,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,n))
   if(b===wood)for(let k=0;k<b.i.length;k+=3){const i=b.i[k+1];b.i[k+1]=b.i[k+2];b.i[k+2]=i}
   g.setIndex(b.i)
   if(b===wood)g.computeVertexNormals()
   b.p=[];b.uv=[];b.c=[];b.i=[]
   return [g,b.mat]
  }
  for(let v=0;v<4;v++){
   trees.length=0
   tree(0,0,[.71,.41,.24,.31][v])
   if(v<3)for(let n=0;n<13;n++)bough(0,3.6+n*.39,0,n*2.4,range(.74,2.7),range(.27,.99),-.36,-.56,.68,2)
   // Hemlock and cedar forms share an atlas, but break their outlines
   // with low, pendant epiphytes and a few kinked secondary leaders.
   // Keep the original tree and fern seed streams independent.
   const previous31=seed
   const trunk31=trees[0]
   for(let i=0;i<(v===3?5:9);i++){
    const a=i*2.39+v*1.31,y=3.45+range(.25,5.4),arm=range(.67,2.25)
    const x=trunk31.dx*y,z=trunk31.dz*y
    bough(x,y,z,a,arm,.18*arm,.25,-.49,.74,1)
    if(v===3)continue
    for(let j=0;j<3;j++){
     const d=arm*(.18+.26*j),offset=needles.c.length
     frond(needles,x+cos(a)*d,y+.25*d/arm,z+sin(a)*d,a+1.51,.11,range(.12,.23),-range(.49,1.73),-.21,range(1.01,1.72),2)
     for(let k=offset;k<needles.c.length;k+=3){
      needles.c[k]*=1.34;needles.c[k+1]*=1.22;needles.c[k+2]*=.63
     }
    }
   }
   seed=previous31
   variants.push([geom(wood),geom(needles)])
  }
  // A long, rough branch with overlapping skirts of hanging moss.
  // The twig base coincides with the beam running from the cedar bole.
  const seed31=seed
  for(let j=0;j<24;j++){
   const x=.18+j*.034,a=1.46+range(-.49,.49),h=-.3*x
   const offset=needles.c.length
   const curtain=(.62+.36*sin(j*.46)+.23*sin(j*.89))*range(.78,1.14)
   frond(needles,x,h,0,a,range(.015,.098),range(.047,.124),-curtain,-.081,range(1.16,1.97),2)
   for(let k=offset;k<needles.c.length;k+=3){
    needles.c[k]*=1.41;needles.c[k+1]*=1.32;needles.c[k+2]*=.49
   }
   if(j%4===1)bough(x,h,0,j%8===1?1.29:-1.29,.36,.17,-.17,-.22,.73,1)
  }
  variants.moss31=geom(needles)
  seed=seed31
  for(let n=0;n<14;n++)frond(bush,0,-.08,0,n*2.4,range(.3,.88),range(.09,.2),range(.21,.94),.62,range(.74,1.33),3)
  const salal=geom(bush)
  const ferns=[]
