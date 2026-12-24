const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{const browser=await chromium.launch();try{
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
const page=await browser.newPage({viewport,reducedMotion:'reduce'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(url);assert.equal(await page.getByRole('complementary',{name:'Мира AV-01'}).count(),0);
await page.goto(url+'?character=mira');
const panel=page.getByRole('complementary',{name:'Мира AV-01'});
const input=panel.locator('input');const img=panel.locator('img');
await panel.waitFor();
await input.setInputFiles({name:'fixture.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aZ1sAAAAASUVORK5CYII=','base64')});
await page.waitForFunction(()=>{const i=document.querySelector('aside[aria-label="Мира AV-01"] img');return i&&!i.hidden&&i.naturalWidth>0});
assert.equal(await img.evaluate(i=>i.getAnimations().length),0);
await page.emulateMedia({reducedMotion:'no-preference'});
await page.waitForFunction(()=>document.querySelector('aside[aria-label="Мира AV-01"] img').getAnimations().length===2);
await page.emulateMedia({reducedMotion:'reduce'});
await page.waitForFunction(()=>document.querySelector('aside[aria-label="Мира AV-01"] img').getAnimations().length===0);
const box=await panel.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=viewport.width&&box.y+box.height<=viewport.height);
await input.setInputFiles({name:'bad.png',mimeType:'image/png',buffer:Buffer.from('invalid')});
await page.waitForFunction(()=>document.querySelector('aside[aria-label="Мира AV-01"]').textContent.includes('Не удалось загрузить портрет'));
assert.equal(await img.evaluate(i=>i.hidden),true);
await panel.getByRole('button',{name:'Закрыть'}).click();assert.equal(await panel.count(),0);
assert.ok(await page.locator('#scene').isVisible());assert.deepEqual(errors,[]);
await page.close();console.log('GM04C CHARACTER PASS',viewport);
}
const http=require('node:http'),fs=require('node:fs');
const root=path.resolve(__dirname,'..');
const fixture=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aZ1sAAAAASUVORK5CYII=','base64');
let available=true;
const server=http.createServer((req,res)=>{const pathname=new URL(req.url,'http://localhost').pathname;if(pathname==='/assets/Mira_AV01_portrait.webp'){res.writeHead(available?200:404,{'Content-Type':'image/png','Cache-Control':'no-store'});return res.end(available?fixture:'');}const f=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)){res.writeHead(404);return res.end();}res.setHeader('Content-Type',f.endsWith('.js')?'text/javascript':'text/html');res.end(fs.readFileSync(f));});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try{const page=await browser.newPage();const base='http://127.0.0.1:'+server.address().port+'/?character=mira';
await page.goto(base);const panel=page.getByRole('complementary',{name:'Мира AV-01'});
await page.waitForFunction(()=>{const i=document.querySelector('aside[aria-label="Мира AV-01"] img');return i&&!i.hidden&&i.naturalWidth>0});
await page.evaluate(()=>{window.qaImage=document.querySelector('aside[aria-label="Мира AV-01"] img');});
await panel.getByRole('button',{name:'Закрыть'}).click();
assert.equal(await page.evaluate(()=>window.qaImage.getAnimations().length),0);
available=false;await page.goto(base);await page.waitForFunction(()=>{const i=document.querySelector('aside[aria-label="Мира AV-01"] img');return i&&i.complete&&i.hidden&&i.naturalWidth===0});
await panel.locator('input').setInputFiles({name:'fixture.png',mimeType:'image/png',buffer:fixture});
await page.waitForFunction(()=>{const i=document.querySelector('aside[aria-label="Мира AV-01"] img');return i&&!i.hidden&&i.naturalWidth>0});
await page.close();console.log('GM04F HTTP ASSET FALLBACK PASS');
}finally{await new Promise(resolve=>server.close(resolve));}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
