// Compose against the exact simulation instant. No clock, energy or contact
// updates until the photographer returns to the walk.
const lens31=(()=>{
 let previous=null,angle=0,tilt=0,height=0,radius=0,clean=false,shot='',until=0
 const browser=typeof document.getElementById('album30')?.showModal==='function'
 function hints(){
  return (performance.now()<until?shot:'')||'Drag to orbit    ·    ± lens    ·    W / S height    ·    H hikers    ·    B photo    ·    X return'
 }
 function close(){
  if(!previous)return
  cam.position.copy(previous.position);cam.quaternion.copy(previous.rotation)
  cam.fov=previous.fov;cam.updateProjectionMatrix()
  for(let i=0;i<rigNodes.length;i++)rigNodes[i].visible=previous.rigs[i]
  previous=null;keys.clear();drag=false;journal30.cancel()
  high25(-z,x,y,elapsed);lightRig29();crossings(-z,elapsed,weather.runoff29);needRedraw=true
  if(browser)el('lens31').hidden=true
  el('ui').hidden=hide;tracking=false;last=performance.now()
  trailAudio.change('play')
 }
 function open(){
  if(!tracking||state!=='play'||game===2||people.some(q=>q.slide||q.fall||(q.busy&&q.unpack35!==1)||q.regroup||q.recover||q.assist23))return
  previous={position:cam.position.clone(),rotation:cam.quaternion.clone(),fov:cam.fov,rigs:rigNodes.map(o=>o.visible)}
  angle=Math.atan2(cam.position.x-x,cam.position.z-z)
  radius=clamp(Math.hypot(cam.position.x-x,cam.position.z-z),1.55,5)
  tilt=cam.rotation.x;height=cam.position.y-y;clean=false;until=0
  el('ui').hidden=true;keys.clear();drag=false;trailAudio.change('pause')
  if(browser)el('lens31').hidden=false
 }
 function dragBy(dx,dy){angle-=dx*.005;tilt=clamp(tilt-dy*.005,-1.25,1.23)}
 function zoomBy(d){cam.fov=clamp(cam.fov+d,23,89);cam.updateProjectionMatrix()}
 function input(k){
  if(k==='Escape'||k==='KeyX')close()
  else if(k==='KeyB')journal30.snap()
  else if(k==='KeyH'){
   clean=!clean
   rigNodes.forEach((o,i)=>o.visible=!clean&&previous.rigs[i])
  }else if(k==='Minus'||k==='Equal')zoomBy(k==='Minus'?3:-3)
  else if(k==='KeyC'){angle=0;tilt=-.21;height=1.86;cam.fov=62;cam.updateProjectionMatrix()}
  else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS'].includes(k))keys.add(k)
 }
 function frame(dt){
  const held=k=>+keys.has(k)
  angle+=dt*1.32*(held('ArrowLeft')-held('ArrowRight'))
  tilt=clamp(tilt+dt*(held('ArrowUp')-held('ArrowDown')),-1.25,1.23)
  height=clamp(height+1.35*dt*(held('KeyW')-held('KeyS')),.48,4.5)
  const dx=sin(angle),dz=cos(angle)
  let r=radius
  for(const tree of pages.trees()){
   const u=tree.x-x,v=tree.z-z,d=u*dx+v*dz
   const side=u*dz-v*dx,w=tree.r*1.42+.18
   if(d>0&&abs(side)<w)r=clamp(d-Math.sqrt(w*w-side*side),.42,r)
  }
  const X=x+dx*r,Z=z+dz*r
  cam.position.set(X,max(y+height,walk(X,Z)+.27),Z)
  cam.rotation.set(tilt,angle,0,'YXZ')
  high25(-z,x,y,elapsed);selectRange();lightRig29();crossings(-z,elapsed,weather.runoff29)
  renderer.render(scene,cam);journal30.render()
  if(browser)el('lens31').textContent=hints()
 }
 return {close,open,input,frame,dragBy,zoomBy,hints,get clean(){return !!previous&&clean},get active(){return !!previous},
  note(s){shot=s;until=performance.now()+1700}}
})()
