const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
  for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
   const page=await browser.newPage({viewport});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   const url=pathToFileURL(path.join(__dirname,'..','index.html')).href;
   for(const query of ['', '?level=2','?heroes=1','?level=1&free=1']){
    await page.goto(url+query);
    await page.waitForTimeout(500);
    assert.ok(await page.locator('#scene').isVisible(),'scene not visible '+query);
    assert.ok(await page.locator('#scene').evaluate(c=>c.width>0&&c.height>0),'empty canvas');
    assert.deepEqual(errors,[],JSON.stringify({viewport,query,errors}));
    console.log('STARTUP PASS',viewport,query);
   }
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
