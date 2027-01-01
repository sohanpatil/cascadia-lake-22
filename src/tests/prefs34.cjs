// Run from src after fullbuild.py. Spotify stays offline and untouched.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
 try{
  const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,450))})
  await p.goto(require('url').pathToFileURL('Full25.html').href,{timeout:60000})
  async function start(mode){
   await p.waitForFunction(()=>el('load').hidden,null,{timeout:60000})
   await p.evaluate(m=>{game=m;reset();begin()},mode)
   await p.waitForFunction(()=>tracking&&state==='play')
  }
  await start(1)
  await p.keyboard.press('Escape')
  await p.click('#hud34')
  await p.click('#mix34')
  assert.equal(await p.getAttribute('#hud34','aria-pressed'),'false')
  assert.equal(await p.getAttribute('#mix34','aria-pressed'),'true')
  assert.equal(await p.getAttribute('#listen34 a','href'),'https://open.spotify.com/')
  await p.screenshot({path:'results/pause34.jpg'})
  await p.keyboard.press('Escape')
  await p.waitForFunction(()=>state==='play')
  assert(!await p.isVisible('#ui'))
  await p.reload({timeout:60000})
  await start(0)
  assert(await p.evaluate(()=>hide&&musicMix34&&el('ui').hidden))
  await p.keyboard.press('x')
  await p.keyboard.press('h')
  assert(await p.evaluate(()=>lens31.active&&hide))
  await p.keyboard.press('Escape')
  assert(!await p.isVisible('#ui'))
  await p.keyboard.press('h')
  assert(await p.isVisible('#ui'))
  assert.deepEqual(errors,[])
  console.log('HUD, pause, lens and mix persistence OK')
 }finally{await b.close()}
})().catch(e=>{console.error(String(e).slice(0,470));process.exitCode=1})
