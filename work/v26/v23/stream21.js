// Visibility pages are built once. Preload the CPU geometry for this offline walk.
// The active page includes a full fog radius in both directions, including turns.
function pages21(ranges,ferns,trees,length){
 const buckets=Array.from({length:Math.ceil(length/8)+3},()=>({draw:[],plants:[],trees:[]}))
 const key=z=>Math.max(0,Math.min(buckets.length-1,Math.floor(-z/8)+1))
 function enter(min,max,reach,kind,entry){
  for(let j=key(max+reach);j<=key(min-reach);j++)buckets[j][kind].push(entry)
 }
 // Retain whole triangles across page seams. No ownership by centre point.
 for(const r of ranges){
  const box=new THREE.Box3()
  for(const block of r.blocks)box.union(block.box)
  if(r.mesh)r.mesh.visible=false
  if(!box.isEmpty())enter(box.min.z,box.max.z,r.reach+1,'draw',r)
 }
 for(const f of ferns){
  const box=new THREE.Box3()
  for(const s of f.spheres)box.union(s.getBoundingBox(new THREE.Box3()))
  f.m.visible=false
  if(!box.isEmpty())enter(box.min.z,box.max.z,24,'plants',f)
 }
 for(const t of trees)enter(t.z,t.z,9+t.r*2,'trees',t)
 let active
 return {trees:z=>buckets[key(z)].trees,at:z=>{
  const b=buckets[key(z)]
  if(b!==active){
   if(active){
    for(const r of active.draw)if(r.mesh)r.mesh.visible=false
    for(const f of active.plants)f.m.visible=false
   }
   active=b
  }
  return b
 }}
}

// Independent GPU pages. Keep a compact offline source per slab for backtracking.
// Never dispose a sibling's attributes. The exact triangle order and cell bounds
// are preserved so camera motion doesn't change the visible tread at seams.
function stream22(T,scene,ranges,reused=false){
 const owners=new Map(scene.children.filter(o=>o.isMesh).map(o=>[o.geometry,o]))
 const next=[]
 function add(mesh,g,cells,reach){
  const box=new T.Box3()
  for(const c of cells)box.union(c.box)
  if(box.isEmpty())return
  g.computeBoundingSphere()
  next.push({g,cells,reach,mesh,near:box.min.z-reach,far:box.max.z+reach,loaded:false})
 }
 if(reused)next.push(...ranges)
 else for(const range of ranges){
  const {g,cells,reach}=range,mesh=owners.get(g)
  if(!mesh||!cells.length){if(mesh)scene.remove(mesh);continue}
  const parts=new Map()
  for(const c of cells){
   if(c.end<=c.start)continue
   const slab=Math.floor((8-(c.box.min.z+c.box.max.z)*.5)/48)
   if(!parts.has(slab))parts.set(slab,[])
   parts.get(slab).push(c)
  }
  // Compact shared geometry too, so unloading a crown never invalidates a trunk.
  const lookup=new Int32Array(g.attributes.position.count)
  const vertices=new Uint32Array(lookup.length)
  scene.remove(mesh)
  for(const piece of parts.values()){
   const geo=new T.BufferGeometry(),src=g.index.array
   const index=new Uint32Array(piece.reduce((a,c)=>a+c.end-c.start,0))
   let n=0,k=0
   for(const c of piece){
    const start=k
    for(let i=c.start;i<c.end;i++){
     const j=src[i]
     if(!lookup[j]){vertices[n]=j;lookup[j]=++n}
     index[k++]=lookup[j]-1
    }
    c.start=start;c.end=k
   }
   for(const [key,a] of Object.entries(g.attributes)){
    const size=a.itemSize,out=new a.array.constructor(n*size)
    for(let i=0;i<n;i++){
     const start=vertices[i]*size
     for(let j=0;j<size;j++)out[i*size+j]=a.array[start+j]
    }
    geo.setAttribute(key,new T.BufferAttribute(out,size,a.normalized))
   }
   for(let i=0;i<n;i++)lookup[vertices[i]]=0
   geo.setIndex(new T.BufferAttribute(n<=65535?new Uint16Array(index):index,1))
   const m=new T.Mesh(geo,mesh.material)
   m.name=mesh.name;m.receiveShadow=mesh.receiveShadow;m.renderOrder=mesh.renderOrder
   m.userData=mesh.userData;m.visible=false;m.matrixAutoUpdate=false;scene.add(m)
   add(m,geo,piece,reach)
  }
 }
 ranges.splice(0,ranges.length,...next)
 let waiting=null
 const stats={released:0,prefetch:0,firstUse:0}
 return {stats,update(z,draw){
  if(waiting){if(!waiting.geometry.drawRange.count)waiting.visible=false;waiting.frustumCulled=true;waiting=null}
  for(const r of draw)if(r.mesh.visible&&!r.loaded){r.loaded=true;stats.firstUse++}
  // Upload at most one incoming buffer per frame, entirely outside sight.
  // A zero-count draw lets Three upload attributes without shading pixels.
  let candidate=null,best=10
  for(const r of next){
   const distance=Math.max(z-r.far,r.near-z)
   if(distance>18&&r.loaded){r.g.dispose();r.loaded=false;stats.released++}
   if(!r.loaded&&distance<best&&distance>0){candidate=r;best=distance}
  }
  if(candidate){
   candidate.loaded=true;stats.prefetch++
   waiting=candidate.mesh;waiting.frustumCulled=false
   waiting.visible=true;candidate.g.setDrawRange(0,0)
  }
 }}
}
