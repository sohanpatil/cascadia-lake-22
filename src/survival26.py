"""Layer the deterministic Lake 22 weather and personal reserves into the full circuit."""
def modify(main,save,head):
    m=main
    head=head.replace('<div id="items"></div>','''<div class="stat">Outerwear<select id="layer26"><option value="0">Rain shell</option><option value="1">Shell + fleece</option><option value="2">Windbreaker</option></select></div><div id="fabric26" class="sub"></div><div id="items"></div>''')
    head=head.replace('</style>','''.reserve26{display:flex;align-items:center;gap:8px;font-size:12px;color:#bce6f1;font-variant-numeric:tabular-nums;margin-top:6px}
.reserve26 em{height:3px;flex:1;background:#cbede33a;border-radius:2px;overflow:hidden}.reserve26 i{display:block;height:100%;background:#8dd6ee;transform-origin:left}.reserve26.warn26{color:#ffc486}.reserve26.warn26 i{background:#f2af6d}
#climate26{color:#d3e7e2;font-size:12px;font-variant-numeric:tabular-nums;margin-top:2px;text-align:right}
#fabric26{font-size:11px;color:#bcd0c6;margin:-6px 0 12px}
#ui.duo #msg:not(.risk){bottom:max(33%,218px)}
</style>''').replace('<div id="weather"></div>','<div id="weather"></div><div id="climate26"></div>')
    head=head.replace('<div id="pauseRoute">','''<div class="sub"><hr>Four trail minutes pass each minute of play. Rain and wind draw heat away on open slopes. A fleece protects against cold, but makes you thirstier on warm climbs. Use water at low hydration. Stop on the left at marked rests to recover warmth and energy. A team shelter also warms both hikers. Shelter under dense branches to stay drier. Puddles and wet planks lose grip. Brace before a wet descent.</div><div id="pauseRoute">''')
    m=m.replace("const shoes25=",'''const layers26=[0,0],layerNames26=['Rain shell','Shell + fleece','Windbreaker']
const layerDetails26=['Balanced protection in rain.','Adds 520 g. Warmer on exposed slopes. More thirst on climbs.','Saves 200 g. Cool on climbs. Soaks through in rain.']
function garment26(items){
 const i=packs.indexOf(items)
 const layer=i>=0?layers26[i]:items.layer26
 return layer===1?.52:layer===2?-.2:0
}
function climate26(clock){
 const at=-z
 return updateWeather(clock,grade(z),max(talus25(at),water25(at)))
}
function exposure26(p,dt,distance,rush,load,ascent){
 if(p.arrived)return
 const fleece=p.layer26===1,thin=p.layer26===2
 const strain=clamp(distance/(dt*1.35),0,1)
 const warm=clamp((weather.temp26-9)/7,0,1)
 const thirst=(distance*(.0078+.0023*warm+.00145*load+.0028*rush)+.012*ascent+dt*.00094)*(fleece?1.06+.21*warm:thin?.92:1)
 p.hydration26=max(0,p.hydration26-thirst)
 const cover=p.shelter?1:p.cover29||0
 p.rain29=weather.precip29*(1-cover)
 p.raining=p.rain29>.68
 const wetting=p.rain29>p.saturation18
 const rate=wetting?(thin?.16:fleece?.049:.064):p.shelter?.25:fleece?.014:.025
 p.saturation18+=(p.rain29-p.saturation18)*(1-exp(-dt*rate))
 const wet=(.23*p.rain29+.77*p.saturation18)*(thin?1:fleece?.34:.53)
 const loss=(9-weather.temp26)*.078+wet*.84+weather.wind26*.25*(1-.8*cover)
 const target=p.shelter?0:clamp(loss-.22*strain-(fleece?.53:thin?0:.22),0,1)
 p.chill26+=(target-p.chill26)*min(1,dt*(p.shelter?.83:target>p.chill26?.012:.029))
}
function condition26(p){
 return p.chill26>.59?'Cold':p.hydration26<25?'Thirsty':p.chill26>.35?'Chilly':p.saturation18>.5?'Wet':'Warm'
}
const shoes25=''')
    m=m.replace("const mass=items=>3.2+","const mass=items=>3.2+garment26(items)+").replace("const loadFrac=items=>(mass(items)-3.2)/3.2","const loadFrac=items=>max(0,(mass(items)-3.2)/3.2)")
    m=m.replace("el('shoes25').value=String(shoes25[chosen])","""el('shoes25').value=String(shoes25[chosen])
 el('layer26').value=String(layers26[chosen])
 setText('fabric26',layerDetails26[layers26[chosen]])""").replace("el('start25').onchange=", """el('layer26').onchange=e=>{const v=Number(e.target.value);layers26[chosen]=[0,1,2].includes(v)?v:0;updatePack()}
el('start25').onchange=""")
    m=m.replace("Gear 3.2 kg included. Load adds ","Load adds ").replace("'Supplies lighten your pack as you use them.'","(LENGTH21-startStation25()>6900&&!bag[1]?'Pack water to avoid thirst.':'Supplies lighten your pack as you use them.')")
    m=m.replace(" · +35 balance"," · +35 balance · +55 hydration")
    m=m.replace("items.owner=i;return {id:i,","items.owner=i;items.layer26=layers26[i];return {id:i,layer26:layers26[i],hydration26:100,chill26:0,saturation18:0,")
    m=m.replace("if(p.energy>p.cap-5&&(!i||p.balance>.9))","if(p.energy>p.cap-5&&(!i||p.balance>.9&&p.hydration26>92))")
    m=m.replace("if(i)p.balance=min(1,p.balance+.35);","if(i){p.balance=min(1,p.balance+.35);p.hydration26=min(100,p.hydration26+55)}")
    # At high display rates a race can render before the first physics tick.
    m=m.replace(" show('play');setRigs()", " weather=climate26(0)\n show('play');setRigs()")
    m=m.replace("weather=updateWeather(elapsed)","weather=climate26(elapsed)")
    m=m.replace(" p.raining=weather.name==='Squall'",'')
    m=m.replace("  p.footAge=.09","  rainContact29(p,x,z)\n  p.footAge=.09")
    m=m.replace("wet=wetAt(nx,nz),difficulty=","wet=wetAt(nx,nz)||p.pool29>.58,difficulty=")
    m=m.replace("crossings(-z,elapsed)", "crossings(-z,elapsed,state==='pack'?0:weather.runoff29)")
    m=m.replace("trailAudio.update(cam.rotation.y,x,z,clamp((drops.material.opacity-.125)/.16,0,1))", "trailAudio.update(cam.rotation.y,x,z,(weather.precip29||0)*rainSound29()**2)")
    # Fabric state is part of the simulation, so pausing or rendering extra
    # frames can neither dry a coat nor change a timed run.
    m=m.replace("  const rainNow=clamp((weather.risk-.9)/.46,0,1)","  const rainNow=state==='pack'?0:q.rain29||0")
    m=m.replace("""  const fabricWet=state==='pack'?0:(q.saturation18??0)
  q.saturation18=state==='pack'?0:fabricWet+(rainNow-fabricWet)*(1-exp(-dt*(rainNow>fabricWet?.32:.079)))
""","").replace("rainLevel.value=clamp((weather.risk-.9)/.46,0,1)","rainLevel.value=rainNow")
    m=m.replace("const descent=clamp(-foot.descent","""const stress26=.034*p.saturation18*(p.layer26===2?1:.45)+.14*clamp((25-p.hydration26)/25,0,1)+.16*clamp((p.chill26-.35)/.65,0,1)
 const descent=clamp(-foot.descent""")
    m=m.replace("const target=m?foot.pace25","const target=m?(1-stress26)*foot.pace25")
    m=m.replace("const lift=dist>.00001?max(0,grade(nz)-grade(z)):0","""const lift=dist>.00001?max(0,grade(nz)-grade(z)):0
 exposure26(p,dt,dist,hurry,load,lift)""")
    m=m.replace("*.0054*weather.effort","*.0054*weather.effort*(1+stress26*.91)").replace("down*hurry*.32","down*hurry*(.32+.16*weather.wet26)+(wet?.036:0)*down*weather.wet26").replace("const strain20=1+injury","const strain20=1+stress26+injury")
    m=m.replace("&&x-path(z)<-.76&&p.energy<p.cap","&&x-path(z)<-.76&&(p.energy<p.cap||p.chill26>.35)")
    m=m.replace("rest 4 s for 12 energy","rest 4 s · warm up +12 energy")
    m=m.replace("setText('weather',station21(z)","""setText('climate26',weather.forecast28)
 setText('weather',station21(z)""")
    m=m.replace("""<div class="footing" id="footing'+i+'"></div>""","""<div class="reserve26" id="reserve'+i+'"><span id="water26'+i+'"></span><em><i id="waterbar26'+i+'"></i></em><span id="warm26'+i+'"></span></div><div class="footing" id="footing'+i+'"></div>""")
    m=m.replace("  if(!field27)setText('pack'+i,", """  const water26=Math.ceil(q.hydration26)
  setText('water26'+i,'Hydration '+water26+'%')
  setText('warm26'+i,q.chill26>.38?condition26(q):'')
  el('reserve'+i).classList.toggle('warn26',q.hydration26<25||q.chill26>.59)
  el('waterbar26'+i).style.transform='scaleX('+(water26/100)+')'
  if(!field27)setText('pack'+i,""")
    m=m.replace("row('Food / water left',q.items.join(' / '))","row('Food / water left',q.items.join(' / '))+row(layerNames26[q.layer26],condition26(q)+' · '+Math.ceil(q.hydration26)+'% hydration')")
    s=save.replace("const fields=['origin25'","const fields=['saturation18','layer26','hydration26','chill26','origin25'")
    s=s.replace('const data={game,mode,version:23,','const data={game,mode,version:23,trace26:true,')
    s=s.replace('for(const p of save.people){',"""let oldTrace
   for(const p of save.people){""")
    s=s.replace("if(!fields.every(f=>","""if(!p)return
    const legacy=!('layer26' in p)&&!('hydration26' in p)&&!('chill26' in p)
    if(oldTrace!==undefined&&legacy!==oldTrace)return
    oldTrace=legacy
    if(legacy){
     if('trace26' in save||![p.x,p.z,p.y,p.stepY,p.origin25].every(Number.isFinite)||p.z< -LENGTH21||p.z>0)return
     // Recover lateral displacement on the original v25 path before
     // projecting onto the new trace. Never snap out-of-lane saves in.
     const s=-p.z,t=station25(s),side=s<6000?1:-1,climb=span25(t,1600,3240,180)
     const a=1.78*sin(t*.096)+.77*sin(t*.245+.71)+1.33*sin(t*.044)-.62*cos(t*.174)
     const center=side*(a+climb*2.2*sin(t*.14))*min(1,abs(6000-s)*.032,abs(s)*.19,abs(LENGTH21-s)*.19)
     const offset=p.x-center,[lo,hi]=routes.bounds(p.z)
     if(offset<lo-.001||offset>hi+.001)return
     p.x=path(p.z)+offset
     const height=walk(p.x,p.z)
     if(!Number.isFinite(height)||abs(height-p.y)>2||abs(height-p.stepY)>2)return
     p.y=p.stepY=height;p.stepDist=0
     p.layer26=0;p.hydration26=clamp(100-(-p.z-p.origin25)*.009,0,100);p.chill26=0
    }
    if(!('saturation18' in p))p.saturation18=0
    if(p.saturation18<0||p.saturation18>1)return
    if(![0,1,2].includes(p.layer26)||p.hydration26<0||p.hydration26>100||p.chill26<0||p.chill26>1)return
    if(!fields.every(f=>""")
    s=s.replace("p.items.owner=p.id","p.items.owner=p.id;p.items.layer26=p.layer26;layers26[p.id]=p.layer26;shoes25[p.id]=p.shoe25").replace("weather=updateWeather(elapsed)","weather=climate26(elapsed)")
    return m,s,head
