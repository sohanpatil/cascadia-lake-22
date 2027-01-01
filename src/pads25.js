// Preserve physical device ownership while translating to shared game controls.
const assignedPad25=[false,false]
function pads25(){
 let held=new Set(),physical=new Set(),known=[],prior=new Map(),lastMode=-1
 const down=onkeydown,up=onkeyup
 onkeydown=e=>{if(e.target?.tagName!=='SELECT'&&!e.metaKey&&!e.ctrlKey&&!e.altKey)physical.add(e.code);down(e)}
 onkeyup=e=>{physical.delete(e.code);if(!held.has(e.code))up(e)}
 let background=false,relatch=false
 window.addEventListener('focus',()=>{background=false;relatch=true})
 const blur=onblur
 onblur=e=>{if(e?.type==="blur")background=true;held.clear();physical.clear();relatch=true;blur()}
 function update(input){
  let pads=input.filter(p=>p&&p.connected&&p.mapping==='standard')
  const count=game===1?2:1
  if(relatch){
   prior.clear()
   for(const p of pads)prior.set(p.index,p.buttons.map(b=>b.pressed||b.value>.32))
   relatch=false
  }
  if(lastMode!==game||state==='pack'){known=[];lastMode=game}
  const removed=known.some(k=>k!=null&&!pads.some(p=>p.index===k))
  if(removed){
   known=known.map(k=>pads.some(p=>p.index===k)?k:null)
   if(state==='play'){onblur();notify('Controller disconnected · paused',3);return}
  }
  for(let j=0;j<count;j++)if(known[j]==null){
   const free=pads.find(p=>!known.includes(p.index))
   if(free)known[j]=free.index
  }
  for(let j=0;j<2;j++)assignedPad25[j]=j<count&&known[j]!=null
  const next=new Set(),before=state,turn=leg
  for(let j=0;j<count;j++){
   const pad=pads.find(p=>p.index===known[j]);if(!pad)continue
   const active=i=>!!pad.buttons[i]?.pressed||pad.buttons[i]?.value>.32
   const old=prior.get(pad.index)||[]
   const press=i=>active(i)&&!old[i]
   prior.set(pad.index,pad.buttons.map((_,i)=>active(i)))
   if(before!==state||leg!==turn)continue
   if(state==='pack')continue
   if(state==='done'){
    if(press(0)&&game===2&&!leg)begin(true)
    else if(press(2))reset()
    continue
   }
   if(state==='pause'){
    if(press(9)||press(0))togglePause()
    else if(press(2)&&game!==2&&!el('save23').disabled)el('save23').click()
    continue
   }
   if(press(9)){togglePause();continue}
   const axis=(i,neg,pos)=>{
    if(pad.axes[i]<-(held.has(neg)?.28:.42))next.add(neg)
    if(pad.axes[i]>(held.has(pos)?.28:.42))next.add(pos)
   }
   axis(0,j?'KeyJ':'KeyA',j?'KeyL':'KeyD');axis(1,j?'KeyI':'KeyW',j?'KeyK':'KeyS')
   axis(2,'ArrowLeft','ArrowRight');axis(3,'ArrowUp','ArrowDown')
   const map=[j?'KeyN':'KeyZ','KeyC',j?'Digit8':'Digit1',j?'Digit9':'Digit2',j?'KeyY':'KeyQ',j?'KeyP':'KeyE',j?'KeyU':'Space',j?'KeyO':'ShiftLeft','PadRest35',null,'KeyF','KeyG','KeyT','KeyM',j?'Digit6':'Digit3',j?'Digit7':'Digit4']
   for(let i=0;i<map.length;i++)if(map[i]&&([0,6,7].includes(i)?active(i):press(i)))next.add(map[i])
  }
  if(state!=='play'||before!==state||turn!==leg)next.clear()
  for(const code of held)if(!next.has(code)&&!physical.has(code))up({code})
  for(const code of next)if(!held.has(code)&&!physical.has(code))down({code,target:document,preventDefault(){}})
  held=next
 }
 let blocked=false
 return input=>{
  if(blocked||background)return
  if(!input){
   try{input=navigator.getGamepads?.()}catch{blocked=true;return}
   if(!input)return
  }
  if(input.length||known.length||held.size)update(Array.from(input))
 }
}
const pollPad25=pads25()
