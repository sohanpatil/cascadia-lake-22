// In-memory storage, real game loop and both rigs. Exercise the edges that
// do not arise on an uninterrupted assisted walkthrough.
const assert=require('node:assert/strict')
process.chdir('shaders')
const gl=require('../gl24.cjs')(new Proxy({},{get:()=>()=>{}}))
const host=require('../dom24.cjs')(gl),ev=host.eval
const step=(n=1)=>{for(let i=0;i<n;i++){gl.reset24();host.step(1/60)}}
const tap=ev('code=>{onkeydown({code,target:document,preventDefault(){}});onkeyup({code})}')
step(5)
host.start(true,278);step()
ev(`people.forEach((q,i)=>{q.x=path(q.z)+(i?-.22:-.97);q.y=q.stepY=walk(q.x,q.z)})
Object.assign(people[1],{fall:.99,impact:true,health:70,regroup:true,fallKind:'knee'})
player.energy=55;keys.add('KeyZ')`)
step()
assert.equal(ev('player.assist23?.kind'),'stand')
const food=ev('player.items[0]')
tap('Digit1');tap('KeyX')
assert(!ev('lens31.active||player.shelter||player.busy'))
assert.equal(ev('player.items[0]'),food)
step(48)
assert.equal(ev('people[1].fall'),0)
assert.equal(ev('people[1].health'),70)
assert.equal(ev('player.assists'),1)
for(const [i,key,side] of [[0,'KeyW','KeyD'],[1,'KeyI','KeyL']]){
 ev(`people[${i}].regroup=true;keys.add('${key}')`)
 tap(side);assert(ev(`people[${i}].regroup`))
 ev(`onkeyup({code:'${key}'})`);assert(!ev(`people[${i}].regroup`))
}
host.start(true,44);step()
tap('Equal');assert.equal(ev('cam.fov'),59);tap('Minus')
tap('Digit5');tap('Digit0');step()
assert(ev('people.every(p=>p.point31>1.6)'))
const snapshot=ev('()=>[elapsed,weather.precip29,player.z,player.energy,player.point31]')
const before=snapshot()
tap('KeyX');tap('KeyH');tap('Equal');tap('Digit1');step(6)
assert.deepEqual(snapshot(),before)
assert(ev('lens31.clean&&rigNodes.every(r=>!r.visible)&&cam.fov===59'))
tap('Escape')
assert(ev('!lens31.active&&rigNodes.every(r=>r.visible)&&cam.fov===62&&state==="play"'))
step();tap('KeyX');assert(ev('lens31.active'));ev('onblur()');assert(ev('state==="pause"&&!lens31.active'))
tap('Escape')
host.start(false,5265);tap('KeyX');assert(!ev('lens31.active'));step(3);tap('KeyX');step()
const ranges=ev("()=>{const r=[];scene.traverseVisible(o=>{if(o.name==='Granodiorite headwall')r.push(o.geometry.drawRange.start)});return r}")
const pre=ranges();ev("lens31.dragBy(Math.PI/.005,0)");step()
assert.notDeepEqual(pre,ranges());tap("KeyX")
ev('game=2;reset();begin()');tap('KeyX');assert(!ev('lens31.active'))
const cross=ev(`(d,u,brace)=>{
 game=0;reset();begin();elapsed=54
 const z=-d,x=path(z)+u
 Object.assign(player,{x,z,y:walk(x,z),stepY:walk(x,z),speed:2.26,balance:.44})
 keys.add('KeyW');keys.add('ShiftLeft');if(brace)keys.add('Space')
 for(let i=0;i<12&&!player.slide;i++)hike(1/60)
 return [player.balance,player.slide]
}`)
for(const [d,sign] of [[47.8,1],[10151.8,-1]]){
 const straight=cross(d,0,false),low=cross(d,1.25*sign,false),safe=cross(d,0,true)
 console.log('Cedar',d,straight,low,safe)
 assert(straight[1]&&!low[1]&&!safe[1])
}
ev(`clearTracks();footIndex=0;weather.wet26=1;const z31=-38
plant(player,path(z31),walk(path(z31),z31),z31,0,1);tracks(.02);tracks(18)`)
assert(ev('prints.visible&&life31[0]===110'))
ev('clearTracks()');assert(!ev('prints.visible'))
console.log('Stand, gestures, lens freeze, interruption, routes and footprints passed')
