function tree19(){
  const meshes=new Map(scene.children.filter(m=>m.isMesh).map(m=>[m.geometry,m]))
  for(const range of [...ranges]){
    const {g,cells,reach}=range
    const m=meshes.get(g)
    if(!m||cells.length<900||m.material.transparent||g.type==='PlaneGeometry')continue
    const lanes=new Map()
    for(const cell of cells){
      const {min:a,max:b}=cell.box
      const key=a.x+b.x< -9?-1:a.x+b.x>10?1:0
      if(!lanes.has(key))lanes.set(key,[])
      lanes.get(key).push(cell)
    }
    const src=g.index.array
    let first=true
    for(const lane of lanes.values()){
      const geo=first?g:new T.BufferGeometry()
      const out=new src.constructor(lane.reduce((n,c)=>n+c.end-c.start,0))
      let n=0
      for(const cell of lane){
        out.set(src.subarray(cell.start,cell.end),n)
        const length=cell.end-cell.start
        cell.start=n;cell.end=n+=length
      }
      geo.setIndex(new T.BufferAttribute(out,1))
      if(first){range.cells=lane;first=false;continue}
      geo.attributes=g.attributes
      const piece=new T.Mesh(geo,m.material)
      piece.receiveShadow=m.receiveShadow
      piece.renderOrder=m.renderOrder
      scene.add(piece)
      ranges.push({g:geo,cells:lane,reach})
    }
  }
}
