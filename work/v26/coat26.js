// Update the shell colourway once at equip time. Work only on the garment
// panels so the skin, pack, hardware and boots retain their own palettes.
function coat26(index,layer){
 const group=rigNodes[index]
 if(group.userData.layer26===layer)return
 group.userData.layer26=layer
 group.traverse(o=>{
  const a=o.geometry?.attributes,p=a?.rainPanel,c=a?.color
  if(!p||!c||!o.isMesh)return
  const original=o.geometry.userData.base26??=c.array.slice()
  for(let j=0;j<c.count;j++){
   if(p.getX(j)<.95)continue
   const i=j*3,scale=c.normalized?1/65535:1,r=original[i]*scale,g=original[i+1]*scale,b=original[i+2]*scale
   if(layer===1)c.setXYZ(j,r*.83,g*.59,b*.77)
   else if(layer===2)c.setXYZ(j,min(1,r*1.13),min(1,g*1.53),min(1,b*1.24))
   else c.setXYZ(j,r,g,b)
  }
  c.needsUpdate=true
 })
}
