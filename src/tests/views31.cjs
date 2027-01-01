// From src, node tests/views31.cjs results/base then node tests/views31.cjs results/new results/base
const {chromium}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict')
const [out,reference]=process.argv.slice(2)
fs.mkdirSync(out,{recursive:true})
const poses=reference?JSON.parse(fs.readFileSync(reference+'/poses.json')):{}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{let s=901;Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})
 await p.goto(require('url').pathToFileURL('Full25.html').href)
 await p.waitForFunction(()=>el('load').hidden,null,{timeout:60000})
 await p.evaluate(()=>window.requestAnimationFrame=()=>{})
 await p.waitForTimeout(150)
 for(const spec of [[45,0,8,0,.04],[960,1,54,-.18,.04],[1112,0,54,-.45,.12],[2650,0,10,.23,.14],[4192,1,10,.12,.1],[5315,0,12,1.24,.24]]){
  const id=spec[0]
  const v=await p.evaluate(({spec,pose})=>{
   const [d,g,t,a,h]=spec
   game=g;reset();el('start25').value=String([5200,4190,2400,1108,920,0].find(o=>o<=d));begin()
   for(const q of people){q.z=-d;q.x=path(q.z)+(game?(q.id?.49:-.49):0);q.y=q.stepY=walk(q.x,q.z);q.saturation18=t===54?.86:0}
   tracking=false;elapsed=t;look=a;pitch=h
   for(let j=0;j<36;j++)tick(last+1000/60)
   if(pose){cam.position.fromArray(pose.p);cam.quaternion.fromArray(pose.q);cam.fov=pose.f;cam.updateProjectionMatrix()}
   selectRange();renderer.render(scene,cam)
   return {state,p:cam.position.toArray(),q:cam.quaternion.toArray(),f:cam.fov,calls:renderer.info.render.calls,image:renderer.domElement.toDataURL('image/jpeg',.96)}
  },{spec,pose:poses[id]})
  assert.equal(v.state,'play')
  fs.writeFileSync(out+'/'+id+'.jpg',Buffer.from(v.image.split(',')[1],'base64'))
  delete v.image;poses[id]=v;console.log(id,v.calls)
 }
 fs.writeFileSync(out+'/poses.json',JSON.stringify(poses))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
