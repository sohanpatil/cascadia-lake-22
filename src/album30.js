// The native launcher reads the same record format with AppKit.
if(typeof document.getElementById('album30')?.showModal==='function'){
 const book=el('album30')
 let entries=[],index=0
 function node(parent,tag,text,cls){
  const n=document.createElement(tag)
  if(text!==undefined)n.textContent=text
  if(cls)n.className=cls
  parent.append(n)
  return n
 }
 function button(parent,label,click){
  const b=node(parent,'button',label)
  b.onclick=click;return b
 }
 function read(){
  entries=[]
  try{
   for(let i=0;i<localStorage.length;i++){
    const k=localStorage.key(i)
    if(!journal30.keyPattern.test(k))continue
    const raw=localStorage.getItem(k),r=journal30.decode(raw)
    if(r)entries.push({k,raw,r})
   }
   entries.sort((a,b)=>b.r.date-a.r.date)
   return true
  }catch{return false}
 }
 function draw(message=''){
  book.replaceChildren()
  const top=node(book,'div',undefined,'top30')
  node(top,'strong','Hiking journal')
  const close=button(top,'×',()=>book.close())
  close.setAttribute('aria-label','Close journal')
  if(message)node(book,'p',message)
  if(!entries.length){
   node(book,'h2','Lake 22')
   node(book,'p','Finish a hike or press B on the trail to keep your first photograph.')
   close.focus();return
  }
  index=Math.min(index,entries.length-1)
  const {r,k,raw}=entries[index]
  const date=new Date(r.date).toLocaleDateString(undefined,{month:'short',year:'numeric',day:'numeric'})
  node(book,'small',date+'   /   '+r.party)
  node(book,'h2','Lake 22')
  if(r.photos.length){
   const img=node(book,'img'),roll=node(book,'div',undefined,'roll30')
   const pick=i=>{
    const shot=r.photos[i]
    img.src=shot.image;img.alt='Trail photograph at '+shot.at+' m'
    Array.from(roll.children).forEach((n,j)=>n.setAttribute('aria-pressed',j===i))
   }
   r.photos.forEach((p,i)=>button(roll,(i+1)+'　·　'+p.at+' m',()=>pick(i)))
   pick(0)
  }
  node(book,'p',(r.distance/1000).toFixed(2)+' km　 ↑ '+r.gain+' m　 '+clockString(r.seconds)+'　 '+(r.sections33?'Sections':r.complete?'Finished':'On the trail'))
  const graph=node(book,'canvas')
  graph.width=1100;graph.height=94
  graph.setAttribute('aria-label',r.sections33?'Sections walked':'Route from '+r.origin+' m to '+(r.origin+r.distance)+' m')
  const ctx=graph.getContext('2d')
  ctx.beginPath()
  for(const [d,lon,lat,h] of journey25.points)ctx.lineTo(d/10200*1100,89-(h-300)*.14)
  ctx.lineTo(1100,94);ctx.lineTo(0,94);ctx.closePath()
  ctx.fillStyle='#49605a';ctx.fill();ctx.clip()
  ctx.fillStyle='#fdc283';for(const [a,b] of r.sections33??[[r.origin,r.origin+r.distance]])ctx.fillRect(a/10200*1100,0,(b-a)/10200*1100,94)
  node(book,'small','Rain '+clockString(r.rain)+'　 Falls '+r.falls+'　 Rescues '+r.rescues)
  if(r.moments.length)node(book,'p',r.moments.join('  ·  '),'notes30')
  const foot=node(book,'div',undefined,'top30')
  button(foot,'← Newer',()=>{index--;draw()}).disabled=!index
  node(foot,'small',(index+1)+' / '+entries.length)
  button(foot,'Older →',()=>{index++;draw()}).disabled=index+1>=entries.length
  button(foot,'Delete',()=>{
   if(!window.confirm('Delete this journal entry and its photos? Your saved hike will stay.'))return
   try{
    if(localStorage.getItem(k)!==raw)throw Error()
    localStorage.removeItem(k);read();draw()
   }catch{read();draw('Entry changed or unavailable.')}
  })
  close.focus({preventScroll:true});book.scrollTop=0
 }
 book.onkeydown=e=>e.stopPropagation()
 el('openJournal30').onclick=()=>{
  index=0;book.showModal();draw(read()?'':'Local journal storage unavailable.')
 }
}
