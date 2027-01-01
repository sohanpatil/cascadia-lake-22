// node work/adverse13.cjs [v12/main.js]
// Exercise real input, movement, terrain, weather and game state without a browser.
// Only graphics, sound, DOM and animation frame scheduling are stubbed.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
const main=read("Full25.html").split("<script>").pop()
function between(a,b){
  const i=main.indexOf(a),j=main.indexOf(b,i+1)
  assert(i>=0&&j>i,'Game source boundaries changed: '+a+' / '+b)
  return main.slice(i,j)
}
const noop=()=>{},canvasSpy=new Proxy({},{get:()=>()=>canvasSpy}),nodes=new Map()
const document={
  addEventListener:noop,createElement:()=>({getContext:()=>canvasSpy}),querySelectorAll:()=>[],
  getElementById:id=>{
    if(!nodes.has(id))nodes.set(id,{querySelector:()=>({}),children:[],style:{},classList:{toggle:noop,add:noop,remove:noop},insertAdjacentHTML:noop})
    return nodes.get(id)
  }
}
const mock=`
const trailAudio=new Proxy({},{get:()=>noop})
const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(),renderer={domElement:{},render:noop}
const textures={},tex=n=>textures[n]??=new T.Texture(),loader={load:()=>new T.Texture()},scanMaps=Array(4).fill([0,0])
const startResolution16=noop,setRigs=noop,adjust=noop,requestAnimationFrame=noop
let onkeydown,onkeyup,onblur,needRedraw=false,headroom=0,overload=0,averageFrame=20
`
let store=new Map(),writes=0
const localStorage={get writes(){return writes},clearCount(){writes=0},getItem:k=>store.get(k),setItem:(k,v)=>{store.set(k,v);if(!k.startsWith('journal30-'))writes++},removeItem:k=>store.delete(k)}
const source=[mock,'const showChart21=noop,plant=noop,rigs=[noop,noop],tracks=noop,clearTracks=noop;let timeBank=0,footIndex=0',
between('const journey25=', 'function alpine25('),read('world25.js').match(/^const logs30=.*$/m)[0],between('const LENGTH21=','function plantLibrary25'),read('engine/feet25.js'),read('engine/weather.js'),between('scene.background=new','const textures='),between('let rain=[],rg=', 'const bootCanvas='),between('const updateWeather=','const terrain20='),between('function checkpoints23()', 'const T=THREE,scene='),between('const el=id=>','const canvas=renderer.domElement'),between('const fallTime=','const eye20=')].join('\n;\n')
function tests(){
 el('load').hidden=true;el('start25').value='0';reset()
 const checkSave23=checkpoints23()
 const push=code=>{onkeydown({code,target:document,preventDefault(){}});onkeyup({code})}
 function run(g,dt,safe=false,leg2=false){
  localStorage.clearCount();game=g;keys.clear()
  if(!leg2){el('start25').value='0';shoes25.fill(0);reset()}
  begin(leg2)
  let current=0,lastD=0,ticks=0
  for(;state==='play'&&ticks<1500000;ticks++){
   for(const q of people){
    const blue=g===1&&q.id,brace=blue?'KeyU':'Space'
    keys.add(blue?'KeyI':'KeyW')
    if(safe||ledge22(q.x,q.z)&&Math.abs(ledge22(q.x,q.z).z-q.z)<1.73)keys.add(brace);else keys.delete(brace)
    if(q.slide&&q.window-q.slideTime>.48)push(counterKeys(q)[q.slide<0?1:0])
    if(q.regroup&&!q.fall)push(blue?'KeyI':'KeyW')
    if(q.energy<25&&!q.busy&&q.items.some(Boolean))consume(q.items[0]?0:1,q)
   }
   hike(dt);checkSave23()
   if(!Number.isFinite(x+z+y+people.reduce((s,p)=>s+p.energy+p.balance+p.speed,0)))throw Error('Nonfinite')
   if(-z>lastD+.5){current=elapsed;lastD=-z}
   if(elapsed-current>12){console.log('STUCK',people.map(q=>[q.z,q.x-path(q.z),q.info,q.yaw,q.energy]));break}
  }
  console.log(JSON.stringify({game,leg,dt,safe,ticks,writes:localStorage.writes,state,finished,elapsed,d:-z,stats:people.map(q=>[q.slips,q.catches,q.energy,...q.items]),result:el('title').textContent}))
  if(!finished||localStorage.writes!==(game===2?0:40))process.exitCode=1
  return ticks
 }
 if(process.argv.includes('stress')){
 function launch(g,start=0){game=g;keys.clear();el('start25').value=String(start);reset();begin();assert.equal(state,'play')}
 function step(n=1){for(let j=0;j<n;j++)hike(1/60)}
 function stable(p){for(const k of ['health','energy','balance','speed','x','y','z'])assert(Number.isFinite(p[k]),k)}
 for(let start of [0,90,920,1108,1600,2014,2400,3150,3790,4190,4700,5200,5395,5700,6000,6800,9000]){
  for(let g of [0,1,2]){
   shoes25[0]=1;shoes25[1]=2
   launch(g,start);step()
   assert.equal(-z||0,g===2?0:start)
   for(let p of people)stable(p)
   push('KeyR');assert.equal(state,'play')
   push('Escape');assert.equal(state,'pause')
   if(g!==2){
    el('save23').onclick()
    assert.match(el('saved23').textContent,/Saved at/)
    const before=people.map(p=>[p.z||0,p.x,p.energy,p.shoe25])
    reset();el('continue23').onclick()
    assert.equal(state,'play')
    assert.deepEqual(people.map(p=>[p.z||0,p.x,p.energy,p.shoe25]),before)
   }else assert(el('save23').hidden)
  }
 }
 console.log('51 chapter, race lock, pause and checkpoint cases passed')
 launch(1);const [a,b]=people
 push('Digit3');assert.deepEqual([a.items[0],b.items[0]],[1,3]);assert(a.action&&b.action)
 step(180);push('KeyF');assert.equal(shared[0],1)
 step(180);a.energy=b.energy=55;push('KeyT');step(241)
 assert(Math.abs(a.energy-67)<.001);assert.equal(a.energy,b.energy)
 push('KeyT');step(241);assert(Math.abs(a.energy-67)<.001)
 push('Digit1');assert(a.action);assert.equal(a.energy,100)
 launch(0,2400);keys.add('KeyW');keys.add('ShiftLeft')
 for(let n=0;n<1500&&!player.slide;n++)step()
 assert(player.slide)
 let needed=counterKeys(player)[player.slide<0?1:0]
 step(20);push(needed);assert.equal(player.catches,1)
 for(let n=0;n<1500&&!player.slide;n++)step()
 assert(player.slide);step(260);assert(player.health<100&&player.cap<100)
 console.log('Food pass, gear swap, shelter limits, eating, counterbalance, injury passed')
 launch(0,2400);player.energy=50;player.x=path(-2770)-.89;player.z=-2770;step(300)
 assert(Math.abs(player.energy-62)<.001);assert.equal(player.rest21,2770)
 step(300);assert(Math.abs(player.energy-62)<.001)
 console.log('Once-only rest passed')
 launch(0,2400);localStorage.clearCount()
 player.z=-2501;player.x=path(player.z);player.stepY=player.y=walk(player.x,player.z)
 const write=localStorage.setItem;localStorage.setItem=()=>{throw Error('Storage unavailable')}
 checkSave23();localStorage.setItem=write;checkSave23()
 assert.equal(localStorage.writes,0);elapsed+=11;checkSave23();assert.equal(localStorage.writes,1)
 console.log('Transient write failure recovered')
 for(let [a,b,slips,text] of [[600,606,0,'Tie'],[600,607,0,'Orange wins'],[-1,600,0,'Blue wins'],[600,-1,0,'Orange wins'],[-1,-1,0,'Neither finished'],[600,600,1,'Orange wins']]){
  launch(2);elapsed=a/60;finish(a>=0);begin(true);player.slips=slips;elapsed=b/60;finish(b>=0)
  assert.equal(el('title').textContent,text)
 }
 console.log('Both race DNFs, penalties and tie boundary passed')
 launch(1);player.x=0;people[1].x=.66
 Object.assign(people[1],{slide:1,window:1,slideTime:.5})
 keys.add('KeyZ');step()
 assert.equal(player.assists,1);assert.equal(people[1].slide,0)
 assert.equal(player.assist23.kind,'catch')
 const freshCost=100-player.energy
 step(17)
 assert(player.assist23.progress29>.4&&player.assist23.progress29<.6)
 assert.equal(player.assist23.progress29,people[1].assist23.progress29)
 step(27);assert.equal(player.assist23,null);assert.equal(player.assists,1)
 launch(1);player.x=0;people[1].x=.66
 Object.assign(player,{health:65,cap:80,energy:80,exertion:.82})
 Object.assign(people[1],{slide:1,window:1,slideTime:.5})
 keys.add('KeyZ');step()
 assert.equal(player.assists,1)
 assert(80-player.energy>freshCost)
 launch(1);player.x=-.69;people[1].x=.69
 Object.assign(people[1],{slide:1,window:1,slideTime:.5})
 keys.add('KeyZ');step();assert.equal(player.assists,0)
 console.log('Shared pull timing, independent injuries and reach limit passed')
 launch(1,78)
 const ledge=ledge22(0,-78)
 people[1].x=ledge.x;player.x=ledge.x-.72
 keys.add('KeyZ');keys.add('KeyU');keys.add('KeyI');step()
 assert.equal(player.assist23.kind,'climb')
 launch(1);player.z=-10200;player.x=0;player.arrived=true
 Object.assign(people[1],{z:-10199,x:.31,energy:0});people[1].items[0]=0
 for(const p of people)p.y=p.stepY=walk(p.x,p.z)
 pass(0,0);step(180);consume(0,people[1]);step(180)
 push('Escape');el('save23').onclick();reset();el('continue23').onclick()
 assert.equal(player.arrived,true);keys.add('KeyI')
 for(let n=0;n<300&&state==='play';n++)step()
 assert(finished)
 console.log('Assisted climb, assisted catch and exhausted partner save at finish passed')


 }
 for(let param of process.argv.slice(2)){
  if(param==='race'){const a=run(2,1/60);assert.equal(run(2,1/60,false,true),a)}
  if(param==='solo')run(0,.05)
  if(param==='coop')run(1,.05)
  if(param==='slow')run(0,.08,true)
 }
}
Function('THREE','noop','document','localStorage','process','assert',source+'\n;('+tests.toString()+')()')(require('./engine/three.js'),noop,document,localStorage,process,assert)
