function options(argv){
 const list=(key,defaultValue,max,min=0)=>{
  const arg=argv.find(x=>x.startsWith('--'+key+'='))
  const v=arg?arg.split('=')[1].split(',').map(Number):defaultValue
  if(v.length!==defaultValue.length||v.some(k=>!Number.isInteger(k)||k<min||k>max))throw Error('Invalid '+key)
  return v
 }
 return {origin:list('start',[0],10199)[0],layers:list('layers',[0,0],2),type:list('game',[+argv.includes('--pair')],2)[0],difficulty:list('mode',[1],2)[0],packs:list('packs',[2,1,2,1],4),shoes:list('shoes',[0,0],2),team:list('team',[0,1],1,-1),resume:argv.includes('--continue')}
}
function bind(host,opt){
 const configure=host.eval(`(c,d,resume)=>{
  // A restart uses the loadout at the trailhead, not the depleted live pack.
  if(!localStorage.initial25){
   const write=localStorage.setItem.bind(localStorage)
   localStorage.initial25=true
   localStorage.setItem=(key,text)=>{
    if(!key.startsWith('lake22-full25-'))return write(key,text)
    const data=JSON.parse(text)
    data.loadout25={packs:packs.flat(),team:teamKit.slice(),shoes:shoes25.slice()}
    write(key,JSON.stringify(data))
   }
  }
  game=c.type;mode=c.difficulty
  el('start25').value=String(game===2?0:c.origin)
  layers26[0]=c.layers[0];layers26[1]=c.layers[1]
  for(let i=0;i<2;i++){packs[i]=c.packs.slice(2*i,2*i+2);shoes25[i]=c.shoes[i];teamKit[i]=c.team[i]}
  el('load').hidden=true;reset()
  if(resume&&game!==2&&!el('continue23').hidden){
   el('continue23').onclick()
   if(state==='play'){
    const initial=JSON.parse(localStorage.getItem('lake22-full25-'+game+'-'+startStation25())||'null')?.loadout25
    const valid=(v,n,lo,hi)=>Array.isArray(v)&&v.length===n&&v.every(k=>Number.isInteger(k)&&k>=lo&&k<=hi)
    c.difficulty=mode
    if(valid(initial?.packs,4,0,4))c.packs=initial.packs.slice()
    if(valid(initial?.team,2,-1,1))c.team=initial.team.slice()
    else c.team=shared.slice()
    if(valid(initial?.shoes,2,0,2))c.shoes=initial.shoes.slice()
    for(const q of people){c.shoes[q.id]=q.shoe25;c.layers[q.id]=q.layer26}
    for(let i=0;i<2;i++){
     packs[i]=c.packs.slice(2*i,2*i+2);shoes25[i]=c.shoes[i];teamKit[i]=c.team[i]
    }
    bag=packs[chosen]
    for(const q of people){q.lastX=q.x;q.lastZ=q.z;shoes25[q.id]=q.shoe25}
    x=people.reduce((v,q)=>v+q.x,0)/people.length
    y=people.reduce((v,q)=>v+q.y,0)/people.length
    z=people.reduce((v,q)=>v+q.z,0)/people.length
    return
   }
  }
  if(resume)return false
  begin()
  if(!d)return
  z=-d;x=path(z);y=0
  for(const q of people){q.z=z;q.x+=x;q.y=q.stepY=walk(q.x,z);y+=q.y/people.length}
  tracking=false
 }`)
 const hud=host.eval(`()=>({
  hudOff34:hide,musicMix34,canSeek33:state==='pause'&&game!==2&&canSeek33(),
  state,game,leg,hide:hide||lens31.active,d:-Math.max(...people.map(p=>p.z)),limit:LENGTH21,time:clockString(elapsed),weather:[el('weather').textContent,weather.forecast28].filter(Boolean).join(' · '),
  conditions28:weather.clock26+'   '+Math.round(weather.temp26)+' °C',canSave27:!el('save23').disabled,muted27:!!trailAudio.muted,sheltered,shared:game===1?shared:[],msg:state==='pause'?el('saved23').textContent||'':'',
  firstScore:Number.isFinite(raceResult)?raceResult/60:null,
  raceScore:game===2&&finished?(Math.round(elapsed*60)+player.slips*300)/60:null,
  photo30:journal30.feedback,recap30:journal30.recap,finished,summary:el('title').textContent||'',log:(state==='done'?el('stats').innerHTML.replace(/<[^>]*>/g,' ').replace(/\\s+/g,' ').trim():''),
  players:people.map(p=>({id:p.id,
   weight28:p.balance28||0,braced28:!!p.brace28,
   cue28:({shelter:'tent.fill',pair:'person.2.fill',food:'fork.knife',water:'drop.fill',bench:'chair.fill',blocked:'nosign',grip:'figure.walk'})[fieldCue28(p)]||'',
   water27:p.hydration26,chill27:p.chill26,impact27:!!(p.fall&&p.impact),reserve:'Hydration '+Math.ceil(p.hydration26)+'%  ·  '+condition26(p)+'  ·  '+layerNames26[p.layer26],slips:p.slips,catches:p.catches,assists:p.assists,health:p.health,energy:p.energy,cap:p.cap,balance:p.balance,items:p.items,info:p.info,footing:[p.cedar31?'Cedar':p.footing?.label,p.exertion>.83?'Winded':p.exertion>.59?'Strained':(p.grip31??p.footing?.grip)<.56?'Slick':'',p.health<100?'−'+Math.round(.52*(100-p.health))+'%':''].filter(Boolean).join(' · '),shoe25:p.shoe25}))
 })`)
 const action=host.eval(`(code,frameState=state)=>{
  if(code==='PadSave25'&&state!=='pause')return true
  if((code==='KeyS'||code==='PadSave25')&&state==='pause'){
    if(frameState!=='pause')return true
    if(game!==2&&!el('save23').disabled)el('save23').onclick()
    return true
  }
  if(code==='Enter'&&state==='done'&&game===2&&leg===0){begin(true);return true}
  return false
 }`)
 return {hud,action,start(d=0,resume=false){return configure(opt,d,resume)!==false}}
}
module.exports={options,bind}
