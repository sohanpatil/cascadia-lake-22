(()=>{
 const check=(b,t)=>{if(!b)throw Error(t)}
 const snap=()=>people.map(p=>[p.z,p.x,p.shoe25,p.items.slice()])
 const pad=(index,buttons=[],axes=[0,0,0,0])=>({index,connected:true,mapping:'standard',buttons:Array.from({length:16},(_,i)=>({pressed:buttons.includes(i)})),axes})
 game=1;reset();begin()
 pollPad25([pad(0,[6],[0,-1,0,0]),pad(1,[7],[0,-1,0,0])])
 check(['Space','KeyW','KeyO','KeyI'].every(k=>keys.has(k)),'pad mapping')
 onkeydown({code:'KeyW',target:document})
 pollPad25([pad(0),pad(1)])
 check(keys.has('KeyW')&&!keys.has('KeyI'),'keyboard shared')
 onkeyup({code:'KeyW'})
 pollPad25([pad(0,[9]),pad(1)])
 check(state==='pause','pad pause')
 pollPad25([pad(0,[2]),pad(1)])
 check(el('saved23').textContent.includes('Saved at'),'pad save')
 pollPad25([pad(0,[0]),pad(1)])
 check(state==='play','pad resume')
 pollPad25([pad(0,[0])])
 check(state==='pause','pad disconnect')
 pollPad25([pad(0,[0])]);pollPad25([pad(0,[0])])
 check(state==='pause','held A during disconnect')
 pollPad25([pad(0)]);pollPad25([pad(0,[0])])
 check(state==='play','resume after releasing A')
 window.dispatchEvent(new Event('blur'))
 pollPad25([pad(0,[0])]);check(state==='pause','background')
 window.dispatchEvent(new Event('focus'))
 pollPad25([pad(0,[0])]);check(state==='pause','held A after focus')
 pollPad25([pad(0),pad(1)])
 pollPad25([pad(0,[0]),pad(1)])
 check(state==='play','resume pad focus')
 Object.assign(player,{slide:-1,slideTime:1,window:1,unlock:0})
 hike(1/60);check(player.balance28<0&&!el('ui').querySelector('kbd'),'nonverbal slide cue')
 pollPad25([pad(0,[5]),pad(1)])
 check(!player.slide&&player.catches===1,'pad shoulder recovery')
 reset();pollPad25([])
 // Retire only this test's own pad-save in the isolated Playwright profile.
 const entry=savedHikes28().find(r=>r.game===1&&r.origin===0)
 check(entry&&deleteHike28(entry.key,entry.value),'pad save cleanup')
 console.log('Standard pad controls, keyboard sharing, pause, save and disconnect passed')
 const t0=performance.now()
 game=1;reset();begin()
 for(const q of people){q.z=-4196.6;q.x=path(q.z)+(q.id?.49:-.49);q.y=q.stepY=walk(q.x,q.z)}
 tracking=false;tick(last+16.667)
 check(scene.children.filter(o=>o.name.startsWith('LAKE 22 •')&&o.visible).length===0,'sign camera')
 console.log('Controller slip recovery, blur latching and sign clearance passed')
 for(let g of [0,1]){
  game=g;el('start25').value='4700';shoes25[0]=1;shoes25[1]=2
  reset();begin();check(state==='play'&&z===-4700,'start')
  for(let i=0;i<9;i++)hike(1/60)
  togglePause();el('save23').click()
  const s=snap()
  reset();check(!el('continue23').hidden,'continue visible');el('continue23').click()
  check(state==='play'&&JSON.stringify(snap())===JSON.stringify(s),'resume')
  const ids=[0,90,101,955,966,1120,1600,2025,2600,3150,3799,3910,4100,4198,4200,4280,4550,5170,5350,5490,5650,5999,6000,6100,6750,7120,8000,9235,10099,10197]
  const start=performance.now()
  let recoveries=0
  for(const at of ids){
   for(const q of people){q.z=-at;q.x=path(-at)+(game===1?(q.id?.51:-.51):0);q.y=q.stepY=walk(q.x,q.z);q.energy=q.health=q.cap=100;q.slide=q.recover=q.busy=q.fall=0;q.balance=1;q.arrived=q.regroup=false}
   x=path(-at);z=-at;y=grade(z);tracking=false
   keys.clear();keys.add('KeyW');if(g)keys.add('KeyI')
   for(let i=0;i<36;i++){
    hike(1/30)
    if(i%8===0)view(1/30)
    for(const q of people){
     check(Number.isFinite(q.x+q.y+q.z+q.energy+q.poleSupport),'bad step '+at)
     if(q.slide){keys.add(q.id?'KeyU':'Space');recoveries++}
    }
   }
   check(-z>at,'blocked at '+at)
  }
  console.log('Live rigs, browser save, resume, approach, shore and descent',g,ids.length,performance.now()-start)
  keys.clear()
 }
 game=1;reset();el('start25').value='9000';begin();check(state==='play'&&z===-9000,'return hike')
 for(const q of people){q.z=-10199.1;q.x=path(q.z)+(q.id?.52:-.52);q.y=q.stepY=walk(q.x,q.z)}
 keys.add('KeyW');keys.add('KeyI')
 for(let i=0;i<300&&state==='play';i++)hike(1/60)
 check(state==='done'&&finished&&el('title').textContent==='Both hikers made it','finish')
 console.log('Live rig finish',performance.now()-t0)
})()
