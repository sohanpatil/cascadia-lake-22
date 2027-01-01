  // Assemble reusable tree families from Trailward's cedar branch generator.
  const variants=[]
  function geom(b){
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
