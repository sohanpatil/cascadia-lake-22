const assert=require('node:assert/strict'),fs=require('fs'),path=require('path')
let calls=[]
const Audio=require('./audio24.cjs')(op=>{calls.push(op);return 0})
const ctx=new Audio()
ctx.resume()
const source=ctx.createBufferSource();let ended=false
source.onended=()=>ended=true;source.start();source.stop(1);ctx.resume();ctx.close()
assert(ended);assert.deepEqual(calls,[1,0])
console.log('Silent fallback OK')
if(process.argv.includes('--sound'))process.exit(0)
const tmp=fs.mkdtempSync(path.join(__dirname,'test-save-'))
process.chdir(__dirname+'/shaders')
const g=require('./gl24.cjs')(new Proxy({},{get:()=>()=>{}}))
g.storage25=require('./storage25.cjs')(tmp)
const ui=require('./ui25.cjs'),game=require('./dom24.cjs')(g)
for(let i=0;i<4;i++){g.reset24();game.step()}
const ev=game.eval,press=ev("code=>{onkeydown({code,target:document,preventDefault(){}});onkeyup({code})}")
for(let type of [0,1]){
 const opt=ui.options(['--game='+type,'--layers=2,1','--shoes=2,1','--mode=2','--packs=3,4,4,3','--team=-1,0'])
 const live=ui.bind(game,opt)
 live.start(76);press('KeyR');assert.equal(live.hud().state,'play')
 ev('player.energy=55;consume(0);')
 for(let k=0;k<40;k++){g.reset24();game.step(.05)}
 press('Escape')
 assert.equal(live.hud().state,'pause')
 const previous=g.storage25.getItem('lake22-full25-'+type+'-0');live.action('KeyS','play');assert.equal(g.storage25.getItem('lake22-full25-'+type+'-0'),previous)
 live.action('PadSave25','pause')
 const data=JSON.parse(g.storage25.getItem('lake22-full25-'+type+'-0'))
 const good=g.storage25.getItem('lake22-full25-'+type+'-0')
 ev('player.hydration26=-2');live.action('PadSave25','pause')
 assert.equal(g.storage25.getItem('lake22-full25-'+type+'-0'),good)
 assert.deepEqual(data.loadout25.packs,[3,4,4,3])
 const next=ui.bind(game,ui.options(['--game='+type,'--continue']))
 next.start(0,true)
 assert.equal(ev('mode'),2);assert.equal(ev('player.shoe25'),2);assert.equal(ev('player.layer26'),2)
 assert.equal(ev('player.items[0]'),2);assert.equal(next.hud().d,76)
 next.start();assert.equal(ev('player.items[0]'),3);assert.equal(ev('player.shoe25'),2);assert.equal(ev('mode'),2)
 console.log('On-disk save, restart, gear, pad save and resume OK',type)
}
const racing=ui.bind(game,ui.options(['--game=2']))
racing.start()
ev('player.slips=2;elapsed=100;finish(true)')
assert.equal(racing.hud().raceScore,110);racing.action('Enter')
assert.equal(racing.hud().leg,1)
ev('player.slips=1;elapsed=100;finish(true)')
assert.equal(racing.hud().raceScore,105);assert.equal(racing.hud().firstScore,110)
assert.equal(racing.hud().summary,'Blue wins')
console.log('Race handoff, falls and scoring OK')

for(let i=0;i<2;i++){
 const delta=ev(`(()=>{coat26(${i},0);rigNodes[${i}].traverse(o=>{if(o.geometry?.userData?.base26)o.geometry.userData.pretest=o.geometry.attributes.color.array.slice()});coat26(${i},2);coat26(${i},1);coat26(${i},0);let changed=0,count=0;rigNodes[${i}].traverse(o=>{const b=o.geometry?.userData?.pretest;if(!b)return;const a=o.geometry.attributes.color.array;for(let j=0;j<b.length;j++){count++;if(a[j]!==b[j])changed++}});return [changed,count]})()`)
 assert.equal(delta[0],0);assert(delta[1]>0)
}
console.log('Outerwear colour roundtrip passed for both rigs')

// Use the same flush as Cmd-W / quit. No user saves are mounted.
const closeHike=()=>ev('checkpoints23.flush28()')
for(const type of [0,1]){
 const opt=ui.options(['--game='+type,'--start=920'])
 const live=ui.bind(game,opt),key='lake22-full25-'+type+'-920'
 live.start()
 closeHike()
 assert.equal(g.storage25.getItem(key),null)
 if(type)press('Digit3')
 else ev('keys.add("KeyW")')
 for(let i=0;i<35;i++){g.reset24();game.step(.05)}
 ev('keys.clear()')
 const before=live.hud().d
 if(type)assert.equal(before,920)
 else assert(before>921)
 assert.equal(closeHike(),true)
 const saved=g.storage25.getItem(key)
 assert(JSON.parse(saved).savedAt>0)
 assert(live.start(0,true))
 assert.equal(live.hud().d,before)
 if(type)assert.equal(ev('people[1].items[0]'),3)
 ev('keys.add("KeyW");if(game)keys.add("KeyI")')
 for(let i=0;i<32;i++){g.reset24();game.step(.05)}
 ev('player.slide=1;player.balance=.1;keys.clear()')
 assert.equal(closeHike(),true)
 assert(live.start(0,true))
 assert(live.hud().d>before)
 assert.equal(ev('player.slide'),0)
 fs.writeFileSync(path.join(tmp,key+'.json'),'bad data')
 ev('player.items[0]=0;elapsed+=1')
 assert.equal(closeHike(),false)
 assert.equal(live.start(0,true),false)
 assert.equal(g.storage25.getItem(key),'bad data')
 console.log('Close, safe fallback, stale writes and corrupted resume passed',type)
}
const forecast=ev('t=>{const w=climate26(t);return [w.forecast28,w.wet26,drops.geometry.drawRange.count]}')
for(let t=0;t<600;t+=7){
 const [text,wet,count]=forecast(t)
 assert.equal(count===0,wet<=.18)
 const match=/ in (?:(\d+)m )?(\d+)s$/.exec(text)
 assert(match,text)
 const when=t+60*Number(match[1]||0)+Number(match[2])
 const band=x=>x>.68?2:x>.18?1:0
 assert.equal(band(forecast(when-1)[1]),band(wet))
 assert.notEqual(band(forecast(when)[1]),band(wet))
 assert.equal(forecast(t)[0],text)
}
console.log('Forecast transitions, reset and dry periods passed')
