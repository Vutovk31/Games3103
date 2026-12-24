const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../..');
(async()=>{
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost');
  if(!u.pathname.startsWith('/Games3103/')){res.writeHead(404).end();return;}
  const relative=u.pathname.slice('/Games3103/'.length);
  const file=path.resolve(root,relative+(relative.endsWith('/')||!relative?'index.html':''));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream');
  fs.createReadStream(file).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch();
  const base='http://127.0.0.1:'+server.address().port+'/Games3103/';
  const page=await browser.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base);
  assert.equal(await page.title(),'Games3103');
  await page.evaluate(()=>localStorage.setItem('dry-eye.v1.level','2'));
  await page.locator('#play-dry-eye').click();
  await page.waitForURL(base+'games/dry-eye/');
  assert.ok(await page.locator('#scene').isVisible());
  assert.equal(await page.evaluate(()=>localStorage.getItem('dry-eye.v1.level')),'2');
  await page.reload();
  assert.equal(await page.evaluate(()=>localStorage.getItem('dry-eye.v1.level')),'2');
  for(const q of ['?level=2','?heroes=1','?level=1&free=1']){
   await page.goto(base+q);
   await page.waitForURL(base+'games/dry-eye/'+q);
   assert.ok(await page.locator('#scene').isVisible());
  }
  assert.deepEqual(errors,[]);
  console.log('GM03 HTTP ROUTING PASS');
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
