// Bake the rigid segments into a single indexed draw. The original hierarchy
// still drives IK, props, the face, cloth and the bottle interaction. Both
// color and shadow passes consume the same small pose palette each frame.
function rig19(T,rigNodes){
 for(const group of rigNodes){
  const pieces=[]
  group.traverse(o=>{
   if(o.isMesh&&o.castShadow&&o.geometry.attributes.rainPanel)pieces.push(o)
  })
  // Leave unfamiliar outfits on the regular render path.
  const bag=pieces.find(o=>o.geometry.attributes.position.count===8316)
  if(!bag||pieces.length!==18||pieces.some(o=>o.material!==bag.material||o.geometry.morphAttributes.position?.length>2))continue
  pieces.splice(pieces.indexOf(bag),1);pieces.push(bag)
  const count=pieces.reduce((n,o)=>n+o.geometry.attributes.position.count,0)
  if(count>=65535)continue
  const g=new T.BufferGeometry(),pose=new Float32Array(pieces.length*16)
  const attrs=g.attributes
  for(const [name,a] of Object.entries(bag.geometry.attributes)){
   g.setAttribute(name,new T.BufferAttribute(new a.array.constructor(a.itemSize*count),a.itemSize,a.normalized))
  }
  // Pose id and position delta in one aligned attribute. Normal deltas
  // are bounded by 4; the two shape targets stay in object space.
  for(const k of ['delta19','other19','bend19','wrinkle19'])
   g.setAttribute(k,new T.BufferAttribute(new Int16Array(count*4),4,true))
  const color=[],shadow=[]
  let start=0,emptyBag=0,emptyColor=0,emptyShadow=0,valid=true
  for(let k=0;k<pieces.length;k++){
   const o=pieces[k],src=o.geometry
   for(const name of Object.keys(bag.geometry.attributes)){
    const a=src.attributes[name],dest=attrs[name]
    dest.array.set(a.array,start*a.itemSize)
   }
   // Transfer just the two fitted shoes at a wardrobe change. Draw layout
   // and depth proxy are shared with the default outfit, including shadows.
   if(o.userData.garment==='boots'){
    const first=start*3;
    o.userData.fit25=()=>{
     for(const name of ['position','color','normal']){
      const dest=attrs[name],part=src.attributes[name].array;
      dest.array.set(part,first);
      dest.addUpdateRange(first,part.length);
      dest.needsUpdate=true;
     }
    }
   }
   // Identify the two dangling orange webbing loops by their connected
   // triangles below the buckles. The compacted indexing is not stable.
   // Both pack morph slots were unused, so no shader or draw is added.
   let tails=null
   if(o===bag&&!src.morphAttributes.position){
    const {position:p,color:c}=src.attributes
    tails=new Uint8Array(p.count)
    // The depth proxy appended after the visible indices welds adjacent
    // patches. Visiting those faces would also flex the pack itself.
    const indices=src.index.array,end=Math.min(indices.length,src.drawRange.count)
    for(let i=0;i<p.count;i++){
     if(p.getY(i)<0&&p.getZ(i)>.385&&c.getX(i)>1.38*c.getY(i))tails[i]=1
    }
    let changed=true
    while(changed){
     changed=false
     for(let i=0;i<end;i+=3){
      const x=indices[i],y=indices[i+1],z=indices[i+2],n=tails[x]+tails[y]+tails[z]
      if(n&&n<3){tails[x]=tails[y]=tails[z]=1;changed=true}
     }
    }
    bag.userData.tails29=new Float32Array(2)
   }
   for(let i=0;i<src.attributes.position.count;i++){
    const v=4*(i+start)
    attrs.delta19.array[v+3]=k
    if(tails?.[i]){
     const p=src.attributes.position,side=Math.sign(p.getX(i))
     const free=Math.min(1,Math.max(0,(.155-p.getY(i))/.21))**1.6
     const scale=8*32767*free
     attrs.delta19.array[v]=Math.round(.042*scale)
     attrs.delta19.array[v+2]=Math.round(.007*side*scale)
     attrs.other19.array[v+1]=Math.round(.008*scale)
     attrs.other19.array[v+2]=Math.round(.044*scale)
    }
    for(let j=0;j<(src.morphAttributes.position?.length||0);j++){
     for(let d=0;d<3;d++){
      const dp=src.morphAttributes.position[j].array[i*3+d]-src.attributes.position.array[i*3+d]
      const dn=src.morphAttributes.normal[j].array[i*3+d]-src.attributes.normal.array[i*3+d]/32767
      if(Math.abs(dp)>.125||Math.abs(dn)>4)valid=false
      attrs[j?'other19':'delta19'].array[v+d]=Math.round(dp*8*32767)
      attrs[j?'wrinkle19':'bend19'].array[v+d]=Math.round(dn*.25*32767)
     }
    }
   }
   // Reuse the fitted v18 depth proxy, including the separate bottle tail.
   const capture=(out)=>{
    const n=Math.min(src.drawRange.count,src.index.count-src.drawRange.start)
    for(let i=0;i<n;i++)out.push(start+src.index.array[src.drawRange.start+i])
   }
   if(o===bag){
    src.setDrawRange(0,21436*3);o.onBeforeRender()
    emptyBag=src.drawRange.count;emptyColor=color.length+emptyBag
    o.onBeforeShadow();emptyShadow=shadow.length+src.drawRange.count;o.onAfterShadow()
    src.setDrawRange(0,Infinity);o.onBeforeRender()
   }
   capture(color);o.onBeforeShadow();capture(shadow);o.onAfterShadow()
   start+=src.attributes.position.count
  }
  if(!valid)continue
  const indices=new Uint16Array(color.length+shadow.length)
  indices.set(color);indices.set(shadow,color.length)
  g.setIndex(new T.BufferAttribute(indices,1));g.setDrawRange(0,color.length)
  const mat=bag.material.clone()
  mat.userData=bag.material.userData;mat.color=bag.material.color
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  const mesh=new T.Mesh(g,mat)
  mesh.name='Trail outfit'
  mesh.castShadow=mesh.receiveShadow=true
  mesh.renderOrder=bag.renderOrder
  mesh.customDepthMaterial=depth
  const prelude=`
   attribute vec4 delta19,other19,bend19,wrinkle19;
   uniform mat4 pose19[${pieces.length}];
  `
  function inject(shader){
   shader.uniforms.pose19={value:pose}
   shader.vertexShader=prelude+shader.vertexShader.replace('void main() {',`
    void main() {
     mat4 rigPose=pose19[int(delta19.w*32767.+.5)];
     vec2 amount19=vec2(rigPose[0].w,rigPose[1].w);
     mat3 rot19=mat3(rigPose);
    `).replace('#include <morphnormal_vertex>',`
     objectNormal+=4.*(amount19.x*bend19.xyz+amount19.y*wrinkle19.xyz);
     // Inverse transpose for rotation and nonuniform limb stretch.
     objectNormal=rot19*(objectNormal/vec3(dot(rot19[0],rot19[0]),dot(rot19[1],rot19[1]),dot(rot19[2],rot19[2])));
    `).replace('#include <morphtarget_vertex>',`
     transformed+=.125*(amount19.x*delta19.xyz+amount19.y*other19.xyz);
     transformed=rot19*transformed+rigPose[3].xyz;
    `)
  }
  // Capture the original shader before bindAir wraps every scene material.
  const original=bag.material.onBeforeCompile,cacheKey=bag.material.customProgramCacheKey()
  mat.onBeforeCompile=(shader,r)=>{original.call(mat,shader,r);inject(shader)}
  depth.onBeforeCompile=inject
  mat.customProgramCacheKey=()=>cacheKey+'-outfit19'
  depth.customProgramCacheKey=()=>'outfit-depth19'
  // The two game containers are identity roots. Their animated rig child
  // updates first, so its world transforms are available to both passes.
  g.boundingSphere=new T.Sphere(new T.Vector3(),2.8)
  const root=group.children[0]
  mesh.updateMatrixWorld=function(force){
   T.Mesh.prototype.updateMatrixWorld.call(this,force)
   g.boundingSphere.center.copy(root.position);g.boundingSphere.center.y+=.8
   for(let i=0;i<pieces.length;i++){
    const o=pieces[i],base=i*16,m=o.userData.tails29||o.morphTargetInfluences
    pose.set(o.matrixWorld.elements,base)
    pose[base+3]=m?m[0]:0
    pose[base+7]=m&&m.length>1?m[1]:0
   }
  }
  const out=()=>bag.geometry.drawRange.count===21436*3||bag.geometry.drawRange.count===emptyBag
  mesh.onBeforeShadow=()=>g.setDrawRange(color.length,out()?emptyShadow:shadow.length)
  mesh.onAfterShadow=mesh.onBeforeRender=()=>g.setDrawRange(0,out()?emptyColor:color.length)
  // Keep children (portrait, pack and live contact points) traversable.
  for(const o of pieces)o.layers.disableAll()
  group.add(mesh)
 }
}
