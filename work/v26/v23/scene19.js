// One-time, render-only pass on the static scene after baking, batching
// and indexing. Keep collisions, material inputs and route bounds intact.
function scene19(){
 // Derive conservative lower bounds from the actual triangles of the
 // opaque floor, including its coarse sloping outer banks. Using ground()
 // here would be inaccurate: it has more detail than the rendered strip.
 const floor=new Map(),step=4
 for(const {g} of ranges)if(g.type==='PlaneGeometry'){
  const p=g.attributes.position.array,ix=g.index.array
  for(let j=0;j<ix.length;j+=3){
   const a=3*ix[j],b=3*ix[j+1],c=3*ix[j+2]
   const x=p[a],y=p[a+1],z=p[a+2]
   const l=min(x,p[b],p[c]),r=max(x,p[b],p[c]),lo=min(z,p[b+2],p[c+2]),hi=max(z,p[b+2],p[c+2])
   if(l>11||r< -11||hi< -(LENGTH21+16)||lo>7)continue
   const dx=p[b]-x,dy=p[b+1]-y,dz=p[b+2]-z,ex=p[c]-x,ey=p[c+1]-y,ez=p[c+2]-z
   const d=dx*ez-dz*ex,u=(dy*ez-dz*ey)/d,v=(dx*ey-dy*ex)/d
   const f={l,r,lo,hi,u,v,k:y-x*u-z*v-.006}
   for(let row=Math.floor(lo*step);row<=Math.floor(hi*step);row++)
    for(let col=Math.floor(l*step);col<=Math.floor(r*step);col++){
     const key=row*1024+col
     let tile=floor.get(key)
     if(!tile)floor.set(key,tile=[])
     tile.push(f)
    }
  }
 }
 function buried(p,a,b,c){
  const ax=p[a],ay=p[a+1],az=p[a+2],bx=p[b],by=p[b+1],bz=p[b+2],cx=p[c],cy=p[c+1],cz=p[c+2]
  const l=min(ax,bx,cx),r=max(ax,bx,cx),lo=min(az,bz,cz),hi=max(az,bz,cz)
  if(l< -11||r>11||lo< -(LENGTH21+16)||hi>7)return false
  // For every possibly overlapping floor face require all three points
  // under its supporting plane. By linearity this includes their entire
  // triangle, even for near-vertical facets and overhangs.
  for(let row=Math.floor(lo*step);row<=Math.floor(hi*step);row++)
   for(let col=Math.floor(l*step);col<=Math.floor(r*step);col++){
    const tile=floor.get(row*1024+col)
    if(!tile)return false
    for(let i=0;i<tile.length;i++){
     const f=tile[i]
     if(f.l>r||f.r<l||f.lo>hi||f.hi<lo)continue
     if(!(ay<f.k+ax*f.u+az*f.v&&by<f.k+bx*f.u+bz*f.v&&cy<f.k+cx*f.u+cz*f.v))return false
    }
   }
  return true
 }
 const meshes=new Map(scene.children.filter(m=>m.isMesh).map(m=>[m.geometry,m]))
 for(const {g,cells} of ranges){
  const m=meshes.get(g)
  if(!m||g.type==='PlaneGeometry'||m.userData.route||!(m.material.isMeshStandardMaterial||m.name==='Creek • granite'))continue
  const ix=g.index.array,p=g.attributes.position.array
  let k=0
  for(const cell of cells){
   let j=cell.start
   cell.start=k
   for(;j<cell.end;j+=3){
    const a=ix[j],b=ix[j+1],c=ix[j+2]
    if(buried(p,3*a,3*b,3*c))continue
    ix[k++]=a;ix[k++]=b;ix[k++]=c
   }
   cell.end=k
  }
  // stream22 does the only attribute remap, once per independent slab.
  // Preserve original indices until then. Each cell already skips the tail.
 }
}
