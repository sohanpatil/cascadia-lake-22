const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
 try{
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.goto(pathToFileURL(require('path').resolve('Full25.html')).href)
  assert.equal(await page.title(),'Trailward')
  const start=page.locator('#start')
  await start.waitFor()
  assert.equal(await start.locator('h1').innerText(),'Trailward')
  assert.equal(await start.locator('li[aria-disabled=true]').count(),5)
  assert.equal(await page.locator('#pause .future44').count(),0)
  assert.equal(await page.locator('#pause #rail33').count(),1)
  assert.equal(await start.locator('.future44 :is(button,a,[tabindex])').count(),0)
  const snapshot=await start.locator('.future44').ariaSnapshot()
  console.log(snapshot)
  assert.equal(snapshot.match(/unavailable/g)?.length,5)
  for(const width of [1280,720,375]){
   await page.setViewportSize({width,height:720})
   assert(await start.locator('.aside27').evaluate(a=>a.scrollWidth<=a.clientWidth))
   if(process.env.MENU_CAPTURE)await page.screenshot({path:'trails'+width+'.jpg'})
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
