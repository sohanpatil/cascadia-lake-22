// Exercise the production weather function with the same geometry and lights
// as the Metal and WebGL builds. No timing, window, or disk saves needed.
const assert=require('node:assert/strict'),fs=require('node:fs'),T=require('../engine/three.js')
const source=fs.readFileSync(__dirname+'/../engine/weather.js','utf8')
const makeWeather=Function('THREE',source+'\nreturn makeWeather')(T)
const scene=new T.Scene(),sun=new T.DirectionalLight(0xfff8ef,2.63)
scene.add(sun,new T.HemisphereLight(0xe7f3ff,0xb7a895,2.69))
scene.fog=new T.FogExp2(0xb5c5c7,.043)
scene.background=new T.Color()
const geom=new T.BufferGeometry()
geom.setAttribute('position',new T.BufferAttribute(new Float32Array(680*6),3))
const drops=new T.LineSegments(geom,new T.LineBasicMaterial())
const weather=makeWeather(scene,null,sun,drops)
function sample(t,d,seed=1){
 const w=weather(t,430,0,d,seed)
 return {...w,power:sun.intensity,color:sun.color.toArray(),fog:scene.fog.color.toArray(),
         rain:geom.drawRange.count,sway:drops.userData.drift.x}
}
const band=w=>w>.68?2:w>.18?1:0
for(let t=0;t<610;t++){
 const outside=sample(t,0)
 assert.deepEqual(sample(t,920),outside)
 assert.deepEqual(sample(t,1320),outside)
 for(const seed of [0,1,234,0xffffffff]){
  const w=sample(t,964+t%300,seed)
  assert.equal(w.forecast28,outside.forecast28)
  assert.equal(band(w.wet26),band(outside.wet26))
  assert.equal(w.precip29>0,w.wet26>.18)
  assert(w.baseFog29>.015&&w.baseFog29<.10)
  assert(w.power>0&&w.power<6)
  assert(w.sway>0&&w.sway<.3)
 }
}
const morning=sample(230,1000),storm=sample(54,1000)
assert(morning.power>2*storm.power&&morning.baseFog29<storm.baseFog29)
assert(morning.color[2]<storm.color[2])
assert.equal(morning.rain,0)
assert(storm.rain>600)
assert.notEqual(storm.precip29,sample(54,1000,8).precip29)
assert.deepEqual(storm,sample(54,1000))
// Compare the spray to an inland point in the same cloud phase.
assert(sample(54,965).baseFog29>sample(54,965+4*Math.PI/.039).baseFog29+.005)
console.log('Creek light, seeded showers, forecast agreement, replay and route boundaries passed')
