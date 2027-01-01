// After fullbuild.py, run node tests/forest.cjs from src. Exercise generated
// scene code and the native sound adapter without mounting real game saves.
const assert=require('node:assert/strict')
const path=require('node:path')
const engine=path.resolve(process.argv[2]||'engine')
process.chdir('shaders')
const gl=require('../gl24.cjs')(new Proxy({},{get:()=>()=>{}}))
let time=0,samples=0,calls=0
gl.audio24=(op,value)=>{
 if(op===4)return time
 if(op===2){assert(value.every(Number.isFinite));return samples++}
 if(op===3){
  assert(value.every(Number.isFinite))
  if(value[0]===0&&!value[6])calls++
 }
 return 1
}
const host=require('../dom24.cjs')(gl,engine)
for(let i=0;i<4;i++)host.step()
const ui=require('../ui25.cjs')
const live=ui.bind(host,ui.options(['--game=1']))
const touch=host.eval(`() => {
 const q=pages.active.get(Math.floor(-z/12)).sprigs[0]
 if(!q)return null
 const [a,b]=people
 const px=q.matrix.elements[12],pz=q.matrix.elements[14]
 a.x=b.x=px+10;elapsed=3;selectRange()
 b.x=px;b.z=pz;b.speed=1
 elapsed=4;selectRange()
 const bend=q.bend29
 b.x+=10
 elapsed=6;selectRange()
 return [q.side29,bend,q.bend29,b.rustle29]
}`)
for(const d of [0,12,200,4120,9220,10198]){
 live.start(d)
 for(let j=0;j<3;j++){time+=.05;host.step(.05)}
 const result=touch()
 if(d===4120)assert.equal(result,null)
 else {
  assert.deepEqual(result.slice(1),[1,0,4.52])
  if(d===0||d===10198)assert.equal(result[0],d===0?1:-1)
 }
}
const tick=host.eval(`t => {elapsed=t;flock27(-z,t);trailAudio.update(0,x,z,0)}`)
const before=calls
for(let i=0;i<6000;i++){time+=.1;tick(i*.1)}
assert(samples>2&&samples<32)
assert(calls-before>20&&calls-before<100)
console.log('Forest contact, return leg and ten minutes of wildlife cues passed')
