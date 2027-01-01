const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
 const context=await b.newContext({viewport:{width:1280,height:720}})
 try{
  for(const pass of [0,1]){
   const page=await context.newPage()
   page.on('pageerror',e=>{console.error(e.stack.slice(0,520));process.exitCode=1})
   await page.goto('file://'+process.cwd()+'/Full25.html')
   await page.waitForFunction(()=>el('load').hidden,null,{timeout:25000})
   await page.locator('#playtype button').nth(1).click()
   await page.waitForTimeout(200) // Render the co-op preview before selecting a start.
   await page.locator('#start25').selectOption('4190')
   if(!pass){
    await page.locator('#shoes25').selectOption('2')
    await page.locator('#go').click()
    await page.keyboard.down('w');await page.keyboard.down('i');await page.waitForTimeout(1500)
    await page.keyboard.up('w');await page.keyboard.up('i')
    await page.waitForTimeout(1100);await page.keyboard.press('Escape')
    await page.locator('#save23').click({timeout:4000})
    const msg=await page.locator('#saved23').innerText();assert.match(msg,/Saved at/);console.log(msg)
   }else{
    await page.locator('#continue23').click({timeout:4000})
    const data=await page.evaluate(()=>[state,game,people.length,player.shoe25,-z])
    assert.deepEqual(data.slice(0,4),['play',1,2,2]);assert(data[4]>4190)
    console.log('Reopened with selected start, local co-op, custom shoes and progress',data)
   }
   await page.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,520));process.exitCode=1})
