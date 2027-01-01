(async()=>{
 let saves=0
 const original=Storage.prototype.setItem
 Storage.prototype.setItem=function(k,v){
  original.call(this,k,v)
  if(k.startsWith('lake22-full25-'))saves++
 }
 const send=code=>{onkeydown({code,target:document,preventDefault(){}});onkeyup({code})}
 for(const g of [0,1]){
  const start=performance.now()
  saves=0;game=g
  el('start25').value='0';reset();begin()
  let i=0,lastStation=0,previous=-1,stuck=0,poses=0,maxGeo=0
  for(;state==='play'&&i<400000;i++){
   for(const q of people){
    const blue=g===1&&q.id,brace=blue?'KeyU':'Space',move=blue?'KeyI':'KeyW'
    keys.add(move)
    const near=ledge22(q.x,q.z)
    if(near&&Math.abs(near.z-q.z)<1.75)keys.add(brace);else keys.delete(brace)
    if(q.slide&&q.window-q.slideTime>.47)send(counterKeys(q)[q.slide<0?1:0])
    if(q.regroup&&!q.fall)send(move)
    if(q.energy<24&&!q.busy&&q.items.some(Boolean))consume(q.items[0]?0:1,q)
   }
   const redraw=-z>=lastStation||i===0
   if(redraw){
    tick(last+50)
    maxGeo=Math.max(maxGeo,renderer.info.memory.geometries)
    if(pages.active.size>15||gl.isContextLost())throw Error('stream failure at '+z)
    poses++
    if(lastStation%1000===0)console.log('km',game,lastStation/1000,saves,maxGeo)
    lastStation+=250
   }else{
    hike(.05);checkSave23();view(.05)
   }
   if(!Number.isFinite(x+y+z+people.reduce((s,q)=>s+q.energy+q.balance+q.poleSupport,0)))throw Error('non-finite at '+i)
   if(-z>previous+.1){previous=-z;stuck=0}else if(++stuck>260)throw Error('stuck at '+z)
   if(i%750===0)await new Promise(r=>setTimeout(r,1))
  }
  keys.clear()
  console.log('integrated',JSON.stringify({game,finished,length:-z,poses,saves,elapsed,iterations:i,real:performance.now()-start,maxGeo,players:people.map(q=>({energy:q.energy,slips:q.slips,catches:q.catches}))}))
  if(!finished||saves!==40||-z!==10200||localStorage.getItem('lake22-full25-'+game+'-0'))throw Error('finish or persistence failed')
 }
})()
