"""Integrate the long route into the existing solo, pair and race simulation."""
import re

def modify(main,save):
    m=main.replace('*.205*weather.effort','*.0054*weather.effort')
    m=m.replace("function updatePack(){","""function startStation25(){
 const d=Number(el('start25').value)
 return game===2||!Number.isFinite(d)||d<0||d>=LENGTH21?0:Math.floor(d)
}
function updatePack(){
 el('start25').disabled=game===2
 if(game===2)el('start25').value='0'
 showChart21('packRoute',startStation25())
 el('shoes25').value=String(shoes25[chosen])
""").replace("function pick(i){","""el('start25').onchange=()=>updatePack()
el('shoes25').onchange=e=>{const id=Number(e.target.value);shoes25[chosen]=[0,1,2].includes(id)?id:0;updatePack()}
function pick(i){""")
    m=m.replace("Array.from(el('playtype').children).forEach((b,i)=>b.onclick=()=>{game=i;pick(0)})","""let returnStart27='0'
Array.from(el('playtype').children).forEach((b,i)=>b.onclick=()=>{
 if(game!==2&&i===2)returnStart27=el('start25').value
 if(game===2&&i!==2)el('start25').value=returnStart27
 game=i;pick(0)
})""")
    m=m.replace("let forecast=LENGTH21*.53*modes[mode].cost","let forecast=(LENGTH21-startStation25())*.014*modes[mode].cost")
    m=m.replace("Start ascent","Start hike").replace("Ascent complete","Hike complete")
    m=m.replace("return {id:i,shoe25:","return {id:i,rest21:0,origin25:0,shoe25:")
    m=m.replace("leg=next?1:0;setup();show('play');setRigs()", """leg=next?1:0;setup()
 const start=startStation25()
 z=-start;x=path(z);y=0
 for(const q of people){
  q.origin25=start;q.x+=x;q.z=z;q.y=q.stepY=walk(q.x,z)
  q.yaw=-Math.atan2(path(z-2)-path(z+2),4)
  y+=q.y/people.length
 }
 show('play');setRigs()""")
    m=m.replace("row('Trail covered',Math.floor(-q.z)+' / '+LENGTH21","row('Trail covered',Math.max(0,Math.floor(-q.z-q.origin25))+' / '+(LENGTH21-q.origin25)")
    m=m.replace("showChart21(\"packRoute\",0)", "showChart21(\"packRoute\",startStation25())")
    m=m.replace("smooth21(139,144,-z)*(1-smooth21(147,151,-z))","smooth21(950,958,station25(-z))*(1-smooth21(970,978,station25(-z)))")
    m=m.replace("if(!p.rest21&&p.health>0", """const rest=restSites25.find(r=>r>p.rest21&&abs(-z-r)<=5)
 if(rest&&p.health>0""").replace("&&z<=-273&&z>=-283&&x-path(z)<-1.28","&&x-path(z)<-.76").replace("p.rest21=true;p.shelter","p.rest21=rest;p.shelter")
    m=re.sub(r" let hint=z<-295[^\n]*", """ let hint=r.label?(r.risk>1?r.label+' · brace':r.label+' · steady footing'):''
 const nearRest=restSites25.find(at=>people.some(q=>at>q.rest21&&abs(at+q.z)<=5))
 const nextMark=journey25.landmarks.find(([at])=>at>-z&&at+z<=25)""",m)
    m=m.replace(" const obstacle=ledge22(x,z)", """ if(nearRest)hint='↖ Stop to the left · rest 4 s for 12 energy'
 else if(-z>LENGTH21-25)hint='Trailhead · finish ahead'
 else if(nextMark&&!hint)hint=nextMark[1]+' · '+Math.ceil(nextMark[0]+z)+' m'
 const obstacle=ledge22(x,z)""")
    m=m.replace("only supplies and dedicated rest spots restore energy.","left-side rest spots restore 12 energy once per hiker.").replace("Rest clears strain, but left-side","Rest clears strain. The left-side")
    m=m.replace("function ledge22(x,z){\n for(const ledge of ledges22)if(abs(z-ledge.z)<4.6)return ledge\n}","""const nearbyLedges25=new Map()
for(const rock of ledges22)for(let offset=-5;offset<=5;offset++)nearbyLedges25.set(offset-rock.z,rock)
function ledge22(x,z){
 const ledge=nearbyLedges25.get(Math.round(-z))
 if(ledge&&abs(z-ledge.z)<4.6)return ledge
}""")
    s=save.replace("const fields=['shoe25'","const fields=['origin25','rest21','shoe25'").replace("'trek25-'+g","'lake22-full25-'+g+'-'+startStation25()")
    s=s.replace("if(![0,1,2].includes(p.shoe25)","if(p.origin25!==startStation25()||!(p.rest21===0||restSites25.includes(p.rest21))||![0,1,2].includes(p.shoe25)")
    s=s.replace("const p={items:q.items,rest21:!!q.rest21}","const p={items:q.items}").replace(";p.rest21=!!src.rest21","")
    s=s.replace("milestone=0;run=Date.now()", "milestone=Math.floor(startStation25()/250);run=Date.now()").replace("distance(people)/50","distance(people)/250")
    s=s.replace("m<6&&valid()","m*250<LENGTH21&&valid()").replace("m*50+","m*250+").replace("50 m checkpoint","250 m checkpoint").replace("every 50 m","every 250 m")
    s=s.replace("*.53*modes[mode].cost","*.014*modes[mode].cost")
    s=s.replace("weather=updateWeather(elapsed);tracking=false","""x=people.reduce((acc,p)=>acc+p.x,0)/people.length
  y=people.reduce((acc,p)=>acc+p.y,0)/people.length
  z=people.reduce((acc,p)=>acc+p.z,0)/people.length
  weather=updateWeather(elapsed);tracking=false""")
    return m,s
