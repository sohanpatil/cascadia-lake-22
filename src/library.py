"""Browser hike library. All validation, writes and deletion stay in the checkpoint service."""

def modify(main, save, head):
    title = '<h2>Trailhead</h2>'
    mount = 'const checkSave23=checkpoints23();'
    if title not in head or mount not in main:
        raise ValueError('Check the trailhead and checkpoint hooks')
    head = head.replace(title, ENTRY, 1).replace('<section id="pause"', DIALOG + '<section id="pause"', 1)
    head = head.replace('</style>', STYLE + '</style>', 1)
    return main.replace(mount, mount + JS, 1), save, head


ENTRY = """
<div class="libraryHead28"><h2>Trailhead</h2>
 <button id="openHikes28" aria-haspopup="dialog" aria-controls="library28">
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4Z"/></svg>
  Saved hikes<span id="count28" hidden></span>
 </button>
</div>
"""

DIALOG = """
<dialog id="library28" aria-labelledby="title28">
 <div class="line"><h2 id="title28">Saved hikes</h2><button autofocus id="close28" aria-label="Close saved hikes">×</button></div>
 <div id="notice28" role="status"></div>
 <div id="slots28"></div>
 <div id="confirm28" hidden>
  <p id="choice28"></p>
  <p id="warning28"></p>
  <div><button id="keep28">Cancel</button><button id="delete28">Delete hike</button></div>
 </div>
</dialog>
"""

STYLE = """
.libraryHead28{display:flex;align-items:center;justify-content:space-between;gap:4px;flex-wrap:wrap;margin-bottom:10px}
#start .libraryHead28 h2{margin:0}
#start #openHikes28{display:flex;align-items:center;gap:5px;padding:7px 9px;font-size:13px;color:var(--amber);font-weight:600}
#count28{font-variant-numeric:tabular-nums}
#library28{width:min(530px,96vw);max-height:90vh;background:linear-gradient(150deg,#16332f,#0a201d);color:var(--ice);border:1px solid var(--soft);border-radius:16px;padding:20px;box-shadow:0 25px 60px #04120fc2;overscroll-behavior:contain;scrollbar-width:thin}
#library28::backdrop{background:#031311ba}
#library28 h2{margin:0;font-size:26px}
#close28{width:38px;height:38px;padding:0;font-size:22px}
#notice28:not(:empty){margin:18px 2px 6px;color:var(--mist)}
.slot28{display:grid;grid-template-columns:minmax(0,1fr) 42px;gap:10px;align-items:center;margin-top:13px}
.slot28 .resume28{display:grid;gap:7px;text-align:left;padding:14px;background:#ffffff08;border-radius:10px}
.slot28 .resume28:hover,.slot28 .resume28:focus-visible{background:#fff2}
.slot28 b{font-size:16px;color:var(--ice)}
.slot28 strong{color:var(--amber);font-size:13px}
.slot28 .line{flex-wrap:wrap;gap:1px 5px}
.slot28 small{font-size:12px;color:var(--mist)}
.slot28 .remove28{height:42px;display:grid;place-items:center;color:var(--mist);background:none;border:0}
.slot28 .remove28:hover,.slot28 .remove28:focus-visible{background:#ef86671c;color:#ffb39c}
.rail28{height:4px;background:#ffffff29;border-radius:5px}
.rail28 i{display:block;border-radius:5px;background:var(--amber);height:100%;min-width:3px}
#confirm28>div{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:20px}
#confirm28 button{padding:13px 7px;font-weight:600}
#choice28{color:var(--amber);font-weight:600}
#delete28{color:#ffb8a0}
#keep28{background:var(--amber);color:var(--night)}
@media(max-width:480px){#library28{padding:14px}.slot28{gap:4px}.slot28 .resume28{padding:10px}.slot28 b{font-size:14px}}
"""

JS = r"""
if(document.documentElement&&document.querySelector('#library28')){
 (()=>{
  const dialog=el('library28'),list=el('slots28'),confirm=el('confirm28')
  const close=el('close28'),count=el('count28'),station=el('start25')
  let pending=null,trigger=null,restart=null,approved=false
  const trash='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M9 6V3h6v3M6 6l1 14h10l1-14M10 10v6m4-6v6"/></svg>'
  function getRows(){
   try{
    if(!window.localStorage)return null
    return savedHikes28()
   }catch{return null}
  }
  function rowElement(parent,tag,cls,text){
   const node=document.createElement(tag)
   if(cls)node.className=cls
   if(text!=null)node.textContent=text
   parent.append(node)
   return node
  }
  const timestamp=v=>Number.isFinite(v.savedAt)&&v.savedAt>0&&v.savedAt<8.64e15?v.savedAt:0
  function describe(entry){
   const v=entry.value
   const m=v.unavailable?entry.origin:Math.floor(-Math.max(...v.people.map(p=>p.z)))
   const origin=Number(entry.origin)
   const chapter=Array.from(station.options).find(opt=>Number(opt.value)===origin)
   const name=origin===0?'Trailhead':chapter?.textContent.split(' · ').pop()||origin+' m'
   const distance=v.unavailable?'Unavailable':m.toLocaleString()+' m'
   const type=entry.game===1?'Expedition':'Solo'
   const title=v.unavailable?type:type+' · '+modes[v.mode].name
   const label=title+' · '+name+' · '+distance
   return {v,m,origin,chapter,name,distance,title,label}
  }
  function addSlot(entry){
   const {v,m,origin,chapter,name,distance,title,label}=describe(entry)
   const saved=timestamp(v)
   const stamp=saved?new Date(saved).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}):''
   const row=rowElement(list,'div','slot28')
   const go=rowElement(row,'button','resume28')
   go.disabled=!!v.unavailable
   go.setAttribute('aria-label',(v.unavailable?'':'Resume ')+label)
   const top=rowElement(go,'span','line')
   rowElement(top,'b','',title)
   rowElement(top,'strong','',v.unavailable?'Unavailable':'Resume')
   const detail=rowElement(go,'span','line')
   rowElement(detail,'small','','From '+name)
   if(!v.unavailable)rowElement(detail,'small','',distance+' / '+LENGTH21.toLocaleString()+' m')
   if(!v.unavailable){
   const rail=rowElement(go,'span','rail28')
   rowElement(rail,'i').style.width=100*m/LENGTH21+'%'
   const detail2=rowElement(go,'span','line')
   rowElement(detail2,'small','',stamp)
   const minutes=Math.floor(v.elapsed/60)
   rowElement(detail2,'small','',minutes>=60?Math.floor(minutes/60)+' h '+minutes%60+' min':minutes?minutes+' min':Math.floor(v.elapsed)+' s')
   go.onclick=()=>{
    if(state!=='pack'||pending)return
    const live=getRows()?.find(r=>r.key===entry.key)
    if(!chapter||!live||live.value.run!==v.run)return refresh('Saved hikes changed. Choose a hike again.')
    game=entry.game
    station.value=String(origin)
    pick(0)
    const resume=el('continue23')
    if(!resume.hidden)resume.click()
    if(state==='play')dialog.close()
    else refresh('Couldn’t reopen this hike.')
   }
   }
   const remove=rowElement(row,'button','remove28')
   remove.innerHTML=trash
   remove.title='Delete hike'
   remove.setAttribute('aria-label','Delete '+label)
   remove.onclick=()=>ask(entry,remove)
  }
  function ask(entry,button,callback=null){
   pending=entry;trigger=button;restart=callback
   setText('notice28','')
   setText('title28',restart?'Replace saved hike?':'Delete this hike?')
   setText('choice28',describe(entry).label)
   setText('warning28',restart?'Starting over will replace this save.':'This removes the saved hike from this browser. It can’t be undone.')
   setText('delete28',restart?'Start over':'Delete hike')
   list.hidden=true;confirm.hidden=false
   if(!dialog.open)dialog.showModal()
   el('keep28').focus()
  }
  function cancel(){
   if(restart&&dialog.open)dialog.close()
   pending=null;restart=null
   confirm.hidden=true;list.hidden=false
   setText('title28','Saved hikes')
   if(trigger?.isConnected&&dialog.open)trigger.focus()
   trigger=null
  }
  function refresh(message=''){
   const rows=getRows()
   count.hidden=!rows?.length
   count.textContent=rows?.length||''
   if(!dialog.open)return
   cancel()
   if(!dialog.open)return
   list.replaceChildren()
   setText('notice28',!rows?'Allow local storage to save hikes in this browser.':message||(!rows.length?'No saved hikes yet.':''))
   if(rows)for(const row of [...rows].sort((a,b)=>timestamp(b.value)-timestamp(a.value)))addSlot(row)
   close.focus({preventScroll:true})
  }
  window.confirmNew28=callback=>{
   if(approved)return true
   if(dialog.open)return false
   const current=getRows()?.find(r=>r.game===game&&Number(r.origin)===Number(station.value))
   if(!current)return true
   ask(current,null,callback)
   return false
  }
  el('openHikes28').onclick=()=>{dialog.showModal();refresh()}
  close.onclick=()=>dialog.close()
  dialog.onclose=()=>{if(dialog.open)return;cancel();list.replaceChildren()}
  dialog.onkeydown=e=>e.stopPropagation()
  dialog.oncancel=e=>{if(pending){e.preventDefault();cancel()}}
  el('keep28').onclick=cancel
  el('delete28').onclick=()=>{
   if(!pending||state!=='pack'||!dialog.open)return
   if(restart){
    const live=getRows()?.find(r=>r.key===pending.key)
    if(game!==pending.game||Number(station.value)!==Number(pending.origin)||!live||!checkpoints23.matches28(pending.key,pending.value)){
     cancel()
     updatePack()
     return
    }
    const start=restart
    cancel()
    approved=true
    try{start()}finally{approved=false}
    return
   }
   let ok=false
   try{ok=deleteHike28(pending.key,pending.value)}catch{}
   updatePack()
   refresh(ok?'Hike deleted.':'Couldn’t delete this save. Check for changes and try again.')
  }
  window.addEventListener('storage',e=>{
   if(state!=='pack'||(e.key&&!e.key.startsWith('lake22-full25-')))return
   updatePack()
   refresh('Saved hikes updated.')
  })
  const menu=el('start')
  new MutationObserver(()=>{if(!menu.hidden)refresh()}).observe(menu,{attributes:true,attributeFilter:['hidden']})
  refresh()
 })()
}
"""
