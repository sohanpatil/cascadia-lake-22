// In-memory saves and no real GPU required. Run after fullbuild.py.
const assert=require('node:assert/strict'),path=require('node:path')
const dir=process.argv[2]?path.resolve(process.argv[2]):undefined
process.chdir(path.join(__dirname,'../shaders'))
const gl=require('../gl24.cjs')(new Proxy({},{get:()=>()=>{}}))
const host=require('../dom24.cjs')(gl,dir)
const step=()=>{gl.reset24();host.step(1/60)}
const ev=host.eval
for(let j=0;j<5;j++)step()
ev('game=1')
step() // selecting Expedition leaves the solo model mounted until start
host.start(true)
step()
const probes=ev(`(()=>{
 let best=0,worst=1,n=0,site
 for(let d=0;d<44;d+=.25)for(const u of [-1.25,0,1.25]){
  const x=path(-d)+u,k=cover29(x,-d,pages.active)
  if(k>best){best=k;site=[x,-d]}
  worst=min(worst,k)
  n++
 }
 const cover=best
 const hiker=(layer26,cover29)=>({layer26,cover29,hydration26:100,chill26:0,saturation18:0})
 const sheltered=hiker(2,best),open=hiker(2,worst),fleece=hiker(1,worst)
 const hikers=[sheltered,open,fleece]
 let peak=0,time=0
 for(let i=0;i<600;i++){
  weather=updateWeather(i,580,1)
  if(weather.runoff29>peak){peak=weather.runoff29;time=i}
 }
 weather=updateWeather(time,580,1)
 const fog=scene.fog.density
 for(let j=0;j<3600;j++)for(const p of hikers)exposure26(p,1/60,0,0,0,0)
 const wet=weather.pools29
 const creek=scene.getObjectByName('Creek water • 965')
 const deckGrip=()=>{const p={footing:{grip:.82}};rainContact29(p,path(-965),-965);return p.footing.grip}
 crossings(965,time,weather.runoff29)
 const rise=creek.position.y,slip=deckGrip()
 selectRange()
 const tile=pages.active.get(0)
 const spots=tile.spots29,at=spots[0],mask=tile.mesh.geometry.attributes.zones.array
 const ponded=mask[at]
 weather=updateWeather(0,580,1);crossings(965,0,0);selectRange()
 const dry=mask[at]
 return {n,best,worst,site,hikers,peak,time,wet,fog,clear:scene.fog.density,rise,low:creek.position.y,slip,grip:deckGrip(),ponded,dry}
})()`)
const {time,best,worst,hikers:[under,exposed,fleece],peak,rise,low,slip,grip,ponded,dry,fog,clear}=probes
assert(best>.58&&worst===0)
assert(under.saturation18<exposed.saturation18&&under.chill26<exposed.chill26)
assert(fleece.chill26<exposed.chill26&&fleece.saturation18<exposed.saturation18)
assert(peak>.95&&rise>.22&&low===0&&slip<grip&&ponded>dry&&fog>clear)
console.log('Observed canopy, wet layers, fog, pool and bridge response',probes)
ev(`people[0].saturation18=.83;people[1].saturation18=.36;show('pause');el('save23').onclick();reset();el('continue23').onclick()`)
assert.deepEqual(ev('people.map(p=>p.saturation18)'),[.83,.36])
const slot='lake22-full25-1-0'
const raw=ev('localStorage.getItem("'+slot+'")')
const data=JSON.parse(raw)
data.people[1].saturation18=1.7
const load=data=>ev('localStorage.setItem("'+slot+'",'+JSON.stringify(JSON.stringify(data))+');reset();el("continue23").onclick();state')
assert.equal(load({...JSON.parse(raw),journal30:{key:{toString:null}}}),'play')
assert.match(ev('journal30.checkpoint().key'),/^journal30-\d+-\d+$/)

assert.equal(load(data),'pack')
for(const p of data.people)delete p.saturation18
assert.equal(load(data),'play')
assert.deepEqual(ev('people.map(p=>p.saturation18)'),[0,0])
console.log('Wet gear roundtrip, corrupted save and previous-version restoration passed')
const contacts=ev(`(()=>{
 weather=updateWeather(${time},580,1)
 for(let d=1;d<45;d+=.125){
  const z=-d,x=path(z)
  if(wetAt(x,z)||poolUnder29(x,z)<=.58)continue
  clearTracks();plant(player,x,walk(x,z),z,0,1)
  return splashes.length
 }
 return 0
})()`)
assert(contacts>0,'rain-fed puddle must respond to boot contact')
ev("game=2;reset();begin();z=player.z=-4700;x=player.x=path(z);y=player.y=player.stepY=walk(x,z);elapsed=50;timeBank=0")
step()
gl.reset24();host.step(.018);ev("timeBank=0")
const density=ev('scene.fog.density')
for(let j=0;j<3;j++){
 gl.reset24();host.step(.003)
 assert.equal(ev('scene.fog.density'),density)
}
console.log('Dynamic puddle contact and race fog between fixed steps passed')
ev("elapsed=110;weather=climate26(elapsed)")
assert(ev('weather.precip29')>.7)
ev('finish(true);begin(true)')
gl.reset24();host.step(.003)
assert.deepEqual(ev('[leg,elapsed,weather.precip29]'),[1,0,0])
ev("game=1;reset();begin();people.forEach(p=>p.cover29=0)")
assert.equal(ev('rainSound29()'),1)
ev("teamAction('KeyT')")
assert(ev('rainSound29()')<.5)
console.log('Fresh race weather and team shelter audio passed')
