// The main rail and the detailed map share one pending destination.
// Preview never changes simulation state or writes a checkpoint.
function pauseTravel33(distance){
 const box=el('travel33'),slider=el('rail33'),fill=el('pauseFill27')
 const map=el('pauseRoute'),detail=map.querySelector('input')
 const start=Math.floor(distance),ready=canSeek33()
 const buttons=el('confirm33'),move=el('move33'),label=el('where33')
 box.hidden=game===2
 slider.disabled=!ready
 slider.hidden=!ready
 move.textContent=game===1?'Move together':'Move here'
 function preview(value){
  const d=clamp(value,0,LENGTH21-1),pending=ready&&d!==start
  fill.style.width=100*(pending?d:distance)/LENGTH21+'%'
  slider.value=d
  if(detail){detail.value=d;detail.oninput()}
  buttons.hidden=!pending
  let name='Trailhead'
  for(const [at,title] of journey25.landmarks)if(d>=at)name=title
  label.textContent=pending?name+'　·　'+d.toLocaleString('en-US')+' m':ready?'Drag to move along the trail':'Regain your footing to move'
  slider.setAttribute('aria-valuetext',name+' '+d+' m')
 }
 let held=false,cancelled=false
 const area=el('pause').querySelector('.aside27')
 area.onpointerdown=()=>{held=true;cancelled=false}
 area.onpointerup=area.onpointercancel=()=>{held=false;cancelled=false}
 slider.oninput=()=>preview(cancelled?start:+slider.value)
 if(detail)map.oninput=()=>{if(ready)preview(cancelled?start:+detail.value)}
 el('cancel33').onclick=()=>{cancelled=held;preview(start)}
 move.onclick=()=>{
  if(!buttons.hidden&&!seek33(+slider.value))label.textContent=el('saved23').textContent||'Unable to move'
 }
 slider.onkeydown=e=>{
  if(e.key==='Enter'&&!buttons.hidden&&!held){e.preventDefault();move.click()}
 }
 preview(start)
 if(detail)detail.onkeydown=slider.onkeydown
}
if(document.documentElement&&document.querySelector('#rail33')){
 document.addEventListener('keydown',e=>{
  if(state==='pause'&&e.code==='Escape'&&!el('confirm33').hidden){
   e.preventDefault();e.stopPropagation();el('cancel33').click()
  }
 },true)
}
