from pathlib import Path
def get(n):return Path(n).read_text()
def src(n):return get('engine/'+n+'.js')
def cut(s,a,b):return s[s.index(a):s.index(b,s.index(a))]
head=get('engine/head').replace('Lower trail　·　300 m　·　Rain','Full circuit　·　10.2 km　·　Rain').replace('Start ascent','Start hike')
choices=''.join(f'<option value="{d}">{d} m · {label}</option>' for d,label in [(0,'Full hike'),(90,'Hemple Creek'),(920,'Twentytwo Creek'),(1108,'Lower falls'),(1600,'Switchbacks'),(2014,'Upper falls'),(2400,'Talus approach'),(3150,'High traverse'),(3790,'Wetland'),(4190,'Lake outlet'),(4700,'West shore'),(5200,'Cirque'),(5395,'Marsh'),(5700,'East shore'),(6000,'Descent'),(6800,'Valley view'),(9000,'Lower forest')])
head=head.replace('<div id="items"></div>',f'<div class="stat">Start<select id="start25">{choices}</select></div><div class="stat">Footwear<select id="shoes25"><option value="0">Boots</option><option value="1">Trail runners</option><option value="2">Sandals</option></select></div><div id="items"></div>')
f=src('forest')
lib=f[:f.index('  for(let z=-4;z>-70')].replace('function makeForest','function plantLibrary25')+get('floraEnd25.js')+cut(f,'    const map=loader.load(fernAsset.diffuse)','      fernBatches21.push(()=>{')+'ferns.push([geo,material]); }); return {variants,ferns,salal}; }'
lib=lib.replace('const near=Math.abs(x-path(z))<10','const near=r!==.31&&Math.abs(x-path(z))<10')
s=src('main')
main=s[:s.index('const datum21=')]+cut(s,'scene.background=new T.Color','const data25=')+cut(s,'const chunk16=','scene.children.filter(o=>o.isMesh')+"""
cam.far=900;cam.updateProjectionMatrix()
const gl=renderer.getContext(),ridge=ridge15(T,scene,cam),pages=world25(),selectRange=pages.select,high25=alpine25(T,scene),crossings=bridges25(T,scene)
"""+cut(s,'const el=id=>','// Local rain pockets')+cut(s,'let rain=[],rg=',' const gustTime=state')+"""
 scene.fog.density=weather.baseFog29*(1-.58*Math.max(talus25(-z),water25(-z)))
 high25(-z,x,y,elapsed);crossings(-z,elapsed)
 const gustTime=state==='pack'?t:elapsed;drops.position.set(x,y-2,z);drops.userData.drift.y=(gustTime*7)%11
"""+cut(s,' for(const q of people){\n  const rainNow=','selectRange();bodyAO')+'selectRange();lightRig29()'+"""
"""+get("warm25.part")+"""
reset();const checkSave23=checkpoints23();showChart21("packRoute",0);requestAnimationFrame(tick)
"""
main=main.replace('const fordView=(game===1?.65:1)*smooth21(139,144,-z)*(1-smooth21(147,151,-z))*clamp(1-abs(pitch)*1.4-abs(look),0,1)',"""const fordView=(game===1?.65:1)*smooth21(950,958,station25(-z))*(1-smooth21(970,978,station25(-z)))*clamp(1-abs(pitch)*1.4-abs(look),0,1)
 const vista25=(.53*water25(-z)+(!reduceMotion28&&state==="play"?.29*span25(-z,4198,4204,14):0)+(.31*talus25(-z)-.51*(span25(station25(-z),1111,1122,8)+span25(station25(-z),2016,2027,8)))*(z< -6000?-1:1))*clamp(1-abs(pitch)*1.3-abs(look),0,1)
 """).replace('heading+look+.08','heading+look+.08+vista25*.71').replace('-.295-.21*follow','-.275+.22*abs(vista25)-.21*follow').replace('angle-(state===','angle+vista25*.46-(state===')
save=src('save23')
if Path('fullplay.py').exists():
 import fullplay
 main,save=fullplay.modify(main,save)
main=main.replace("cam.far=900",get('canopy26.js')+"\ncam.far=900")
main=main.replace('let timeBank=0;function tick(now){',get('pads25.js')+'\nlet timeBank=0;function tick(now){pollPad25()')
main=main.replace("counterKeys(p)[1][3]+' →'","counterKeys(p)[1][3]+(padActive25(p)?' / RB':'')+' →'").replace("counterKeys(p)[0][3]):p.arrived","counterKeys(p)[0][3]+(padActive25(p)?' / LB':'')):p.arrived")
main=main.replace("function counterKeys(p){","function padActive25(p){return typeof assignedPad25!=='undefined'&&assignedPad25[game===1?p.id:0]}\nfunction counterKeys(p){")
main=main.replace("setText('who'+i,(isDuo?names[q.id]+'　':'')+", "setText('who'+i,(isDuo?names[q.id]+'　':'')+(padActive25(q)?'Pad '+(i+1)+'　':'')+")
head=head.replace('<div id="pauseRoute">','<div class="sub">Standard gamepad　·　Sticks move and look　·　Triggers brace and hurry　·　Shoulders balance　·　X / Y eat and drink　·　A assist　·　B center　·　D-pad ← / → pass, ↑ shelter, ↓ mute　·　L3 / R3 swap kit　·　Menu pause　·　X saves while paused</div><div id="pauseRoute">')
main=main.replace('Wet shortcuts cost more effort than the steps or cedar walk.', 'Look for firm rock on the talus. Slick rock and muddy stretches take more energy.').replace('Low reserve for this climb.', 'Low reserve for this hike.')
if Path('survival26.py').exists():
 import survival26
 main,save,head=survival26.modify(main,save,head)
main=main.replace('const updateWeather=makeWeather',get('coat26.js')+'\nconst updateWeather=makeWeather').replace('  const rainNow=','  coat26(q.id,state==="pack"?layers26[chosen]:q.layer26)\n  const rainNow=')
main=main.replace('Math.round((burden(bag)-1)*100)', 'Math.round((burden(bag)-1)*100+1e-8)')
main=main.replace('const gl=renderer.getContext()',get('living27.js')+'\nconst flock27=ravens27(T,scene);const gl=renderer.getContext()').replace(' high25(-z,x,y,elapsed);',' flock27(-z,elapsed);high25(-z,x,y,elapsed);')
main=main.replace('updateWeather(clock,grade(z),max(talus25(at),water25(at)))','updateWeather(clock,grade(z),max(talus25(at),water25(at)),at,seed35())')
main=main.replace('rig19(T,rigNodes)','rig19(T,rigNodes)\n'+get('encounters35.js')+'\nconst visitors35=encounters35(T,scene,0)')
main=main.replace(' flock27(-z,elapsed);',' visitors35(state==="play"||state==="pause"?-z:0,elapsed,people,seed35());flock27(-z,elapsed);')
import web27
main,save,head=web27.modify(main,save,head)
# Race renders can run faster than the fixed simulation. Keep an
# absolute atmospheric reference for frames between simulation ticks.
main=main.replace('else {updateWeather(0);','else {weather=updateWeather(0);')
import library
main,save,head=library.modify(main,save,head)
main=main.replace('null,bag[1]>0)','null,bag[1]>0,{packing30:true,items:bag,shoe25:shoes25[preview27],layer26:layers26[preview27]})')
save+='\n'+get('journal30.js')+'\n'+get('camera31.js')
main=main.replace('renderer.render(scene,cam);needRedraw=false','renderer.render(scene,cam);journal30.render();needRedraw=false')
main+='\n;'+get('album30.js')+'\n;'+get('seek33.js')
head=head.replace('</style>',get('seek33.css')+'</style>').replace('<i id="pauseFill27"></i></div>', '''<i id="pauseFill27"></i><input id="rail33" type="range" min="0" max="10199" step="1" aria-label="Move along Lake 22"></div>
<div id="travel33"><output id="where33" for="rail33"></output><div id="confirm33" hidden><button id="move33"></button><button id="cancel33">Cancel</button></div></div>''')
head=head.replace('</style>',get('album30.css')+'</style>').replace('<button id="openHikes28"', '<button id="openJournal30" aria-haspopup="dialog">Journal</button><button id="openHikes28"')
head=head.replace('<section id="ui" hidden>', '<div id="lens31" hidden></div><dialog id="album30" aria-label="Hiking journal"></dialog><section id="ui" hidden><div role="status" id="snap30" hidden></div>')
head=head.replace('<div id="stats">','<img id="cover30" alt="Last trail photograph" hidden><div id="recap30"></div><div id="stats">').replace('<div id="vitals27">','<small id="cameraHelp31"></small><div id="vitals27">')
main=main.replace('last=now;frames++','last=now;frames++;if(lens31.active){lens31.frame(dt);requestAnimationFrame(tick);return}')
chart=get('chart25.js') if Path('chart25.js').exists() else 'function showChart21(){}'
files=['/*'+get('engine/license')+'*/']+[src(n) for n in 'three maps scanmaps scangeo ferns packmodel skin11 anatomy17 pattern17 character17 hiker weather fx15 sound15 distance15 optimize18 rig19 terrain20 feet25'.split()]+['const journey25='+get('route25.json'),get('bridges25.js'),get('alpine25.js'),get('land25.js')+'\n'+get('creek35.js'),src('traction13')[src('traction13').index('function footing13'):],lib,get('world25.js'),chart,save,main]
for i,f in enumerate(files):
 if 'function update(angle,x,z,wet)' in f:
  files[i]=f.replace('const d=Math.abs(path(z)+5.7-x),water=.055+.21/(1+.069*d*d)', """const lake=water25(-z),side=z< -6000||lake>.15?-1:1
  let flow=0
  for(const row of deck25.streams)flow=Math.max(flow,1/(1+((row[0]+z)/(row[1]+4))**2))
  for(const [at] of falls25)flow=Math.max(flow,1/(1+((station25(-z)-at)/20)**2))
  const d=Math.abs(path(z)+5.7*side-x),water=.016+.19*flow+.071*lake+.034/(1+.069*d*d)""").replace('limit(right*.61+forward*.28)','limit(side*right*.61+forward*.28)').replace('right*.22-forward*.45','side*right*.22-forward*.45')
 if 'function ridge15(' in f:files[i]=f.replace('8.+back*.16','cameraPosition.y+6.')
import base64
head=head.replace('<title>','<link rel="icon" href="data:image/svg+xml;base64,'+base64.b64encode(Path('Trailward.svg').read_bytes()).decode()+'"><title>')
Path('Full25.html').write_text(head+'\n;\n'.join(files)+'\n</script>')
Path('check.js').write_text('\n;\n'.join(files[-8:]))
base=next(i for i,s in enumerate(files) if 'function update(angle,x,z,wet)' in s)
Path('engine/core26.js').write_text('\n;\n'.join(files[2:base]))
Path('engine/beds26.js').write_text(files[base])
Path('engine/game26.js').write_text('\n;\n'.join(files[base+1:]))
Path('engine/pack').write_text('for f in three core26 beds26 game26; do cat "$f.js"; done\n')
