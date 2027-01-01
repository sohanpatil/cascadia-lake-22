const T=require('./engine/three.js'), fs=require('fs')
if(!process.argv[2])throw Error('Pass the CMU walk 07_01 GLB file as an argument. See docs/credits17.txt.')
const b=fs.readFileSync(process.argv[2])
const n=b.readUInt32LE(12),o=JSON.parse(b.subarray(20,20+n)),a=o.animations[0]
const data=id=>{const r=o.accessors[id],v=o.bufferViews[r.bufferView],count={VEC3:3,VEC4:4,SCALAR:1}[r.type];return new Float32Array(b.buffer,b.byteOffset+n+28+(r.byteOffset||0)+(v.byteOffset||0),count*r.count)}
const tree=o.nodes.map(q=>{const m=new T.Object3D();if(q.scale)m.scale.fromArray(q.scale);if(q.rotation)m.quaternion.fromArray(q.rotation);if(q.translation)m.position.fromArray(q.translation);return m})
o.nodes.forEach((q,i)=>q.children?.forEach(k=>tree[i].add(tree[k])))
const loc=i=>tree[i].getWorldPosition(new T.Vector3())
const frames=[]
for(let i=30;i<=94;i+=2){
 for(let {sampler,target:{node,path}} of a.channels){
  const s=a.samplers[sampler],r=data(s.output),l=data(s.input).length,dim=r.length/l
  let time=data(s.input),j=0
  while(j<l-1&&time[j+1]<=i/60+.0001)j++
  const dst=path==='rotation'?tree[node].quaternion:path==='translation'?tree[node].position:tree[node].scale
  dst.fromArray(r,j*dim)
  if(j<l-1){
    const t=(i/60-time[j])/(time[j+1]-time[j]),next=dst.clone().fromArray(r,(j+1)*dim)
    if(dim===4)dst.slerp(next,t);else dst.lerp(next,t)
  }
 }

 frames.push(o.nodes.map((q,i)=>loc(i)))
}
const round=v=>Math.round(v*1000)
const computed=[]
for(let side=0;side<2;side++){
 let ankle=side?55:60,toe=ankle-1,knee=ankle+1,hip=knee+1
 const start=frames[side*16][ankle],end=frames[(side+1)*16][ankle]
 const channels=[[],[],[],[]]
 for(let i=0;i<=16;i++){
  const f=frames[side*16+i]
  const v=f[toe].clone().sub(f[ankle])
  const pitch=Math.atan2(v.y,Math.hypot(v.x,v.z))+.235
  const k=-1*(f[knee].x-(f[hip].x+f[ankle].x)/2)
  const a=(f[ankle].z-start.z)/(end.z-start.z)
  const h=f[ankle].y-(start.y*(1-i/16)+end.y*i/16)
  ;[a,pitch,h,k].forEach((y,j)=>channels[j].push(round(y)))
 }
 computed.push(channels)
}
console.log(JSON.stringify(computed))
