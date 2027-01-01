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
   variants.push([geom(wood),geom(needles)])
  }
  for(let n=0;n<14;n++)frond(bush,0,-.08,0,n*2.4,range(.3,.88),range(.09,.2),range(.21,.94),.62,range(.74,1.33),3)
  const salal=geom(bush)
  const ferns=[]
