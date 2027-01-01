const scanBatches=new Map()
function placeScan(group,index,x,y,z,a,h,b,rot,slope,tone,kind='stone'){
 const [points,faces]=scanGeo[group][index%scanGeo[group].length]
 let key=group*100+Math.floor((8-z)/21)
 if(!scanBatches.has(key))scanBatches.set(key,{group,p:[],uv:[],c:[],idx:[]})
 const {p,uv,c,idx}=scanBatches.get(key)
 const start=p.length/3,cr=cos(rot),sr=sin(rot),surface=[]
 for(let k=0;k<points.length;k+=5){
  let u=points[k]*a,v=points[k+1],w=points[k+2]*b
  const X=x+u*cr-w*sr,Z=z+w*cr+u*sr,top=group===3?ground(x+u*cr,z+u*sr)*.62+(y+slope*(Z-z))*.38+h*v+.014:y+h*v+slope*(Z-z)
  const Y=group<2?clearDeck(X,top,Z):top
  surface.push([X,Y,Z]);p.push(X,Y,Z);uv.push(points[k+3],points[k+4])
  let f=clamp(.68+.48*v,.2,1.03)
  c.push(tone[0]*f,tone[1]*f,tone[2]*f)
 }
 for(let i=0;i<faces.length;i+=3){
  let j=faces[i],k=faces[i+1],l=faces[i+2]
  idx.push(j+start,k+start,l+start)
  if(abs(path(z)-x)<2.75&&group<2)collide(surface[j],surface[k],surface[l],kind)
 }
}
function finishScans(){
 if(!fast25)for(let [d,z,r] of [[-2.15,-1.6,.84],[2.28,-13,1],[-2.12,-22,.78],[2.7,-32,.93],[-2.5,-46,1.07],[2.2,-55,.72]]){
  let x=path(z)+d;placeScan(2,0,x,ground(x,z)+r*.13,z,r,r*.43,r*.91,z,-.19,[.98,1.1,1.1])
 }
 if(!fast25)for(let [d,z,r,rot] of [[2.37,-3.54,1.36,1.14],[-2.4,-9.45,1.98,1.83],[-2.71,-17.1,1.6,1.62],[2.52,-23,1.74,1.7],[-2.45,-30,1.7,1.48],[2.69,-39.2,2,1.21],[-2.3,-52,1.87,1.86]]){
  let x=path(z)+d;placeScan(3,0,x,ground(x,z)+.085,z,r,r*.137,r*.13,rot,-.238,[1.44,1.35,1.42])
 }
 const mats=scanMaps.map(([diff,norm],i)=>{
  let map=loader.load(diff),normalMap=loader.load(norm);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.85,.85),roughness:i===0?.83:i===1?.51:.9,vertexColors:true})
 })
 if(fast25){
  for(const [group,n] of fast25.scans)scene.add(new T.Mesh(dummy25(100000),mats[group]))
  return
 }
 if(bake25)bake25.scans=Array.from(scanBatches.values(),v=>[v.group,v.p.length/3])
 for(const {group,p,uv,c,idx} of scanBatches.values()){
  let geo=new T.BufferGeometry()
  for(let [name,data,n] of [['position',p,3],['uv',uv,2],['color',c,3]])geo.setAttribute(name,new T.Float32BufferAttribute(data,n))
  geo.setIndex(idx);geo.computeVertexNormals()
  scene.add(new T.Mesh(geo,mats[group]))
 }
 scanBatches.clear()
}
