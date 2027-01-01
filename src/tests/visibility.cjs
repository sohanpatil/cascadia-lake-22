// Re-render the same simulation instant with all in-range terrain rows enabled.
// Detect clipping at seams and around the lake on the outward and return legs.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  await page.goto(pathToFileURL('Full25.html').href)
  await page.waitForFunction(()=>typeof el==='function'&&el('load').hidden,null,{timeout:30000})
  await page.evaluate(()=>{window.requestAnimationFrame=()=>{}})
  await page.waitForTimeout(150)
  for(const mode of [0,1]){
   await page.evaluate(m=>{game=m;reset();begin()},mode)
   for(const d of [0,11.99,12.01,37,77,959,1110,2400,3050,4190,5320,5999.99,6000.01,6815,9230,10190]){
    const report=await page.evaluate(d=>{
     const result=[]
     if(d===37)elapsed=54
     if(d===77)elapsed=0
     for(const yaw27 of [0,-1.29,1.35]){
      for(const p of people){p.z=-d;p.x=path(-d)+(game?(p.id?.48:-.48):0);p.y=p.stepY=walk(p.x,p.z)}
      look=yaw27;pitch=yaw27?.29:0;tracking=false
      for(let k=0;k<3;k++)tick(last+16.6667)
      if(d===37){
       const sky=scene.getObjectByName('Distant hemlocks')
       if(!(weather.precip29>.9&&sky.material.uniforms.skyMist15.value.w>.95))throw Error('Storm horizon did not blend into the fog')
      }
      function pixels(){
       const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,b=new Uint8Array(w*h*4)
       gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b)
       return b
      }
      const before=pixels(),count=renderer.info.render.triangles
      const range=66
      for(const [i,tile] of pages.active){
       if(!tile.mesh||Math.abs(i-Math.floor(-z/12))>5)continue
       tile.mesh.visible=Math.abs(tile.lo+6+cam.position.z)<range
       tile.mesh.geometry.setDrawRange(0,Infinity)
      }
      renderer.render(scene,cam)
      const after=pixels()
      let differences=0,lit=0
      for(let k=0;k<before.length;k+=4){
       if(before[k]+before[k+1]+before[k+2]>36)lit++
       if(Math.abs(before[k]-after[k])+Math.abs(before[k+1]-after[k+1])+Math.abs(before[k+2]-after[k+2])>8)differences++
      }
      result.push({differences,lit,removed:renderer.info.render.triangles-count})
     }
     return result
    },d)
    console.log(JSON.stringify({mode,d,report}))
    assert(report.every(r=>r.lit>30000&&r.differences<10&&r.removed>=0))
   }
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
